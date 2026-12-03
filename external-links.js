'use strict';
const cheerio = require('cheerio');

const ICON = '<svg class="external-link-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 17 17 7M7 7h10v10"/></svg>';
const NEW_TAB_NOTICE = ' (opens in a new tab)';

function externalWebLink(href, previewOrigin) {
  if (typeof href !== 'string' || !/^(?:https?:)?\/\//i.test(href.trim())) return false;
  let url;
  try { url = new URL(href, 'https://docs.relay.md'); } catch { return false; }
  if (!['http:', 'https:'].includes(url.protocol) || url.origin === previewOrigin) return false;
  const host = url.hostname.toLowerCase();
  if (host === 'console.relay.md' || (host === 'relay.md' && /^\/releases(?:\/|$)/.test(url.pathname))) return true;
  return host !== 'relay.md' && !host.endsWith('.relay.md');
}

function decorateExternalLinks(html, { previewOrigin } = {}) {
  if (previewOrigin) {
    const url = new URL(previewOrigin);
    if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Preview origin must be HTTP(S)');
    previewOrigin = url.origin;
  }
  const $ = cheerio.load(html, { sourceCodeLocationInfo: true });
  const edits = [];
  let noticeNumber = 0;
  const insert = (offset, text) => edits.push({ offset, length: 0, text });

  $('a[href], a[target]').each((_, node) => {
    const a = $(node);
    const { startTag, endTag, attrs } = node.sourceCodeLocation || {};
    if (!startTag || !endTag) return;
    const target = a.attr('target');
    const decorate = !a.closest('.toc-nav,.toc-disclosure').length &&
      (a.closest('.doc-content').length || a.hasClass('product-release-notes')) &&
      externalWebLink(a.attr('href'), previewOrigin);
    const openNew = decorate && target === undefined;
    let attributes = '';
    if (openNew) {
      attributes += ' target="_blank"';
      const rel = new Set((a.attr('rel') || '').split(/\s+/).filter(Boolean));
      rel.add('noopener').add('noreferrer');
      if (attrs.rel) {
        const { startOffset, endOffset } = attrs.rel;
        edits.push({ offset: startOffset, length: endOffset - startOffset, text: 'rel="' + escapeAttribute([...rel].join(' ')) + '"' });
      } else {
        attributes += ' rel="noopener noreferrer"';
      }
    }
    if (!openNew && target?.toLowerCase() !== '_blank') return;

    let suffix = '';
    if (decorate && !a.find('svg,img,.icon,.external-icon,[data-external-icon],[aria-hidden="true"]').length &&
        a.attr('data-external-link') !== 'true' && !/↗$/.test(a.text().trim())) suffix += ICON;
    if (!a.find('[data-new-tab-notice]').length && !/\(opens in (?:a )?new tab\)/i.test(a.text())) {
      let id = '';
      // An explicit link name overrides descendant text. Reference the notice
      // from the description in that case so it still reaches assistive tech.
      if (a.attr('aria-label') || a.attr('aria-labelledby')) {
        let noticeId;
        do { noticeId = 'new-tab-notice-' + ++noticeNumber; } while ($('#' + noticeId).length);
        id = ' id="' + noticeId + '"';
        const describedBy = [a.attr('aria-describedby'), noticeId].filter(Boolean).join(' ');
        const value = 'aria-describedby="' + escapeAttribute(describedBy) + '"';
        if (attrs['aria-describedby']) {
          const { startOffset, endOffset } = attrs['aria-describedby'];
          edits.push({ offset: startOffset, length: endOffset - startOffset, text: value });
        } else {
          attributes += ' ' + value;
        }
      }
      suffix += '<span class="sr-only" data-new-tab-notice' + id + '>' + NEW_TAB_NOTICE + '</span>';
    }
    if (attributes) insert(startTag.endOffset - 1, attributes);
    if (suffix) insert(endTag.startOffset, suffix);
  });
  for (const { offset, length, text } of edits.sort((a, b) => b.offset - a.offset)) {
    html = html.slice(0, offset) + text + html.slice(offset + length);
  }
  return html;
}

function escapeAttribute(value) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
}

module.exports = { externalWebLink, decorateExternalLinks };
