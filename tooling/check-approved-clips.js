const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const { readFileSync, readdirSync, realpathSync } = require('node:fs');
const { basename, dirname, isAbsolute, join, posix } = require('node:path');
const { load } = require('cheerio');

const responsiveLoader = '/assets/js/responsive-clips.js';
const mediaSelector = '.doc-content iframe, .doc-content video';
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const fullHash = /^[a-f0-9]{64}$/;
const rulingHash = /^(?:[a-f0-9]{8}|[a-f0-9]{64})$/;
const outputOrigin = 'https://docs.relay.md';
const reviewOrigin = 'http://127.0.0.1:8791';
const retainedDocsDesktop = [{
  route: '/comments/comment-on-a-note/',
  scene: 'docs-callout-comment',
  hash: '913c27c0105f10368a190040b76281fa77f9d092f39dca3890e8c9549803b11e',
  size: { width: 720, height: 340 },
}];

function localAssetPath(reference) {
  if (typeof reference !== 'string' || !reference.startsWith('/assets/')) {
    throw new Error('expected a local /assets/ URL, got ' + String(reference));
  }
  const url = new URL(reference, outputOrigin);
  const pathname = decodeURIComponent(url.pathname);
  if (!pathname.startsWith('/assets/') || pathname.split('/').some(segment => segment === '..' || segment === '.')) {
    throw new Error('invalid local asset path ' + reference);
  }
  return pathname.slice(1);
}

function bundleFiles(directory, prefix = '') {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const filename = posix.join(prefix, entry.name);
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return bundleFiles(path, filename);
    if (entry.isFile()) return [[filename, sha256(readFileSync(path))]];
    throw new Error('unexpected non-file asset ' + path);
  });
}

function bundleHashes(directory) {
  return new Map(bundleFiles(directory));
}

function bundleDigest(directory) {
  return sha256(JSON.stringify([...bundleHashes(directory)].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)));
}

function currentVariant(item, layout, { allowReview = false, getBoundCarry } = {}) {
  const verifyCarry = allowReview ? undefined : getBoundCarry?.(item.scene_id, layout);
  const phone = layout === 'phone';
  const hash = phone ? item.phone_build_hash : item.build_hash;
  const missingFinal = 'current manifest ' + layout + ' is missing a final ruling tied to its exact build';
  if (!fullHash.test(hash)) throw new Error(missingFinal);
  if (verifyCarry) {
    if (verifyCarry(hash) !== true) throw new Error(missingFinal);
  } else if (!allowReview) {
    const record = phone ? item.phone_ruling : item.ruling_record;
    const approvedHash = phone ? (record?.indexSha256 || record?.build) : (record?.indexSha256 || record?.indexHash);
    const isFinal = phone ? record?.decision === 'final' : item.final === true && item.ruling === 'final';
    if (!isFinal || !rulingHash.test(approvedHash) || !hash.startsWith(approvedHash)) throw new Error(missingFinal);
  }
  if (!isAbsolute(item.export_path || '')) throw new Error('current manifest has no canonical export directory');
  const exportUrl = new URL(phone ? item.phone_export_url : item.export_url);
  const exportName = basename(dirname(exportUrl.pathname));
  if (!exportName || basename(exportUrl.pathname) !== 'index.html') {
    throw new Error('current manifest has no canonical ' + layout + ' index URL');
  }
  if (!phone && basename(item.export_path) !== exportName) throw new Error('desktop manifest path and URL disagree');
  const directory = phone ? join(dirname(item.export_path), exportName) : item.export_path;
  return { hash, directory };
}

