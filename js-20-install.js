/* ===== كتلة 44 ===== */
/* v229: تثبيت البرنامج على الكمبيوتر وفتحه بدون إنترنت */
(function () {
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.STAGING) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(x => console.warn('sw', x));
    });
  }
  let dp = null;
  const inst = () => window.matchMedia && matchMedia('(display-mode: standalone)').matches;
  window.addEventListener('beforeinstallprompt', ev => {
    ev.preventDefault();
    dp = ev;
    try {
      render(true);
    } catch (x) {}
  });
  window.addEventListener('appinstalled', () => {
    dp = null;
    toast('✓ تم تثبيت البرنامج — بتلاقي أيقونته على سطح المكتب');
    try {
      render(true);
    } catch (x) {}
  });
  A.pwainst = async () => {
    if (!dp) return toast('من قائمة Edge (…) اختار: التطبيقات ← تثبيت هذا الموقع كتطبيق');
    dp.prompt();
    try {
      await dp.userChoice;
    } catch (x) {}
    dp = null;
    try {
      render(true);
    } catch (x) {}
  };
  try {
    const k = T.findIndex(t => t[0] == 'box');
    if (k >= 0 && !T[k].v229) {
      const f = T[k][2];
      T[k][2] = function () {
        const h = f.apply(this, arguments);
        if (inst() || location.protocol !== 'https:') return h;
        return (
          h +
          `<div class=card><h3>📥 البرنامج على الكمبيوتر</h3><p class=mut>ثبّت البرنامج عشان يصير إله أيقونة على سطح المكتب وينفتح حتى لو النت مقطوع. نفس البيانات ونفس التحديثات.</p><div class=btns><button class=pri data-a=pwainst>تثبيت البرنامج</button></div></div>`
        );
      };
      T[k].v229 = 1;
    }
  } catch (x) {
    console.error('v229', x);
  }
})();
