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
    toast('✓ تم تثبيت البرنامج — ستجد أيقونته على سطح المكتب');
    try {
      render(true);
    } catch (x) {}
  });
  A.pwainst = async () => {
    if (!dp) return toast('من قائمة Edge (…) اختر: التطبيقات ← تثبيت هذا الموقع كتطبيق');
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
          `<div class=card><h3>📥 البرنامج على الكمبيوتر</h3><p class=mut>ثبّت البرنامج لتصبح له أيقونة على سطح المكتب ويفتح حتى لو انقطع الإنترنت. البيانات نفسها والتحديثات نفسها.</p><div class=btns><button class=pri data-a=pwainst>تثبيت البرنامج</button></div></div>`
        );
      };
      T[k].v229 = 1;
    }
  } catch (x) {
    console.error('v229', x);
  }
})();

/* v343: جوال فاتح البرنامج بوضع «موقع للكمبيوتر» (المتصفح بيتجاهل عرض الشاشة وبيرسم كأنه كمبيوتر عرضه ~980px، فشكل الجوال ما بيشتغل):
   نافذة بتشرح كيف يلغيه — مرة وحدة بكل فتحة، بعد الدخول (نافذة #m تحت شاشة الدخول) */
const deskOnPhone = () =>
  matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 600 && innerWidth > 900;
/* v345: سفاري الآيفون بوضع «طلب موقع سطح المكتب» بيعرّف حاله كماك (Macintosh)، وطريقة الإلغاء فيه غير كروم */
const deskTip = () =>
  /Macintosh/.test(navigator.userAgent)
    ? 'فتح سفاري البرنامج بوضع «موقع سطح المكتب»، لذلك يظهر كشاشة كمبيوتر. اضغط زر إعدادات الصفحة بجانب العنوان (aA) واختر «طلب موقع الهاتف» ليظهر بشكل الهاتف.'
    : 'فتح المتصفح البرنامج بوضع «موقع للكمبيوتر»، لذلك يظهر كشاشة كمبيوتر. ألغِ خيار «موقع للكمبيوتر» من قائمة المتصفح (⋮) ليظهر بشكل الهاتف.';
(function () {
  if (!deskOnPhone()) return;
  const chk = () => {
    if (!V.li) return setTimeout(chk, 2000);
    sure('البرنامج بوضع الكمبيوتر', deskTip(), 'حسناً', () => {});
  };
  setTimeout(chk, 1500);
})();

/* v276: آخر ملف — كل الملفات تحمّلت: رسم بالأيقونات والتصميم النهائي، وبعدين بتظهر الشاشة (شوف js-01-boot) */
render(true);
document.documentElement.classList.add('rdy');
