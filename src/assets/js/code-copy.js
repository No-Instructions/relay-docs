// Copy full code blocks and explicitly marked inline values.
(function () {
  if (!navigator.clipboard) return;

  function addCopyButton(container, code, label) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'code-block__copy';
    button.textContent = 'Copy';
    button.setAttribute('aria-label', label);
    var status = document.createElement('span');
    status.className = 'visually-hidden';
    status.setAttribute('aria-live', 'polite');
    container.appendChild(button);
    container.appendChild(status);
    var timer;
    button.addEventListener('click', function () {
      navigator.clipboard.writeText(code.innerText.replace(/\n$/, '')).then(function () {
        button.textContent = 'Copied';
        button.setAttribute('data-copied', '');
        status.textContent = 'Copied to clipboard';
        clearTimeout(timer);
        timer = setTimeout(function () {
          button.textContent = 'Copy';
          button.removeAttribute('data-copied');
          status.textContent = '';
        }, 1600);
      });
    });
  }

  document.querySelectorAll('.doc-content pre').forEach(function (pre) {
    if (pre.closest('.code-block')) return;
    var wrap = document.createElement('div');
    wrap.className = 'code-block';
    pre.parentNode.insertBefore(wrap, pre);
    wrap.appendChild(pre);
    addCopyButton(wrap, pre.querySelector('code') || pre, 'Copy this code');
  });

  document.querySelectorAll('.doc-content .inline-copy').forEach(function (container) {
    var code = container.querySelector('code');
    if (code) addCopyButton(container, code, container.dataset.copyLabel || 'Copy this value');
  });
})();
