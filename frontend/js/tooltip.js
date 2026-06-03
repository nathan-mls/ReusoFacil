(function () {
  let bubble = null;
  let hideTimer = null;
  let currentAnchor = null;

  function createBubble(text) {
    const el = document.createElement('div');
    el.className = 'tooltip-bubble';
    el.textContent = text;
    document.body.appendChild(el);
    return el;
  }

  function positionBubble(anchor) {
    const rect = anchor.getBoundingClientRect();
    const bw = bubble.offsetWidth;
    const bh = bubble.offsetHeight;
    const margin = 8;

    let top = rect.top - bh - margin;
    let left = rect.left + rect.width / 2 - bw / 2;

    if (top < 4) {
      top = rect.bottom + margin;
      bubble.setAttribute('data-pos', 'bottom');
    } else {
      bubble.setAttribute('data-pos', 'top');
    }

    left = Math.max(8, Math.min(left, window.innerWidth - bw - 8));
    bubble.style.top = top + 'px';
    bubble.style.left = left + 'px';
  }

  function show(anchor, text) {
    clearTimeout(hideTimer);
    if (bubble) bubble.remove();
    currentAnchor = anchor;
    bubble = createBubble(text);
    requestAnimationFrame(() => {
      positionBubble(anchor);
      bubble.classList.add('visible');
    });
  }

  function hide() {
    currentAnchor = null;
    if (!bubble) return;
    bubble.classList.remove('visible');
    hideTimer = setTimeout(() => {
      if (bubble) { bubble.remove(); bubble = null; }
    }, 150);
  }

  function attach(el) {
    const text = el.getAttribute('title');
    if (!text || el.hasAttribute('data-tooltip')) return;
    el.setAttribute('data-tooltip', text);
    el.removeAttribute('title');
    if (!el.getAttribute('aria-label')) {
      el.setAttribute('aria-label', text);
    }
    el.addEventListener('mouseenter', () => show(el, text));
    el.addEventListener('mouseleave', hide);
    el.addEventListener('focus', () => show(el, text));
    el.addEventListener('blur', hide);
  }

  const SELECTORS = 'a[title], button[title], input[title], [role="button"][title]';

  function scan(root) {
    if (root.matches && root.matches(SELECTORS)) attach(root);
    if (root.querySelectorAll) root.querySelectorAll(SELECTORS).forEach(attach);
  }

  document.addEventListener('DOMContentLoaded', () => {
    scan(document.documentElement);

    new MutationObserver(mutations => {
      mutations.forEach(m => {
        m.addedNodes.forEach(node => {
          if (node.nodeType === 1) scan(node);
        });
        if (m.type === 'attributes' && m.target.getAttribute('title')) {
          attach(m.target);
        }
      });
    }).observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['title'],
    });
  });
})();
