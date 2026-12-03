for (const frame of document.querySelectorAll('iframe[data-clip-desktop][data-clip-phone]')) {
  const slot = frame.parentElement;

  function selectClip(width) {
    const layout = width < 600 ? 'phone' : 'desktop';
    if (frame.dataset.clipLayout === layout) return;
    frame.dataset.clipLayout = layout;
    frame.src = layout === 'phone' ? frame.dataset.clipPhone : frame.dataset.clipDesktop;
  }

  selectClip(slot.getBoundingClientRect().width);
  new ResizeObserver(([entry]) => selectClip(entry.contentRect.width)).observe(slot);
}

for (const frame of document.querySelectorAll('.mcp-clip iframe[data-clip-src]')) {
  const figure = frame.closest('.mcp-clip');
  const toggle = figure.querySelector('.mcp-clip__toggle');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const origin = new URL(frame.dataset.clipSrc, location.href).origin;
  let playing = false;
  let pending;
  let timeout;
  let requestId = 0;

  function showPoster() {
    clearTimeout(timeout);
    pending = null;
    frame.removeAttribute('src');
    figure.removeAttribute('data-clip-loaded');
    playing = false;
    toggle.textContent = 'Play';
  }

  function play() {
    frame.src = frame.dataset.clipSrc;
    figure.setAttribute('data-clip-loaded', '');
    playing = true;
    toggle.textContent = 'Pause';
  }

  frame.addEventListener('load', () => {
    // The iframe is inert in the host. Also exclude the simulated controls in
    // its own focus scope once the same-origin document is available.
    if (frame.contentDocument?.body) frame.contentDocument.body.inert = true;
  });

  window.addEventListener('message', event => {
    if (event.source !== frame.contentWindow || event.origin !== origin ||
        event.data?.type !== 'baseline-review' || event.data.event !== 'state' ||
        !pending || event.data.request_id !== pending.id || event.data.paused !== !pending.playing) return;
    clearTimeout(timeout);
    playing = pending.playing;
    pending = null;
    toggle.textContent = playing ? 'Pause' : 'Play';
  });

  toggle.addEventListener('click', () => {
    if (!frame.hasAttribute('src')) {
      play();
      return;
    }
    if (pending) return;
    pending = { id: ++requestId, playing: !playing };
    frame.contentWindow.postMessage({
      type: 'baseline-review',
      action: pending.playing ? 'play' : 'pause',
      request_id: pending.id,
    }, origin);
    // A clip that cannot acknowledge a pause can still be stopped.
    timeout = setTimeout(showPoster, 2000);
  });

  reduceMotion.addEventListener('change', event => {
    if (event.matches) showPoster();
  });
  toggle.hidden = false;
  if (!reduceMotion.matches) play();
}
