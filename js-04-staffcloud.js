/* ════════════════════════════════════════════════════════════
   js-04-staffcloud.js — حساب لكل موظف على Supabase (v339)
   بيشتغل بس لما sbcfg فيه users (وضع الحسابات). كل موظف بيدخل باسم المستخدم وكلمة المرور تبعه،
   والسيرفر هو اللي بيقرر شو مسموحله (الصلاحيات من جدول app_users). ما في كلمة مرور مشتركة بالمتصفح.
   بدون إنترنت: الدخول بيشتغل لمدة max_offline_hours (72 ساعة) من آخر دخول ناجح بالنت على نفس الجهاز،
   عن طريق بصمة PBKDF2 لكلمة المرور (accv) — مش كلمة المرور نفسها.
   ════════════════════════════════════════════════════════════ */

/* ACCP = نسخة طريقة الحفظ مع السيرفر (kv_batch2). السيرفر بيرفض أي جهاز أقدم من min_app_version */
const ACCP = 340,
  ACCV = 'accv',
  ACCREJ = 'sbrej',
  ACCH = 72,
  /* رسائل السيرفر (admin-users) بالعربي */
  ACCE = {
    'legacy session needed':
      'إنشاء حساب المالك مسكّر — في مالك من قبل، سجّل دخول فيه',
    'bootstrap off': 'إنشاء حساب المالك مسكّر — في مالك من قبل، سجّل دخول فيه',
    'owner exists': 'إنشاء حساب المالك مسكّر — في مالك من قبل، سجّل دخول فيه',
    'bad username': 'اسم المستخدم غير صالح (من 2 لـ 40 حرف)',
    'weak password': 'كلمة المرور 8 أحرف على الأقل',
    'username taken': 'اسم المستخدم مستخدم من قبل',
    forbidden: 'إدارة الحسابات للمالك بس',
    'not found': 'الحساب مش موجود',
    owner: 'حساب المالك ما بيتعدّل من هون',
    /* v356: «نسيت كلمة المرور» */
    'bad code': 'الرابط انتهى أو انستعمل — اطلب رابط جديد',
    'no recovery': 'هالإيميل مش مربوط بحساب فعّال',
    'bad email': 'الإيميل غير صالح',
    'email used': 'هالإيميل مربوط بحساب ثاني'
  };
