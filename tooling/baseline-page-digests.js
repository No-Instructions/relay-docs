// DOCS_PREVIEW_DRAFTS=1 npm run build also publishes when .baseline-preview.local.json
// supplies an absolute releaseFile. Running this script alone prints the current IDs and compares
// them with the published markers. Either way a marker's identity moves only when the caller
// names it: --advance-marker=docs-<guide-slug>.txt. See tooling/baseline-preview.md.
const { execFileSync } = require('node:child_process');
const { lstatSync, readFileSync } = require('node:fs');
const { isAbsolute, join, resolve } = require('node:path');
const pagePaths = require('../src/_data/baselineReviewRoutes.json');
const {
  buildPublicationTargets, publishBaselineDocs, publicationOptions, requireKnownMarkers, withSelectedRepairLock,
} = require('./baseline-publication');
const { contentDigests, contentRule, markerForRoute, markerRoutes, primaryMarker, primaryRoutes } = require('./baseline-page-fingerprint');
const { publishedIdentity, readLegacyIdentities } = require('./baseline-legacy-identities');

const project = join(__dirname, '..');

function configuredReleaseFiles() {
  const config = join(project, '.baseline-preview.local.json');
  try {
    const { releaseFile, existingReleaseFiles = [], publicationModuleRoot, publicationPython } = JSON.parse(readFileSync(config, 'utf8'));
    if (typeof releaseFile !== 'string' || !isAbsolute(releaseFile)) {
      throw new Error('Set releaseFile to an absolute path in .baseline-preview.local.json');
    }
    if (!Array.isArray(existingReleaseFiles) || !existingReleaseFiles.every(
      path => typeof path === 'string' && isAbsolute(path)
    )) {
      throw new Error('Set existingReleaseFiles to an array of absolute paths in .baseline-preview.local.json');
    }
    return {
      releaseFile, existingReleaseFiles: [...new Set(existingReleaseFiles)].filter(path => path !== releaseFile),
      publicationModuleRoot, publicationPython,
    };
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return null;
  }
}

function existingFile(path) {
  try {
    if (!lstatSync(path).isFile()) throw new Error('Expected a release marker file at ' + path);
    return true;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return false;
  }
}

// Computes the identity of every marker and then publishes, compares or only prints.
//
//   --postbuild or --repair-marker=  publish through Baseline (draft builds with a local configuration);
//   --prebuild                       the build's check of its staged output, before that output replaces
//                                    the served one: compares exactly as --postbuild would decide, on the
//                                    same builds, and writes nothing;
//   no publication argument          compare with the published markers and write nothing;
//   no local configuration           print only, because there is nothing published to compare with.
//
// In every mode a registered marker whose identity would move stops the run with a non-zero exit
// unless it is named with --advance-marker= (or is the marker selected for repair).
function run(argv, overrides = {}) {
  const context = {
    env: process.env,
    project,
    routes: pagePaths,
    legacyIdentityFiles: undefined,
    configuration: configuredReleaseFiles,
    validate: () => execFileSync(process.execPath, ['validate-site.js'], { cwd: project, stdio: 'inherit' }),
    publish: publishBaselineDocs,
    lock: withSelectedRepairLock,
    print: line => console.log(line),
    warn: line => console.error(line),
    ...overrides,
  };
  const { env, routes } = context;
  const options = publicationOptions(argv);
  const unchangedOnly = env.DOCS_BASELINE_REQUIRE_UNCHANGED;
  if (unchangedOnly !== undefined && unchangedOnly !== '' && unchangedOnly !== '1') {
    throw new Error('DOCS_BASELINE_REQUIRE_UNCHANGED must be 1 or unset, not ' + JSON.stringify(unchangedOnly));
  }
  if (unchangedOnly === '1') {
    if (options.command) throw new Error('Explicit publication is incompatible with DOCS_BASELINE_REQUIRE_UNCHANGED=1');
    if (options.advance.length) throw new Error('--advance-marker is incompatible with DOCS_BASELINE_REQUIRE_UNCHANGED=1');
    options.requireUnchanged = true;
  }
  const byMarker = markerRoutes(routes);
  requireKnownMarkers(options.advance, [...byMarker.keys()], '--advance-marker');
  requireKnownMarkers(options.selected, [...byMarker.keys()], '--repair-marker');
  if (options.checkArguments) return null;

  const publishing = options.postbuild || options.selected.length > 0;
  // --prebuild runs on exactly the builds that --postbuild publishes for, so it is skipped or
  // rejected under the same conditions.
  const building = publishing || options.prebuild;
  if (building && env.DOCS_PREVIEW_DRAFTS !== '1') {
    if (options.selected.length) throw new Error('Selected marker repair requires DOCS_PREVIEW_DRAFTS=1');
    if (options.advance.length) throw new Error('--advance-marker requires DOCS_PREVIEW_DRAFTS=1');
    return null;
  }
  const release = context.configuration();
  if (options.selected.length && !release) throw new Error('Selected marker repair requires a Baseline publication configuration');
  if (building && !release) {
    if (options.advance.length) throw new Error('--advance-marker requires a Baseline publication configuration');
    return null;
  }
  const work = () => identitiesAndPublication(context, options, release, publishing);
  return options.selected.length ? context.lock(context.project, work) : work();
}

function identitiesAndPublication(context, options, release, publishing) {
  const { routes } = context;
  if (publishing) context.validate();

  // The review identity follows page content with preview-only review chrome left out. Content
  // that was published before that rule keeps the release ID it was published under.
  const build = options.site ? resolve(options.site) : join(context.project, '_site');
  const content = contentDigests(build, routes);
  const legacyIdentities = readLegacyIdentities(markerRoutes(routes), context.legacyIdentityFiles, contentRule);
  const identities = Object.fromEntries(Object.entries(content.markerDigests).map(([marker, digest]) => [
    marker, publishedIdentity(legacyIdentities, marker, digest),
  ]));
  const releaseId = identities[primaryMarker].release_id;
  const pageDigests = Object.fromEntries(routes.map(route => [route, primaryRoutes.includes(route)
    ? content.pageDigests[route]
    : { sha256: identities[markerForRoute(route)].release_id, files: content.pageDigests[route].files }]));
  const guideMarkers = Object.fromEntries(routes.filter(route => !primaryRoutes.includes(route)).map(route => [
    markerForRoute(route), identities[markerForRoute(route)].release_id,
  ]));
  const output = {
    release_id: releaseId, routes, files: content.files, page_digests: pageDigests, guide_markers: guideMarkers,
    content_rule: contentRule, identities,
  };
  context.print(JSON.stringify(output));
  if (!release) {
    context.warn('No Baseline publication configuration here, so these identities were not compared with any published marker.');
    return { output, publication: null };
  }
  const { releaseFile, existingReleaseFiles } = release;
  const targets = buildPublicationTargets({
    releaseFiles: [releaseFile, ...existingReleaseFiles.filter(existingFile)],
    releaseId, pageDigests, guideMarkers, selected: options.selected, command: options.command,
  });
  // Without a publication argument this only compares: the publisher plans, refuses a marker that
  // would move unless it is named, and writes nothing.
  const publication = context.publish({
    ...release, targets, selected: options.selected.length > 0, requireUnchanged: options.requireUnchanged,
    advance: options.advance, checkOnly: !publishing,
  });
  context.print(JSON.stringify({ [publishing ? 'baseline_publication' : 'baseline_comparison']: publication }));
  return { output, publication };
}

if (require.main === module) {
  try {
    run(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { run };
