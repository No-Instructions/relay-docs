// Computes the content fingerprint that a docs page's review identity follows.
//
// Preview-only review chrome is excluded from the fingerprint, and nothing else is:
//   1. the one inline <script data-baseline-review-bridge> loader element on each registered page;
//   2. the script files that loader loads: assets/js/review-page-bridge*.js and assets/js/review-clip-notes*.js.
// Every other byte of the page and of its local assets counts.
//
// previousRulePageAssets keeps the rule used before the cutover, which hashed the whole page
// including the loader. It exists only so legacy-identity evidence can be reproduced.
const { createHash } = require('node:crypto');
const { readFileSync, readdirSync } = require('node:fs');
const { dirname, join, posix } = require('node:path');
const { load } = require('cheerio');
const { srcsetUrls } = require('../validate-site');

const localOrigin = 'http://127.0.0.1:8791';
const themeIcons = ['assets/favicon-dark.svg', 'assets/favicon-light.svg'];
const primaryRoutes = ['/', '/comments/'];
const primaryMarker = 'docs.txt';
const loaderAttribute = 'data-baseline-review-bridge';
const contentRule = 'relay-docs-page-content-v2';
const previewOnlyAssetPattern = /^assets\/js\/(?:review-page-bridge|review-clip-notes)[^/]*\.js$/;
const referenceSelector = 'script[src], link[href], a[href^="/assets/"], img[src], video[src], video[poster], source[src], iframe[src], [srcset]';
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

function isPreviewOnlyAsset(path) {
  return previewOnlyAssetPattern.test(path);
}

function localFile(reference, relativeTo) {
  const url = new URL(reference, new URL(relativeTo, localOrigin));
  if (url.origin !== localOrigin || reference.startsWith('#')) return null;
  return decodeURIComponent(url.pathname).slice(1);
}

function pageFile(route) {
  return localFile(route + 'index.html', '/');
}

function markerForRoute(route) {
  return primaryRoutes.includes(route) ? primaryMarker : 'docs-' + route.split('/').at(-2) + '.txt';
}

function readPageHtml(build, route) {
  const raw = readFileSync(join(build, pageFile(route)));
  const html = raw.toString('utf8');
  if (!Buffer.from(html, 'utf8').equals(raw)) throw new Error('Page is not valid UTF-8: ' + route);
  return html;
}

// Returns the exact source range of the one preview loader element, or throws naming the route.
function previewLoaderRange(html, route) {
  const $ = load(html, { sourceCodeLocationInfo: true });
  const loaders = $('[' + loaderAttribute + ']');
  if (loaders.length !== 1) {
    throw new Error('Expected exactly one Baseline preview bridge on ' + route + ', found ' + loaders.length);
  }
  const loader = loaders[0];
  if (loader.tagName !== 'script' || $(loader).attr('src') !== undefined) {
    throw new Error('The Baseline preview bridge on ' + route + ' must be an inline script element');
  }
  const location = loader.sourceCodeLocation;
  if (!location || !location.startTag || !location.endTag) {
    throw new Error('The Baseline preview bridge on ' + route + ' has no complete source range');
  }
  const { startOffset: start, endOffset: end } = location;
  const source = html.slice(start, end);
  if (!/^<script[\s>]/i.test(source) || !/<\/script\s*>$/i.test(source)) {
    throw new Error('The Baseline preview bridge source range on ' + route + ' is not one script element');
  }
  return { start, end };
}

// The page HTML with the preview loader element cut out, byte for byte otherwise.
function stripPreviewLoader(html, route) {
  const { start, end } = previewLoaderRange(html, route);
  const content = html.slice(0, start) + html.slice(end);
  if (content.includes(loaderAttribute)) {
    throw new Error('Page content outside the Baseline preview bridge mentions ' + loaderAttribute + ' on ' + route);
  }
  return content;
}

function addAssetDirectory(build, directory, assets) {
  for (const entry of readdirSync(join(build, directory), { withFileTypes: true })) {
    const path = posix.join(directory, entry.name);
    if (entry.isDirectory()) addAssetDirectory(build, path, assets);
    else if (entry.isFile()) assets.add(path);
  }
}

