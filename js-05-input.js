/* ===== كتلة 6 ===== */
(function () {
  const NUM = /^[\s\u2066\-−+]*[\d٠-٩][\d٠-٩,.\s]*(%|\s*(JD|USD|\$|د\.أ|ر\.س|د\.إ))?[\s\u2069]*$/,
    WR = p =>
      p &&
      (p.classList.contains('ptw') ||
        p.classList.contains('xw') ||
        p.classList.contains('mvl') ||
        /overflow/.test(p.getAttribute('style') || ''));
  let q = 0;
  function fx() {
    q = 0;
    document.querySelectorAll('#main table:not([style]),#m table:not([style])').forEach(tb => {
      if (tb.closest('#rc')) return;
      if (!tb.classList.contains('xl')) {
        tb.classList.add('xl');
        const p = tb.parentElement;
        if (WR(p)) p.classList.add('xw');
        else {
          const w = document.createElement('div');
          w.className = 'xw';
          p.insertBefore(w, tb);
          w.appendChild(tb);
        }
      }
      [...tb.rows].forEach((r, i) => {
        if (r.dataset.x) return;
        r.dataset.x = 1;
        const c = [...r.cells],
          th = c.length && c.every(x => x.tagName == 'TH');
        if (th) r.classList.add(i == 0 || r.parentElement.tagName == 'THEAD' ? 'xh' : 'xt');
        for (const x of c) {
          if (x.querySelector('input,select,button')) continue;
          const t = x.textContent.trim();
          if (t && NUM.test(t)) {
            x.classList.add('xn');
            if (/^[\s\u2066]*[-−]\s*[\d٠-٩]/.test(t) && !/^0*[.,]?0*$/.test(t.replace(/[-−\s]/g, ''))) x.classList.add('xneg');
          }
        }
      });
    });
  }
  new MutationObserver(() => {
    if (!q) q = requestAnimationFrame(fx);
  }).observe(document.documentElement, { childList: true, subtree: true });
  fx();
})();

/* ===== كتلة 7 ===== */
(function () {
  const isN = t =>
    t instanceof HTMLInputElement &&
    !t.readOnly &&
    !t.disabled &&
    (t.type == 'number' || t.inputMode == 'decimal' || t.inputMode == 'numeric');
  document.addEventListener(
    'focusin',
    ev => {
      const t = ev.target;
      if (!isN(t)) return;
      if (!t.placeholder) t.placeholder = '0';
      t.dataset.sf = 1;
      const v = t.value; /* v368: كتابة سريعة (قارئ/كيبورد) قبل التحديد ما بتنمسح */
      setTimeout(() => {
        try {
          if (document.activeElement === t && t.value === v) t.select();
        } catch (x) {}
      }, 0);
    },
    true
  );
  document.addEventListener(
    'mouseup',
    ev => {
      const t = ev.target;
      if (t && t.dataset && t.dataset.sf) {
        delete t.dataset.sf;
        ev.preventDefault();
      }
    },
    true
  );
  document.addEventListener(
    'keydown',
    ev => {
      const t = ev.target;
      if (t && t.dataset) delete t.dataset.sf;
      if (isN(t) && ev.key == 'Delete' && !ev.ctrlKey) {
        t.value = '';
        t.dispatchEvent(new Event('input', { bubbles: true }));
        ev.preventDefault();
      }
    },
    true
  );
})();
