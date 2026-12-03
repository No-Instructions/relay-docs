// The stills of product UI on the MCP pages, rendered from the animation kit's layers. The build manifest lists every PNG with its layer,
// screen, state and theme; this file groups it by still so the page include can pick the light and dark picture and place overlays.
const manifest = require('../../tooling/mcp-ui-stills.json');

const { createHash } = require('crypto');
const { readFileSync } = require('fs');
const path = require('path');

// A re-rendered still keeps its file name, so its address carries the picture's own hash: a browser that cached the old
// picture fetches the new one.
const stillsDirectory = path.join(__dirname, '../assets/relay-mcp/ui-stills');
const byName = {};
for (const source of manifest.images) {
  const hash = createHash('sha256').update(readFileSync(path.join(stillsDirectory, source.file))).digest('hex').slice(0, 10);
  const image = { ...source, file: `${source.file}?v=${hash}` };
  byName[image.name] ||= { name: image.name, width: image.width, height: image.height, targets: image.targets };
  byName[image.name][image.theme] = image;
}

module.exports = { images: manifest.images, byName, directory: '/assets/relay-mcp/ui-stills/' };