function draftDesktopVariant(item, policy, { ledger, reviewPages, retainedFinals }, route) {
  if (!policy.reason || !fullHash.test(policy.buildSha256) || policy.route !== route) throw new Error('invalid draft desktop policy or route');
  const rows = ledger?.scenes?.filter(row => row.id === item.scene_id) || [];
  if (rows.length !== 1) throw new Error('draft desktop policy needs one authoritative ledger scene');
  const [row] = rows;
  const hash = policy.buildSha256;
  if (policy.kind === 'retained-final') {
    const scope = retainedFinals.find(scope => scope.route === route && scope.scene === item.scene_id && scope.hash === hash);
    if (!scope) throw new Error('retained desktop Final is not scoped to this Docs route and exact build');
    const approvals = (row.finalHistory || []).filter(record =>
      (record.indexSha256 !== undefined ? record.indexSha256 === hash : record.indexHash === hash.slice(0, 8)) &&
      record.decisionAt);
    const [approval] = approvals;
    const exact = (row.candidates || []).filter(candidate =>
      candidate.indexSha256 === hash && candidate.build === approval?.build);
    if (approvals.length !== 1 || exact.length !== 1 || !isAbsolute(item.export_path || '') ||
        !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(approval.build)) {
      throw new Error('retained desktop export has no exact Final history in the ledger');
    }
    return { hash, directory: join(dirname(item.export_path), approval.build), size: scope.size };
  }
  if (policy.kind === 'linked-review-candidate') {
    const noteMatches = ask => ask.action === 'approve_fix' && ask.layout === 'desktop' &&
      ask.variant_id === null && ask.build_hash === hash && ask.target_note_id === policy.targetNoteId;
    const sourcePages = reviewPages.filter(page => page.scene_id === policy.sourceScene);
    const expectedUrl = reviewOrigin + route + '?baseline_review=1';
    if (sourcePages.length !== 1 || sourcePages[0].page_review?.url !== expectedUrl ||
        sourcePages[0].export_url !== expectedUrl) {
      throw new Error('linked review candidate source scene does not own this Docs route');
    }
    const requests = (row.linkedPageRequests || []).filter(request => request.source_scene_id === policy.sourceScene &&
      request.note_id === policy.targetNoteId && request.layout === 'desktop' && request.variant_id === null);
    const [linked] = requests;
    if (item.build_hash !== hash || row.candidate?.indexSha256 !== hash ||
        !/^[a-f0-9]{16}$/.test(policy.targetNoteId) || requests.length !== 1 ||
        linked.state === 'canceled' || linked.canceled === true || linked.replacement_build_hash !== hash ||
        !(item.review_asks || []).some(noteMatches) || !(row.review_asks || []).some(noteMatches)) {
      throw new Error('desktop review candidate has no exact, current linked approval request');
    }
    return currentVariant(item, 'desktop', { allowReview: true });
  }
  throw new Error('unrecognized draft desktop policy');
}

