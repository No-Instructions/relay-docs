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
  let startupObserver;
  let playing = false;

  function post(action, details = {}) {
    frame.contentWindow.postMessage({ type: 'baseline-review', action, ...details }, location.origin);
  }

  function stop() {
    navigation++;
    clearTimeout(timeout);
    startupObserver?.disconnect();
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

  function reveal() {
    const generation = navigation;
    afterPaint(() => {
      if (navigation !== generation) return;
      slot.setAttribute('data-clip-painted', '');
      // Give the paused opening frame a paint of its own before the clock starts.
      if (readiness !== 'load') afterPaint(() => {
        if (navigation !== generation || pending || !playing) return;
        post('play');
      });
      playing = true;
    });
  }

  frame.addEventListener('load', () => {
    if (!source || frame.contentDocument?.URL !== new URL(source, location.href).href) return;
    if (!frame.contentDocument?.body || frame.contentDocument.readyState !== 'complete') return;
    if (toggle) frame.contentDocument.body.inert = true;
    if (readiness === 'load') {
      const generation = navigation;
      frame.contentDocument.fonts.ready.then(() => {
        if (navigation === generation) reveal();
      });
      return;
    }
    const root = frame.contentDocument.getElementById('root');
    function seekOpeningFrame() {
      if (!root.firstElementChild) return;
      startupObserver?.disconnect();
      pending = { id: ++requestId, opening: true };
      post('seek', { time: 0, playing: false, request_id: pending.id });
    }
    startupObserver = new MutationObserver(seekOpeningFrame);
    startupObserver.observe(root, { childList: true });
    seekOpeningFrame();
  });

  window.addEventListener('message', event => {
    const state = event.data;
    if (event.source !== frame.contentWindow || event.origin !== location.origin ||
        state?.type !== 'baseline-review' || state.event !== 'state' || !pending) return;
    if (readiness === 'tagged' && state.request_id !== pending.id) return;
    if (pending.opening) {
      if (!state.paused || (readiness === 'classic' &&
          (!Number.isFinite(state.time) || Math.abs(state.time) > 0.025))) return;
      pending = null;
      reveal();
    } else if (state.paused === !pending.playing) {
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
