const { spawnSync } = require('node:child_process');
const { closeSync, fstatSync, lstatSync, openSync, readFileSync, unlinkSync } = require('node:fs');
const { isAbsolute, join, sep } = require('node:path');

const markerSuffix = ['research', 'review-queue', 'whole-page-releases', 'docs.txt'].join(sep);
const origin = 'http://127.0.0.1:8791';

function buildPublicationTargets({ releaseFiles, releaseId, pageDigests, guideMarkers, selected = [], command }) {
  const shapes = new Map([['docs.txt', {
    releaseId,
    routes: ['/', '/comments/'],
  }]]);
  for (const [route, page] of Object.entries(pageDigests)) {
    if (route === '/' || route === '/comments/') continue;
    const marker = 'docs-' + route.split('/').at(-2) + '.txt';
    if (shapes.has(marker) || guideMarkers[marker] !== page.sha256) {
      throw new Error('Unexpected Docs marker binding for ' + route);
    }
    shapes.set(marker, { releaseId: page.sha256, routes: [route] });
  }
  const markers = selected.length ? [...new Set(selected)] : [...shapes.keys()];
  for (const marker of markers) {
    if (!shapes.has(marker)) throw new Error('Unknown Docs release marker ' + marker);
  }
  if (command && (selected.length !== 1 || releaseFiles.length !== 1)) {
    throw new Error('An explicit publication command requires one selected marker and one configured Baseline target');
  }
  return releaseFiles.flatMap(filename => {
    if (!isAbsolute(filename) || !filename.endsWith(sep + markerSuffix)) {
      throw new Error('Expected a canonical Docs marker path under a Baseline data root: ' + filename);
    }
    const root = filename.slice(0, -markerSuffix.length - 1);
    return markers.map(marker => ({
      root,
      marker,
      release_id: shapes.get(marker).releaseId,
      urls: shapes.get(marker).routes.map(route => origin + route + '?baseline_review=1'),
      ...(command ? { command } : {}),
    }));
  });
}

// Asks Baseline's publisher to plan and, unless checkOnly, write the targets. A registered marker
// whose published release ID differs from its target is refused unless it is selected for repair
// or named in advance. checkOnly plans and reports but never writes.
function publishBaselineDocs({
  publicationModuleRoot, publicationPython = 'python3', targets, selected, requireUnchanged, advance = [], checkOnly = false,
}) {
  if (!isAbsolute(publicationModuleRoot || '')) {
    throw new Error('Set publicationModuleRoot to the absolute Baseline publication module checkout in .baseline-preview.local.json');
  }
  const script = join(__dirname, 'publish_baseline_docs.py');
  const result = spawnSync(publicationPython, ['-B', script], {
    input: JSON.stringify({
      module_root: publicationModuleRoot, targets, selected, require_unchanged: requireUnchanged, advance, check_only: checkOnly,
    }),
    encoding: 'utf8',
    maxBuffer: 1 << 26,
  });
  if (result.error) throw new Error('Cannot run the Baseline publisher: ' + result.error.message);
  if (result.status !== 0) {
    throw new Error((result.stderr || '').trim() || 'The Baseline publisher stopped with ' + (result.signal || 'exit ' + result.status));
  }
  if (result.stderr) process.stderr.write(result.stderr);
  return JSON.parse(result.stdout);
}

function withSelectedRepairLock(project, repair) {
  const lock = join(project, '.docs-build.lock');
  const fd = openSync(lock, 'wx');
  const owner = fstatSync(fd, { bigint: true });
  closeSync(fd);
  try {
    return repair();
  } finally {
    const current = lstatSync(lock, { bigint: true });
    if (!current.isFile() || current.dev !== owner.dev || current.ino !== owner.ino) {
      throw new Error('Docs repair lock was replaced: ' + lock);
    }
    unlinkSync(lock);
  }
}

const valueArguments = ['repair-marker', 'publication-command', 'site', 'advance-marker'];
const flagArguments = ['postbuild', 'prebuild', 'require-unchanged', 'check-arguments'];

// Parses the digest script's arguments. Anything it does not recognize is an error, so a mistyped
// option can never be skipped: --site <directory> with a space must not fingerprint _site instead.
function publicationOptions(args) {
  const values = Object.fromEntries(valueArguments.map(name => [name, []]));
  const flags = new Set();
  for (const arg of args) {
    const [, name, value] = /^--([a-z-]+)(?:=([^]*))?$/.exec(arg) || [];
    if (value === undefined && flagArguments.includes(name)) flags.add(name);
    else if (value && valueArguments.includes(name)) values[name].push(value);
    else {
      throw new Error('Unrecognized argument ' + JSON.stringify(arg) +
        '. Flags are ' + flagArguments.map(flag => '--' + flag).join(', ') +
        '; options with a value are written ' + valueArguments.map(option => '--' + option + '=<value>').join(', '));
    }
  }
  const selected = values['repair-marker'];
  const commands = values['publication-command'];
  const advance = [...new Set(values['advance-marker'])];
  const postbuild = flags.has('postbuild');
  const prebuild = flags.has('prebuild');
  const requireUnchanged = flags.has('require-unchanged');
  if (commands.length > 1 || (commands.length && selected.length !== 1)) {
    throw new Error('Use --publication-command only with one --repair-marker selector');
  }
  const command = commands.length ? JSON.parse(readFileSync(commands[0], 'utf8')) : null;
  if (requireUnchanged && command) throw new Error('Explicit publication is incompatible with --require-unchanged');
  if (requireUnchanged && advance.length) throw new Error('--advance-marker is incompatible with --require-unchanged');
  if (advance.length && selected.length) {
    throw new Error('--repair-marker already names the marker it may advance; do not combine it with --advance-marker');
  }
  if (postbuild && selected.length) throw new Error('Choose postbuild or selected marker repair');
  // The build's own check of its staged output, before that output replaces the served one. It never writes.
  if (prebuild && (postbuild || selected.length || values.site.length)) {
    throw new Error('--prebuild only checks the build in progress; do not combine it with --postbuild, --repair-marker or --site');
  }
  // Another output directory can only be inspected. Publication always reads the served _site.
  if (values.site.length && (values.site.length > 1 || postbuild || selected.length)) {
    throw new Error('--site only prints digests; it cannot publish');
  }
  return {
    selected, command, requireUnchanged, advance, postbuild, prebuild, site: values.site[0] ?? null,
    checkArguments: flags.has('check-arguments'),
  };
}

// Every marker named on the command line must be one this checkout renders.
function requireKnownMarkers(names, knownMarkers, option) {
  for (const name of names) {
    if (!knownMarkers.includes(name)) {
      throw new Error('Unknown Docs release marker ' + JSON.stringify(name) + ' in ' + option + '. Known markers: ' + knownMarkers.join(', '));
    }
  }
}

module.exports = { buildPublicationTargets, publishBaselineDocs, publicationOptions, requireKnownMarkers, withSelectedRepairLock };