function validateApprovedClips({ siteDirectory, manifest, placements, ledger, reviewPages = [], retainedFinals = retainedDocsDesktop, getBoundCarry }) {
  if (!Array.isArray(manifest.items) || !manifest.items.length) throw new Error('approved clip manifest has no scene records');
  const scenes = new Map();
  for (const scene of manifest.items) {
    if (!scene.scene_id || scenes.has(scene.scene_id)) throw new Error('invalid or duplicate scene in approved clip manifest');
    scenes.set(scene.scene_id, scene);
  }
  const errors = [];
  const checkedRoutes = new Set();
  const bundles = new Map();
  function cachedBundle(directory) {
    if (!bundles.has(directory)) bundles.set(directory, bundleHashes(directory));
    return bundles.get(directory);
  }

  function validateVariant(node, slot, layout, route) {
    const scene = scenes.get(slot.scene);
    if (!scene) throw new Error('unrecognized current manifest scene ' + slot.scene);
    const variant = layout === 'desktop' && slot.draftDesktop
      ? draftDesktopVariant(scene, slot.draftDesktop, { ledger, reviewPages, retainedFinals }, route)
      : currentVariant(scene, layout, { getBoundCarry });
    const reference = node.attr('data-clip-' + layout);
    if (!reference) throw new Error('missing ' + layout + ' variant');
    const { width, height } = variant.size || (layout === 'phone' ? scene.phone_slot : null) || scene.slots?.[layout] || {};
    if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width <= 0 || height <= 0) {
      throw new Error('current manifest ' + layout + ' slot has no positive dimensions');
    }
    const ratioKey = '--clip-' + layout + '-ratio';
    const ratios = (node.attr('style') || '').split(';').map(declaration => declaration.split(':'))
      .filter(([key]) => key.trim() === ratioKey);
    const fraction = ratios.length === 1 && ratios[0].length === 2 && ratios[0][1].trim().match(/^(\d+)\s*\/\s*(\d+)$/);
    const actualWidth = Number(fraction?.[1]), actualHeight = Number(fraction?.[2]);
    if (!Number.isSafeInteger(actualWidth) || !Number.isSafeInteger(actualHeight) ||
        actualWidth <= 0 || actualHeight <= 0 || BigInt(actualWidth) * BigInt(height) !== BigInt(actualHeight) * BigInt(width)) {
      throw new Error(layout + ' intrinsic ratio must equal ' + width + ' / ' + height);
    }
    const filename = localAssetPath(reference);
    if (!reference.endsWith('/index.html')) throw new Error(layout + ' must reference an unmodified export index');
    const actualPath = join(siteDirectory, filename);
    const deployedHash = sha256(readFileSync(actualPath));
    if (deployedHash !== variant.hash) {
      throw new Error('stale or unrecognized ' + layout + ' build ' + deployedHash + ', expected ' + variant.hash + ' (' + reference + ')');
    }
    const expected = cachedBundle(variant.directory);
    if (expected.get('index.html') !== variant.hash) {
      throw new Error('canonical ' + layout + ' index does not match the manifest SHA-256');
    }
    const deployed = cachedBundle(dirname(actualPath));
    for (const [file, sha] of expected) {
      if (deployed.get(file) !== sha) throw new Error(layout + ' asset SHA-256 mismatch or missing file: ' + file);
    }
    for (const file of deployed.keys()) {
      if (!expected.has(file)) throw new Error('unrecognized ' + layout + ' export asset: ' + file);
    }
  }

  function validateException($, node, slot) {
    if (!slot.reason) throw new Error('legacy exception has no reason');
    const responsive = node.attr('data-clip-desktop') !== undefined || node.attr('data-clip-phone') !== undefined;
    let sources;
    if (slot.variants) {
      if (!node.is('iframe') || !responsive || node.attr('src') || node.attr('data-clip-src') ||
          node.attr('srcdoc') !== undefined || $('script[src="' + responsiveLoader + '"]').length !== 1) {
        throw new Error('expected a responsive iframe and one loader');
      }
      sources = [];
      for (const layout of ['desktop', 'phone']) {
        const reference = node.attr('data-clip-' + layout);
        if (reference !== (slot.variants[layout] || '')) throw new Error(layout + ' clip source changed');
        if (reference) sources.push(reference);
      }
      if (!sources.length) throw new Error('expected at least one pinned clip variant');
    } else {
      if (responsive) throw new Error('legacy exception cannot cover responsive variants');
      sources = [node.attr('data-clip-src') || node.attr('src'), node.attr('poster'),
        ...node.find('source[src]').map((_, child) => $(child).attr('src')).get()].filter(Boolean);
    }
    sources = [...new Set(sources)];
    if (JSON.stringify(sources.sort()) !== JSON.stringify(Object.keys(slot.files).sort())) {
      throw new Error('legacy media sources changed');
    }
    for (const [reference, expected] of Object.entries(slot.files)) {
      const filename = join(siteDirectory, localAssetPath(reference));
      const sha = node.is('iframe') ? bundleDigest(dirname(filename)) : sha256(readFileSync(filename));
      if (sha !== expected) throw new Error('legacy asset SHA-256 mismatch: ' + reference);
    }
    for (const [reference, expected] of Object.entries(slot.dependencies || {})) {
      const present = $('script[src], link[href]').toArray().some(element =>
        element.attribs.src === reference || element.attribs.href === reference);
      if (!present) throw new Error('legacy page dependency missing: ' + reference);
      const filename = join(siteDirectory, localAssetPath(reference));
      if (sha256(readFileSync(filename)) !== expected) {
        throw new Error('legacy page dependency SHA-256 mismatch: ' + reference);
      }
    }
  }

  function validateDesktopReviewCandidate($, node, slot) {
    const scene = scenes.get(slot.scene);
    if (!scene) throw new Error('unrecognized current manifest scene ' + slot.scene);
    const { buildSha256, bundleSha256, scriptSha256, phone } = slot.desktopReviewCandidate;
    if (!fullHash.test(buildSha256) || scene.build_hash !== buildSha256 ||
        (!phone && (scene.phone_build_hash || scene.phone_export_url))) {
      throw new Error('expected the pinned desktop review build and any registered phone companion');
    }
    const reference = node.attr('data-desktop-review-candidate');
    if (reference !== scene.export_url || !isAbsolute(scene.export_path || '') ||
        reference !== 'http://127.0.0.1:5299/' + basename(scene.export_path) + '/index.html') {
      throw new Error('review candidate must use the canonical local export URL');
    }
    const figure = node.closest('figure[id][hidden]');
    const host = figure.next('script[data-desktop-review-candidate-host]');
    const { width, height } = scene.slots?.desktop || {};
    if (!node.is('iframe') || node.attr('src') !== undefined || node.attr('srcdoc') !== undefined ||
        node.attr('data-clip-desktop') !== undefined || node.attr('data-clip-phone') !== undefined ||
        !figure.length || !host.length || host.attr('data-desktop-review-candidate-host') !== figure.attr('id') ||
        $('[data-desktop-review-candidate-host]').length !== 1 ||
        !fullHash.test(scriptSha256) || sha256(host.text()) !== scriptSha256 ||
        !Number.isSafeInteger(width) || width <= 0 || !Number.isSafeInteger(height) || height <= 0 ||
        node.attr('style') !== 'aspect-ratio: ' + width + ' / ' + height) {
      throw new Error('expected the pinned hidden desktop candidate and its host script');
    }
    if (!fullHash.test(bundleSha256) || node.attr('data-review-bundle-sha256') !== bundleSha256 ||
        cachedBundle(scene.export_path).get('index.html') !== buildSha256 ||
        bundleDigest(scene.export_path) !== bundleSha256) {
      throw new Error('review candidate export bundle does not match its pinned digest');
    }
    const phoneReference = node.attr('data-phone-review-candidate');
    const phoneBundle = node.attr('data-phone-review-bundle-sha256');
    const phoneRatio = node.attr('data-phone-review-ratio');
    if (!phone) {
      if ([phoneReference, phoneBundle, phoneRatio].some(value => value !== undefined)) {
        throw new Error('unregistered review candidate phone companion');
      }
      return;
    }
    const phonePath = new URL(phoneReference);
    const phoneDirectory = basename(dirname(phonePath.pathname));
    const { width: phoneWidth, height: phoneHeight } = scene.phone_slot || scene.slots?.phone || {};
    if (phoneReference !== scene.phone_export_url || !phoneDirectory ||
        phoneReference !== 'http://127.0.0.1:5299/' + phoneDirectory + '/index.html' ||
        !Number.isSafeInteger(phoneWidth) || phoneWidth <= 0 ||
        !Number.isSafeInteger(phoneHeight) || phoneHeight <= 0 ||
        phoneRatio !== phoneWidth + ' / ' + phoneHeight ||
        !fullHash.test(phone.buildSha256) || phone.buildSha256 !== scene.phone_build_hash) {
      throw new Error('expected the pinned phone review build and intrinsic ratio');
    }
    const directory = join(dirname(scene.export_path), phoneDirectory);
    if (!fullHash.test(phone.bundleSha256) || phoneBundle !== phone.bundleSha256 ||
        cachedBundle(directory).get('index.html') !== phone.buildSha256 ||
        bundleDigest(directory) !== phone.bundleSha256) {
      throw new Error('phone review candidate export bundle does not match its pinned digest');
    }
  }

  function checkPage(route, filename, slots) {
    const $ = load(readFileSync(filename));
    const media = $(mediaSelector).toArray();
    if (slots.some(slot => slot.scene && !slot.desktopReviewCandidate)) {
      try {
        if ($('script[src="' + responsiveLoader + '"]').length !== 1) throw new Error('expected one responsive clip loader script');
        if (!readFileSync(join(siteDirectory, localAssetPath(responsiveLoader))).length) {
          throw new Error('responsive clip loader is empty');
        }
      } catch (error) {
        errors.push(route + ' [responsive loader]: ' + error.message);
      }
    }
    const owned = new Set();
    for (const slot of slots) {
      const matches = $(slot.selector).toArray();
      const label = route + ' ' + (slot.scene || slot.selector);
      if (matches.length !== 1 || !media.includes(matches[0])) {
        errors.push(label + ': expected one media slot, found ' + matches.length);
        continue;
      }
      if (owned.has(matches[0])) errors.push(label + ': media slot has multiple registrations');
      owned.add(matches[0]);
      const node = $(matches[0]);
      if (slot.desktopReviewCandidate) {
        try {
          validateDesktopReviewCandidate($, node, slot);
        } catch (error) {
          errors.push(label + ' [desktop review candidate]: ' + error.message);
        }
      } else if (node.attr('data-desktop-review-candidate') !== undefined) {
        errors.push(label + ': desktop review candidate requires an explicit registration');
      } else if (slot.scene) {
        if (!node.is('iframe') || node.attr('src')) errors.push(label + ': expected responsive iframe without a direct src');
        for (const layout of ['desktop', 'phone']) {
          try {
            validateVariant(node, slot, layout, route);
          } catch (error) {
            errors.push(label + ' [' + layout + ']: ' + error.message);
          }
        }
      } else {
        try {
          validateException($, node, slot);
        } catch (error) {
          errors.push(label + ': ' + error.message);
        }
      }
    }
    if ($('[data-desktop-review-candidate-host]').length && !slots.some(slot => slot.desktopReviewCandidate)) {
      errors.push(route + ': unregistered desktop review candidate host');
    }
    for (const element of media.filter(element => !owned.has(element))) {
      const node = $(element);
      errors.push(route + ': unregistered media ' + (node.attr('title') || node.attr('src') || node.attr('data-clip-desktop') || element.name));
    }
  }

  function walk(directory, prefix = '') {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (prefix || entry.name !== 'assets') walk(join(directory, entry.name), posix.join(prefix, entry.name));
      } else if (entry.name === 'index.html') {
        const route = prefix ? '/' + prefix + '/' : '/';
        checkedRoutes.add(route);
        // This dedicated fixture intentionally shows historical exports with alternate borders.
        if (route !== '/demo-surface-review/') checkPage(route, join(directory, entry.name), placements[route] || []);
      }
    }
  }
  walk(siteDirectory);
  for (const route of Object.keys(placements)) {
    if (!checkedRoutes.has(route)) errors.push(route + ': missing rendered page with registered media');
  }
  return errors;
}

