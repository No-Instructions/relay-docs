/* Opt-in child script for ?baseline_review=1.
 * Parent sends baseline-review:init, :restore {location}, :find-quote {quote},
 * or :theme {theme}. :find-quote may carry {requestId, location} for correlation
 * and a fallback snapshot. Child sends :ready and :state {location}, with
 * {requestId, quoteLocation} on a quote response. Theme providers listen for the
 * window event baseline-review-theme, with detail {theme}. Picker commands are
 * :pick-mode, :move-selection, :sync-markers, and :hover-target. The child
 * reports :pick-mode, :picked, :marker-status, and :open-note.
 * After :sync-markers, :direct-gestures enables :selection and direct :picked
 * gestures. :clear-direct-selection dismisses the child's current selection.
 */
(() => {
  'use strict';
  const params = new URLSearchParams(location.search);
  if (params.get('baseline_review') !== '1' || parent === window) return;
  const origins = new Set(['http://127.0.0.1:8878', 'http://127.0.0.1:8750']);
  if (params.get('baseline_review_conversations') === 'playground') origins.add('http://127.0.0.1:8880');
  const prefix = 'baseline-review:';
  const excluded = 'input, textarea, select, [contenteditable], script, style, template, [data-baseline-review-overlay]';
  const headingSelector = 'h1,h2,h3,h4,h5,h6,[role="heading"]';
  let parentOrigin;
  let clicked;
  let pendingState;

  const safeElement = element => element && !element.closest(excluded) && !element.isContentEditable;
  const bounded = value => value?.trim().slice(0, 500) || null;
  const headings = () => [...document.querySelectorAll(headingSelector)].filter(
    element => safeElement(element) && element.getClientRects().length && !element.querySelector(excluded)
  );

  function selectorFor(element, exact = false) {
    if (!safeElement(element)) return null;
    const anchor = element.closest('[id]');
    if (!safeElement(anchor)) return null;
    const anchorSelector = '#' + CSS.escape(anchor.id);
    if (document.querySelectorAll(anchorSelector).length !== 1) return null;
    if (anchor === element) return anchorSelector;
    const selector = anchorSelector + ' ' + CSS.escape(element.localName);
    const matches = document.querySelectorAll(selector);
    return matches.length === 1 && matches[0] === element ? selector : exact ? null : anchorSelector;
  }

  function selectedText() {
    const selection = window.getSelection();
    if (!selection?.rangeCount || selection.isCollapsed) return null;
    const range = selection.getRangeAt(0);
    const container = range.commonAncestorContainer;
    const element = container.nodeType === Node.ELEMENT_NODE ? container : container.parentElement;
    if (!safeElement(element)) return null;
    for (const field of element.querySelectorAll(excluded)) {
      if (range.intersectsNode(field)) return null;
    }
    return bounded(selection.toString());
  }

  function currentLocation() {
    const candidates = headings();
    // A jump to a section can leave padding for the sticky page header.
    const sectionTop = Math.min(160, innerHeight / 4);
    const heading = candidates.findLast(element => element.getBoundingClientRect().top <= sectionTop)
      || candidates.find(element => element.getBoundingClientRect().top < innerHeight);
    return {
      heading: bounded(heading?.textContent),
      scroll_y: Math.max(0, window.scrollY),
      selector: selectorFor(clicked),
      selection: selectedText(),
    };
  }

  function send(type, detail = {}) {
    if (parentOrigin) parent.postMessage({type: prefix + type, ...detail}, parentOrigin);
  }

  function scheduleState() {
    if (!parentOrigin || pendingState) return;
    pendingState = requestAnimationFrame(() => {
      pendingState = null;
      send('state', {location: currentLocation()});
    });
  }

  const normalize = text => text.replace(/\s+/g, ' ').trim().toLowerCase();

  function findText(quote) {
    const query = typeof quote === 'string' && normalize(quote.slice(0, 500));
    if (!query || !document.body) return null;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const element = node.parentElement;
        return safeElement(element) && element.getClientRects().length && normalize(node.data)
          ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      },
    });
    let node;
    let matched;
    while ((node = walker.nextNode())) {
      const element = node.parentElement;
      if (normalize(node.data).includes(query)) return element;
      if (matched || !element.matches('p,li,blockquote,td,h1,h2,h3,h4,h5,h6,span,strong,em,a')) continue;
      const block = element.closest('p,li,blockquote,td,h1,h2,h3,h4,h5,h6') || element;
      if (!block.querySelector(excluded) && normalize(block.textContent).includes(query)) matched = block;
    }
    return matched || null;
  }

  const clipContainer = '[data-review-clip],[data-review-component="clip"]';
  const clipFrames = new Map();
  let clipCatalog;
  let clipTools;
  let clipFrameObserver;
  let clipScan;
  let deferredClipRestore;
  function loadClipTools() {
    if (window.ReviewClipNotes) return Promise.resolve(window.ReviewClipNotes);
    if (!clipTools) clipTools = new Promise(resolve => {
      const script = document.createElement('script');
      script.src = parentOrigin + '/review/review-clip-notes.js?v=20261121-clip-notes';
      script.onload = () => resolve(window.ReviewClipNotes);
      script.onerror = () => resolve(null);
      document.head.append(script);
    });
    return clipTools;
  }
  function refreshClipFrames() {
    if (!clipCatalog) return;
    for (const [frame, current] of clipFrames) {
      const target = clipCatalog.forIdentity(current.controller.binding);
      if (frame.isConnected && frame.src === current.controller.source && target?.adapter_url === current.controller.binding.adapter_url) continue;
      clipFrames.delete(frame);
      current.controller.dispose();
      if (frame.isConnected && frame.src === current.controller.source) frame.src = current.source;
    }
    for (const frame of document.querySelectorAll('iframe[src]')) {
      if (clipFrames.has(frame) || !targetable(frame)) continue;
      const source = frame.src;
      const binding = clipCatalog.forSource(source);
      if (!binding) continue;
      const controller = window.ReviewClipNotes.controller(frame, binding, clip => {
        const embedding = frame.closest(clipContainer) || frame;
        if (!visible(embedding)) return false;
        if (picking) setPicking(false, true);
        hideDirectButtons();
        send('picked', {location: {...describe(embedding), clip}, gesture: 'element'});
      }, held => {
        if (held) send('clip-cancelled', {clip: binding});
      }, () => scheduleOverlay(), message => send('clip-status', {message}));
      if (!controller) continue;
      clipFrames.set(frame, {controller, source});
      controller.setPicking(picking);
      controller.navigate(source);
    }
    if (deferredClipRestore) {
      const saved = deferredClipRestore;
      deferredClipRestore = undefined;
      restoreClipLocation(saved);
    }
  }
  function scheduleClipScan() {
    if (clipScan) return;
    clipScan = requestAnimationFrame(() => {
      clipScan = undefined;
      refreshClipFrames();
    });
  }
  async function updateClipCatalog(targets) {
    const tools = await loadClipTools();
    if (!tools) return;
    clipCatalog = tools.catalog(targets);
    if (!clipFrameObserver) {
      clipFrameObserver = new MutationObserver(records => {
        if (records.some(record => record.type === 'attributes' ? record.target.tagName === 'IFRAME'
            : [...record.addedNodes, ...record.removedNodes].some(node =>
              node.nodeType === 1 && (node.tagName === 'IFRAME' || node.querySelector('iframe'))))) scheduleClipScan();
      });
      clipFrameObserver.observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['src']});
    }
    refreshClipFrames();
  }
  function restoreClipLocation(saved, attempts = 4) {
    if (!saved?.clip) return;
    if (!clipCatalog) {
      deferredClipRestore = saved;
      return;
    }
    const embedding = exactTarget(saved);
    const matches = [...clipFrames].filter(([frame, {controller}]) => visible(frame) &&
      (!embedding || frame === embedding || embedding.contains(frame)) &&
      window.ReviewClipNotes.identity(controller.binding) === window.ReviewClipNotes.identity(saved.clip));
    if (matches.length !== 1) {
      if (attempts) setTimeout(() => restoreClipLocation(saved, attempts - 1), 200);
      else send('clip-unavailable');
      return;
    }
    const [[frame, {controller}]] = matches;
    frame.scrollIntoView({block: 'nearest', behavior: 'instant'});
    controller.restore(saved.clip);
  }
  function resumeClip(clip) {
    for (const {controller} of clipFrames.values()) {
      if (!clip || window.ReviewClipNotes.identity(controller.binding) === window.ReviewClipNotes.identity(clip)) controller.resume();
    }
  }
  function wholeClip(target) {
    if (!target || !target.matches(clipSelector)) return false;
    const frame = target.tagName === 'IFRAME' ? target : target.querySelector('iframe');
    return Boolean(clipFrames.get(frame)?.controller.captureWhole(() => {
      if (!visible(target)) return;
      showGutter(target);
      if (!gutterButton?.hidden) gutterButton?.focus({preventScroll: true});
    }));
  }
  const clipSelector = 'iframe,video,' + clipContainer;
  const semanticTypes = [
    ['[role="tab"]', 'Tab'], ['[role="tabpanel"]', 'Tab panel'],
    [headingSelector, 'Heading'], ['button,[role="button"]', 'Button'],
    ['a[href],[role="link"]', 'Link'], ['p', 'Paragraph'], ['img,[role="img"]', 'Image'],
    [clipSelector, 'Video clip'], ['li', 'List item'], ['label', 'Label'], ['blockquote', 'Quote'],
    ['section,article,[role="region"]', 'Section'], ['tr', 'Table row'],
  ];
  const pickerTargets = semanticTypes.slice(0, -2).map(([selector]) => selector)
    .concat('[data-review-id]').join(',');
  const elementLocation = saved => saved?.element_label || saved?.element_target_id;
  const limited = (value, length) => typeof value === 'string' && value.trim().slice(0, length) || null;
  const stableValue = (value, length) => typeof value === 'string' && value.length <= length && value || null;
  const targetable = element => safeElement(element) && element.isConnected &&
    !element.matches('html,body');
  const visible = element => targetable(element) && element.getClientRects().length &&
    !['hidden', 'collapse'].includes(getComputedStyle(element).visibility);

  let picking = false;
  let pickerConnected = false;
  let chosen;
  let childPath = [];
  let pointerTarget;
  let hoveredLocation;
  let hoveredTarget;
  let overlay;
  let outline;
  let caption;
  let markerLayer;
  let clipLayer;
  let markers = [];
  let matchesSnapshot;
  let pendingOverlay;
  let needsMatching = false;
  let mutations;
  let sizes;
  let observedTargets = new Set();

  function visibleText(element, limit = 500) {
    if (!visible(element)) return null;
    if (element.matches('img')) return limited(element.getAttribute('alt'), limit);
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let text = '';
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (visible(node.parentElement)) text += node.data;
      if (text.length >= limit * 2) break;
    }
    return limited(text.replace(/\s+/g, ' '), limit);
  }

  function meaning(element) {
    return semanticTypes.find(([selector]) => element.matches(selector))?.[1] || 'Element';
  }

  function headingFor(element) {
    const localHeading = element.closest(headingSelector);
    const preceding = localHeading || headings().findLast(heading =>
      heading.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING);
    return visibleText(preceding) || limited(document.title, 240);
  }

  function uniqueSelector(element) {
    const direct = element.id && '#' + CSS.escape(element.id);
    if (direct && document.querySelectorAll(direct).length === 1) return stableValue(direct, 1000);
    const role = element.getAttribute('role');
    const target = CSS.escape(element.localName) + (role ? '[role="' + CSS.escape(role) + '"]' : '');
    for (let ancestor = element.parentElement; ancestor; ancestor = ancestor.parentElement) {
      if (!targetable(ancestor)) break;
      const sourceId = ancestor.getAttribute('data-review-id');
      const bases = [];
      if (sourceId) bases.push('[data-review-id="' + CSS.escape(sourceId) + '"]');
      if (ancestor.id) bases.push('#' + CSS.escape(ancestor.id));
      for (const base of bases) {
        if (document.querySelectorAll(base).length !== 1) continue;
        const selector = stableValue(base + ' ' + target, 1000);
        if (!selector) continue;
        const candidates = document.querySelectorAll(selector);
        if (candidates.length === 1 && candidates[0] === element) return selector;
      }
    }
    return null;
  }

  function labelFor(element, kind, text) {
    const label = ['Button', 'Link', 'Tab', 'Image', 'Label'].includes(kind) &&
      (limited(element.getAttribute('aria-label'), 100) || text || visibleText(element, 100));
    return limited(label ? kind + ': ' + label : kind, 120);
  }

  function describe(element, selection = null) {
    const kind = meaning(element);
    const text = visibleText(element);
    return {
      selector: uniqueSelector(element),
      selection,
      heading: headingFor(element),
      scroll_y: Math.max(0, window.scrollY),
      element_label: labelFor(element, kind, text),
      element_text: text,
      source_hint: limited(element.closest('[data-review-source]')?.getAttribute('data-review-source'), 240),
      element_target_id: stableValue(element.getAttribute('data-review-id'), 160),
    };
  }

  function exactTarget(saved) {
    const sourceId = stableValue(saved.element_target_id, 160);
    if (sourceId) {
      const candidates = document.querySelectorAll('[data-review-id="' + CSS.escape(sourceId) + '"]');
      if (candidates.length === 1 && targetable(candidates[0])) return candidates[0];
    }
    const label = limited(saved.element_label, 120);
    const kind = label?.split(':')[0];
    const text = normalize(limited(saved.element_text, 500) || '');
    const heading = normalize(limited(saved.heading, 500) || '');
    const hint = limited(saved.source_hint, 240);
    const compatible = element => targetable(element) && (!kind || meaning(element) === kind) &&
      (!hint || element.closest('[data-review-source]')?.getAttribute('data-review-source')?.trim().slice(0, 240) === hint) &&
      (!sourceId || !element.hasAttribute('data-review-id') || element.getAttribute('data-review-id') === sourceId);
    const sameText = element => normalize(visibleText(element) || '') === text;
    const sameHeading = element => normalize(headingFor(element) || '') === heading;
    const selector = stableValue(saved.selector, 1000);
    if (selector) {
      let candidates;
      try { candidates = document.querySelectorAll(selector); } catch { /* Invalid selector. */ }
      if (candidates?.length === 1) {
        const element = candidates[0];
        const ownId = element.id && selector === '#' + CSS.escape(element.id);
        const panel = element.closest('[role="tabpanel"]');
        const panelSourceId = panel?.getAttribute('data-review-id');
        const stablePanelScope = (panel?.id && selector.startsWith('#' + CSS.escape(panel.id) + ' ')) ||
          (panelSourceId && selector.startsWith('[data-review-id="' + CSS.escape(panelSourceId) + '"] '));
        if (compatible(element)) {
          if (!visible(element) && kind && panel && (ownId || stablePanelScope)) return element;
          if (visible(element)) {
            const named = label?.includes(':');
            const reliableLabel = named && labelFor(element, kind) === label;
            if (text ? sameText(element) : kind && sameHeading(element) &&
              (named ? reliableLabel : ownId || heading || hint)) return element;
          }
        }
      }
    }
    if (!kind || !text || !heading) return null;
    const semanticSelector = semanticTypes.find(([, name]) => name === kind)?.[0] || '*';
    const candidates = [...document.querySelectorAll(semanticSelector)].filter(element =>
      visible(element) && compatible(element) && sameText(element) && sameHeading(element));
    return candidates.length === 1 ? candidates[0] : null;
  }

  function overlayPart(parentElement, styles) {
    const part = document.createElement('div');
    Object.assign(part.style, styles);
    parentElement.append(part);
    return part;
  }

  function ensureOverlay() {
    if (overlay || !document.body) return;
    overlay = document.createElement('div');
    overlay.setAttribute('data-baseline-review-overlay', '');
    Object.assign(overlay.style, {
      position: 'fixed', inset: '0', zIndex: '2147483647', pointerEvents: 'none',
    });
    document.body.append(overlay);
    clipLayer = overlayPart(overlay, {});
    markerLayer = overlayPart(overlay, {});
    outline = overlayPart(overlay, {
      position: 'absolute', display: 'none', boxSizing: 'border-box', border: '2px solid #2563eb',
    });
    caption = overlayPart(overlay, {
      position: 'absolute', display: 'none', color: 'white', background: '#1e40af',
      font: '12px/18px system-ui', padding: '0 5px', borderRadius: '3px',
      maxWidth: 'calc(100vw - 14px)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
    });
    outline.setAttribute('aria-hidden', 'true');
    caption.setAttribute('aria-hidden', 'true');
    mutations = new MutationObserver(records => {
      if (records.some(record => !overlay?.contains(record.target))) scheduleOverlay(true);
    });
    mutations.observe(document.documentElement, {
      subtree: true, childList: true, attributes: true, characterData: true,
    });
    sizes = new ResizeObserver(() => scheduleOverlay());
    sizes.observe(document.body);
    observedTargets.add(document.body);
  }

  function viewportRect(element) {
    if (!visible(element)) return null;
    const rect = element.getBoundingClientRect();
    const left = Math.max(0, rect.left);
    const top = Math.max(0, rect.top);
    const width = Math.min(innerWidth, rect.right) - left;
    const height = Math.min(innerHeight, rect.bottom) - top;
    return width > 0 && height > 0 ? {left, top, width, height} : null;
  }

  function placeBox(box, rect) {
    for (const [name, value] of Object.entries(rect)) box.style[name] = value + 'px';
  }

  function drawHighlight(target) {
    const rect = viewportRect(target);
    outline.style.display = caption.style.display = rect ? 'block' : 'none';
    if (!rect) return;
    placeBox(outline, rect);
    caption.textContent = labelFor(target, meaning(target));
    caption.style.left = Math.max(0, Math.min(rect.left, innerWidth - caption.offsetWidth)) + 'px';
    caption.style.top = Math.max(0, Math.min(rect.top - 19, innerHeight - caption.offsetHeight)) + 'px';
  }

  function updateMatches() {
    const matches = Object.create(null);
    for (const marker of markers) {
      marker.target = exactTarget(marker.location);
      matches[marker.id] = Boolean(marker.target);
    }
    const snapshot = JSON.stringify(matches);
    if (snapshot !== matchesSnapshot) {
      matchesSnapshot = snapshot;
      send('marker-status', {matches});
    }
    hoveredTarget = elementLocation(hoveredLocation) ? exactTarget(hoveredLocation) : null;
    const targets = new Set([document.body]);
    if (hoveredTarget) targets.add(hoveredTarget);
    for (const {target} of markers) if (target) targets.add(target);
    for (const target of observedTargets) if (!targets.has(target)) sizes.unobserve(target);
    for (const target of targets) if (!observedTargets.has(target)) sizes.observe(target);
    observedTargets = targets;
  }

  const markerWidth = 20;
  const markerHeight = 18;
  const markerGap = 4;

  function intersects(first, second, gap = 0) {
    return first.left < second.right + gap && first.right > second.left - gap &&
      first.top < second.bottom + gap && first.bottom > second.top - gap;
  }

  function paintedContent(area) {
    const boxes = [];
    const visibleNear = element => {
      if (!element || overlay?.contains(element) ||
          element.closest('script,style,template,[hidden]')) return false;
      const rect = element.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && intersects(area, rect) &&
        !['hidden', 'collapse'].includes(getComputedStyle(element).visibility);
    };
    for (const element of document.querySelectorAll(
      'img,svg,iframe,video,canvas,object,embed,input,select,textarea,button,[role="button"]'
    )) {
      if (visibleNear(element)) boxes.push(element.getBoundingClientRect());
    }
    const checked = new Map();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    let node;
    while ((node = walker.nextNode())) {
      if (!node.data.trim()) continue;
      const parent = node.parentElement;
      if (!checked.has(parent)) checked.set(parent, visibleNear(parent));
      if (!checked.get(parent)) continue;
      range.selectNodeContents(node);
      for (const rect of range.getClientRects()) {
        if (rect.width > 0 && rect.height > 0 && intersects(area, rect)) boxes.push(rect);
      }
    }
    return boxes;
  }

  function markerPositions(target) {
    const rect = target.getBoundingClientRect();
    const top = Math.max(markerGap, Math.min(rect.top, innerHeight - markerHeight - markerGap));
    const left = Math.max(markerGap, Math.min(rect.left, innerWidth - markerWidth - markerGap));
    const right = Math.max(markerGap, Math.min(rect.right - markerWidth, innerWidth - markerWidth - markerGap));
    const row = markerHeight + markerGap;
    const offsets = [0, row, -row, row * 2, -row * 2];
    return [
      ...offsets.flatMap(offset => [
        [rect.left - markerGap - markerWidth, top + offset],
        [rect.right + markerGap, top + offset],
      ]),
      [left, rect.top - markerGap - markerHeight], [right, rect.top - markerGap - markerHeight],
      [left, rect.bottom + markerGap], [right, rect.bottom + markerGap],
      // A full-width element may have no side gutter. Use a clear corner.
      [left, top], [right, top],
      [right, rect.bottom - markerHeight - markerGap], [left, rect.bottom - markerHeight - markerGap],
    ].map(([x, y]) => ({left: x, top: y, right: x + markerWidth, bottom: y + markerHeight}))
      .filter(box => box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight);
  }

  function drawMarkers() {
    const layouts = markers.map(({target, button}) => ({
      button, positions: viewportRect(target) ? markerPositions(target) : [],
    }));
    const candidates = layouts.flatMap(layout => layout.positions);
    const area = candidates.reduce((bounds, box) => ({
      left: Math.min(bounds.left, box.left), top: Math.min(bounds.top, box.top),
      right: Math.max(bounds.right, box.right), bottom: Math.max(bounds.bottom, box.bottom),
    }), {left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity});
    const occupied = candidates.length ? paintedContent(area) : [];
    for (const {button, positions} of layouts) {
      const slot = positions.find(position => !occupied.some(box => intersects(position, box, 2)));
      button.style.display = slot ? 'block' : 'none';
      button.style.pointerEvents = picking ? 'none' : 'auto';
      if (!slot) continue;
      placeBox(button, {left: slot.left, top: slot.top});
      occupied.push(slot);
    }
  }

  const clipShields = new Map();
  const directBlocks = headingSelector + ',p,li,tr,img,[role="img"],' + clipContainer;
  const directTargets = pickerTargets + ',' + directBlocks + ',summary';
  let directEnabled = false;
  let selectionButton;
  let gutterButton;
  let gutterTarget;
  let directSelection;
  let selectionNumber = 0;
  let selectionFrame;
  let selectionPointerDown = false;
  let selectionChangedDuringPointer = false;
  let completedPointerGesture = false;
  let suppressedSelection;

  function directTarget(element, selector) {
    if (!targetable(element)) return null;
    const target = element.closest(clipContainer) || element.closest(selector);
    return visible(target) ? target : null;
  }

  function selectionSnapshot() {
    const text = selectedText();
    if (!text || (document.activeElement && document.activeElement !== selectionButton &&
      !safeElement(document.activeElement))) return null;
    const selection = window.getSelection();
    const {anchorNode, anchorOffset, focusNode, focusOffset} = selection;
    const anchor = anchorNode.nodeType === Node.ELEMENT_NODE ? anchorNode : anchorNode.parentElement;
    const target = directTarget(anchor, directTargets) || (visible(anchor) ? anchor : null);
    if (!target) return null;
    return {anchorNode, anchorOffset, focusNode, focusOffset, text, target, range: selection.getRangeAt(0)};
  }

  function sameAnchor(first, second) {
    return first?.anchorNode === second?.anchorNode && first?.anchorOffset === second?.anchorOffset;
  }

  function sameSelection(first, second) {
    return sameAnchor(first, second) && first?.focusNode === second?.focusNode &&
      first?.focusOffset === second?.focusOffset && first?.text === second?.text;
  }

  function hideDirectButtons() {
    if (selectionButton) selectionButton.hidden = true;
    hideGutter();
  }

  function hideGutter() {
    gutterTarget = null;
    if (gutterButton) gutterButton.hidden = true;
  }

  let handledTouch;

  function directButton(label, text, activate) {
    ensureOverlay();
    if (!overlay) return null;
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', label);
    button.textContent = text;
    Object.assign(button.style, {
      position: 'absolute', pointerEvents: 'auto', height: '24px', boxSizing: 'border-box',
      color: '#1e40af', background: 'white', border: '1px solid #93a7ce', borderRadius: '4px',
      padding: '0 5px', font: '12px system-ui', cursor: 'pointer', touchAction: 'none',
    });
    let touchStart;
    button.addEventListener('pointerdown', event => {
      if (event.pointerType !== 'touch' || event.isPrimary === false) return;
      touchStart = {id: event.pointerId, x: event.clientX, y: event.clientY};
      event.preventDefault();
    });
    button.addEventListener('pointercancel', () => { touchStart = null; });
    button.addEventListener('pointerup', event => {
      const start = touchStart;
      touchStart = null;
      if (event.pointerType !== 'touch' || !start || start.id !== event.pointerId ||
          Math.hypot(event.clientX - start.x, event.clientY - start.y) > 12) return;
      consume(event);
      handledTouch = {x: event.clientX, y: event.clientY, until: Date.now() + 500};
      activate();
    });
    button.addEventListener('mousedown', event => event.preventDefault());
    button.addEventListener('click', event => {
      consume(event);
      activate();
    });
    overlay.append(button);
    return button;
  }

  function showSelectionButton(range) {
    const rect = [...range.getClientRects()].find(rect =>
      rect.bottom > 0 && rect.right > 0 && rect.top < innerHeight && rect.left < innerWidth);
    if (!rect) {
      if (selectionButton) selectionButton.hidden = true;
      return;
    }
    selectionButton ||= directButton('Note selection', 'Note', () => pickDirectSelection());
    if (!selectionButton) return;
    selectionButton.hidden = false;
    placeBox(selectionButton, {
      left: Math.max(0, Math.min(rect.left, innerWidth - selectionButton.offsetWidth)),
      top: Math.max(0, Math.min(rect.top >= 26 ? rect.top - 26 : rect.bottom + 2, innerHeight - 24)),
    });
  }

  function refreshDirectSelection() {
    if (!directEnabled || picking || selectionPointerDown) return null;
    const current = selectionSnapshot();
    const newPointerGesture = completedPointerGesture;
    completedPointerGesture = false;
    if (!current) {
      if (directSelection) send('selection', {location: null, key: null});
      directSelection = suppressedSelection = null;
      if (selectionButton) selectionButton.hidden = true;
      return null;
    }
    if (suppressedSelection && !newPointerGesture && sameAnchor(current, suppressedSelection)) return null;
    suppressedSelection = null;
    if (newPointerGesture || !directSelection || !sameSelection(current, directSelection)) {
      const key = !newPointerGesture && sameAnchor(current, directSelection)
        ? directSelection.key : String(++selectionNumber);
      const location = describe(current.target, current.text);
      directSelection = {...current, key, location};
      send('selection', {location, key});
    }
    return directSelection;
  }

  function scheduleDirectSelection() {
    if (!directEnabled || picking || selectionPointerDown || selectionFrame != null) return;
    selectionFrame = requestAnimationFrame(() => {
      selectionFrame = null;
      const current = refreshDirectSelection();
      if (current) showSelectionButton(current.range);
    });
  }

  function pickDirectSelection(typing) {
    const current = refreshDirectSelection();
    if (!current) return false;
    suppressedSelection = current;
    directSelection = null;
    if (selectionButton) selectionButton.hidden = true;
    hideGutter();
    chosen = current.target;
    childPath = [];
    send('picked', {location: current.location, gesture: 'selection', key: current.key,
      ...(typing === undefined ? {} : {typing})});
    return true;
  }

  function pickDirectElement(target) {
    if (!directEnabled || picking || !visible(target)) return false;
    const location = describe(target);
    if (!(location.selector || location.element_target_id ||
        location.element_label && location.element_text && location.heading)) return false;
    childPath = [];
    chosen = target;
    hideGutter();
    send('picked', {location, gesture: 'element'});
    return true;
  }

  function focusPlainNote() {
    hideGutter();
    send('focus-note', {location: currentLocation()});
  }

  function showGutter(target) {
    const rect = viewportRect(target);
    if (!rect) return hideGutter();
    if (gutterTarget === target && gutterButton && !gutterButton.hidden) return;
    gutterButton ||= directButton('', '+', () => {
      if (!wholeClip(gutterTarget) && !pickDirectElement(gutterTarget)) focusPlainNote();
    });
    if (!gutterButton) return;
    gutterTarget = target;
    const kind = meaning(target);
    const label = labelFor(target, kind, visibleText(target, 100));
    gutterButton.setAttribute('aria-label', 'Add note to ' + label);
    gutterButton.style.width = '24px';
    gutterButton.hidden = false;
    placeBox(gutterButton, {
      left: rect.left >= 24 ? rect.left - 24 : Math.min(rect.left + rect.width, Math.max(0, innerWidth - 24)),
      top: Math.min(rect.top, Math.max(0, innerHeight - 24)),
    });
  }

  function clearDirectSelection() {
    directSelection = suppressedSelection = null;
    completedPointerGesture = false;
    window.getSelection()?.removeAllRanges();
    hideDirectButtons();
  }

  function startSelectionPointer(event) {
    if (!directEnabled || picking || selectionPointerDown || event.button > 0 ||
      event.isPrimary === false || overlay?.contains(event.target)) return;
    selectionPointerDown = true;
    selectionChangedDuringPointer = false;
    if (selectionButton) selectionButton.hidden = true;
    hideGutter();
  }

  function finishSelectionPointer(event) {
    if (!selectionPointerDown || event.isPrimary === false || event.button > 0) return;
    selectionPointerDown = false;
    completedPointerGesture = selectionChangedDuringPointer ||
      !sameSelection(selectionSnapshot(), directSelection || suppressedSelection);
    scheduleDirectSelection();
  }

  function drawClipShields() {
    const clips = new Set(picking ? [...document.querySelectorAll('iframe')].filter(
      frame => !clipFrames.get(frame)?.controller.ready) : []);
    for (const [clip, shield] of clipShields) {
      if (clips.has(clip)) continue;
      shield.remove();
      clipShields.delete(clip);
    }
    for (const clip of clips) {
      const rect = viewportRect(clip);
      let shield = clipShields.get(clip);
      if (!shield && rect) {
        shield = overlayPart(clipLayer, {position: 'absolute', pointerEvents: 'auto'});
        clipShields.set(clip, shield);
      }
      if (!shield) continue;
      shield.style.display = rect ? 'block' : 'none';
      if (rect) placeBox(shield, rect);
    }
  }

  function scheduleOverlay(rematch = false) {
    if (!overlay) return;
    needsMatching ||= rematch;
    if (pendingOverlay) return;
    pendingOverlay = requestAnimationFrame(() => {
      pendingOverlay = null;
      if (needsMatching) updateMatches();
      needsMatching = false;
      drawClipShields();
      drawMarkers();
      drawHighlight(picking ? pointerTarget : hoveredTarget);
    });
  }

  function syncMarkers(incoming) {
    const notes = Array.isArray(incoming) ? incoming.filter(note => note &&
      (typeof note.id === 'string' || typeof note.id === 'number') && elementLocation(note.location)) : [];
    if (!overlay && !notes.length) {
      send('marker-status', {matches: {}});
      return;
    }
    ensureOverlay();
    if (!overlay) return;
    markerLayer.replaceChildren();
    markers = notes.map(({id, number, location}) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.tabIndex = -1;
      const displayNumber = limited(String(number ?? ''), 20) || '•';
      button.textContent = displayNumber;
      button.setAttribute('aria-label', 'Open review note ' + displayNumber +
        (location.element_label ? ' on ' + location.element_label : ''));
      Object.assign(button.style, {
        position: 'absolute', display: 'none', width: markerWidth + 'px', height: markerHeight + 'px',
        boxSizing: 'border-box',
        color: 'white', background: '#1e40af', border: '1px solid white', borderRadius: '11px',
        padding: '0 1px', overflow: 'hidden', textOverflow: 'ellipsis', font: 'bold 10px system-ui', cursor: 'pointer',
      });
      button.addEventListener('mousedown', event => event.preventDefault());
      button.addEventListener('click', event => {
        consume(event);
        send('open-note', {id});
      });
      markerLayer.append(button);
      return {id, location, button};
    });
    matchesSnapshot = undefined;
    scheduleOverlay(true);
  }

  function setPicking(enabled, report = false) {
    if (picking === enabled) return;
    if (enabled) ensureOverlay();
    if (!overlay) return;
    picking = enabled;
    for (const {controller} of clipFrames.values()) controller.setPicking(enabled);
    if (enabled) hideDirectButtons();
    else scheduleDirectSelection();
    pointerTarget = null;
    if (!enabled) drawClipShields();
    scheduleOverlay();
    if (report) send('pick-mode', {enabled});
  }

  function pickTarget(element) {
    if (!targetable(element)) return null;
    return element.closest(clipContainer) || element.closest(clipSelector) ||
      element.closest(pickerTargets) || element;
  }

  function pointerPick(event) {
    const target = overlay?.contains(event.target)
      ? document.elementsFromPoint(event.clientX, event.clientY).find(element => !overlay.contains(element))
      : event.target;
    return pickTarget(target);
  }

  function pickSelection() {
    const selection = window.getSelection();
    if (!selection?.rangeCount || selection.isCollapsed) return false;
    const range = selection.getRangeAt(0);
    const container = range.commonAncestorContainer;
    const element = container.nodeType === Node.ELEMENT_NODE ? container : container.parentElement;
    if (!safeElement(element)) return false;
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let firstElement;
    let text = '';
    const append = node => {
      if (!visible(node.parentElement) || !range.intersectsNode(node)) return;
      const start = node === range.startContainer ? range.startOffset : 0;
      const end = node === range.endContainer ? range.endOffset : node.length;
      const part = node.data.slice(start, end);
      if (part.trim()) firstElement ||= node.parentElement;
      text += part;
    };
    if (container.nodeType === Node.TEXT_NODE) append(container);
    else while (walker.nextNode() && text.length < 1000) append(walker.currentNode);
    const quote = bounded(text.replace(/\s+/g, ' '));
    const target = pickTarget(element) || pickTarget(firstElement);
    if (!quote || !target) return false;
    childPath = [];
    setPicking(false, true);
    choose(target, quote);
    return true;
  }

  function choose(target, selection = null, adjusted = false) {
    if (!targetable(target)) return;
    chosen = target;
    send('picked', {location: describe(target, selection), ...(adjusted && {adjusted: true})});
  }

  function moveSelection(direction) {
    if (!targetable(chosen)) return false;
    if (direction === 'parent' && targetable(chosen.parentElement)) {
      childPath.push(chosen);
      choose(chosen.parentElement, null, true);
      return true;
    }
    if (direction === 'child' && childPath.at(-1)?.parentElement === chosen) {
      choose(childPath.pop(), null, true);
      return true;
    }
    return false;
  }

  function consume(event) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  window.addEventListener('keydown', event => {
    if (!parentOrigin || !pickerConnected || event.defaultPrevented || event.altKey || event.ctrlKey ||
      event.metaKey || event.isComposing || event.keyCode === 229 || !safeElement(event.target)) return;
    const key = event.key.toLowerCase();
    if (directEnabled && !picking) {
      const printable = Array.from(event.key).length === 1;
      const nativeSpace = event.key === ' ' && event.target.closest(
        'button,summary,[role="button"],[role="tab"],video,audio');
      if (printable && !nativeSpace && pickDirectSelection(event.key)) {
        consume(event);
        return;
      }
      if (key === 'n' && !event.shiftKey && !event.repeat) {
        if (selectionPointerDown || suppressedSelection) return;
        const target = directTarget(document.activeElement, directTargets) || directTarget(event.target, directTargets);
        if (!pickDirectElement(target) && ![...document.querySelectorAll(directBlocks)].some(
          element => viewportRect(element) && pickDirectElement(element)
        )) focusPlainNote();
        consume(event);
        return;
      }
    }
    if (event.shiftKey) return;
    if (key === 'i' && !event.repeat) {
      consume(event);
      setPicking(!picking, true);
    } else if (key === 'escape' && picking) {
      consume(event);
      setPicking(false, true);
    } else if (key === '[' || key === ']') {
      if (moveSelection(key === '[' ? 'parent' : 'child')) consume(event);
    } else if (key === 'n' && pickSelection()) {
      consume(event);
    }
  }, true);

  document.addEventListener('pointermove', event => {
    if (!picking) {
      if (directEnabled && !selectionPointerDown && !event.buttons && event.pointerType !== 'touch' &&
        event.target !== gutterButton) showGutter(directTarget(event.target, directBlocks));
      return;
    }
    pointerTarget = pointerPick(event);
    scheduleOverlay();
  }, {capture: true, passive: true});
  document.addEventListener('pointerleave', () => {
    if (!picking) return hideGutter();
    pointerTarget = null;
    scheduleOverlay();
  });
  window.addEventListener('pointerdown', event => {
    if (picking) consume(event);
    else startSelectionPointer(event);
  }, true);
  window.addEventListener('mousedown', event => {
    if (picking) consume(event);
    else startSelectionPointer(event);
  }, true);
  window.addEventListener('pointerup', finishSelectionPointer, true);
  window.addEventListener('mouseup', finishSelectionPointer, true);
  window.addEventListener('pointercancel', finishSelectionPointer, true);
  window.addEventListener('blur', () => {
    finishSelectionPointer({});
    hideDirectButtons();
  });
  document.addEventListener('focusin', event => {
    if (directEnabled && !picking && !overlay?.contains(event.target)) {
      showGutter(directTarget(event.target, directTargets));
      scheduleDirectSelection();
    }
  });
  window.addEventListener('click', event => {
    if (handledTouch && (event.pointerType === 'touch' || event.sourceCapabilities?.firesTouchEvents)) {
      const handled = handledTouch;
      handledTouch = null;
      if (Date.now() < handled.until && Math.hypot(event.clientX - handled.x, event.clientY - handled.y) <= 12) {
        consume(event);
        return;
      }
    }
    if (!picking) {
      const requested = directEnabled && !event.defaultPrevented && event.altKey && !event.metaKey &&
        !event.ctrlKey && !event.shiftKey && directTarget(event.target, directTargets);
      if (requested) {
        if (!pickDirectElement(requested)) focusPlainNote();
        consume(event);
      } else if (directEnabled && (event.pointerType === 'touch' || event.sourceCapabilities?.firesTouchEvents) &&
        !overlay?.contains(event.target)) {
        showGutter(directTarget(event.target, directTargets));
      }
      return;
    }
    consume(event);
    const target = pointerPick(event);
    if (!target) return;
    childPath = [];
    setPicking(false, true);
    choose(target);
  }, true);
  window.addEventListener('scroll', () => {
    hideDirectButtons();
    scheduleOverlay();
  }, {capture: true, passive: true});
  window.addEventListener('resize', () => {
    hideDirectButtons();
    scheduleOverlay(true);
  });
  window.addEventListener('load', () => scheduleOverlay(), true);
  window.addEventListener('pagehide', () => {
    mutations?.disconnect();
    sizes?.disconnect();
    if (pendingOverlay) cancelAnimationFrame(pendingOverlay);
    if (pendingState) cancelAnimationFrame(pendingState);
    if (selectionFrame != null) cancelAnimationFrame(selectionFrame);
    overlay?.remove();
    overlay = outline = caption = markerLayer = clipLayer = null;
    mutations = sizes = pendingOverlay = pendingState = null;
    chosen = clicked = pointerTarget = hoveredLocation = hoveredTarget = null;
    picking = needsMatching = false;
    markers = childPath = [];
    matchesSnapshot = undefined;
    directEnabled = selectionPointerDown = completedPointerGesture = false;
    selectionButton = gutterButton = gutterTarget = directSelection = suppressedSelection = selectionFrame = null;
    clipShields.clear();
    observedTargets.clear();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) send('ready', {location: currentLocation()});
  });

  function restore(saved) {
    if (!saved) return;
    if (elementLocation(saved)) {
      const target = exactTarget(saved);
      if (visible(target)) target.scrollIntoView({block: 'start', behavior: 'instant'});
      scheduleState();
      return;
    }
    let target;
    if (typeof saved.selector === 'string' && saved.selector.length <= 1000) {
      try { target = document.querySelector(saved.selector); } catch { /* Invalid selector. */ }
      if (!safeElement(target) || !target.getClientRects().length) target = null;
    }
    target ||= findText(saved.selection);
    target ||= headings().find(element => bounded(element.textContent) === saved.heading);
    if (target) target.scrollIntoView({block: 'start', behavior: 'instant'});
    else if (Number.isFinite(saved.scroll_y) && saved.scroll_y >= 0) {
      window.scrollTo({top: saved.scroll_y, behavior: 'instant'});
    }
    scheduleState();
  }

  window.addEventListener('message', event => {
    if (event.source !== parent || !origins.has(event.origin)) return;
    const message = event.data;
    if (!message || typeof message !== 'object') return;
    if (message.type === prefix + 'init') {
      parentOrigin = event.origin;
      send('ready', {location: currentLocation()});
    } else if (event.origin === parentOrigin) {
      if (message.type === prefix + 'pick-mode' && typeof message.enabled === 'boolean') setPicking(message.enabled);
      if (message.type === prefix + 'clip-targets' && Array.isArray(message.targets)) updateClipCatalog(message.targets);
      if (message.type === prefix + 'restore-clip') restoreClipLocation(message.location);
      if (message.type === prefix + 'resume-clip') resumeClip(message.clip);
      if (message.type === prefix + 'resume-clips') resumeClip();
      if (message.type === prefix + 'move-selection') moveSelection(message.direction);
      if (message.type === prefix + 'sync-markers') {
        pickerConnected = true;
        syncMarkers(message.notes);
      }
      if (pickerConnected && message.type === prefix + 'direct-gestures' && typeof message.enabled === 'boolean') {
        directEnabled = message.enabled;
        if (directEnabled) scheduleDirectSelection();
        else {
          hideDirectButtons();
          directSelection = suppressedSelection = null;
          selectionPointerDown = completedPointerGesture = false;
        }
      }
      if (directEnabled && message.type === prefix + 'clear-direct-selection') clearDirectSelection();
      if (message.type === prefix + 'hover-target') {
        hoveredLocation = message.location;
        if (elementLocation(hoveredLocation)) ensureOverlay();
        scheduleOverlay(true);
      }
      if (message.type === prefix + 'restore') restore(message.location);
      if (message.type === prefix + 'restore-scroll' && Number.isFinite(message.scroll_y) && message.scroll_y >= 0) {
        window.scrollTo({top: message.scroll_y, behavior: 'instant'});
        send('scroll-restored', {requestId: message.requestId, location: currentLocation()});
      }
      if (message.type === prefix + 'find-quote') {
        const target = findText(message.quote);
        const snapshot = message.location;
        let foundLocation = null;
        if (target) {
          const preceding = headings().filter(heading => heading === target ||
            (heading.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING)).at(-1);
          foundLocation = {
            heading: bounded(preceding?.textContent),
            scroll_y: Math.max(0, window.scrollY + target.getBoundingClientRect().top),
            selector: selectorFor(target, true),
            selection: bounded(message.quote),
          };
        }
        send('state', {location: currentLocation(), quoteLocation: foundLocation || snapshot || null,
          requestId: message.requestId});
      }
      if (message.type === prefix + 'theme' && typeof message.theme === 'string') {
        window.dispatchEvent(new CustomEvent('baseline-review-theme', {detail: {theme: message.theme}}));
        scheduleState();
      }
    }
  });

  window.addEventListener('baseline-review-theme-change', event => {
    if (event.detail?.theme === 'light' || event.detail?.theme === 'dark') {
      send('theme-change', {theme: event.detail.theme});
    }
  });

  window.addEventListener('scroll', scheduleState, {passive: true});
  window.addEventListener('resize', scheduleState);
  document.addEventListener('selectionchange', scheduleState);
  document.addEventListener('selectionchange', () => {
    if (selectionPointerDown) selectionChangedDuringPointer = true;
    scheduleDirectSelection();
  });
  document.addEventListener('click', event => {
    if (overlay?.contains(event.target)) return;
    clicked = safeElement(event.target) ? event.target : null;
    scheduleState();
  }, true);
})();
