const afterPaint = callback => requestAnimationFrame(() => requestAnimationFrame(callback));

for (const frame of document.querySelectorAll('iframe[data-clip-poster-frame]')) {
  const slot = frame.parentElement;
  const figure = frame.closest('.mcp-clip');
  const toggle = figure?.querySelector('.mcp-clip__toggle');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const responsive = frame.hasAttribute('data-clip-desktop');
  let navigation = 0;
  let requestId = 0;
  let source;
  let readiness;
  let pending;
  let timeout;
  let bootObserver;
  let playing = false;

  function post(action, details = {}) {
    frame.contentWindow.postMessage({ type: 'baseline-review', action, ...details }, location.origin);
  }

  function stop() {
    navigation++;
    clearTimeout(timeout);
    bootObserver?.disconnect();
    bootObserver = null;
    pending = null;
    slot.removeAttribute('data-clip-painted');
    frame.removeAttribute('src');
    source = undefined;
    playing = false;
    if (toggle) toggle.textContent = 'Play';
  }

  function start() {
    const width = responsive ? slot.getBoundingClientRect().width : 0;
    if (responsive && width === 0) {
      if (source) stop();
      return;
    }
    const layout = responsive && width < 600 ? 'phone' : 'desktop';
    const next = responsive
      ? frame.getAttribute('data-clip-' + layout)
      : frame.dataset.clipSrc;
    if (source === next) return;
    stop();
    if (!next) return;
    source = next;
    readiness = frame.getAttribute('data-clip-ready-' + layout);
    frame.src = next;
    if (toggle) toggle.textContent = 'Pause';
  }

  frame.addEventListener('load', () => {
    const clipDocument = frame.contentDocument;
    if (!source || clipDocument?.URL !== new URL(source, location.href).href) return;
    if (!clipDocument.body || clipDocument.readyState !== 'complete') return;
    if (toggle) clipDocument.body.inert = true;
    const generation = navigation;
    clipDocument.fonts.ready.then(() => {
      if (generation !== navigation) return;
      const reveal = () => afterPaint(() => {
        if (generation !== navigation) return;
        slot.setAttribute('data-clip-painted', '');
        playing = true;
      });

      // Kit clips start on their own. Their boot marker keeps the poster over
      // the unfinished shell until it can paint, without commanding the clock.
      const booting = clipDocument.querySelector('[data-ss-booting]');
      if (!booting) {
        reveal();
        return;
      }
      const observer = new MutationObserver(() => {
        if (booting.hasAttribute('data-ss-booting')) return;
        observer.disconnect();
        if (bootObserver === observer) bootObserver = null;
        reveal();
      });
      bootObserver = observer;
      observer.observe(booting, { attributes: true, attributeFilter: ['data-ss-booting'] });
    });
  });

  window.addEventListener('message', event => {
    const state = event.data;
    if (event.source !== frame.contentWindow || event.origin !== location.origin ||
        state?.type !== 'baseline-review' || state.event !== 'state' || !pending) return;
    if (readiness === 'tagged' && state.request_id !== pending.id) return;
    if (state.paused === !pending.playing) {
      clearTimeout(timeout);
      playing = pending.playing;
      pending = null;
      toggle.textContent = playing ? 'Pause' : 'Play';
    }
  });

  if (toggle) {
    toggle.addEventListener('click', () => {
      if (!source) {
        start();
      } else if (!slot.hasAttribute('data-clip-painted')) {
        stop();
      } else if (!pending) {
        pending = { id: ++requestId, playing: !playing };
        post(pending.playing ? 'play' : 'pause', { request_id: pending.id });
        timeout = setTimeout(stop, 2000);
      }
    });
    reduceMotion.addEventListener('change', event => {
      if (event.matches) stop();
    });
    toggle.hidden = false;
  }

  if (responsive) new ResizeObserver(start).observe(slot);
  if (!toggle || !reduceMotion.matches) start();
}