function verifyCommittedCarry({ root, python, carry }) {
  const { sceneId, layout, buildSha256, fromBuildSha256, carryId, proofDirectory, operation, candidateDigest } = carry;
  const label = 'committed ' + layout + ' Final carry';
  let result, response;
  try {
    result = spawnSync(python, [
      '-B', '-m', 'relay_growth_model.verify_committed_carry', '--root', root,
      '--scene', sceneId, '--layout', layout, '--build-hash', buildSha256,
      '--carry-id', carryId, '--proof-dir', proofDirectory, '--candidate-digest', candidateDigest,
    ], { cwd: root, encoding: 'utf8', timeout: 15000, maxBuffer: 64 * 1024 });
    if (result.error) throw result.error;
    if (![0, 1, 2].includes(result.status)) {
      throw new Error(result.stderr.trim() || result.signal || 'exit ' + result.status);
    }
    try {
      response = JSON.parse(result.stdout);
    } catch {
      const detail = result.status !== 0 ? result.stderr.trim().split('\n').at(-1) : '';
      throw new Error('invalid JSON response from Review' + (detail ? ' (' + detail + ')' : ''));
    }
    if (result.status !== 0) {
      const status = result.status === 1 ? 'denied' : 'unavailable';
      if (response?.verified !== false || response.status !== status ||
          typeof response.reason !== 'string' || !response.reason) {
        throw new Error('invalid ' + status + ' response from Review');
      }
      if (status === 'unavailable') throw new Error(response.reason);
    } else if (response?.verified !== true || response.scene_id !== sceneId || response.layout !== layout ||
        response.variant_id !== null || response.build_hash !== buildSha256 || response.carry_id !== carryId ||
        response.from_build_hash !== fromBuildSha256 ||
        typeof response.author !== 'string' || !response.author.trim() || response.operation !== operation ||
        response.candidate_digest !== candidateDigest) {
      throw new Error('Review response does not match the configured exact carry');
    }
  } catch (error) {
    throw new Error(label + ' verification unavailable: ' + error.message);
  }
  if (result.status === 1) throw new Error(label + ' denied: ' + response.reason);
  return true;
}

