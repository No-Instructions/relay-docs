// Builds tooling/baseline-legacy-identities.json and its evidence file
// tooling/baseline-legacy-identities.evidence.json from evidence, or refuses.
//
//   node tooling/baseline-legacy-identity-evidence.js --served=_site --fresh=<fresh build> \
//     --markers=<directory of published marker files> --recorded-at=YYYY-MM-DD \
//     [--unpublished-marker=docs-<slug>.txt ...] [--diffs=<directory>] [--write | --output=<directory>]
//
// --write replaces the two committed files. --output writes them into another directory instead,
// to compare a regenerated table with the committed one.
//
// An entry is admitted for the served bytes only when their previous-rule digest equals the release
// ID published now. An entry is admitted for a fresh build of the same page only when every line
// that differs from the served bytes is inside the preview loader element or is whitespace-only,
// and every other fingerprinted file is identical. Anything else stops the run without a table.
const { spawnSync } = require('node:child_process');
const { mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const { basename, join, resolve } = require('node:path');
const routes = require('../src/_data/baselineReviewRoutes.json');
const {
  contentDigests, contentRule, markerRoutes, pageContent, pageFile, previewLoaderRange, previousRuleDigests, readPageHtml, sha256,
} = require('./baseline-page-fingerprint');
const { legacyIdentityEvidence, legacyIdentityTable, parseLegacyIdentities } = require('./baseline-legacy-identities');

function option(args, name, required = true) {
  const values = args.filter(arg => arg.startsWith('--' + name + '=')).map(arg => arg.slice(name.length + 3));
  if (values.length > 1 || (required && values.length !== 1)) throw new Error('Pass exactly one --' + name + '=');
  return values[0];
}

function publishedReleaseId(markers, marker) {
  const raw = readFileSync(join(markers, marker), 'utf8').trim();
  const releaseId = raw.startsWith('{') ? JSON.parse(raw).release_id : raw;
  if (!/^[a-f0-9]{64}$/.test(releaseId || '')) throw new Error('No release ID in published marker ' + marker);
  return releaseId;
}

// One-based first and last line of the loader element, when it has those lines to itself.
function loaderLines(html, route) {
  const { start, end } = previewLoaderRange(html, route);
  const lineOf = offset => html.slice(0, offset).split('\n').length;
  const lines = html.split('\n');
  const first = lineOf(start);
  const last = lineOf(end - 1);
  const before = html.slice(html.lastIndexOf('\n', start - 1) + 1, start);
  const after = lines[last - 1].slice(end - (html.lastIndexOf('\n', end - 1) + 1));
  if (before.trim() || after.trim()) throw new Error('The preview loader shares a line with page content on ' + route);
  return { first, last };
}

// Classifies every line that differs between the served and the fresh page.
function classifyPageDifference(served, fresh, route) {
  const html = { '<': readPageHtml(served, route), '>': readPageHtml(fresh, route) };
  const loader = { '<': loaderLines(html['<'], route), '>': loaderLines(html['>'], route) };
  const lines = { '<': html['<'].split('\n'), '>': html['>'].split('\n') };
  const diff = spawnSync('diff', [join(served, pageFile(route)), join(fresh, pageFile(route))], { encoding: 'utf8', maxBuffer: 1 << 28 });
  if (diff.error || ![0, 1].includes(diff.status)) throw new Error('diff failed for ' + route);
  const counts = { differing_lines: 0, inside_loader: 0, whitespace_only: 0, other: 0 };
  const others = [];
  const differing = [];
  const count = (side, number) => {
    const text = lines[side][number - 1];
    const classification = number >= loader[side].first && number <= loader[side].last ? 'inside_loader'
      : text.trim() === '' ? 'whitespace_only' : 'other';
    counts.differing_lines += 1;
    counts[classification] += 1;
    differing.push([side === '<' ? 'served' : 'fresh-build', number, classification, text]);
    if (classification === 'other') others.push(side + ' ' + number + ': ' + text);
  };
  let marked = 0;
  for (const line of diff.stdout.split('\n')) {
    const hunk = /^(\d+)(?:,(\d+))?([acd])(\d+)(?:,(\d+))?$/.exec(line);
    if (hunk) {
      const [, leftFirst, leftLast = leftFirst, kind, rightFirst, rightLast = rightFirst] = hunk;
      if (kind !== 'a') for (let number = +leftFirst; number <= +leftLast; number += 1) count('<', number);
      if (kind !== 'd') for (let number = +rightFirst; number <= +rightLast; number += 1) count('>', number);
    } else if (line.startsWith('< ') || line.startsWith('> ') || line === '<' || line === '>') {
      marked += 1;
    } else if (line !== '---' && line !== '' && !line.startsWith('\\')) {
      throw new Error('Unrecognized diff output for ' + route + ': ' + line);
    }
  }
  if (marked !== counts.differing_lines) throw new Error('Diff line count mismatch for ' + route);
  return { counts, others, lines: differing, diff: diff.stdout };
}

function otherFilesIdentical(served, fresh, selected) {
  const problems = [];
  for (const route of selected) {
    const left = pageContent(served, route);
    const right = pageContent(fresh, route);
    if (JSON.stringify(left.assets) !== JSON.stringify(right.assets)) {
      problems.push(route + ': the fingerprinted file list differs');
      continue;
    }
    for (const path of left.assets) {
      if (path === left.page) continue;
      if (sha256(readFileSync(join(served, path))) !== sha256(readFileSync(join(fresh, path)))) {
        problems.push(route + ': ' + path + ' differs');
      }
    }
  }
  return problems;
}

// Admits one entry per marker for the served bytes and one for the fresh build, each with one
// evidence record per route, or throws listing every refusal. Writes nothing.
function buildLegacyIdentities({ served, fresh, markers, recordedAt, routes: selectedRoutes = routes, unpublished = [], diffs }) {
  const byMarker = markerRoutes(selectedRoutes);
  for (const marker of unpublished) if (!byMarker.has(marker)) throw new Error('Unknown marker ' + marker);

  const previous = previousRuleDigests(served, selectedRoutes);
  const servedContent = contentDigests(served, selectedRoutes).markerDigests;
  const freshContent = contentDigests(fresh, selectedRoutes).markerDigests;
  const entries = [];
  const records = [];
  const refusals = [];
  const skipped = [];
  if (diffs) mkdirSync(diffs, { recursive: true });
  for (const [marker, selected] of byMarker) {
    const published = publishedReleaseId(markers, marker);
    if (unpublished.includes(marker)) {
      skipped.push({ marker, published_release_id: published, previous_rule_digest: previous[marker] });
      continue;
    }
    if (previous[marker] !== published) {
      refusals.push(marker + ': the previous-rule digest of the served bytes ' + previous[marker] + ' is not the published release ID ' + published);
      continue;
    }
    const servedEvidence = {
      previous_rule_digest: previous[marker],
      published_release_id: published,
      content_digest: servedContent[marker],
      pages: Object.fromEntries(selected.map(route => [route, sha256(readFileSync(join(served, pageFile(route))))])),
    };
    const pages = {};
    const differingLines = {};
    let refused = false;
    for (const route of selected) {
      const { counts, others, lines, diff } = classifyPageDifference(served, fresh, route);
      if (diffs) writeFileSync(join(diffs, (route === '/' ? 'home' : route.slice(1, -1).replaceAll('/', '--')) + '.diff'), diff);
      pages[route] = { sha256: sha256(readFileSync(join(fresh, pageFile(route)))), ...counts };
      differingLines[route] = lines;
      if (counts.other) {
        refused = true;
        refusals.push(marker + ': ' + route + ' differs outside the preview loader and whitespace:\n  ' + others.join('\n  '));
      }
    }
    const fileProblems = otherFilesIdentical(served, fresh, selected);
    if (fileProblems.length) {
      refused = true;
      refusals.push(marker + ': ' + fileProblems.join('; '));
    }
    if (refused) continue;
    const freshEvidence = { content_digest: freshContent[marker], other_files_identical: true, pages };
    const admit = (admitted, contentDigest) => {
      entries.push({
        marker, content_digest: contentDigest, legacy_release_id: published,
        evidence: { admitted_as: admitted, recorded_at: recordedAt, served: servedEvidence, fresh_build: freshEvidence },
      });
      for (const route of selected) {
        records.push({
          marker, route, admitted_as: admitted, served_previous_rule_digest: previous[marker], content_digest: contentDigest,
          identity: published, differing_lines: admitted === 'served' ? [] : differingLines[route],
        });
      }
    };
    admit('served', servedContent[marker]);
    if (freshContent[marker] !== servedContent[marker]) admit('fresh-build', freshContent[marker]);
  }
  if (refusals.length) {
    throw new Error('No legacy identity table written. Refused:\n' + refusals.join('\n'));
  }
  const table = { format: 1, content_rule: contentRule, entries };
  const evidence = { format: 1, content_rule: contentRule, records };
  parseLegacyIdentities(table, byMarker, evidence);
  return { table, evidence, skipped };
}

// One differing line per line of the file, so the evidence can be read and reviewed as text.
function formatEvidence(evidence) {
  const records = evidence.records.map(({ differing_lines: lines, ...fields }) => {
    const head = Object.entries(fields).map(([key, value]) => '      ' + JSON.stringify(key) + ': ' + JSON.stringify(value) + ',');
    const body = lines.length
      ? '      "differing_lines": [\n' + lines.map(line => '        ' + JSON.stringify(line)).join(',\n') + '\n      ]'
      : '      "differing_lines": []';
    return '    {\n' + head.join('\n') + '\n' + body + '\n    }';
  });
  return '{\n  "format": ' + JSON.stringify(evidence.format) + ',\n  "content_rule": ' + JSON.stringify(evidence.content_rule) +
    ',\n  "records": [\n' + records.join(',\n') + '\n  ]\n}\n';
}

function main(args) {
  const output = option(args, 'output', false);
  if (output && args.includes('--write')) throw new Error('Choose --write or --output=');
  const { table, evidence, skipped } = buildLegacyIdentities({
    served: resolve(option(args, 'served')),
    fresh: resolve(option(args, 'fresh')),
    markers: resolve(option(args, 'markers')),
    recordedAt: option(args, 'recorded-at'),
    diffs: option(args, 'diffs', false),
    unpublished: args.filter(arg => arg.startsWith('--unpublished-marker=')).map(arg => arg.slice('--unpublished-marker='.length)),
  });
  const written = [];
  if (output || args.includes('--write')) {
    const target = filename => (output ? join(resolve(output), basename(filename)) : filename);
    if (output) mkdirSync(resolve(output), { recursive: true });
    writeFileSync(target(legacyIdentityTable), JSON.stringify(table, null, 2) + '\n');
    writeFileSync(target(legacyIdentityEvidence), formatEvidence(evidence));
    written.push(target(legacyIdentityTable), target(legacyIdentityEvidence));
  }
  console.log(JSON.stringify({ entries: table.entries.length, records: evidence.records.length, written, skipped_unpublished: skipped }, null, 2));
}

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { buildLegacyIdentities, classifyPageDifference, formatEvidence, loaderLines };
