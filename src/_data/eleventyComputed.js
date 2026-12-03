const { previewDrafts, draftProducts } = require('../../products');
module.exports = {
  permalink: data => {
    const route = data.page.filePathStem + '/';
    const previewProduct = draftProducts.some(product => route === product.landingUrl ||
      [product.urlPrefix, ...(product.additionalUrlPrefixes || [])].some(prefix => prefix && route.startsWith(prefix)));
    return previewDrafts && data.draft === true && (previewProduct || data.previewRoute === true) ? route : data.permalink;
  },
};
