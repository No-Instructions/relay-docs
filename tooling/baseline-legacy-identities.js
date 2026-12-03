// Legacy review identities for the fingerprint cutover.
//
// The content fingerprint stopped covering preview-only review chrome, which changes every digest
// once. tooling/baseline-legacy-identities.json maps the new-rule digest of content that was already
// published to the release ID it was published under, so a page keeps its review identity, and any
// ruling attached to it, until its reader-visible content really changes.
//
// tooling/baseline-legacy-identities.evidence.json sits beside the table and lists, for every entry
// and route, the digests involved and each line that differed between the served page and the
// fresh build, with its classification. An entry without a matching record there stops the run.
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const legacyIdentityTable = join(__dirname, 'baseline-legacy-identities.json');
const legacyIdentityEvidence = join(__dirname, 'baseline-legacy-identities.evidence.json');
const lineClassifications = ['inside_loader', 'whitespace_only'];
const lineSides = ['served', 'fresh-build'];
const digestPattern = /^[a-f0-9]{64}$/;
const admissions = ['served', 'fresh-build'];

function fail(index, entry, reason) {
  const marker = entry && typeof entry.marker === 'string' ? ' (' + entry.marker + ')' : '';
  throw new Error('Malformed legacy identity entry ' + index + marker + ': ' + reason);
}

function exactKeys(value, keys) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) &&
    JSON.stringify(Object.keys(value).sort()) === JSON.stringify([...keys].sort());
}

function checkEvidence(index, entry) {
  const { evidence } = entry;
  if (!exactKeys(evidence, ['admitted_as', 'recorded_at', 'served', 'fresh_build'])) {
    fail(index, entry, 'evidence must have exactly admitted_as, recorded_at, served and fresh_build');
  }
  if (!admissions.includes(evidence.admitted_as)) fail(index, entry, 'evidence.admitted_as must be served or fresh-build');
  if (typeof evidence.recorded_at !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(evidence.recorded_at)) {
    fail(index, entry, 'evidence.recorded_at must be a date');
  }
  const { served, fresh_build: fresh } = evidence;
  if (!exactKeys(served, ['previous_rule_digest', 'published_release_id', 'content_digest', 'pages'])) {
    fail(index, entry, 'evidence.served must have exactly previous_rule_digest, published_release_id, content_digest and pages');
  }
  if (served.previous_rule_digest !== entry.legacy_release_id || served.published_release_id !== entry.legacy_release_id) {
    fail(index, entry, 'the previous-rule digest of the served bytes must equal the published release ID and the legacy identity');
  }
  if (!digestPattern.test(served.content_digest)) fail(index, entry, 'evidence.served.content_digest must be a SHA-256 digest');
  const servedRoutes = pageHashes(index, entry, served.pages, 'evidence.served.pages');
  if (evidence.admitted_as === 'served' && served.content_digest !== entry.content_digest) {
    fail(index, entry, 'an entry admitted as served must carry the content digest of the served bytes');
  }
  if (fresh === null) {
    if (evidence.admitted_as === 'fresh-build') fail(index, entry, 'an entry admitted as fresh-build needs fresh_build evidence');
    return;
  }
  if (!exactKeys(fresh, ['content_digest', 'other_files_identical', 'pages'])) {
    fail(index, entry, 'evidence.fresh_build must have exactly content_digest, other_files_identical and pages');
  }
  if (!digestPattern.test(fresh.content_digest)) fail(index, entry, 'evidence.fresh_build.content_digest must be a SHA-256 digest');
  if (fresh.other_files_identical !== true) fail(index, entry, 'the fresh build must have identical non-page files');
  if (evidence.admitted_as === 'fresh-build' && fresh.content_digest !== entry.content_digest) {
    fail(index, entry, 'an entry admitted as fresh-build must carry the content digest of the fresh build');
  }
  if (!exactKeys(fresh.pages, servedRoutes)) fail(index, entry, 'evidence.fresh_build.pages must cover the served routes');
  for (const [route, page] of Object.entries(fresh.pages)) {
    if (!exactKeys(page, ['sha256', 'differing_lines', 'inside_loader', 'whitespace_only', 'other']) ||
        !digestPattern.test(page.sha256)) {
      fail(index, entry, 'fresh-build evidence for ' + route + ' is incomplete');
    }
    const counts = [page.differing_lines, page.inside_loader, page.whitespace_only, page.other];
    if (!counts.every(count => Number.isInteger(count) && count >= 0) ||
        page.differing_lines !== page.inside_loader + page.whitespace_only + page.other) {
      fail(index, entry, 'fresh-build line counts for ' + route + ' do not add up');
    }
    if (page.other !== 0) {
      fail(index, entry, 'the fresh build of ' + route + ' differs outside the preview loader and whitespace');
    }
  }
}

