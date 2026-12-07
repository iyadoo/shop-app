/* ===== كتلة 42 ===== */
/* v226: كلمة سر Supabase ما بتنحفظ + تقريب المبالغ لـ3 خانات + فحص تطابق الفاتورة */
(function () {
  window.sbAskPw = email =>
    new Promise(ok => {
      try {
        ask(
          'تسجيل الدخول لحساب البيانات',
          [['p', 'كلمة مرور حساب Supabase (' + (email || '') + ')', 'password', '']],
          o => ok((o && o.p) || '')
        );
      } catch (x) {
        ok(prompt(I18N.tr('كلمة مرور حساب Supabase')) || '');
      }
    });
  const hasSb = () => {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (/^sb-.*-auth-token$/.test(k)) {
          const v = JSON.parse(localStorage.getItem(k) || 'null');
          if (v && v.refresh_token) return true;
        }
      }
    } catch (x) {}
    return false;
  };
  const hasFb = () => {
    try {
      const a = JSON.parse(localStorage.getItem('fbauth2') || 'null');
      return !!(a && a.rt);
    } catch (x) {
      return false;
    }
  };
  const strip = () => {
    try {
      const c = JSON.parse(localStorage.getItem('sbcfg') || 'null');
      if (!c || !c.pw) return;
      if (!hasSb() || !hasFb()) return;
      window.__sbpw = window.__sbpw || c.pw;
      delete c.pw;
      localStorage.setItem('sbcfg', JSON.stringify(c));
    } catch (x) {}
  };
  setTimeout(strip, 8000);
  setInterval(strip, 60000);
  /* التقريب وفحص الفاتورة صاروا بـ js-04-save.js (fixMoney) وبينادوا من put */
  window.__r3 = rnd3;
  window.__fixInv = fixInvMoney;
})();
