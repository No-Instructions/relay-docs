import { clipContext, clipSelector, launchClipBrowser, themes, widths } from './clip-poster-browser.mjs';

const origin = process.env.DOCS_CLIP_ORIGIN || 'http://127.0.0.1:8899';
const baseline = process.argv.includes('--baseline');
const all = process.argv.includes('--all-iframes');
const routeFilter = process.argv.slice(2).filter(argument => argument.startsWith('/'));
const cases = [
  ['/mcp/', '#mcp-hero iframe', [1280]],
  ['/mcp/', '#see-what-it-can-reach-demo iframe'],
  ['/comments/', '.comments-thread-hero iframe'],
  ['/comments/set-your-comment-identity/', '#comment-identity-demo iframe'],
  ['/guides/collaborate-on-an-obsidian-canvas/', '.doc-content video'],
  ['/guides/remove-a-user/', '.doc-content video'],
];
const browser = await launchClipBrowser('check docs clip handoff at first paint');
let failed = false;

async function measure(page, route, selector) {
  const started = performance.now();
  await page.goto(origin + route, { waitUntil: 'domcontentloaded' });
  const clip = page.locator(selector);
  await clip.evaluate(element => {
    element.scrollIntoView({ block: 'center', behavior: 'instant' });
    if (element instanceof HTMLVideoElement) {
      element.requestVideoFrameCallback(() => element.setAttribute('data-clip-test-video-painted', ''));
    }
  });
  const samples = [];
  const deadline = baseline ? 2200 : 6000;
  while (performance.now() - started < deadline) {
    const state = await clip.evaluate(element => {
      const rect = element.getBoundingClientRect();
      return {
        x: rect.x, y: rect.y, width: rect.width, height: rect.height,
        painted: element.parentElement.hasAttribute('data-clip-painted') ||
          element.hasAttribute('data-clip-test-video-painted'),
        handoffMs: window.clipPaintTimes.get(element.parentElement),
        loadMs: window.clipLoadTimes.get(element),
        background: getComputedStyle(document.body).backgroundColor,
      };
    });
    const viewport = page.viewportSize();
    const x = Math.round(Math.max(state.x, 0)) + 4;
    const y = Math.round(Math.max(state.y, 0)) + 4;
    const width = Math.round(Math.min(state.x + state.width, viewport.width)) - x - 4;
    const height = Math.round(Math.min(state.y + state.height, viewport.height)) - y - 4;
    if (width < 1 || height < 1) throw new Error('Clip outside viewport: ' + selector);
    const pixels = await page.screenshot({ clip: { x, y, width, height }, timeout: 3000 });
    const painted = await clip.evaluate(element => element.parentElement.hasAttribute('data-clip-painted') ||
      element.hasAttribute('data-clip-test-video-painted'));
    if (painted !== state.painted) continue;
    samples.push({ ...state, pixelWidth: width, pixelHeight: height, time: performance.now() - started,
      pixels: pixels.toString('base64') });
    if (state.painted) break;
  }
  return page.evaluate(async samples => {
    let poster, live;
    const blankTimes = [];
    let lastBlank = 0;
    for (const sample of samples) {
      const image = await createImageBitmap(await fetch('data:image/png;base64,' + sample.pixels)
        .then(response => response.blob()));
      const canvas = new OffscreenCanvas(image.width, image.height);
      const context = canvas.getContext('2d');
      context.drawImage(image, 0, 0);
      image.close();
      const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
      const background = sample.background.match(/\d+/g).slice(0, 3).map(Number);
      const pixels = new Uint8Array(data.length);
      let blank = true;
      let black = true;
      let white = true;
      for (let index = 0; index < data.length; index += 4) {
        for (let channel = 0; channel < 3; channel++) {
          pixels[index + channel] = data[index + channel];
          if (Math.abs(data[index + channel] - background[channel]) > 3) blank = false;
          if (data[index + channel] > 3) black = false;
          if (data[index + channel] < 252) white = false;
        }
      }
      blank ||= black || white;
      if (blank) {
        lastBlank = sample.time;
        blankTimes.push(Math.round(sample.time));
      }
      if (sample.painted) live = { sample, pixels };
      else if (!blank) poster = { sample, pixels };
    }
    let difference;
    if (poster && live && live.sample.handoffMs) {
      const shift = Math.max(...['x', 'y', 'width', 'height'].map(key =>
        Math.abs(poster.sample[key] - live.sample[key])));
      let max = 0;
      let sum = 0;
      let changed = 0;
      if (live.pixels.length === poster.pixels.length && live.sample.pixelWidth === poster.sample.pixelWidth) {
        for (let index = 0; index < live.pixels.length; index += 4) {
          let pixelMax = 0;
          for (let channel = 0; channel < 3; channel++) {
            const delta = Math.abs(live.pixels[index + channel] - poster.pixels[index + channel]);
            max = Math.max(max, delta);
            pixelMax = Math.max(pixelMax, delta);
            sum += delta;
          }
          if (pixelMax > 3) changed++;
        }
        const count = live.pixels.length / 4;
        difference = { max, mean: +(sum / (count * 3)).toFixed(3),
          changedPercent: +(100 * changed / count).toFixed(2), shift };
      } else {
        difference = { shift };
      }
    }
    const first = samples[0]?.time;
    return {
      samples: samples.length, firstSampleMs: Math.round(first), blankSamples: blankTimes.length,
      blankThroughMs: Math.round(lastBlank), paintedMs: Math.round(live?.sample.time || 0),
      difference,
      loadToHandoffMs: live?.sample.handoffMs && live.sample.loadMs !== undefined
        ? Math.round(live.sample.handoffMs - live.sample.loadMs) : undefined,
      firstPaintMs: Math.round(performance.getEntriesByName('first-paint')[0]?.startTime || 0),
    };
  }, samples);
}

