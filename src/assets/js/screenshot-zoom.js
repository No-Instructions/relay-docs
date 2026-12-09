// Click a docs screenshot to see it larger over the page. Click anywhere or press Escape to close.
// Applies to direct figure images and kit stills that opt in, when the file is
// meaningfully larger than the size the page shows it at.
// Wide screens: the whole image is fitted to the window. Narrow screens (phones), where fitting would
// not make it bigger: the image opens at about two and a half screen widths and can be panned.
(function () {
  var images = document.querySelectorAll('.doc-content figure > img, .doc-content figure[data-ui-still-zoom] picture > img');
  if (!images.length) return;

  var MIN_GAIN = 1.25; // only zoom when the image gets at least this much bigger
  var overlay = null;
  var lastTrigger = null;

  function captionFor(image) {
    var figure = image.closest('figure');
    var caption = figure && figure.querySelector('figcaption');
    return (image.alt || (caption ? caption.textContent : '')).trim();
  }

  function fittedWidth(image) {
    var room = 48;
    return Math.min(
      window.innerWidth - room,
      (window.innerHeight - room) * image.naturalWidth / image.naturalHeight,
      image.naturalWidth
    );
  }

  function close() {
    if (!overlay) return;
    overlay.remove();
    overlay = null;
    document.documentElement.classList.remove('screenshot-zoom-open');
    if (lastTrigger) lastTrigger.focus();
  }

  function open(image) {
    lastTrigger = image;
    var label = captionFor(image);
    var panning = fittedWidth(image) < image.clientWidth * MIN_GAIN;

    overlay = document.createElement('div');
    overlay.className = 'screenshot-zoom' + (panning ? ' screenshot-zoom--pan' : '');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', label ? 'Full-size image: ' + label : 'Full-size image');
    overlay.tabIndex = -1;

    var full = document.createElement('img');
    full.src = image.currentSrc || image.src;
    full.alt = image.alt;
    if (panning) {
      full.style.width = Math.min(image.naturalWidth, Math.round(window.innerWidth * 2.5)) + 'px';
    }
    overlay.appendChild(full);
    overlay.addEventListener('click', close);
    if (!panning) {
      // Keep a drag on the fitted view from scrolling the page behind it (older iOS ignores overflow: hidden).
      overlay.addEventListener('touchmove', function (event) { event.preventDefault(); }, { passive: false });
    }
    document.body.appendChild(overlay);
    document.documentElement.classList.add('screenshot-zoom-open');
    if (panning) {
      overlay.scrollLeft = (overlay.scrollWidth - overlay.clientWidth) / 2;
      overlay.scrollTop = (overlay.scrollHeight - overlay.clientHeight) / 2;
    }
    overlay.focus();
  }

  document.addEventListener('keydown', function (event) {
    if (!overlay) return;
    if (event.key === 'Escape') close();
    else if (event.key === 'Tab') {
      event.preventDefault();
      overlay.focus();
    }
  });

  function update(image) {
    var worthIt = image.naturalWidth >= image.clientWidth * MIN_GAIN;
    if (worthIt && !image.dataset.zoomBound) {
      image.dataset.zoomBound = '1';
      image.addEventListener('click', function () {
        if (image.classList.contains('screenshot-zoomable')) open(image);
      });
      image.addEventListener('keydown', function (event) {
        if (!image.classList.contains('screenshot-zoomable')) return;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          open(image);
        }
      });
    }
    image.classList.toggle('screenshot-zoomable', worthIt);
    if (worthIt) {
      image.tabIndex = 0;
      image.setAttribute('role', 'button');
      var label = captionFor(image);
      image.setAttribute('aria-label', (label ? label + '. ' : '') + 'Show full size');
    } else if (image.dataset.zoomBound) {
      image.removeAttribute('tabindex');
      image.removeAttribute('role');
      image.removeAttribute('aria-label');
    }
  }

  images.forEach(function (image) {
    if (image.complete && image.naturalWidth) update(image);
    else image.addEventListener('load', function () { update(image); }, { once: true });
  });

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      images.forEach(function (image) { if (image.naturalWidth) update(image); });
    }, 150);
  });
})();
