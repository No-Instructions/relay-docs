const { existsSync, readFileSync } = require('node:fs');
const { join } = require('node:path');
const { load } = require('cheerio');
const { clipInfo, digest, manifestPath, posterUrl, readPosterManifest } = require('./tooling/clip-poster-assets');

const clipLoader = '/assets/js/responsive-clips.js';
const localClipSelector = '.doc-content iframe:is([src^="/assets/"], [data-clip-src], [data-clip-desktop])';
const sourceDirectory = join(__dirname, 'src');
const capturing = process.env.DOCS_CLIP_CAPTURE === '1';
const manifest = !capturing && existsSync(manifestPath) ? readPosterManifest() : {};
const clipInfoCache = new Map();
const posterCache = new Map();

function readPoster(directory, reference, entry, theme, getInfo = clipInfo) {
  const { hash } = getInfo(directory, reference);
  if (!entry || !Array.isArray(entry.size) || entry.size.length !== 2 ||
      !entry.size.every(size => Number.isSafeInteger(size) && size > 0) ||
      entry.url !== posterUrl(hash, ...entry.size, theme)) {
    throw new Error('Missing or stale ' + theme + ' poster for ' + reference);
  }
  const bytes = readFileSync(join(directory, entry.url));
  if (bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.toString('ascii', 8, 12) !== 'WEBP' ||
      digest(bytes) !== entry.sha256) {
    throw new Error('Invalid poster bytes for ' + entry.url);
  }
  return bytes;
}

function getClipInfo(directory, reference) {
  if (!clipInfoCache.has(reference)) clipInfoCache.set(reference, clipInfo(directory, reference));
  return clipInfoCache.get(reference);
}

function posterPairs(node) {
  const desktop = node.attr('data-clip-desktop');
  if (desktop !== undefined) {
    return [[1280, desktop], [390, node.attr('data-clip-phone')]].filter(([, reference]) => reference);
  }
  const reference = node.attr('data-clip-src') || node.attr('src');
  return node.closest('#mcp-hero').length
    ? [[1280, reference]] : [[1280, reference], [390, reference]];
}

function wrapClips(html, route) {
  const $ = load(html, { sourceCodeLocationInfo: true });
  const clips = $(localClipSelector).add('.doc-content video').toArray();
  let needsLoader = false;
  for (const clip of clips.reverse()) {
    const node = $(clip);
    const wrapped = node.parent().hasClass('clip-surface');
    const { startOffset, endOffset, startTag } = clip.sourceCodeLocation;
    if (node.is('video')) {
      if (!wrapped) html = html.slice(0, startOffset) + '<span class="clip-surface">' +
        html.slice(startOffset, endOffset) + '</span>' + html.slice(endOffset);
      continue;
    }

    const pairs = posterPairs(node);
    const declarations = [];
    const attributes = [];
    for (const [width, reference] of pairs) {
      const entries = manifest[route]?.[reference];
      const layout = width === 390 ? 'phone' : 'desktop';
      for (const theme of ['light', 'dark']) {
        const entry = entries?.[width + '-' + theme];
        // A direct Eleventy render can stage a new placement for the capture tool.
        // The normal build validates that every placement received both themes.
        if (!entry) continue;
        const key = reference + ':' + entry.url;
        if (!posterCache.has(key)) {
          posterCache.set(key, readPoster(sourceDirectory, reference, entry, theme, getClipInfo).toString('base64'));
        }
        declarations.push('--poster-' + layout + '-' + theme + ':url(data:image/webp;base64,' + posterCache.get(key) + ')');
        attributes.push('data-poster-' + layout + '-' + theme + '="' + entry.url + '"');
      }
    }
    const complete = declarations.length === pairs.length * 2;

    const readiness = pairs.map(([width, reference]) => {
      const layout = width === 390 ? 'phone' : 'desktop';
      return 'data-clip-ready-' + layout + '="' + (getClipInfo(sourceDirectory, reference).seek || 'load') + '"';
    }).join(' ');
    const prefix = html.slice(startOffset, startTag.endOffset - 1);
    const deferredTag = node.attr('src') ? prefix.replace(/(\s)src=/, '$1data-clip-src=') : prefix;
    const iframe = deferredTag + ' data-clip-poster-frame ' + readiness + '>' +
      html.slice(startTag.endOffset, endOffset);
    // Put the still on the opening tag. The HTML parser has the image data
    // before it can create the slot, with no additional request for the still.
    const surfaceAttributes = complete ? ' data-clip-poster ' + attributes.join(' ') +
      ' style="' + declarations.join(';') + '"' : '';
    const responsive = node.is('[data-clip-desktop]') ? ' data-clip-responsive' : '';
    if (wrapped) {
      const openingEnd = clip.parent.sourceCodeLocation.startTag.endOffset - 1;
      html = html.slice(0, openingEnd) + surfaceAttributes + responsive +
        html.slice(openingEnd, startOffset) + iframe + html.slice(endOffset);
    } else {
      html = html.slice(0, startOffset) + '<span class="clip-surface"' + surfaceAttributes + responsive +
        '>' + iframe + '</span>' + html.slice(endOffset);
    }
    needsLoader = true;
  }

  if (needsLoader && !$('script[src="' + clipLoader + '"]').length) {
    html = html.replace('</head>', '<script defer src="' + clipLoader + '"></script>\n</head>');
  }
  return html;
}

module.exports = { localClipSelector, posterPairs, readPoster, wrapClips };