const STF = {
  /* بيقرأ sbcfg مباشرة (sbCfg بـ js-04-sync بيتحمّل بعد هالملف، وon بتنسأل من أول رسمة) */
  on: () => {
    try {
      const c = JSON.parse(localStorage.getItem('sbcfg') || 'null');
      return !!(c && c.url && c.key && c.users);
    } catch (x) {
      return false;
    }
  },
  /* نفس تطبيع السيرفر (admin-users): بدون مسافات الأطراف، أحرف صغيرة، مسافة وحدة بين الكلمات */
  norm: u =>
    String(u == null ? '' : u)
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' '),
  /* الإيميل الداخلي (ما بيستقبل بريد): u-<أول 12 بايت من sha256> — نفس الحساب بالسيرفر */
  emailOf: async u => {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('sellio-user:' + STF.norm(u)));
    return (
      'u-' +
      [...new Uint8Array(b)]
        .slice(0, 12)
        .map(x => x.toString(16).padStart(2, '0'))
        .join('') +
      '@staff.usesellio.com'
    );
  },
  dev: () => {
    let d = localStorage.getItem('devid');
    if (!d) {
      d = 'd-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
      localStorage.setItem('devid', d);
    }
    return d;
  },
  /* الإيميلات الداخلية لحسابات الموظفين (غيرها = الحساب المشترك القديم) */
  staffMail: m => /@staff\.usesellio\.com$/i.test(String(m || '')),
  uid: null,
  _c: null,
  /* عميل Supabase وحيد للصفحة (نفس التخزين)؛ لو المزامنة شغّالة بنستعمل عميلها */
  cl: async () => {
    if (window.SBR && window.SBR.cl) return window.SBR.cl;
    if (STF._c) return STF._c;
    const c = sbCfg();
    await sbLib();
    STF._c = window.supabase.createClient(c.url.replace(/\/+$/, ''), c.key, { auth: sbAuthOpt() });
    return STF._c;
  },
  vGet: () => {
    try {
      return JSON.parse(localStorage.getItem(ACCV) || '{}') || {};
    } catch (x) {
      return {};
    }
  },
  vSet: L => {
    try {
      localStorage.setItem(ACCV, JSON.stringify(L));
    } catch (x) {}
  },
  /* بعد كل دخول ناجح بالنت: بصمة كلمة المرور + الصلاحيات، صالحة ACCH ساعة */
  vSave: async (u, p, s) => {
    const L = STF.vGet();
    L[STF.norm(u)] = { h: await pinHash(p), uid: s.id, name: s.name, role: s.role, perms: s.perms, exp: Date.now() + ACCH * 3600e3 };
    STF.vSet(L);
  },
  offline: async (u, p) => {
    if (STF.vp) await STF.vp;
    const x = STF.vGet()[STF.norm(u)];
    if (!x) return 'ما في دخول سابق بالإنترنت لهالحساب على هالجهاز — لازم إنترنت لأول دخول';
    if (!(await pinOk(p, x.h))) return '';
    if (Date.now() > (x.exp || 0)) return 'انتهت مدة الدخول بدون إنترنت (' + ACCH + ' ساعة) — لازم إنترنت';
    return { id: x.uid, name: x.name, role: x.role, perms: x.perms || [], off: 1 };
  },
  /* بيرجّع {id,name,role,perms} أو نص الخطأ ('' = اسم أو كلمة مرور غلط) */
  login: async (u, p) => {
    const em = await STF.emailOf(u);
    let cl = null;
    try {
      /* v346: لو المكتبة أو الجلسة علقت (سفاري) بنكمل بالدخول بدون نت بدل ما يضل الزر يلف */
      cl = await Promise.race([STF.cl(), new Promise(r => setTimeout(() => r(null), 8000))]);
    } catch (x) {}
    if (!cl || !navigator.onLine) return STF.offline(u, p);
    let r;
    try {
      r = await Promise.race([
        cl.auth.signInWithPassword({ email: em, password: p }),
        new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 15000))
      ]);
    } catch (x) {
      return STF.offline(u, p);
    }
    if (r.error) {
      if (sbNet(r.error) || /fetch|network/i.test(r.error.message || '')) return STF.offline(u, p);
      if (/banned/i.test(r.error.message || '')) return 'هالحساب موقوف — احكي مع المالك';
      return '';
    }
    const id = r.data.user.id;
    const [pr, ur] = await Promise.all([
      cl.rpc('my_perms'),
      cl.from('app_users').select('display_name,role,active').eq('user_id', id).maybeSingle()
    ]);
    const perms = (pr.data || []).filter(x => x != '_active');
    if (pr.error || ur.error || !ur.data || !ur.data.active || !(pr.data || []).includes('_active')) {
      try {
        await cl.auth.signOut({ scope: 'local' });
      } catch (x) {}
      return 'هالحساب موقوف أو مش مفعّل — احكي مع المالك';
    }
    const s = { id, name: ur.data.display_name || u, role: ur.data.role, perms };
    /* v342: بصمة الدخول بدون نت (PBKDF2) بتنحسب بالخلفية — ما بتأخر فتح البرنامج */
    STF.vp = STF.vSave(u, p, s).catch(() => {});
    STF.uid = id;
    await STF.attach(cl);
    return s;
  },
  /* أول مرة: ربط المزامنة بالعميل المسجّل، وتحميل البيانات قبل ما تنفتح الشاشة */
  attach: async cl => {
    const R = window.SBR;
    if (!R) return;
    const was = R.cl;
    R.cl = cl;
    window.SBOFF = false;
    R.attach && R.attach();
    const job = R.sync ? R.sync(STF.uid) : R.reload ? R.reload() : null;
    if (job)
      try {
        await Promise.race([job, new Promise(r => setTimeout(r, was ? 1500 : 20e3))]);
      } catch (x) {}
    sbFlush();
  },
  /* المالك أول مرة (بيشتغل بس إذا المشروع ما فيه مالك) */
  bootstrap: async (u, p) => {
    const r = await STF.fn('bootstrap', { username: u, password: p, display_name: String(u).trim() });
    return r.ok ? null : r.error || 'تعذر إنشاء الحساب';
  },
  fn: async (action, body) => {
    try {
      const cl = await STF.cl();
      const r = await cl.functions.invoke('admin-users', { body: { action, ...(body || {}) } });
      if (r.error) {
        let m = r.error.message || 'خطأ';
        try {
          const j = await r.error.context.json();
          if (j && j.error) m = j.error;
        } catch (x) {}
        return { ok: false, error: ACCE[m] || m };
      }
      const d = r.data || { ok: false, error: 'رد فاضي' };
      if (d.error) d.error = ACCE[d.error] || d.error;
      return d;
    } catch (x) {
      return { ok: false, error: 'تعذر الاتصال: ' + (x.message || x) };
    }
  },
  /* v356/v358: «نسيت كلمة المرور» برابط عالإيميل (Supabase المجاني ما بيسمح يتعدّل قالب الإيميل، والقالب الجاهز فيه رابط مش كود).
     الإيميل الحقيقي إله حساب «استرجاع» لحاله بالسيرفر (admin-users)، فإيميل الموظف الداخلي والدخول ما تغيّروا.
     عميل لحاله بالذاكرة (implicit: الرابط بيرجع بالتوكن بالعنوان)، فجلسة المزامنة ما بتنلمس */
  rcl: async () => {
    const c = sbCfg();
    await sbLib();
    return window.supabase.createClient(c.url.replace(/\/+$/, ''), c.key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, flowType: 'implicit', storageKey: 'sb-rec' }
    });
  },
  /* بيبعت رابط عالإيميل، بيرجع على نفس صفحة البرنامج. null = انبعت (السيرفر ما بيحكي إذا الإيميل مربوط بحساب أو لا) */
  recSend: async em => {
    if (!navigator.onLine) return 'لازم إنترنت';
    try {
      const r = await (await STF.rcl()).auth.resetPasswordForEmail(String(em).trim().toLowerCase(), {
        redirectTo: location.origin + location.pathname
      });
      if (!r.error) return null;
      const m = (r.error.code || '') + ' ' + (r.error.message || '');
      if (/rate|limit|429/i.test(m)) return 'انبعتت إيميلات كثير بهالساعة — جرّب بعد شوي';
      if (/not.?authori[sz]ed/i.test(m)) return 'المرسل المجاني بيبعت بس على إيميل الدخول على Supabase';
      return 'تعذر إرسال الرابط: ' + (r.error.message || 'خطأ');
    } catch (x) {
      return 'تعذر الاتصال: ' + (x.message || x);
    }
  },
  /* الرابط اللي فتح البرنامج (js-01-boot حطه بـ sbrec): {t} = توكن الاسترجاع، {err} = الرابط انتهى أو انستعمل */
  recLink: () => {
    try {
      return JSON.parse(sessionStorage.getItem('sbrec') || 'null');
    } catch (x) {
      return null;
    }
  },
  recClear: () => {
    try {
      sessionStorage.removeItem('sbrec');
    } catch (x) {}
  },
  /* كلمة مرور جديدة بتوكن الرابط (admin-users ← rec_reset). بيرجّع {ok, username} أو {ok:false, error} */
  recDone: async pw => {
    const L = STF.recLink();
    if (!L || !L.t) return { ok: false, error: ACCE['bad code'] };
    if (!navigator.onLine) return { ok: false, error: 'لازم إنترنت' };
    try {
      const cl = await STF.rcl();
      const r = await cl.functions.invoke('admin-users', {
        headers: { Authorization: 'Bearer ' + L.t },
        body: { action: 'rec_reset', password: pw }
      });
      if (r.error) {
        let m = r.error.message || 'خطأ';
        try {
          const j = await r.error.context.json();
          if (j && j.error) m = j.error;
        } catch (x) {}
        if (m == 'bad code') STF.recClear();
        return { ok: false, error: ACCE[m] || m };
      }
      const d = r.data || { ok: false, error: 'رد فاضي' };
      if (d.ok) STF.recClear();
      return d;
    } catch (x) {
      return { ok: false, error: 'تعذر الاتصال: ' + (x.message || x) };
    }
  },
  /* تأكيد كلمة مرور الموظف الداخل (للحذف) — من بصمة آخر دخول على هالجهاز */
  check: async p => {
    if (!V.staff) return false;
    const x = Object.values(STF.vGet()).find(y => y.uid == V.staff.id);
    return !!(x && (await pinOk(p, x.h)));
  },
  /* v357: أرقام فواتير محجوزة لهالجهاز (invblk = {u: مشروع Supabase، d: الجهاز، sale/ret: [{f,t}]}).
     السيرفر (inv_reserve) بيعطي كل جهاز أرقام ما حدا غيره بياخذها، و kv_inv_put2 ما بيغيّر رقم من حجز نفس الجهاز */
  BLKK: 'invblk',
  /* [عدد الأرقام اللي بتنحجز، احجز جديد لما يضل أقل من هيك] */
  BLKN: { sale: [50, 15], ret: [20, 5] },
  blkGet: () => {
    try {
      const c = JSON.parse(localStorage.getItem('sbcfg') || 'null'),
        b = JSON.parse(localStorage.getItem(STF.BLKK) || 'null');
      return c && c.users && b && b.u == c.url && b.d == STF.dev() ? b : null;
    } catch (x) {
      return null;
    }
  },
  blk: s => {
    const b = STF.blkGet();
    return (b && b[s]) || [];
  },
  /* بينادى من sbFlush بعد ما يرفع الطابور (يعني متصل): بيشيل الحجوزات اللي خلصت، وبيحجز جديد لما يقرّب يخلص.
     الحجز بالنت بس، فالأرقام بتكون جاهزة قبل ما ينقطع النت */
  blkFill: async cl => {
    if (STF._bf || !cl || !STF.uid || !STF.on() || !navigator.onLine) return;
    STF._bf = 1;
    try {
      const c = JSON.parse(localStorage.getItem('sbcfg')),
        d = STF.dev(),
        b = STF.blkGet() || { u: c.url, d },
        L = Object.values(D.invs);
      for (const s of ['sale', 'ret']) {
        const f = invNoF(s),
          B = (b[s] || []).filter(x => blkUsed(L, f, x) < x.t);
        b[s] = B;
        if (STF._bno[s] || B.reduce((a, x) => a + x.t - blkUsed(L, f, x), 0) >= STF.BLKN[s][1]) continue;
        const r = await cl.rpc('inv_reserve', { p_series: s, p_n: STF.BLKN[s][0], p_dev: d });
        if (r.error) {
          /* ما في صلاحية (كاشير بدون مرتجع) أو الدالة مش موجودة ← ما بنعيد المحاولة بهالفتحة */
          if (!sbNet(r.error)) STF._bno[s] = 1;
          continue;
        }
        const x = r.data || {};
        if (+x.from > 0 && +x.to >= +x.from) B.push({ f: +x.from, t: +x.to });
      }
      localStorage.setItem(STF.BLKK, JSON.stringify(b));
    } catch (x) {
    } finally {
      STF._bf = 0;
    }
  },
  _bno: {},
  /* العمليات المرفوضة من السيرفر ما بتضيع: بتنحفظ هون (آخر 50) */
  rej: (op, d) => {
    try {
      const L = JSON.parse(localStorage.getItem(ACCREJ) || '[]');
      L.push({ at: Date.now(), code: d.code, why: String(d.reason || '').slice(0, 200), op });
      localStorage.setItem(ACCREJ, JSON.stringify(L.slice(-50)));
    } catch (x) {}
  }
};
window.STF = STF;
