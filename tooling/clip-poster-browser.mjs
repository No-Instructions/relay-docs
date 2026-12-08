import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const clipSelector = '.doc-content iframe:is([data-clip-desktop], [data-clip-src], [src^="/assets/"])';
export const widths = [1280, 390];
export const themes = ['light', 'dark'];

export async function launchClipBrowser(description) {
  const guard = resolve(homedir(), '.local/bin/live-transcribe');
  execFileSync(guard, ['call-lock', 'guard', description], { stdio: 'inherit' });
  const launcher = process.env.DOCS_CLIP_BROWSER || resolve(homedir(),
    'Development/worktrees/relay-comments-zoom-item4/scripts/browser.mjs');
  return (await import(pathToFileURL(launcher))).launch();
}

export async function clipContext(browser, width, theme) {
  const context = await browser.newContext({
    viewport: { width, height: 1100 }, colorScheme: theme, deviceScaleFactor: 1,
  });
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    return ['localhost', '127.0.0.1'].includes(url.hostname) ? route.continue() : route.abort();
  });
  return context;
}

export async function seekFirstFrame(clip, tagged) {
  return clip.evaluate(async (frame, tagged) => {
    const origin = location.origin;
    const child = frame.contentWindow;
    const requestId = 'docs-poster-capture';
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        window.removeEventListener('message', receive);
        reject(new Error('Clip did not acknowledge seek: ' + frame.src));
      }, 5000);
      function receive(event) {
        if (event.source !== child || event.origin !== origin ||
            event.data?.type !== 'baseline-review' || event.data.event !== 'state' ||
            (tagged ? event.data.request_id !== requestId : Math.abs(event.data.time) > 0.025) || !event.data.paused) return;
        clearTimeout(timer);
        window.removeEventListener('message', receive);
        resolve();
      }
      window.addEventListener('message', receive);
      child.postMessage({ type: 'baseline-review', action: 'seek', time: 0, playing: false,
        request_id: requestId }, origin);
    });
  }, tagged);
}
