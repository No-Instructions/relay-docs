const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');
const anchor = require('markdown-it-anchor');
const pluginTOC = require('eleventy-plugin-nesting-toc');
const Toc = require('eleventy-plugin-nesting-toc/toc');

const { decorateExternalLinks } = require('./external-links');
const { makeScrollRegionsAccessible } = require('./scroll-regions');
const { productForUrl, versionForUrl, versionPageUrl, canonicalPageUrl, productOgSlug, previewBuild, previewDrafts, privateAssetDirectories } = require('./products');

const firstPartyNavHosts = new Set([
  'relay.md', 'docs.relay.md', 'console.relay.md', 'system3.md', 'observatory.md',
]);

module.exports = function (eleventyConfig) {
  eleventyConfig.addFilter('outsidePrimaryNav', href => {
    const url = new URL(href, 'https://docs.relay.md');
    return ['http:', 'https:'].includes(url.protocol) &&
      !firstPartyNavHosts.has(url.hostname.replace(/^www\./, ''));
  });
  eleventyConfig.addFilter('productForUrl', productForUrl);
  eleventyConfig.addFilter('versionForUrl', versionForUrl);
  eleventyConfig.addFilter('versionPageUrl', versionPageUrl);
  eleventyConfig.addFilter('canonicalPageUrl', canonicalPageUrl);
  eleventyConfig.addFilter('productOgSlug', productOgSlug);
  eleventyConfig.addGlobalData('docsPreview', previewBuild);
  eleventyConfig.addGlobalData('docsPreviewDrafts', previewDrafts);
  eleventyConfig.addWatchTarget('./docs-products.json');
  eleventyConfig.addTransform('external-doc-links', function (html) {
    if (!this.page.outputPath || !this.page.outputPath.endsWith('.html')) return html;
    return decorateExternalLinks(html, { previewOrigin: process.env.DOCS_PREVIEW_ORIGIN });
  });
  eleventyConfig.addTransform('keyboard-scroll-regions', function (html) {
    if (!this.page.outputPath || !this.page.outputPath.endsWith('.html')) return html;
    return makeScrollRegionsAccessible(html);
  });
  eleventyConfig.addTransform('clip-surfaces', function (html) {
    if (!this.page.outputPath || !this.page.outputPath.endsWith('.html')) return html;
    return require('./clip-surfaces').wrapClips(html, this.page.url);
  });
  eleventyConfig.addTransform('working-comments', function (html) {
    if (!this.page.outputPath || !this.page.outputPath.endsWith('.html')) return html;
    return require('./validate-site').stripWorkingComments(html);
  });
  eleventyConfig.addGlobalData('stylesVersion', () =>
    createHash('sha256').update(readFileSync('styles.css')).digest('hex').slice(0, 12)
  );
  // Embedded demos are static assets. Copy their HTML without rendering it as a docs page.
  eleventyConfig.ignores.add('src/assets/**');
  const passthroughIgnores = [...privateAssetDirectories];
  if (!previewBuild) passthroughIgnores.push('js/review-page-bridge.js', 'js/review-page-bridge-v3.js', 'js/review-clip-notes-v3.js');
  eleventyConfig.addPassthroughCopy({ 'src/assets': 'assets' }, {
    filter: relativePath => !passthroughIgnores.some(
      assetPath => relativePath === assetPath || relativePath.startsWith(assetPath + '/')
    ),
  });
  eleventyConfig.addPassthroughCopy({ 'src/robots.txt': 'robots.txt' });
  eleventyConfig.addPassthroughCopy({ 'styles.css': 'styles.css' });
  eleventyConfig.addPassthroughCopy({ 'favicon.ico': 'favicon.ico' });
  eleventyConfig.addPassthroughCopy({ 'favicon-32x32.png': 'favicon-32x32.png' });
  eleventyConfig.addPassthroughCopy({ 'favicon-16x16.png': 'favicon-16x16.png' });

  eleventyConfig.addWatchTarget('./site-config.js');
  eleventyConfig.addWatchTarget('./styles.css');
  eleventyConfig.addWatchTarget('./docs-nav.json');
  eleventyConfig.addWatchTarget('./src/assets/js/');

  // Heading IDs for in-page anchor links and the TOC walker.
  // markdown-it-anchor skips elements that already have an `id`, so the
  // manual <h2 id="..."> anchors in guides/install-relay-beta.md survive.
  eleventyConfig.amendLibrary('md', (md) =>
    md.use(anchor, {
      level: [2, 3, 4],
      permalink: false,
      slugify: (s) =>
        s
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, ''),
    })
  );

  // Nested TOC for the right-rail outline. The plugin emits
  // <div class="toc"><ol>...</ol></div>. The doc.njk template wraps it
  // in <nav aria-label="On this page" class="toc-nav"> so the ARIA
  // landmark gets a stable name — the plugin does not support
  // wrapperLabel, so the template owns the landmark.
  eleventyConfig.addPlugin(pluginTOC, {
    tags: ['h2', 'h3', 'h4'],
    wrapper: 'div',
    wrapperClass: 'toc',
    headingText: '',
  });

  // tocEntryCount: count of total entries in the parsed TOC tree —
  // top-level entries plus all nested children. Used by doc.njk to gate
  // rendering: < 2 total entries → suppress the rail + disclosure and
  // set body.no-toc.
  //
  // Reuses the plugin's own Toc parser. Counting total (not just
  // top-level) means a page with 1 H2 + many H3 children — e.g.
  // guides/obsidian-for-work, 1 H2 + 11 H3 — gets the rail it deserves
  // rather than being suppressed because top-level count is 1.
  function countAllTocNodes(item) {
    return item.children.reduce(
      (sum, child) => sum + 1 + countAllTocNodes(child),
      0
    );
  }
  eleventyConfig.addFilter('tocEntryCount', (content) => {
    if (!content || typeof content !== 'string') return 0;
    const t = new Toc(content, { tags: ['h2', 'h3', 'h4'] });
    return countAllTocNodes(t.get());
  });

  // Section index cards read each page's own title and description, so a
  // card says what the page itself says in search results and link previews.
  eleventyConfig.addFilter('pageAtPath', (pages, path) =>
    pages.find((page) => page.url === `/${path}/`)
  );

  // schema.org BreadcrumbList entries, so search results can show the trail.
  eleventyConfig.addFilter('breadcrumbListItems', (trail, origin) =>
    trail.map((crumb, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: crumb.title,
      item: origin + crumb.url,
    }))
  );

  return {
    dir: {
      input: 'src',
      includes: '_includes',
      data: '_data',
      output: '_site',
    },
    htmlTemplateEngine: false,
    markdownTemplateEngine: 'njk',
    templateFormats: ['njk', 'md', 'html'],
  };
};