function pageHashes(index, entry, pages, label) {
  if (pages === null || typeof pages !== 'object' || Array.isArray(pages) || !Object.keys(pages).length) {
    fail(index, entry, label + ' must list at least one route');
  }
  for (const [route, hash] of Object.entries(pages)) {
    if (!route.startsWith('/') || !route.endsWith('/') || !digestPattern.test(hash)) {
      fail(index, entry, label + ' has an invalid route or page hash');
    }
  }
  return Object.keys(pages);
}

// Checks that every table entry has its evidence records, one per route of its marker, that they
// agree with the entry, and that no record is left over.
function checkEvidenceRecords(table, evidence, routesByMarker) {
  if (!exactKeys(evidence, ['format', 'content_rule', 'records']) || evidence.format !== 1 || !Array.isArray(evidence.records)) {
    throw new Error('Malformed legacy identity evidence: expected format 1 with content_rule and records');
  }
  if (evidence.content_rule !== table.content_rule) {
    throw new Error('Legacy identity evidence was recorded for content rule ' + evidence.content_rule + ', not ' + table.content_rule);
  }
  const records = new Map();
  const keyOf = (marker, digest, route) => JSON.stringify([marker, digest, route]);
  evidence.records.forEach((record, index) => {
    const failRecord = reason => {
      throw new Error('Malformed legacy identity evidence record ' + index + ': ' + reason);
    };
    if (!exactKeys(record, [
      'marker', 'route', 'admitted_as', 'served_previous_rule_digest', 'content_digest', 'identity', 'differing_lines',
    ])) {
      failRecord('expected exactly marker, route, admitted_as, served_previous_rule_digest, content_digest, identity and differing_lines');
    }
    if (!Array.isArray(record.differing_lines)) failRecord('differing_lines must be a list');
    for (const line of record.differing_lines) {
      if (!Array.isArray(line) || line.length !== 4 || !lineSides.includes(line[0]) || !Number.isInteger(line[1]) || line[1] < 1 ||
          typeof line[3] !== 'string') {
        failRecord('each differing line is [served or fresh-build, line number, classification, text]');
      }
      if (!lineClassifications.includes(line[2])) {
        failRecord('line ' + line[1] + ' of the ' + line[0] + ' page is classified ' + JSON.stringify(line[2]) +
          '; only inside_loader and whitespace_only differences can be admitted');
      }
      if (line[2] === 'whitespace_only' && line[3].trim() !== '') {
        failRecord('line ' + line[1] + ' of the ' + line[0] + ' page is classified whitespace_only but has text');
      }
    }
    const key = keyOf(record.marker, record.content_digest, record.route);
    if (records.has(key)) failRecord('duplicate record for ' + key);
    records.set(key, record);
  });
  table.entries.forEach((entry, index) => {
    const routes = routesByMarker.get(entry.marker);
    if (!exactKeys(entry.evidence.served.pages, routes)) {
      fail(index, entry, 'evidence.served.pages must cover exactly the routes of the marker: ' + routes.join(', '));
    }
    for (const route of routes) {
      const key = keyOf(entry.marker, entry.content_digest, route);
      const record = records.get(key);
      if (!record) fail(index, entry, 'no evidence record for ' + route + ' in the evidence file');
      records.delete(key);
      if (record.admitted_as !== entry.evidence.admitted_as || record.identity !== entry.legacy_release_id ||
          record.served_previous_rule_digest !== entry.evidence.served.previous_rule_digest) {
        fail(index, entry, 'the evidence record for ' + route + ' disagrees with the entry');
      }
      const count = classification => record.differing_lines.filter(line => line[2] === classification).length;
      if (entry.evidence.admitted_as === 'served') {
        if (record.differing_lines.length) fail(index, entry, 'an entry admitted as served has no differing lines to record for ' + route);
        continue;
      }
      const page = entry.evidence.fresh_build.pages[route];
      if (record.differing_lines.length !== page.differing_lines || count('inside_loader') !== page.inside_loader ||
          count('whitespace_only') !== page.whitespace_only) {
        fail(index, entry, 'the differing lines recorded for ' + route + ' do not match the entry’s line counts');
      }
    }
  });
  if (records.size) {
    throw new Error('Legacy identity evidence has ' + records.size + ' record(s) that match no table entry: ' + [...records.keys()].join('; '));
  }
}

