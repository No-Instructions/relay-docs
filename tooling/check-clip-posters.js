const { readFileSync, readdirSync } = require('node:fs');
const { join } = require('node:path');
const { load } = require('cheerio');
const { localClipSelector, posterPairs, readPoster } = require('../clip-surfaces');
const { clipInfo, readPosterManifest } = require('./clip-poster-assets');

function checkClipPosters(directory, manifest = readPosterManifest()) {
  const clipInfoCache = new Map();
  const getInfo = (root, reference) => {
    if (!clipInfoCache.has(reference)) clipInfoCache.set(reference, clipInfo(root, reference));
    return clipInfoCache.get(reference);
  };
  const errors = [];
  let placements = 0;
  for (const file of readdirSync(directory, { recursive: true })) {
    if (!file.endsWith('index.html') || file.startsWith('assets/')) continue;
    const route = '/' + file.slice(0, -'index.html'.length);
    const $ = load(readFileSync(join(directory, file)));
    for (const frame of $(localClipSelector)) {
      placements++;
      const node = $(frame);
      const poster = node.parent('.clip-surface[data-clip-poster]');
      for (const [width, reference] of posterPairs(node)) for (const theme of ['light', 'dark']) {
        const attribute = 'data-poster-' + (width === 390 ? 'phone' : 'desktop') + '-' + theme;
        try {
          const entry = manifest[route]?.[reference]?.[width + '-' + theme];
          const bytes = readPoster(directory, reference, entry, theme, getInfo);
          if (!node.is('[data-clip-poster-frame]') || poster.attr(attribute) !== entry.url ||
              !poster.attr('style')?.includes('--' + attribute.slice(5) + ':url(data:image/webp;base64,' + bytes.toString('base64') + ')')) {
            throw new Error('Missing rendered ' + attribute + ' for ' + reference);
          }
        } catch (error) {
          errors.push(route + ' ' + width + ': ' + error.message);
        }
      }
    }
  }
  return { errors, placements };
}

if (require.main === module) {
  const { errors, placements } = checkClipPosters('_site');
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exitCode = 1;
  } else {
    console.log('Clip posters validated for ' + placements + ' iframe placements.');
  }
}

module.exports = { checkClipPosters };
