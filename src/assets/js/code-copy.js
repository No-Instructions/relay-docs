// A Copy button on every code block in a docs page. The button sits over the block's top right corner
// and copies the block's text exactly as written.
(function () {
  var blocks = document.querySelectorAll('.doc-content pre');
  if (!blocks.length || !navigator.clipboard) return;
  blocks.forEach(function (pre) {
    if (pre.closest('.code-block')) return;
    var wrap = document.createElement('div');
    wrap.className = 'code-block';
    pre.parentNode.insertBefore(wrap, pre);
    wrap.appendChild(pre);
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'code-block__copy';
    button.textContent = 'Copy';
    button.setAttribute('aria-label', 'Copy this code');
    var status = document.createElement('span');
    status.className = 'visually-hidden';
    status.setAttribute('role', 'status');
    wrap.appendChild(button);
    wrap.appendChild(status);
    var timer;
    button.addEventListener('click', function () {
      var code = pre.querySelector('code') || pre;
      status.textContent = '';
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
      }).catch(function () {
        status.textContent = 'Could not copy the code';
      });
    });
  });
})();
