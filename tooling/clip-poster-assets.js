const { createHash } = require('node:crypto');
const { readFileSync, readdirSync } = require('node:fs');
const { dirname, join } = require('node:path');
const { bundleDigest } = require('./check-approved-clips');

const posterDirectory = '/assets/clip-posters/';
const manifestPath = join(__dirname, 'clip-poster-manifest.json');
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

function clipBundle(sourceDirectory, reference) {
  const url = new URL(reference, 'https://docs.relay.md');
  if (url.origin !== 'https://docs.relay.md' ||
      !url.pathname.startsWith('/assets/') || !url.pathname.endsWith('/index.html')) {
    throw new Error('Unsupported clip source ' + reference);
  }
  return dirname(join(sourceDirectory, url.pathname));
}

function clipInfo(sourceDirectory, reference) {
  const directory = clipBundle(sourceDirectory, reference);
  const files = readdirSync(directory, { recursive: true });
  let seek;
  for (const file of files) {
    if (!/\.(?:js|html)$/.test(file)) continue;
    const text = readFileSync(join(directory, file), 'utf8');
    if (text.includes('baseline-review') && text.includes('action==="seek"')) {
      seek = text.includes('request_id') ? 'tagged' : 'classic';
      break;
    }
  }
  return { hash: bundleDigest(directory), seek };
}

function readPosterManifest() {
  return JSON.parse(readFileSync(manifestPath, 'utf8'));
}

function posterUrl(hash, width, height, theme) {
  return posterDirectory + hash + '-' + width + 'x' + height + '-' + theme + '.webp';
}

module.exports = { clipInfo, digest, manifestPath, posterDirectory, posterUrl, readPosterManifest };
