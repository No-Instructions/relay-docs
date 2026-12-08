// Serve an Eleventy output directory first. Pass a clip URL substring to refresh one build.
// To stage a new clip without its poster, run Eleventy directly with DOCS_CLIP_CAPTURE=1.
// DOCS_CLIP_BROWSER can point to another Playwright launcher exporting launch().
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { load } from 'cheerio';
import assets from './clip-poster-assets.js';
import { clipContext, clipSelector, launchClipBrowser, seekFirstFrame, themes, widths } from './clip-poster-browser.mjs';

const { clipInfo, digest, manifestPath, posterDirectory, posterUrl, readPosterManifest } = assets;
const origin = process.env.DOCS_CLIP_ORIGIN || 'http://127.0.0.1:8899';
const site = process.env.DOCS_CLIP_SITE || '_site';
const filter = process.argv[2];
const sourceDirectory = resolve('src');
const manifest = filter && existsSync(manifestPath) ? readPosterManifest() : {};
const routes = readdirSync(site, { recursive: true }).filter(file =>
  file.endsWith('index.html') && !file.startsWith('assets/') &&
  load(readFileSync(join(site, file)))(clipSelector).toArray().some(frame =>
    !filter || Object.values(frame.attribs).some(value => value.startsWith('/assets/') && value.includes(filter))));
const infoByUrl = new Map();
const rendered = new Set();
mkdirSync(join(sourceDirectory, posterDirectory), { recursive: true });

const browser = await launchClipBrowser('render docs clip first frames');
const scratch = mkdtempSync(join(tmpdir(), 'docs-clip-poster-'));
const screenshot = join(scratch, 'first-frame.png');
try {
  for (const width of widths) for (const theme of themes) {
    const context = await clipContext(browser, width, theme);
    try {
      await context.route('**/assets/js/responsive-clips.js', route => route.abort());
      const page = await context.newPage();
      for (const file of routes) {
        const route = '/' + file.slice(0, -'index.html'.length);
        await page.goto(origin + route, { waitUntil: 'domcontentloaded' });
        for (const clip of await page.locator(clipSelector).all()) {
          const box = await clip.boundingBox();
          if (!box || !box.width || !box.height) continue;
          await clip.evaluate(frame => frame.scrollIntoView({ block: 'center', behavior: 'instant' }));
          const reference = await clip.evaluate(frame => {
            const slot = frame.parentElement;
            const responsive = frame.hasAttribute('data-clip-desktop');
            const layout = slot.getBoundingClientRect().width < 600 ? 'phone' : 'desktop';
            const source = responsive ? frame.getAttribute('data-clip-' + layout) :
              frame.dataset.clipSrc || frame.getAttribute('src');
            frame.loading = 'eager';
            frame.style.visibility = 'visible';
            frame.style.opacity = '1';
            slot.removeAttribute('data-clip-poster');
            slot.querySelector('.mcp-clip__poster, .clip-poster')?.remove();
            frame.src = source;
            return source;
          });
          if (filter && !reference.includes(filter)) continue;
          if (!infoByUrl.has(reference)) infoByUrl.set(reference, clipInfo(sourceDirectory, reference));
          const { hash, seek } = infoByUrl.get(reference);
          const child = await (await clip.elementHandle()).contentFrame();
          await child.waitForURL(url => url.pathname + url.search === reference, { waitUntil: 'load', timeout: 10000 });
          await child.evaluate(() => Promise.race([document.fonts.ready.then(() => true),
            new Promise(resolve => setTimeout(resolve, 1500))]));
          if (seek) {
            await child.waitForFunction(() => document.getElementById('root')?.firstElementChild);
            await seekFirstFrame(clip, seek === 'tagged');
          }
          await page.evaluate(() => new Promise(resolve =>
            requestAnimationFrame(() => requestAnimationFrame(resolve))));
          const rectangle = await clip.evaluate(frame => {
            const { x, y } = frame.getBoundingClientRect();
            return { x: Math.round(x), y: Math.round(y),
              width: frame.clientWidth, height: frame.clientHeight };
          });
          const size = [rectangle.width, rectangle.height];
          const url = posterUrl(hash, ...size, theme);
          const filename = join(sourceDirectory, url);
          if (!rendered.has(url)) {
            await page.screenshot({ clip: rectangle, timeout: 8000, path: screenshot });
            execFileSync('cwebp', ['-quiet', '-lossless', '-z', '6', '-o', filename, '--', screenshot],
              { timeout: 10000 });
            unlinkSync(screenshot);
            rendered.add(url);
          }
          manifest[route] ??= {};
          manifest[route][reference] ??= {};
          manifest[route][reference][width + '-' + theme] = {
            url, sha256: digest(readFileSync(filename)), size,
          };
          console.log(route, width, theme, reference, size.join('x'), seek ? 'seek' : 'load + 2 frames');
        }
      }
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
  if (existsSync(screenshot)) unlinkSync(screenshot);
  rmdirSync(scratch);
}
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
