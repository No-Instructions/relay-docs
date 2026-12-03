'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { decorateExternalLinks } = require('./external-links');

const wrap = body => `<div class="doc-content">${body}</div>`;

test("links to other people's pages open in a new tab", () => {
  const html = decorateExternalLinks(wrap('<a href="https://claude.ai/plugins">Plugins</a>'));
  assert.match(html, /<a href="https:\/\/claude\.ai\/plugins" target="_blank" rel="noopener noreferrer">/);
});

test('an external link with an image still opens in a new tab', () => {
  const html = decorateExternalLinks(wrap('<a href="https://example.org"><img src="a.png"></a>'));
  assert.match(html, /target="_blank"/);
});

test('Relay pages and docs pages stay in the same tab', () => {
  const html = decorateExternalLinks(wrap('<a href="/mcp/">MCP</a><a href="https://relay.md/pricing">Pricing</a><a href="https://docs.relay.md/x">x</a>'));
  assert.doesNotMatch(html, /target=/);
});

test('a link that already sets a target is left as written', () => {
  const html = decorateExternalLinks(wrap('<a href="https://example.org" target="_self">x</a>'));
  assert.match(html, /target="_self"/);
  assert.doesNotMatch(html, /_blank/);
});
