/* ===== كتلة 13 ===== */
/* v177: دخول الإعدادات باسم المستخدم وكلمة المرور */
(function () {
  const ACC = () => (D.meta && D.meta.adm && D.meta.adm.h ? D.meta.adm : null);
  const H = p => sha('adm:' + p);
  const nu = u =>
    String(u || '')
      .trim()
      .toLowerCase();
  const inp = (id, lb, ty, ph) =>
    `<label>${lb}<input id=${id} type=${ty || 'text'} value="${e((V.admv || {})[id] || '')}" autocomplete=off ${ph ? `placeholder="${e(ph)}"` : ''} style="direction:ltr;text-align:center"></label>`;
  function loginPage() {
    const a = ACC();
    if (!a)
      return `<div class=card style="max-width:420px;margin:24px auto"><h3 style="margin:0 0 6px">🔐 إنشاء حساب الإعدادات</h3><p class=mut style="margin:0 0 10px">من الآن، يكون الدخول إلى صفحة الإعدادات باسم مستخدم وكلمة مرور. اختر اسم مستخدم وكلمة مرور (6 أحرف أو أرقام على الأقل) واحفظهما في مكان آمن.</p>
${D.meta.pw && D.meta.pw.h ? inp('admpin', 'رمز الأقسام الحالي (للتأكد من أنك صاحب البرنامج)', 'password') : ''}${inp('admu', 'اسم المستخدم')}${inp('admp', 'كلمة المرور', 'password')}${inp('admp2', 'تأكيد كلمة المرور', 'password')}
<p id=admerr class=bad style="min-height:1em;margin:6px 2px"></p><div class=btns><button class=pri data-a=admcreate>إنشاء الحساب والدخول</button><button data-a=tab data-id=home>رجوع</button></div></div>`;
    return `<div class=card style="max-width:420px;margin:24px auto"><h3 style="margin:0 0 6px">🔐 الدخول للإعدادات</h3><p class=mut style="margin:0 0 10px">اكتب اسم المستخدم وكلمة المرور.</p>
${inp('admu', 'اسم المستخدم')}${inp('admp', 'كلمة المرور', 'password')}
<p id=admerr class=bad style="min-height:1em;margin:6px 2px"></p><div class=btns><button class=pri data-a=admlogin>دخول</button><button data-a=tab data-id=home>رجوع</button></div>
<p style="margin:10px 2px 0"><a href="#" data-a=admforgot class=mut>نسيت كلمة المرور؟</a></p></div>`;
  }
  function acctCard() {
    const a = ACC();
    return `<div class=card><div class=kv><span>🔐 داخل الإعدادات باسم: <b dir=ltr>${e(a ? a.u : '')}</b></span><span><button data-a=admchg>تغيير اسم المستخدم / كلمة المرور</button> <button data-a=admout>خروج من الإعدادات</button></span></div></div>`;
  }
  const err = t => {
    const x = $('#admerr');
    if (x) x.textContent = t || '';
  };
  const val = id => {
    const x = $('#' + id);
    return x ? x.value : '';
  };
  const focus1 = () =>
    setTimeout(() => {
      const a = document.activeElement;
      if (a && /^adm/.test(a.id || '')) return;
      const x = (V.admf && $('#' + V.admf)) || $('#admpin') || $('#admu');
      if (x) {
        x.focus();
        try {
          const n = x.value.length;
          x.setSelectionRange && x.type != 'password' && x.setSelectionRange(n, n);
        } catch (_) {}
      }
    }, 30);
  document.addEventListener('input', ev => {
    const t = ev.target;
    if (t && /^adm(u|p|p2|pin)$/.test(t.id)) {
      V.admv = V.admv || {};
      V.admv[t.id] = t.value;
      V.admf = t.id;
    }
  });
  async function doLogin() {
    const a = ACC();
    if (!a) return;
    if (pinLock()) return err(pinLock());
    const u = val('admu').trim(),
      p = val('admp').trim();
    if (!u || !p) return err('اكتب اسم المستخدم وكلمة المرور');
    if (nu(u) == nu(a.u) && (await pinTry('adm:' + p, a.h))) {
      V.admOk = true;
      V.admv = {};
      V.admf = null;
      toast('أهلاً ' + a.u);
      if (V.snPend) return snGo(V.snPend); /* v286: كمّل الأمر اللي انطلب من القائمة الجانبية */
      render(true);
      return;
    }
    if (nu(u) != nu(a.u)) await pinTry('', a.h);
    err(pinLock() || 'اسم المستخدم أو كلمة المرور غير صحيحة');
    if (V.admv) V.admv.admp = '';
    V.admf = 'admp';
    const x = $('#admp');
    if (x) {
      x.value = '';
      x.focus();
    }
  }
  async function doCreate() {
    if (ACC()) return render(true);
    const u = val('admu').trim(),
      p = val('admp').trim(),
      p2 = val('admp2').trim();
    if (D.meta.pw && D.meta.pw.h) {
      const pin = val('admpin').trim();
      if (!pin || !(await pinOk(pin, D.meta.pw.h))) return err('رمز الأقسام غير صحيح');
    }
    if (u.length < 3) return err('اسم المستخدم 3 أحرف على الأقل');
    if (p.length < 6) return err('كلمة المرور 6 أحرف أو أرقام على الأقل');
    if (p !== p2) return err('كلمتا المرور غير متطابقتين');
    put('meta', 'adm', { u, h: await pinHash('adm:' + p), t: Date.now() });
    V.admOk = true;
    V.admv = {};
    V.admf = null;
    toast('تم إنشاء حساب الإعدادات');
    if (V.snPend) return snGo(V.snPend);
    render(true);
  }
  function setNew(title, cb) {
    ask(
      title,
      [
        ['u', 'اسم المستخدم الجديد', 'text', ACC() ? ACC().u : ''],
        ['p', 'كلمة المرور الجديدة (6 على الأقل)', 'password', ''],
        ['p2', 'تأكيد كلمة المرور', 'password', '']
      ],
      async o => {
        const u = String(o.u || '').trim();
        if (u.length < 3) return toast('اسم المستخدم 3 أحرف على الأقل');
        if (String(o.p).length < 6) return toast('كلمة المرور 6 أحرف أو أرقام على الأقل');
        if (o.p !== o.p2) return toast('كلمتا المرور غير متطابقتين');
        put('meta', 'adm', { u, h: await pinHash('adm:' + o.p), t: Date.now() });
        toast('تم حفظ اسم المستخدم وكلمة المرور');
        cb && cb();
      }
    );
  }
  document.addEventListener(
    'keydown',
    ev => {
      const t = ev.target;
      if (!t || ev.key != 'Enter' || !/^adm(u|p|p2|pin)$/.test(t.id)) return;
      ev.preventDefault();
      ev.stopPropagation();
      ACC() ? doLogin() : doCreate();
    },
    true
  );
  Object.assign(A, {
    admlogin: () => doLogin(),
    admcreate: () => doCreate(),
    admout: () => {
      V.admOk = false;
      V.sv = null;
      V.tab = 'home';
      render(true);
    },
    admchg: () => {
      const a = ACC();
      if (!a) return;
      ask('تأكيد كلمة المرور الحالية', [['p', 'كلمة المرور الحالية', 'password', '']], async o => {
        if (!(await pinOk('adm:' + o.p, a.h))) return toast('كلمة المرور الحالية غير صحيحة');
        setNew('اسم مستخدم وكلمة مرور جديدة');
      });
    },
    admforgot: async () => {
      const rec = D.meta.pw && D.meta.pw.h ? D.meta.pw : D.meta.lp && D.meta.lp.h ? D.meta.lp : null;
      if (!rec) return toast('لا يوجد رمز آخر للتحقق — تواصل مع الدعم');
      const ok = await pinVerify(
        D.meta.pw && D.meta.pw.h
          ? 'أدخل رمز الأقسام لإعادة تعيين الحساب'
          : 'أدخل رمز دخول البرنامج لإعادة تعيين الحساب',
        rec
      );
      if (ok)
        setNew('إعادة تعيين حساب الإعدادات', () => {
          V.admOk = true;
          render(true);
        });
    }
  });
  try {
    const k = T.findIndex(t => t[0] == 'set');
    if (k >= 0 && !T[k].adm) {
      const f = T[k][2];
      T[k][2] = () => {
        if (!V.admOk) {
          focus1();
          return loginPage();
        }
        return acctCard() + f();
      };
      T[k].adm = 1;
    }
    const i = LK.indexOf('set');
    if (i >= 0) LK.splice(i, 1);
  } catch (x) {
    console.error('adm init', x);
  }
})();
/* ===== كتلة 14 ===== */
/* v178: منع التعليق بصفحة دخول الإعدادات */
/* (مدموج بـ render بالملف js-04-core.js) */
