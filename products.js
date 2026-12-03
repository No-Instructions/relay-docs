const catalog = require('./docs-products.json');
const draftProducts = catalog.filter(p => p.draft);
const previewDrafts = process.env.DOCS_PREVIEW_DRAFTS === '1';
const previewSoon = process.env.DOCS_PREVIEW_SOON === '1';
const previewBuild = previewDrafts || previewSoon;
const privateAssetDirectories = catalog.filter(p => p.draft && !previewDrafts).flatMap(p => [p.assetsDirectory, ...(p.additionalAssetDirectories || [])]).filter(Boolean);
function getProducts(source = catalog, flags = { previewSoon, previewDrafts }) {
  return source.filter(p => (p.visible || flags.previewSoon) && (!p.draft || flags.previewDrafts)).map(p => ({
    ...p, id: p.slug, homePath: p.landingUrl, version: p.versions[0]?.label,
    nav: p.navFile ? structuredClone(require('./' + p.navFile).groups) : structuredClone(p.nav),
  }));
}
const products = getProducts();
function productForUrl(url = '/') {
  if (typeof url !== 'string' || url === '/') return null;
  let match = null;
  let longest = 0;
  for (const product of products) {
    for (const prefix of [product.urlPrefix, ...(product.additionalUrlPrefixes || [])]) {
      if (prefix && prefix.length > longest && url.startsWith(prefix)) {
        match = product;
        longest = prefix.length;
      }
    }
  }
  return match;
}
function versionForUrl(product, url) {
  return product.versions.filter(v => typeof url === 'string' &&
    (url === v.url || (v.urlPrefix && url.startsWith(v.urlPrefix))))
    .sort((a, b) => (b.urlPrefix || b.url).length - (a.urlPrefix || a.url).length)[0]
    || product.versions[0];
}
function versionPageUrl(product, targetVersion, pageUrl) {
  const current = versionForUrl(product, pageUrl);
  if (!current.urlPrefix || !targetVersion.urlPrefix || typeof pageUrl !== 'string' || !pageUrl.startsWith(current.urlPrefix)) return targetVersion.url;
  if (!product.nav) return targetVersion.url;
  const target = targetVersion.urlPrefix + pageUrl.slice(current.urlPrefix.length);
  const groups = targetVersion.navFile ? require('./' + targetVersion.navFile).groups : product.nav;
  const pages = groups.flatMap(group => [group, ...group.pages.flatMap(item => [item, ...(item.children || [])])]);
  return pages.some(page => '/' + page.path + '/' === target) ? target : targetVersion.url;
}
// Search engines should send people to the current docs. An archived page that still exists in the
// current version names that current page as canonical; an archived page with no current equivalent
// names itself. Current pages name themselves. (Same approach as Python, Django and Read the Docs.)
function canonicalPageUrl(url) {
  const product = productForUrl(url);
  if (!product || !product.versions || product.versions.length < 2) return url;
  const current = product.versions[0];
  const version = versionForUrl(product, url);
  if (!version || version === current || !version.urlPrefix || !current.urlPrefix) return url;
  const equivalent = current.urlPrefix + url.slice(version.urlPrefix.length);
  return versionPageUrl(product, current, url) === equivalent ? equivalent : url;
}
function productOgSlug(slug, url) {
  const product = productForUrl(url);
  if (!product) return slug;
  if (product.urlPrefix === '/') {
    const version = versionForUrl(product, url);
    return version === product.versions[0] ? slug : `${product.slug}-${version.label}-${slug}`;
  }
  return url === (versionForUrl(product, url)?.url || product.landingUrl) ? product.slug : product.slug + '-' + slug;
}
function getNavigation() {
  const groups = [];
  for (const product of products) {
    groups.push(...product.nav.map(group => ({ ...group, productId: product.slug })));
    for (const version of product.versions.filter(version => version.navFile)) {
      const archive = require('./' + version.navFile);
      groups.push(...archive.groups.map(group => ({ ...group, productId: product.slug, version: version.label })));
    }
  }
  return { groups };
}
module.exports = { draftProducts, getProducts, products, productForUrl, getNavigation, versionForUrl, versionPageUrl, canonicalPageUrl, productOgSlug, previewDrafts, previewBuild, privateAssetDirectories };