// Each binding arms one base frame. Only Review can authorize the pinned target on an
// armed frame, regardless of the selected manifest's build or legacy ruling fields.
function configuredCarries(config, manifestPath) {
  const { approvedClipCarries = [], publicationModuleRoot: root, publicationPython: python = 'python3' } = config;
  if (!Array.isArray(approvedClipCarries)) throw new Error('invalid approvedClipCarries in .baseline-preview.local.json');
  const bindings = new Map();
  for (const carry of approvedClipCarries) {
    const { sceneId, layout, variantId, buildSha256, fromBuildSha256,
      carryId, proofDirectory, operation, candidateDigest } = carry || {};
    const key = JSON.stringify([sceneId, layout, variantId]);
    if (typeof sceneId !== 'string' || !sceneId || !['desktop', 'phone'].includes(layout) ||
        variantId !== null || typeof buildSha256 !== 'string' || !fullHash.test(buildSha256) ||
        typeof fromBuildSha256 !== 'string' || !fullHash.test(fromBuildSha256) || buildSha256 === fromBuildSha256 ||
        typeof carryId !== 'string' || !carryId ||
        typeof proofDirectory !== 'string' || !isAbsolute(proofDirectory) || !fullHash.test(operation) ||
        typeof candidateDigest !== 'string' || !fullHash.test(candidateDigest) || bindings.has(key)) {
      throw new Error('invalid or duplicate approvedClipCarries binding in .baseline-preview.local.json');
    }
    bindings.set(key, carry);
  }
  return (scene, layout) => {
    const carry = bindings.get(JSON.stringify([scene, layout, null]));
    if (!carry) return undefined;
    try {
      if (typeof root !== 'string' || !isAbsolute(root) || realpathSync(manifestPath) !==
          realpathSync(join(root, 'research/review-queue/animations-manifest.json'))) {
        throw new Error('the selected clip manifest must be the canonical manifest under publicationModuleRoot');
      }
    } catch (error) {
      throw new Error('committed ' + layout + ' Final carry verification unavailable: ' + error.message);
    }
    return hash => {
      if (hash !== carry.buildSha256) {
        throw new Error('committed ' + layout + ' Final carry denied: current build differs from the pinned target');
      }
      return verifyCommittedCarry({ root, python, carry });
    };
  };
}