try {
  for (const width of widths) for (const theme of themes) {
    const context = await clipContext(browser, width, theme);
    try {
      await context.addInitScript(() => {
        // Hold the opening frame for pixel comparison after the host reveals it.
        if (window === window.top) {
          window.clipLoadTimes = new WeakMap();
          window.clipPaintTimes = new WeakMap();
          document.addEventListener('DOMContentLoaded', () => {
            for (const frame of document.querySelectorAll('iframe')) {
              frame.addEventListener('load', () => {
                if (frame.contentDocument?.URL !== 'about:blank') {
                  window.clipLoadTimes.set(frame, performance.now());
                }
              });
            }
          });
          new MutationObserver(records => {
            for (const { target } of records) {
              if (target.hasAttribute('data-clip-painted')) window.clipPaintTimes.set(target, performance.now());
            }
          }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-clip-painted'] });
          return;
        }
        window.addEventListener('message', event => {
          if (event.origin === location.origin && event.source === window.parent &&
              event.data?.type === 'baseline-review' && event.data.action === 'play') {
            event.stopImmediatePropagation();
          }
        }, true);
      });
      await context.route(url => url.origin === origin &&
        /^\/assets\/.*\/(?:index\.html|[^/]+\.(?:mp4|webm))$/.test(url.pathname), async route => {
        await new Promise(resolve => setTimeout(resolve, 1500));
        await route.continue();
      });
      const page = await context.newPage();
      const checks = all ? cases.filter(([, selector]) => selector.endsWith(' video')) : cases;
      if (all) {
        const { default: manifest } = await import('./clip-poster-manifest.json', { with: { type: 'json' } });
        for (const route of Object.keys(manifest)) {
          if (routeFilter.length && !routeFilter.includes(route)) continue;
          await page.goto(origin + route, { waitUntil: 'domcontentloaded' });
          const count = await page.locator(clipSelector).count();
          for (let index = 0; index < count; index++) {
            if (await page.locator(clipSelector).nth(index).boundingBox()) {
              checks.push([route, clipSelector + ' >> nth=' + index]);
            }
          }
        }
      }
      for (const [route, selector, sizes = widths] of checks) {
        if (!sizes.includes(width) || (routeFilter.length && !routeFilter.includes(route))) continue;
        const result = await measure(page, route, selector);
        console.log(JSON.stringify({ route, selector, width, theme, ...result }));
        if (!baseline && (!result.samples || result.blankSamples || !result.paintedMs ||
            (!selector.endsWith(' video') && (!result.difference ||
              result.difference.shift !== 0 || result.difference.mean === undefined ||
              result.difference.mean > 4)))) failed = true;
      }
    } finally {
      await context.close();
    }
  }
  if (!baseline && !routeFilter.length) {
    const context = await clipContext(browser, 390, 'dark');
    try {
      const page = await context.newPage();
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const requests = [];
      page.on('request', request => {
        if (request.url().includes('/claude-add-connector-no-made-up-')) requests.push(request.url());
      });
      await page.goto(origin + '/mcp/connect-claude/');
      const slot = page.locator('#claude-setup-demo .clip-surface');
      const toggle = page.locator('#claude-setup-demo button');
      const frame = slot.locator('iframe');
      if (requests.length || await frame.getAttribute('src') || !await slot.getAttribute('data-poster-phone-dark')) {
        throw new Error('Reduced motion loaded a clip before Play or skipped its poster');
      }
      await toggle.press('Enter');
      await slot.and(page.locator('[data-clip-painted]')).waitFor();
      if (!await frame.evaluate(element => element.inert && element.contentDocument.body.inert)) {
        throw new Error('The MCP iframe became focusable');
      }
      await toggle.press('Space');
      await toggle.and(page.getByRole('button', { name: 'Play', exact: true })).waitFor();
      await toggle.press('Enter');
      await toggle.and(page.getByRole('button', { name: 'Pause', exact: true })).waitFor();
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.waitForFunction(() => !document.querySelector('#claude-setup-demo iframe').hasAttribute('src'));
      console.log('MCP reduced-motion poster, keyboard play/pause, inert iframe and motion changes passed.');
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}
if (failed) process.exitCode = 1;
