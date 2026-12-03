// Every image of product UI on the MCP pages must be a still rendered from the animation kit's layers, so it follows the site theme and can be
// re-rendered. The build manifest (tooling/mcp-ui-stills.json) lists each PNG with its layer, screen, state and
// theme. This test fails when a page
//   - has an image, markdown image or hand-made mock-up (a `*-mock` or `*-shot` figure) that is not a kit still, other than the allowed downloads below;
//   - names a still that is not in the manifest;
// and when the manifest
//   - lists a PNG that is missing or whose bytes changed since it was rendered (a replaced screenshot), or lacks its light or dark picture, or has no
//     layer, screen or state, or places a named element differently in the two themes.
// It cannot tell whether a PNG that is listed and unchanged is a faithful render; the renderer (animations/tools/render-layer-stills.mjs) is the only
// thing that writes the manifest.
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const stillsDirectory = path.join(__dirname, 'src/assets/relay-mcp/ui-stills');
const manifest = require('./tooling/mcp-ui-stills.json');
// Downloads are files a reader saves, not UI the page depicts.
const allowedDownloads = ['/assets/relay-mcp/relay-icon-on-black-256.png', '/assets/relay-mcp/relay-icon-on-white-256.png'];
const mcpPages = [path.join(__dirname, 'src/mcp.md'), ...fs.readdirSync(path.join(__dirname, 'src/mcp')).filter(f => f.endsWith('.md')).map(f => path.join(__dirname, 'src/mcp', f))];

test('manifest: every still is a kit render with both themes', () => {
  assert.ok(manifest.images.length > 0);
  const names = new Set(manifest.images.map(image => image.name));
  for (const name of names) {
    const themes = Object.fromEntries(manifest.images.filter(image => image.name === name).map(image => [image.theme, image]));
    assert.deepEqual(Object.keys(themes).sort(), ['dark', 'light'], `${name} needs a light and a dark picture`);
    assert.deepEqual(themes.light.targets, themes.dark.targets, `${name} places its named elements differently in light and dark`);
  }
  for (const image of manifest.images) {
    for (const field of ['layer', 'screen', 'state', 'theme', 'file', 'sha256']) assert.ok(image[field], `${image.file || image.name} has no ${field}`);
    const file = path.join(stillsDirectory, image.file);
    assert.ok(fs.existsSync(file), `${image.file} is listed but missing`);
    assert.equal(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'), image.sha256, `${image.file} changed since the kit rendered it; re-render it`);
  }
  assert.ok(manifest.kitCommit, 'the manifest records the kit commit');
});

for (const page of mcpPages) {
  const source = fs.readFileSync(page, 'utf8');
  if (/^draft: true$/m.test(source.split('---')[1])) continue;
  test(`${path.relative(__dirname, page)}: product UI images are kit stills`, () => {
    const names = new Set(manifest.images.map(image => image.name));
    for (const [, name] of source.matchAll(/name:\s*'([^']+)'/g)) assert.ok(names.has(name), `${name} is not in the stills manifest`);
    for (const [, src] of source.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)) assert.ok(allowedDownloads.includes(src), `${src} is an image that did not come from the kit`);
    assert.equal(/!\[[^\]]*\]\([^)]+\)/.test(source), false, 'a markdown image did not come from the kit');
    assert.equal(/class="[^"]*\b[\w-]*-(mock|shot)\b/.test(source), false, 'a hand-made mock-up or screenshot figure');
  });
}