// Validates the whole table against its evidence and returns marker -> (content digest -> legacy
// release ID). routesByMarker is the Map from markerRoutes(): marker file name -> its routes.
function parseLegacyIdentities(table, routesByMarker, evidence) {
  if (!(routesByMarker instanceof Map)) throw new Error('parseLegacyIdentities needs the marker-to-routes Map');
  const knownMarkers = [...routesByMarker.keys()];
  if (!exactKeys(table, ['format', 'content_rule', 'entries']) || table.format !== 1 ||
      typeof table.content_rule !== 'string' || !Array.isArray(table.entries)) {
    throw new Error('Malformed legacy identity table: expected format 1 with content_rule and entries');
  }
  const byMarker = new Map();
  const legacyOwners = new Map();
  table.entries.forEach((entry, index) => {
    if (!exactKeys(entry, ['marker', 'content_digest', 'legacy_release_id', 'evidence'])) {
      fail(index, entry, 'expected exactly marker, content_digest, legacy_release_id and evidence');
    }
    if (typeof entry.marker !== 'string' || !knownMarkers.includes(entry.marker)) {
      fail(index, entry, 'marker is not a registered Docs release marker');
    }
    if (typeof entry.content_digest !== 'string' || !digestPattern.test(entry.content_digest) ||
        typeof entry.legacy_release_id !== 'string' || !digestPattern.test(entry.legacy_release_id)) {
      fail(index, entry, 'content_digest and legacy_release_id must be lowercase SHA-256 digests');
    }
    if (entry.content_digest === entry.legacy_release_id) fail(index, entry, 'content_digest equals legacy_release_id');
    checkEvidence(index, entry);
    const digests = byMarker.get(entry.marker) || new Map();
    if (digests.has(entry.content_digest)) {
      throw new Error('Duplicate legacy identity entry ' + index + ' for ' + entry.marker + ': ' + entry.content_digest);
    }
    const owner = legacyOwners.get(entry.legacy_release_id);
    if (owner !== undefined && owner !== entry.marker) {
      fail(index, entry, 'legacy_release_id is already bound to ' + owner);
    }
    legacyOwners.set(entry.legacy_release_id, entry.marker);
    digests.set(entry.content_digest, entry.legacy_release_id);
    byMarker.set(entry.marker, digests);
  });
  for (const [marker, digests] of byMarker) {
    for (const digest of digests.keys()) {
      if (legacyOwners.has(digest)) {
        throw new Error('Legacy identity table for ' + marker + ' uses ' + digest + ' as both a content digest and a legacy identity');
      }
    }
  }
  checkEvidenceRecords(table, evidence, routesByMarker);
  return byMarker;
}

function readJson(filename, label) {
  try {
    return JSON.parse(readFileSync(filename, 'utf8'));
  } catch (error) {
    throw new Error('Cannot read the legacy identity ' + label + ' ' + filename + ': ' + error.message);
  }
}

function readLegacyIdentities(routesByMarker, files = {}, expectedRule) {
  const { table: tableFile = legacyIdentityTable, evidence: evidenceFile = legacyIdentityEvidence } = files;
  const table = readJson(tableFile, 'table');
  if (expectedRule !== undefined && table.content_rule !== expectedRule) {
    throw new Error('Legacy identity table was recorded for content rule ' + table.content_rule + ', not ' + expectedRule);
  }
  return parseLegacyIdentities(table, routesByMarker, readJson(evidenceFile, 'evidence'));
}

// The release ID to publish for one marker: its legacy identity on a table hit, otherwise the content digest.
function publishedIdentity(legacyIdentities, marker, contentDigest) {
  if (!digestPattern.test(contentDigest || '')) throw new Error('Invalid content digest for ' + marker);
  const legacy = legacyIdentities.get(marker)?.get(contentDigest);
  return legacy === undefined
    ? { release_id: contentDigest, content_digest: contentDigest, legacy: false }
    : { release_id: legacy, content_digest: contentDigest, legacy: true };
}

module.exports = { legacyIdentityEvidence, legacyIdentityTable, parseLegacyIdentities, publishedIdentity, readLegacyIdentities };
