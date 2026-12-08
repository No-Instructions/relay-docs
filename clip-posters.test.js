const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');
const { readPoster, wrapClips } = require('./clip-surfaces');
const { readPosterManifest } = require('./tooling/clip-poster-assets');

const source = '/assets/relay-mcp/hero-ghost-text-fixed-5b58ba1f/index.html';
const origin = 'http://127.0.0.1:8899';

test('renders theme-specific opening frames in the page before any script executes', () => {
  const html = wrapClips('<html><head></head><body><main class="doc-content">' +
    '<figure id="mcp-hero"><div class="clip-surface"><iframe data-clip-src="' + source + '"></iframe>' +
    '</div></figure></main></body></html>', '/mcp/');
  assert.match(html, /<iframe[^>]+data-clip-poster-frame/);
  for (const theme of ['light', 'dark']) {
    assert.match(html, new RegExp('data-poster-desktop-' + theme + '="/assets/clip-posters/'));
    assert.match(html, new RegExp('--poster-desktop-' + theme + ':url\\(data:image/webp;base64,'));
  }
  assert.match(html, /<script defer src="\/assets\/js\/responsive-clips.js">/);
});

test('validation rejects missing posters and a poster from a different clip hash', () => {
  const entry = readPosterManifest()['/mcp/'][source]['1280-light'];
  const differentHash = (_directory, _reference) => ({ hash: '0'.repeat(64) });
  assert.throws(() => readPoster('src', source, undefined, 'light'), /Missing or stale light poster/);
  assert.throws(() => readPoster('src', source, entry, 'light', differentHash), /Missing or stale light poster/);
  assert.throws(() => readPoster('src', source, { ...entry, sha256: 'different' }, 'light'), /Invalid poster bytes/);
});

function host(readiness, reduced = false, variants) {
  const frames = [];
  const attributes = new Map();
  const sent = [];
  let load;
  let receive;
  let click;
  let resize;
  let width = 700;
  const slot = {
    getBoundingClientRect: () => ({ width }),
    setAttribute: name => attributes.set(name, ''),
    removeAttribute: name => attributes.delete(name),
    hasAttribute: name => attributes.has(name),
  };
  const toggle = { addEventListener: (event, callback) => { click = callback; } };
  const frame = {
    parentElement: slot,
    dataset: { clipSrc: source },
    closest: () => reduced ? { querySelector: () => toggle } : null,
    hasAttribute: attribute => attribute === 'data-clip-desktop' && !!variants,
    getAttribute: attribute => variants && attribute in variants ? variants[attribute] : readiness,
    removeAttribute: () => { frame.src = undefined; },
    addEventListener: (event, callback) => { load = callback; },
    contentDocument: { body: {}, URL: origin + source, readyState: 'complete',
      fonts: { ready: Promise.resolve() }, getElementById: () => ({ firstElementChild: {} }) },
    contentWindow: { postMessage: message => sent.push(message) },
  };
  runInNewContext(readFileSync('src/assets/js/responsive-clips.js', 'utf8'), {
    document: { querySelectorAll: () => [frame] },
    window: { addEventListener: (event, callback) => { receive = callback; } },
    location: new URL(origin), URL,
    matchMedia: () => ({ matches: reduced, addEventListener() {} }),
    requestAnimationFrame: callback => frames.push(callback),
    MutationObserver: class { observe() {} disconnect() {} },
    ResizeObserver: class { constructor(callback) { resize = callback; } observe() {} },
    clearTimeout, setTimeout,
  });
  return {
    frame, sent, click, load,
    setWidth: value => { width = value; resize(); },
    paint: () => frames.shift()?.(),
    painted: () => attributes.has('data-clip-painted'),
    state: (requestId, eventOrigin = origin) => receive({
      source: frame.contentWindow, origin: eventOrigin,
      data: { type: 'baseline-review', event: 'state', paused: true, time: 0, request_id: requestId },
    }),
  };
}

test('holds the poster through delayed load, seek acknowledgment and two animation frames', () => {
  const clip = host('tagged');
  assert.equal(clip.painted(), false);
  clip.load();
  assert.equal(clip.sent[0].action, 'seek');
  clip.state(clip.sent[0].request_id, 'https://example.test');
  clip.state(0);
  clip.paint();
  assert.equal(clip.painted(), false);
  clip.state(clip.sent[0].request_id);
  clip.paint();
  assert.equal(clip.painted(), false);
  clip.paint();
  assert.equal(clip.painted(), true);
  clip.paint();
  clip.paint();
  assert.equal(clip.sent[1].action, 'play');
});

test('message-free clips wait for load and two frames, and reduced-motion clips wait for Play', async () => {
  const legacy = host('load');
  legacy.load();
  await Promise.resolve();
  legacy.paint();
  assert.equal(legacy.painted(), false);
  legacy.paint();
  assert.equal(legacy.painted(), true);
  assert.equal(legacy.sent.length, 0);

  const reduced = host('tagged', true);
  assert.equal(reduced.frame.src, undefined);
  assert.equal(reduced.painted(), false);
  reduced.click();
  assert.equal(reduced.frame.src, source);
  assert.equal(reduced.painted(), false);
});

test('wraps the wide-only MCP hero whether or not it already has a surface', () => {
  const html = wrapClips('<main class="doc-content"><figure id="mcp-hero">' +
    '<iframe src="' + source + '"></iframe></figure></main>', '/mcp/');
  assert.match(html, /data-poster-desktop-light=/);
  assert.doesNotMatch(html, /data-poster-phone-light=/);
});

test('renders an independently released narrow clip with no wide source', () => {
  const nunjucks = require('nunjucks');
  const env = nunjucks.configure('src/_includes', { autoescape: true });
  const render = (desktop, phone) => env.renderString(
    '{% from "responsive-clip.njk" import responsiveClipFigure %}' +
    '{{ responsiveClipFigure("hero", desktop, phone, "Find Relay") }}', { desktop, phone });
  assert.doesNotMatch(render(), /<iframe/);
  const html = render(undefined, { source, ratio: '360 / 350' });
  assert.match(html, /data-clip-desktop=""/);
  assert.match(html, /data-clip-phone="[^"]+index\.html"/);
  const { load } = require('cheerio');
  const $ = load(html);
  const { posterPairs } = require('./clip-surfaces');
  assert.deepEqual(posterPairs($('iframe')), [[390, source]]);
});

test('the loader skips an unreleased variant while its other width can play', () => {
  const clip = host('load', false, { 'data-clip-desktop': '', 'data-clip-phone': source });
  assert.equal(clip.frame.src, undefined);
  clip.setWidth(599);
  assert.equal(clip.frame.src, source);
  clip.setWidth(600);
  assert.equal(clip.frame.src, undefined);
  clip.setWidth(599);
  clip.setWidth(0);
  assert.equal(clip.frame.src, undefined);
});