function collectAssets(build, route, html, selector, attributes) {
  const page = pageFile(route);
  const $ = load(html);
  const assets = new Set([page, ...themeIcons]);
  for (const element of $(selector)) {
    const node = $(element);
    const refs = attributes.map(attribute => node.attr(attribute));
    refs.push(...srcsetUrls(node.attr('srcset') || ''));
    for (const reference of refs) {
      const path = reference && localFile(reference, route);
      if (path) assets.add(path);
    }
  }

  for (const frame of $('iframe[src], iframe[data-clip-src], iframe[data-clip-desktop][data-clip-phone]')) {
    for (const attribute of ['src', 'data-clip-src', 'data-clip-desktop', 'data-clip-phone']) {
      const reference = $(frame).attr(attribute);
      const path = reference && localFile(reference, route);
      if (path?.startsWith('assets/') && path.endsWith('/index.html')) {
        addAssetDirectory(build, dirname(path), assets);
      }
    }
  }

  for (const path of assets) {
    if (!path.endsWith('.css')) continue;
    const css = readFileSync(join(build, path), 'utf8');
    for (const [, reference] of css.matchAll(/url\(\s*["']?([^"'\s)]+)["']?\s*\)/g)) {
      const asset = localFile(reference, '/' + path);
      if (asset) assets.add(asset);
    }
  }
  return assets;
}

// Current rule. Returns the sorted asset paths and the loader-free page content to hash.
function pageContent(build, route) {
  const content = stripPreviewLoader(readPageHtml(build, route), route);
  const assets = collectAssets(build, route, content, referenceSelector, ['src', 'href', 'poster']);
  for (const path of assets) {
    if (isPreviewOnlyAsset(path)) {
      throw new Error('Preview-only script ' + path + ' is referenced outside the Baseline preview bridge on ' + route);
    }
  }
  return { page: pageFile(route), content, assets: [...assets].sort() };
}

// Rule before the cutover: the whole page, loader included, plus the loader's declared bridge file.
function previousRulePageAssets(build, route) {
  const html = readFileSync(join(build, pageFile(route)), 'utf8');
  if (load(html)('[' + loaderAttribute + ']').length !== 1) {
    throw new Error('Expected a Baseline preview bridge on ' + route);
  }
  return [...collectAssets(
    build, route, html, referenceSelector + ', [' + loaderAttribute + ']', ['src', 'href', 'poster', loaderAttribute],
  )].sort();
}

function markerRoutes(routes) {
  const byMarker = new Map();
  for (const route of routes) {
    const marker = markerForRoute(route);
    if (marker !== primaryMarker && byMarker.has(marker)) throw new Error('Two routes share the Docs marker ' + marker);
    byMarker.set(marker, [...(byMarker.get(marker) || []), route]);
  }
  for (const route of primaryRoutes) {
    if (!routes.includes(route)) throw new Error('Registered routes must include ' + route);
  }
  return byMarker;
}

// Content digests under the current rule, per page and per release marker.
function contentDigests(build, routes) {
  const pages = new Map();
  const failures = [];
  for (const route of routes) {
    try {
      pages.set(route, pageContent(build, route));
    } catch (error) {
      failures.push(route + ': ' + error.message);
    }
  }
  if (failures.length) throw new Error('Cannot fingerprint ' + failures.length + ' Docs page(s):\n' + failures.join('\n'));
  const fileHashes = new Map();
  const pageHashes = new Map([...pages.values()].map(({ page, content }) => [page, sha256(content)]));
  const hashOf = path => {
    if (pageHashes.has(path)) return pageHashes.get(path);
    if (!fileHashes.has(path)) fileHashes.set(path, sha256(readFileSync(join(build, path))));
    return fileHashes.get(path);
  };
  const digest = paths => sha256(JSON.stringify([contentRule, paths.map(path => [path, hashOf(path)])]));
  const union = selected => [...new Set(selected.flatMap(route => pages.get(route).assets))].sort();
  const pageDigests = Object.fromEntries(routes.map(route => [
    route, { sha256: digest(pages.get(route).assets), files: pages.get(route).assets.length },
  ]));
  const markerDigests = Object.fromEntries([...markerRoutes(routes)].map(([marker, selected]) => [
    marker, digest(union(selected)),
  ]));
  return { pageDigests, markerDigests, files: union(routes).length };
}

// Digests under the rule before the cutover, for legacy-identity evidence only.
function previousRuleDigests(build, routes) {
  const assetsByRoute = new Map(routes.map(route => [route, previousRulePageAssets(build, route)]));
  const hashes = new Map();
  const hashOf = path => {
    if (!hashes.has(path)) hashes.set(path, sha256(readFileSync(join(build, path))));
    return hashes.get(path);
  };
  const digest = paths => sha256(JSON.stringify(paths.map(path => [path, hashOf(path)])));
  const union = selected => [...new Set(selected.flatMap(route => assetsByRoute.get(route)))].sort();
  return Object.fromEntries([...markerRoutes(routes)].map(([marker, selected]) => [marker, digest(union(selected))]));
}

module.exports = {
  contentDigests, contentRule, isPreviewOnlyAsset, loaderAttribute, markerForRoute, markerRoutes, pageContent, pageFile,
  previewLoaderRange, previousRuleDigests, primaryMarker, primaryRoutes, readPageHtml, sha256, stripPreviewLoader,
};
