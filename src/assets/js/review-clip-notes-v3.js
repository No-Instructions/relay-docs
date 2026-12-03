(function () {
  'use strict';

  const prefix = 'baseline-review-clip:';
  const trustedAdapters = new Set(['http://127.0.0.1:5299']);
  const sourceKey = value => {
    try {
      const url = new URL(value, location.href);
      url.searchParams.delete('theme');
      url.hash = '';
      return url.href;
    } catch { return null; }
  };

  function adapterAddress(binding) {
    try {
      const url = new URL(binding.adapter_url);
      return trustedAdapters.has(url.origin) && !url.username && !url.password ? url : null;
    } catch { return null; }
  }

  function identity(target) {
    return JSON.stringify([target.scene_id, target.build_hash, target.layout,
      target.panel_kind, target.panel_id ?? null]);
  }

  function catalog(targets) {
    const bySource = new Map();
    const byIdentity = new Map();
    for (const target of Array.isArray(targets) ? targets : []) {
      if (!target || !adapterAddress(target) || !/^[a-f0-9]{64}$/.test(target.build_hash ?? '')) continue;
      const id = identity(target);
      byIdentity.set(id, target);
      for (const match of [target.export_url, ...(Array.isArray(target.source_urls) ? target.source_urls : [])]) {
        if (typeof match !== 'string' || !match) continue;
        const key = sourceKey(match);
        if (!key) continue;
        if (bySource.has(key) && bySource.get(key) !== id) bySource.set(key, null);
        else bySource.set(key, id);
      }
    }
    return {
      forSource: value => byIdentity.get(bySource.get(sourceKey(value))),
      forIdentity: target => byIdentity.get(identity(target)),
    };
  }

  function controller(frame, binding, onPick, onCancel = () => {}, onReady = () => {}, onError = () => {}) {
    const adapter = adapterAddress(binding);
    if (!adapter) return null;
    let nonce;
    let ready = false;
    let pendingRestore;
    let picking = false;
    let adapterSource;
    let approvedSource;
    let held = false;
    let canCaptureWhole = false;
    let wholeRequest;
    let resumeRequest;
    let returnFocus;

    function restoreFocus() {
      const focus = returnFocus;
      returnFocus = undefined;
      focus?.();
    }

    function send(type, body = {}) {
      if (!nonce || !frame.contentWindow) return;
      const requestId = crypto.randomUUID();
      frame.contentWindow.postMessage({type: prefix + type, nonce, requestId, ...body}, adapter.origin);
      return requestId;
    }

    function load() {
      nonce = crypto.randomUUID();
      ready = false;
      held = canCaptureWhole = false;
      wholeRequest = resumeRequest = returnFocus = undefined;
      if (!approvedSource) return;
      send('init', {binding: {
        scene_id: binding.scene_id, build_hash: binding.build_hash, layout: binding.layout,
        panel_kind: binding.panel_kind, panel_id: binding.panel_id ?? null, source_url: approvedSource,
      }});
    }

    function receive(event) {
      if (!nonce || event.source !== frame.contentWindow || event.origin !== adapter.origin || event.data?.nonce !== nonce) return;
      const message = event.data;
      if (message.type === prefix + 'ready') {
        if (!message.binding || identity(message.binding) !== identity(binding) || (message.binding.source_url ?? message.source_url) !== approvedSource) return;
        ready = true;
        canCaptureWhole = message.capabilities?.capture_whole === true;
        onReady();
        if (picking) send('pick-mode', {enabled: true});
        if (pendingRestore) {
          send('restore', {location: playbackLocation(pendingRestore)});
          pendingRestore = undefined;
        }
      } else if (ready && message.type === prefix + 'picked') {
        // Identity comes from the verified catalog, never from the embedded message.
        const snapshot = message.location;
        if (snapshot?.kind === 'whole-clip' && (!wholeRequest || message.requestId !== wholeRequest)) return;
        if (snapshot?.kind === 'whole-clip') wholeRequest = undefined;
        if (!snapshot || identity(snapshot) !== identity(binding)) {
          send('resume');
          return;
        }
        const point = {
          ...snapshot, scene_id: binding.scene_id, build_hash: binding.build_hash, layout: binding.layout,
          panel_kind: binding.panel_kind, panel_id: binding.panel_id,
        };
        const clip = window.ReviewPageQueue ? window.ReviewPageQueue.cleanClip(point) : point;
        held = Boolean(clip);
        if (!clip || onPick(clip) === false) {
          held = false;
          send('resume');
        }
      } else if (ready && message.type === prefix + 'cancelled') {
        const wasHeld = held;
        picking = held = false;
        wholeRequest = undefined;
        onCancel(wasHeld);
        restoreFocus();
      } else if (ready && message.type === prefix + 'resume' && resumeRequest && message.requestId === resumeRequest) {
        resumeRequest = undefined;
        restoreFocus();
      } else if (message.type === prefix + 'error') {
        if (message.requestId === wholeRequest) wholeRequest = undefined;
        restoreFocus();
        onError(message.status === 'retry' ? 'Let the clip play through once, then try again.'
          : 'Could not show that point in this clip.');
      }
    }

    const playbackLocation = clip => clip.clock_kind === 'playback' ? {...clip, clock_kind: 'animated'} : clip;
    frame.addEventListener('load', load);
    window.addEventListener('message', receive);
    return {
      binding,
      get ready() { return ready; },
      get source() { return adapterSource; },
      get canCaptureWhole() { return ready && canCaptureWhole; },
      captureWhole(focus) {
        if (!ready || !canCaptureWhole) return false;
        if (wholeRequest) return true;
        returnFocus = focus;
        wholeRequest = send('capture-whole');
        return Boolean(wholeRequest);
      },
      navigate(source) {
        const url = new URL(source, location.href);
        approvedSource = [binding.export_url, ...(binding.source_urls ?? [])].find(value => sourceKey(value) === sourceKey(url.href));
        if (!approvedSource) return false;
        const next = new URL(adapter);
        if (url.searchParams.has('theme')) next.searchParams.set('theme', url.searchParams.get('theme'));
        adapterSource = next.href;
        if (frame.src !== adapterSource) {
          ready = false;
          nonce = undefined;
          frame.src = adapterSource;
        }
        return true;
      },
      setPicking(enabled, focus) {
        picking = enabled;
        if (enabled && focus) returnFocus = focus;
        if (ready && (enabled || !held)) send('pick-mode', {enabled});
      },
      restore(clip) {
        if (identity(clip) !== identity(binding)) return false;
        if (ready) send('restore', {location: playbackLocation(clip)});
        else pendingRestore = clip;
        return true;
      },
      resume() {
        pendingRestore = undefined;
        picking = held = false;
        if (ready) resumeRequest = send('resume');
      },
      dispose() {
        if (ready && frame.src === adapterSource) send('resume');
        frame.removeEventListener('load', load);
        window.removeEventListener('message', receive);
      },
    };
  }

  function clipLabel(clip) {
    const frame = clip.layout === 'phone' ? 'Phone clip' : 'Desktop clip';
    const time = Number.isFinite(clip.time) ? ' at ' + clip.time.toFixed(2) + ' s' : '';
    const element = clip.element?.label;
    return (clip.kind === 'whole-clip' ? 'Whole ' + frame.toLowerCase() : frame) + time + (element ? ' · ' + element : '');
  }

  window.ReviewClipNotes = {catalog, controller, clipLabel, identity};
})();