function main() {
  if (process.env.DOCS_PREVIEW_DRAFTS !== '1') return;
  const project = join(__dirname, '..');
  let config = {};
  try {
    config = JSON.parse(readFileSync(join(project, '.baseline-preview.local.json'), 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  const manifestPath = process.env.DOCS_CLIP_MANIFEST || config.approvedClipManifest;
  if (!isAbsolute(manifestPath || '')) {
    throw new Error('Set DOCS_CLIP_MANIFEST or approvedClipManifest in .baseline-preview.local.json to the absolute current Baseline animation manifest path');
  }
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const placements = require('./approved-clip-placements.json');
  const needsLedger = Object.values(placements).some(slots => slots.some(slot => slot.draftDesktop));
  const ledgerPath = process.env.DOCS_CLIP_LEDGER || config.approvedClipLedger;
  if (needsLedger && !isAbsolute(ledgerPath || '')) {
    throw new Error('Draft desktop policies require an absolute approvedClipLedger or DOCS_CLIP_LEDGER path');
  }
  const ledger = needsLedger ? JSON.parse(readFileSync(ledgerPath, 'utf8')) : null;
  const needsReviewPages = Object.values(placements).some(slots =>
    slots.some(slot => slot.draftDesktop?.kind === 'linked-review-candidate'));
  const reviewPages = needsReviewPages
    ? readFileSync(join(dirname(manifestPath), 'whole-page-review-items.jsonl'), 'utf8')
      .split('\n').filter(line => line.trim()).map(line => JSON.parse(line))
    : [];
  const getBoundCarry = configuredCarries(config, manifestPath);
  const errors = validateApprovedClips({
    siteDirectory: join(project, '_site'), manifest, placements, ledger, reviewPages, getBoundCarry,
  });
  if (errors.length) {
    console.error('Draft clip validation failed:');
    for (const error of errors) console.error('  - ' + error);
    process.exitCode = 1;
  } else {
    console.log('Draft clip validation passed: ' + Object.values(placements).flat().length + ' registered placements.');
  }
}

if (require.main === module) {
  try {
    main();
  } catch (error) {
    console.error('Draft clip validation failed: ' + error.message);
    process.exitCode = 1;
  }
}

module.exports = { validateApprovedClips, bundleDigest };
