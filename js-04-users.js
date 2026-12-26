/* ════════════════════════════════════════════════════════════
   js-04-users.js — الحسابات والدخول
   الموظفين والصلاحيات، شاشة الدخول ولوحة الأرقام، نافذة تأكيد الحذف، وتشفير كلمات المرور.
   ════════════════════════════════════════════════════════════ */


/* ── الموظفين والصلاحيات ── */
const ROLES = {
    /* v339: الكاشير بيعمل مرتجع (طلب إياد) */
    cashier: { n: 'كاشير', d: 'البيع والفواتير والمرتجع، إغلاق الصندوق، العملاء والديون فقط', p: ['ret'] },
    supervisor: {
      n: 'مشرف',
      d: '+ خصم، مرتجع، تعديل الفواتير، المواد والمخزون والمشتريات، التقارير',
      p: ['disc', 'ret', 'edit', 'stk', 'rep']
    },
    manager: {
      n: 'مدير',
      d: 'كل الصلاحيات بما فيها الإعدادات والموظفين',
      p: ['disc', 'ret', 'edit', 'stk', 'rep', 'set']
    }
  },
  TABP = {
    ai: 'set',
    items: 'stk',
    stock: 'stk',
    buy: 'stk',
    imp: 'stk',
    rep: 'rep',
    acc: 'rep',
    arv: 'rep',
    ivf: 'edit',
    set: 'set'
  };
const usrL = () => Object.entries((D.meta.staff || {}).list || {}).filter(([, x]) => x && x.active !== false);
const staffOn = () => {
  /* v339: وضع حسابات السيرفر = الدخول دايماً مطلوب */
  if (window.STF && STF.on()) return true;
  const S = D.meta.staff;
  return !!(S && S.on && usrL().length);
};
const mgrs = () => (window.STF && STF.on() ? [] : usrL()).filter(([, x]) => x.role == 'manager').map(([, x]) => x);
function usrMig() {
  const S = D.meta.staff || {},
    lp = D.meta.lp && D.meta.lp.h ? D.meta.lp : null,
    adm = D.meta.adm && D.meta.adm.h ? D.meta.adm : null;
  if (S.u || (!S.on && !lp && !adm)) return;
  const list = S.on ? { ...(S.list || {}) } : {};
  if (!S.on)
    list.owner = {
      name: (adm && adm.u) || 'المدير',
      role: 'manager',
      h: lp ? lp.h : '',
      active: true,
      ...(adm ? { h2: adm.h } : {})
    };
  const q = V.quiet;
  V.quiet = true;
  try {
    put('meta', 'staff', { ...S, on: true, u: 1, list });
  } finally {
    V.quiet = q;
  }
}
const can = p => {
  if (!staffOn()) return true;
  if (!V.staff) return false;
  /* v339: بوضع الحسابات الصلاحيات من السيرفر (my_perms) */
  if (V.staff.perms) return V.staff.perms.includes(p);
  const r = ROLES[V.staff.role];
  return !!r && r.p.includes(p);
};
const noPerm = () => toast('ليس لديك صلاحية لهذا الإجراء');
/* v339: بوضع حسابات السيرفر القائمة من السيرفر (admin-users)، وإدارتها للمالك بس */
const ACCR = { manager: 'مدير', cashier: 'كاشير', supervisor: 'مشرف', owner: 'المالك' };
function accSet() {
  if (!can('users'))
    return '<div class=card><h3>سجل الحسابات</h3><p class=mut style="margin:0">إدارة الحسابات للمالك بس.</p></div>';
  if (!V.accL) {
    V.accL = 'load';
    STF.fn('list').then(r => {
      V.accL = r.ok ? r.users || [] : r.error;
      if (r.ok) lgNamesAll(V.accL);
      render(true);
    });
  }
  const L = V.accL;
  return (
    `<div class=card><h3>سجل الحسابات</h3><p class=mut style="margin:0">كل موظف إله حساب على السيرفر باسم مستخدم وكلمة مرور. السيرفر هو اللي بيحدد شو بيقدر يعمل: الكاشير البيع والفواتير والمرتجع وإغلاق الصندوق، والمدير كل شي إلا إدارة الحسابات واسترجاع النسخ.</p></div>` +
    `<div class=card><div class=btns style="margin:0 0 8px"><button class=pri data-a=accadd>＋ إنشاء حساب</button></div>` +
    (L == 'load'
      ? '<p class=mut>جاري التحميل...</p>'
      : typeof L == 'string'
        ? `<p class=bad>${e(L)}</p>`
        : L.map(
            x =>
              `<div class=kv><span><b>${e(x.display_name || x.username)}</b> <small class=mut data-noi18n>${e(x.username)}</small> <small class=mut>${ACCR[x.role] || x.role}${x.active ? '' : ' — موقوف'}</small>` +
              (x.rec ? `<br><small class=mut>إيميل الاسترجاع: <span data-noi18n>${e(x.rec.email)}</span> ${x.rec.ok ? '✓' : '— ما تأكد لسا'}</small>` : '') +
              `</span><span>` +
              (V.staff && x.user_id == V.staff.id ? `<button data-a=accrec data-id=${e(x.user_id)}>إيميل الاسترجاع</button> ` : '') +
              `<button data-a=accpw data-id=${e(x.user_id)}>كلمة المرور</button>` +
              (x.role == 'owner'
                ? ''
                : ` <button data-a=accedit data-id=${e(x.user_id)}>تعديل</button> <button data-a=accact data-id=${e(x.user_id)}>${x.active ? 'إيقاف' : 'تفعيل'}</button>`) +
              '</span></div>'
          ).join('')) +
    '</div>'
  );
}
const accOne = id => (Array.isArray(V.accL) ? V.accL : []).find(x => x.user_id == id),
  accDo = async (act, b, ok) => {
    const r = await STF.fn(act, b);
    if (!r.ok) return toast(r.error);
    toast(ok);
    V.accL = null;
    render(true);
  },
  accRole = v => ['r', 'الدور', 'sel', v, [['cashier', 'كاشير — البيع والفواتير والمرتجع'], ['manager', 'مدير — كل شي إلا الحسابات والاسترجاع']], null],
  accPwChk = (o, r) => (r.p.length < 8 ? 'كلمة المرور 8 أحرف على الأقل' : r.p !== r.p2 ? 'كلمتا المرور غير متطابقتين' : '');
function staffSet() {
  if (window.STF && STF.on()) return accSet();
  const S = D.meta.staff || { list: {} },
    L = Object.entries(S.list || {});
  return (
    `<div class=card><h3>سجل الحسابات</h3><p class=mut style="margin:0">أنشئ حساباً لكل شخص يستخدم البرنامج: المدير يرى كل شيء، والكاشير البيع والفواتير فقط. عند فتح البرنامج يدخل كل واحد باسم المستخدم وكلمة المرور، وتُسجَّل الفواتير باسمه.</p></div>
<div class=card><h3>الأدوار والصلاحيات</h3>${rOpt(L)
      .map(([, r]) => r)
      .map(
        r =>
          `<div class=kv><b>${r.n}</b><span class=mut style="flex:1;text-align:start;margin-inline-start:12px">${r.d}` +
          `</span></div>`
      )
      .join('')}</div>
<div class=card>` +
    `<div class=btns style="margin:0 0 8px"><button class=pri data-a=staffadd>＋ إنشاء حساب</button>` +
    `</div>${
      L.map(
        ([id, x]) =>
          `<div class=kv><span><b>${e(x.name)}</b> <small class=mut>${(ROLES[x.role] || {}).n || ''}${x.active === false ? ' — موقوف' : ''}</small>` +
          `</span><span><button data-a=staffedit data-id=${id}>تعديل</button> <button data-a=staffact data-id=${id}>${x.active === false ? 'تفعيل' : 'إيقاف'}` +
          `</button> <button class=clr data-a=staffdel data-id=${id}>حذف</button></span></div>`
      ).join('') || '<p class=mut>لا توجد حسابات — أنشئ أول حساب بدور مدير</p>'
    }</div>`
  );
}
/* v316: الأدوار المعروضة مدير وكاشير؛ المشرف بيطلع بس إذا في مستخدم قديم عنده هالدور */
const rOpt = L => Object.entries(ROLES).filter(([k]) => k != 'supervisor' || L.some(([, x]) => x.role == k)),
  rSel = (L, v) => ['r', 'الدور', 'sel', v, rOpt(L).map(([k, r]) => [k, r.n + ' — ' + r.d]), null],
  /* فحص نافذة المستخدم: الاسم لازم وما بيتكرر، وكلمة المرور 4 أحرف على الأقل ومطابقة للتأكيد (فاضية بالتعديل = بتضل) */
  usrChk = (L, id, edit) => (o, r) =>
    !o.n
      ? 'اكتب اسم المستخدم'
      : L.some(([k, x]) => k != id && usrKey(x.name) == usrKey(o.n))
        ? 'اسم المستخدم مستخدم من قبل'
        : edit && !r.p && !r.p2
          ? ''
          : r.p.length < 4
            ? 'كلمة المرور 4 أحرف على الأقل'
            : r.p !== r.p2
              ? 'كلمتا المرور غير متطابقتين'
              : '';
const stfSave = (S, list) => {
  const n = { ...S, on: true, u: 1, list };
  if (!Object.values(list).some(x => x.role == 'manager' && x.active !== false)) {
    toast('يجب أن يبقى مدير فعّال واحد على الأقل');
    return false;
  }
  put('meta', 'staff', n);
  return true;
};

/* ── تسجيل الدخول ولوحة الأرقام والرموز ── */
function lgUpdate() {
  const el = $('#lg');
  if (V.li) {
    if (el.style.display != 'none') {
      el.style.display = 'none';
      el.innerHTML = '';
      V.lgm = '';
      window.__kp = null;
    }
    $('#snv').inert = false;
    $('#main').inert = false;
    return;
  }
  $('#snv').inert = true;
  $('#main').inert = true;
  if (V.mr && !(window.STF && STF.on())) usrMig();
  const mode = !V.mr ? 'load' : needSetup() ? 'setup' : staffOn() ? 'in' : 'new';
  if (V.lgm == mode) return;
  V.lgm = mode;
  el.style.display = 'flex';
  if (mode == 'load') {
    el.className = '';
    el.innerHTML = '<div class=box><h2>POS</h2><p class=mut>جاري التحميل...</p><p class=mut id=lgver style="font-size:11px;opacity:.6"></p></div>';
    /* v347: رقم النسخة تحت «جاري التحميل» — من صورة الشاشة بنعرف إذا الجهاز لسا على نسخة قديمة */
    Promise.resolve(window.__runVer)
      .then(v => {
        const x = document.getElementById('lgver');
        if (x) x.textContent = 'نسخة ' + (v || '—');
      })
      .catch(() => {});
    return;
  }
  if (mode == 'setup') {
    el.className = '';
    return swDraw();
  }
  lgIn(mode);
}
const LGI = {
    u: '<circle cx=12 cy=8 r=4 /><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    p: '<rect x=5 y=11 width=14 height=9 rx=2 /><path d="M8 11V8a4 4 0 018 0v3"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx=12 cy=12 r=3 />',
    dn: '<path d="M6 9.5l6 6 6-6"/>',
    ok: '<path d="M5 12.5l4.5 4.5L19 7.5" pathLength=1 />'
  },
  lgSvg = (k, w) =>
    `<svg viewBox="0 0 24 24" width=${w || 20} height=${w || 20} fill=none stroke=currentColor stroke-width=${k == 'ok' ? 2.6 : 1.8} stroke-linecap=round stroke-linejoin=round aria-hidden=true>${LGI[k]}</svg>`;
function lgForm(el, c) {
  let busy = false;
  const q = s => el.querySelector(s),
    /* v364: أسماء الحسابات بقائمة تحت خانة الاسم (c.names = [{u: اسم المستخدم، n: الاسم الظاهر، r: الدور}]) */
    N = c.names || [],
    inp = (id, ph, ty, ic, v) =>
      `<label class=kf>${lgSvg(ic)}<input id=${id} class=kti type=${ty} autocomplete=off placeholder="${ph}"${v ? ` value="${e(v)}"` : ''}>` +
      (ty == 'password' ? `<button type=button class=keye data-k=eye tabindex=-1 aria-label="إظهار كلمة المرور">${lgSvg('eye')}</button>` : '') +
      (id == 'lgu' && N.length
        ? `<button type=button class="keye kdn" data-k=names tabindex=-1 aria-label="اختيار الحساب" aria-expanded=false>${lgSvg('dn')}</button><span class=kus hidden>` +
          N.map(
            (x, i) =>
              `<button type=button class=ku data-k=name data-i=${i} tabindex=-1><b data-noi18n>${e(x.u)}</b><small>${x.n && usrKey(x.n) != usrKey(x.u) ? `<span data-noi18n>${e(x.n)}</span> — ` : ''}${e(ACCR[x.r] || '')}</small></button>`
          ).join('') +
          '</span>'
        : '') +
      '</label>',
    co = c.big && UI().co;
  el.className = 'kp';
  el.innerHTML =
    (c.big ? '<i class=korb></i><i class="korb k2"></i>' : '') +
    `<div class=kb><div class=kl>POS</div>${co ? `<div class=kco data-noi18n>${e(co)}</div>` : ''}<h3>${e(c.title)}</h3>` +
    (c.sub ? `<p class=ksub>${e(c.sub)}</p>` : '') +
    (c.user != null ? inp('lgu', c.uph || 'اسم المستخدم', c.uty || 'text', 'u', c.user) : '') +
    (c.code ? inp('lgc', 'الكود', 'text', 'p') : '') +
    (c.nopw ? '' : inp('lgp', c.pph || 'كلمة المرور', 'password', 'p')) +
    (c.pw2 ? inp('lgp2', 'تأكيد كلمة المرور', 'password', 'p') : '') +
    `<div class=kmsg></div><button class=kok data-k=ok><span>${e(c.ok || 'دخول')}</span></button>` +
    (c.cancel ? '<button class=kx data-k=cancel>إلغاء</button>' : '') +
    (c.alt ? `<button class=kx data-k=alt>${e(c.alt[0])}</button>` : '') +
    (c.alt2 ? `<button class=kx data-k=alt2>${e(c.alt2[0])}</button>` : '') +
    '</div>';
  ((c.user && q('#lgp')) || q('.kti')).focus();
  const kick = (x, k) => {
    x.classList.remove(k);
    void x.offsetWidth;
    x.classList.add(k);
  };
  const list = q('.kus'),
    isOpen = () => !!list && !list.hidden,
    show = on => {
      if (!list || on == isOpen()) return;
      list.hidden = !on;
      list.parentNode.classList.toggle('open', on);
      q('.kdn').setAttribute('aria-expanded', on);
      if (on) mark(Math.max(0, N.findIndex(x => usrKey(x.u) == usrKey(q('#lgu').value))));
    },
    mark = i => {
      const L = list.children;
      for (let j = 0; j < L.length; j++) L[j].classList.toggle('sel', j == i);
      L[i].scrollIntoView({ block: 'nearest' });
    },
    pick = i => {
      q('#lgu').value = N[i].u;
      show(false);
      q('.kmsg').textContent = '';
      q('#lgp').value = '';
      q('#lgp').focus();
    };
  async function submit() {
    if (busy) return;
    const o = { u: (q('#lgu') || {}).value || '', p: (q('#lgp') || {}).value || '', p2: (q('#lgp2') || {}).value || '', c: (q('#lgc') || {}).value || '' };
    busy = true;
    q('.kok').classList.add('busy');
    let r;
    try {
      r = await c.onDone(o);
    } catch (x) {
      r = 'حدث خطأ';
    }
    const box = q('.kb');
    if (!box) return;
    q('.kok').classList.remove('busy');
    if (typeof r == 'function') {
      window.__kp = null;
      box.classList.add('ok');
      q('.kok').innerHTML = lgSvg('ok', 26);
      el.classList.add('out');
      return setTimeout(r, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 420);
    }
    busy = false;
    if (!r) return;
    q('.kmsg').textContent = r;
    kick(box, 'sh');
    if (q('#lgp')) q('#lgp').value = '';
    if (q('#lgp2')) q('#lgp2').value = '';
    (q('#lgp') || q('.kti')).focus();
  }
  el.onclick = ev => {
    const b = ev.target.closest('[data-k]');
    if (b && b.dataset.k == 'names') return show(!isOpen());
    show(false);
    if (!b) return;
    if (b.dataset.k == 'name') return pick(+b.dataset.i);
    if (b.dataset.k == 'ok') return submit();
    if (b.dataset.k == 'eye') {
      const i = b.parentNode.querySelector('input'),
        on = i.type == 'password';
      i.type = on ? 'text' : 'password';
      b.classList.toggle('on', on);
      return i.focus();
    }
    if (b.dataset.k == 'alt') return c.alt[1]();
    if (b.dataset.k == 'alt2') return c.alt2[1]();
    if (c.cancel) c.cancel();
  };
  /* v342: ما عاد في حركة مع كل حرف (كانت بتجبر المتصفح يعيد حساب الصفحة كلها مع كل كبسة) */
  el.oninput = () => {
    show(false);
    const box = q('.kb');
    if (box) box.classList.remove('sh');
  };
  window.__kp = ev => {
    const dn = ev.key == 'ArrowDown';
    if (isOpen() && (dn || ev.key == 'ArrowUp')) {
      ev.preventDefault();
      const i = [...list.children].findIndex(x => x.classList.contains('sel'));
      mark((i + (dn ? 1 : N.length - 1)) % N.length);
    } else if (dn && list && document.activeElement == q('#lgu')) {
      ev.preventDefault();
      show(true);
    } else if (isOpen() && (ev.key == 'Enter' || ev.key == 'Escape')) {
      ev.preventDefault();
      if (ev.key == 'Enter') pick([...list.children].findIndex(x => x.classList.contains('sel')));
      else show(false);
    } else if (ev.key == 'Enter') {
      ev.preventDefault();
      submit();
    } else if (ev.key == 'Escape' && c.cancel) {
      ev.preventDefault();
      c.cancel();
    }
  };
}
/* اسم المستخدم بيتقارن بدون مسافات الأطراف وبدون فرق الأحرف الكبيرة والصغيرة */
const usrKey = n => String(n || '').trim().toLowerCase(),
  LGU = 'lgu',
  LGUS = 'lgus',
  hello = () => (h => (h >= 5 && h < 12 ? 'صباح الخير' : 'مساء الخير'))(new Date().getHours());
/* v364: أسماء الحسابات لشاشة الدخول. بوضع حسابات السيرفر بتنحفظ على الجهاز بس (أسماء وأدوار، بدون كلمات مرور):
   كل حساب دخل من هالجهاز، ولما يدخل المالك بتيجي كل الحسابات الفعّالة. الموقع مفتوح للكل، فالسيرفر ما بيعطي الأسماء قبل الدخول. */
function lgNames() {
  if (!(window.STF && STF.on())) return usrL().map(([, x]) => ({ u: x.name, r: x.role }));
  try {
    const L = JSON.parse(localStorage.getItem(LGUS) || 'null');
    if (Array.isArray(L)) return L;
  } catch (x) {}
  /* أول مرة: اللي دخلوا من هالجهاز قبل v364 */
  return Object.entries(STF.vGet()).map(([u, x]) => ({ u, n: x.name, r: x.role }));
}
const lgNamesSet = L => {
    try {
      localStorage.setItem(LGUS, JSON.stringify(L));
    } catch (x) {}
  },
  lgNamesAll = U => lgNamesSet(U.filter(x => x.active).map(x => ({ u: x.username, n: x.display_name || '', r: x.role })));
function lgIn(mode) {
  const el = $('#lg');
  if (mode == 'in' && window.STF && STF.on()) return lgAcc(el);
  if (mode == 'in') {
    const L = usrL();
    return lgForm(el, {
      big: 1,
      title: hello(),
      sub: 'سجّل الدخول باسم المستخدم وكلمة المرور',
      user: localStorage.getItem(LGU) || (L.length == 1 ? L[0][1].name : ''),
      names: lgNames(),
      onDone: async o => {
        if (pinLock()) return pinLock();
        if (o.p.length < 4) return 'كلمة المرور 4 أحرف على الأقل';
        const hit = usrL().find(([, x]) => usrKey(x.name) == usrKey(o.u));
        if (!(await pinTry(o.p, hit ? hit[1] : []))) return pinLock() || 'اسم المستخدم أو كلمة المرور غير صحيحة';
        const [id, x] = hit;
        return () => {
          localStorage.setItem(LGU, x.name);
          V.staff = { id, name: x.name, role: x.role };
          lgFin();
        };
      }
    });
  }
  lgForm(el, {
    big: 1,
    title: 'أنشئ حساب المدير',
    sub: 'هذا الحساب يرى كل شيء، ومنه تنشئ حسابات الكاشير',
    user: '',
    pw2: true,
    ok: 'إنشاء الحساب',
    onDone: async o => {
      const n = o.u.trim();
      if (!n) return 'اكتب اسم المستخدم';
      if (o.p.length < 4) return 'كلمة المرور 4 أحرف على الأقل';
      if (o.p !== o.p2) return 'كلمتا المرور غير متطابقتين';
      const x = { name: n, role: 'manager', h: await pinHash(o.p), active: true };
      return () => {
        stfSave(D.meta.staff || {}, { owner: x });
        localStorage.setItem(LGU, n);
        V.staff = { id: 'owner', name: n, role: x.role };
        lgFin();
      };
    }
  });
}
/* v339: الدخول بحسابات السيرفر (كل موظف حسابه).
   v341: شاشة دخول عادية — انشال «أنشئ حساب المالك» (المالك موجود) و«رجوع للحساب المشترك» (الحساب المشترك مسكّر على السيرفر) */
function lgAcc(el) {
  lgForm(el, {
    big: 1,
    title: hello(),
    sub: 'سجّل الدخول باسم المستخدم وكلمة المرور',
    user: localStorage.getItem(LGU) || '',
    names: lgNames(),
    alt: ['نسيت كلمة المرور؟', () => lgForgot(el)],
    onDone: async o => {
      if (pinLock()) return pinLock();
      const n = o.u.trim();
      if (!n) return 'اكتب اسم المستخدم';
      const s = await STF.login(n, o.p);
      if (typeof s == 'string') {
        if (s) return s;
        pinTry('', []);
        return pinLock() || 'اسم المستخدم أو كلمة المرور غير صحيحة';
      }
      return () => {
        localStorage.setItem(PINLK, '{}');
        localStorage.setItem(LGU, n);
        lgNamesSet([...lgNames().filter(x => usrKey(x.u) != usrKey(n)), { u: n, n: s.name, r: s.role }]);
        V.staff = s;
        lgFin();
        if (!s.off && can('users')) STF.fn('list').then(r => r.ok && lgNamesAll(r.users || []));
        if (s.off) toast('دخلت بدون إنترنت — العمليات بتنرفع لما يرجع النت');
      };
    }
  });
}
/* v356: «نسيت كلمة المرور» — كود عالإيميل المربوط بالحساب (الربط من «الحسابات»)، وبعدها كلمة مرور جديدة */
const lgMail = m => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m);
function lgForgot(el, em) {
  lgForm(el, {
    big: 1,
    title: 'نسيت كلمة المرور',
    sub: 'اكتب الإيميل المربوط بحسابك، وببعتلك عليه كود',
    user: em || '',
    uph: 'الإيميل',
    uty: 'email',
    nopw: 1,
    ok: 'ابعت الكود',
    cancel: () => lgAcc(el),
    onDone: async o => {
      const m = o.u.trim().toLowerCase();
      if (!lgMail(m)) return 'اكتب الإيميل صح';
      const r = await STF.recSend(m);
      if (r) return r;
      return () => lgCode(el, m);
    }
  });
}
function lgCode(el, em) {
  lgForm(el, {
    big: 1,
    title: 'اكتب الكود',
    sub: 'إذا الإيميل مربوط بحساب، وصلك عليه كود. اكتبه مع كلمة المرور الجديدة',
    code: 1,
    pph: 'كلمة المرور الجديدة',
    pw2: true,
    ok: 'غيّر كلمة المرور',
    cancel: () => lgForgot(el, em),
    alt: ['ابعت الكود مرة ثانية', () => STF.recSend(em).then(r => toast(r || 'انبعت كود جديد'))],
    onDone: async o => {
      if (!/^\d{6,10}$/.test(o.c.trim())) return 'اكتب الكود اللي وصلك';
      if (o.p.length < 8) return 'كلمة المرور 8 أحرف على الأقل';
      if (o.p !== o.p2) return 'كلمتا المرور غير متطابقتين';
      const r = await STF.recCode(em, o.c, 'rec_reset', { password: o.p });
      if (!r.ok) return r.error || 'حدث خطأ';
      return () => {
        /* بصمة الدخول بدون نت القديمة ما بتضل تفتح بكلمة المرور القديمة على هالجهاز */
        const L = STF.vGet();
        delete L[STF.norm(r.username)];
        STF.vSet(L);
        localStorage.setItem(LGU, r.username || '');
        lgAcc(el);
        toast('تغيّرت كلمة المرور — ادخل فيها');
      };
    }
  });
}
function lgFin() {
  window.__kp = null;
  V.lgm = '';
  V.li = true;
  V.tab = 'pos';
  render(true);
  if (!curShift()) A.open();
}
function pinAsk(o) {
  return new Promise(res => {
    const pp = $('#pp');
    pp.style.display = 'flex';
    const done = v => {
      pp.style.display = 'none';
      pp.innerHTML = '';
      window.__kp = null;
      res(v);
    };
    o.cancel = () => done(null);
    o.done = done;
    o.go(pp, done);
  });
}
/* rec = مستخدم ({h,h2}) أو قائمة مستخدمين (أي واحد منهم بيقبل، مثل «كلمة مرور المدير») */
async function pinVerify(title, rec) {
  const L = [].concat(rec || []);
  const ok = await pinAsk({
    go: (pp, done) =>
      lgForm(pp, {
        title,
        cancel: () => done(false),
        onDone: async o => {
          if (pinLock()) return pinLock();
          if (o.p.length < 4) return 'كلمة المرور 4 أحرف على الأقل';
          if (!(await pinTry(o.p, L))) return pinLock() || 'كلمة المرور خاطئة';
          return () => done(true);
        }
      })
  });
  return ok === true;
}

/* ── نافذة تأكيد الحذف (cdel) ── */
/* الحذف النهائي: كلمة مرور مدير دايماً (حتى لو المدير هو الداخل) */
function cdel(t, cb) {
  /* v339: بوضع الحسابات الحذف لصاحب صلاحية الحذف، بكلمة مروره هو */
  if (window.STF && STF.on()) {
    if (!can('del') && !can('set')) return noPerm();
    return pinAsk({
      go: (pp, done) =>
        lgForm(pp, {
          title: t,
          cancel: () => done(false),
          onDone: async o => {
            if (pinLock()) return pinLock();
            if (!(await STF.check(o.p))) return (pinTry('', []), pinLock() || 'كلمة المرور خاطئة');
            return () => done(true);
          }
        })
    }).then(ok => ok === true && cb());
  }
  const M = mgrs();
  if (!M.length) return cb();
  pinVerify(t, M).then(ok => {
    if (ok) cb();
  });
}

/* ── تشفير الرموز وقفل الشاشات ── */
/* v226: تشفير الرموز بـPBKDF2 بملح عشوائي (الرموز القديمة بتنقبل وبتتحوّل لحالها) */
const PBK_IT = 150000,
  hx = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
async function pbk(p, salt, it) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode('shop:' + p), 'PBKDF2', false, [
    'deriveBits'
  ]);
  return hx(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: it }, k, 256));
}
async function pinHash(p) {
  if (!(window.crypto && crypto.subtle)) return sha(p);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return 'p2$' + PBK_IT + '$' + btoa(String.fromCharCode(...salt)) + '$' + (await pbk(p, salt, PBK_IT));
}
function pinUpg(oldH, newH) {
  try {
    const q = V.quiet;
    V.quiet = true;
    try {
      const S = D.meta.staff;
      if (S && S.list) {
        let ch = 0;
        const L = { ...S.list };
        for (const id in L)
          for (const f of ['h', 'h2'])
            if (L[id] && L[id][f] === oldH) {
              L[id] = { ...L[id], [f]: newH };
              ch = 1;
            }
        if (ch) put('meta', 'staff', { ...S, list: L });
      }
    } finally {
      V.quiet = q;
    }
  } catch (x) {
    console.warn('pinUpg', x);
  }
}
async function pinOk(p, h) {
  if (!h || p == null) return false;
  h = String(h);
  if (h.startsWith('p2$')) {
    const [, it, sb, dg] = h.split('$');
    try {
      const salt = Uint8Array.from(atob(sb), c => c.charCodeAt(0));
      const v = await pbk(p, salt, +it || PBK_IT);
      let d = v.length ^ dg.length;
      for (let i = 0; i < v.length; i++) d |= v.charCodeAt(i) ^ (dg.charCodeAt(i) || 0);
      return d === 0;
    } catch (x) {
      return false;
    }
  }
  const ok = (await sha(p)) === h;
  if (ok && window.crypto && crypto.subtle) {
    pinHash(p)
      .then(n => pinUpg(h, n))
      .catch(() => {});
  }
  return ok;
}
const PINLK = 'pinlock';
function pinLkGet() {
  try {
    return JSON.parse(localStorage.getItem(PINLK) || 'null') || {};
  } catch (x) {
    return {};
  }
}
function pinLock() {
  const w = (pinLkGet().u || 0) - Date.now();
  if (!(w > 0)) return '';
  return 'محاولات خاطئة كثيرة — انتظر ' + (w > 9e4 ? Math.ceil(w / 6e4) + ' دقيقة' : Math.ceil(w / 1e3) + ' ثانية');
}
/* R = تشفير رمز، أو مستخدم/قائمة مستخدمين ({h, h2}: h2 = كلمة سر الإعدادات القديمة، كانت بتتشفّر مع 'adm:') */
async function pinTry(p, R) {
  let ok = false;
  for (const x of typeof R == 'string' ? [{ h: R }] : [].concat(R || []))
    if ((await pinOk(p, x.h)) || (x.h2 && (await pinOk('adm:' + p, x.h2)))) {
      ok = true;
      break;
    }
  const s = ok ? {} : pinLkGet();
  if (!ok) {
    s.f = (s.f || 0) + 1;
    if (s.f % 5 == 0) s.u = Date.now() + Math.min(3e4 * 2 ** (s.f / 5 - 1), 9e5);
  }
  try {
    localStorage.setItem(PINLK, JSON.stringify(s));
  } catch (x) {}
  return ok;
}
window.pinOk = pinOk;
window.pinHash = pinHash;
window.pinTry = pinTry;
window.pinLock = pinLock;
async function sha(s) {
  if (!(window.crypto && crypto.subtle)) return btoa(unescape(encodeURIComponent('shop:' + s)));
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('shop:' + s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}

/* ── الأوامر (أزرار data-a=…) ── */
Object.assign(A, {
staffpg: () => {
    V.sv = 'staff';
    render(true);
  },
staffadd: () => {
    const S = D.meta.staff || { list: {} },
      L = Object.entries(S.list || {});
    ask(
      'حساب جديد',
      [
        ['n', 'اسم المستخدم', 'text', ''],
        rSel(L, 'cashier'),
        ['p', 'كلمة المرور', 'password', ''],
        ['p2', 'تأكيد كلمة المرور', 'password', '']
      ],
      async o => {
        if (stfSave(S, { ...(S.list || {}), [uid()]: { name: o.n, role: o.r, h: await pinHash(o.p), active: true } }))
          toast('تمت إضافة الحساب');
      },
      usrChk(L, null)
    );
  },
staffedit: d => {
    const S = D.meta.staff || { list: {} },
      L = Object.entries(S.list || {}),
      x = (S.list || {})[d.id];
    if (!x) return;
    ask(
      'تعديل حساب',
      [
        ['n', 'اسم المستخدم', 'text', x.name],
        rSel(L, x.role),
        ['p', 'كلمة مرور جديدة (اتركها فاضية لتبقى كما هي)', 'password', ''],
        ['p2', 'تأكيد كلمة المرور', 'password', '']
      ],
      async o => {
        const y = { ...x, name: o.n, role: o.r };
        if (o.p) {
          y.h = await pinHash(o.p);
          delete y.h2;
          delete y.n;
        }
        if (stfSave(S, { ...S.list, [d.id]: y })) {
          if (V.staff && V.staff.id == d.id) V.staff = { id: d.id, name: o.n, role: o.r };
          if (localStorage.getItem(LGU) == x.name) localStorage.setItem(LGU, o.n);
          toast('تم الحفظ');
        }
      },
      usrChk(L, d.id, 1)
    );
  },
staffact: d => {
    const S = D.meta.staff || { list: {} },
      x = (S.list || {})[d.id];
    if (!x) return;
    if (stfSave(S, { ...S.list, [d.id]: { ...x, active: x.active === false } })) render(true);
  },
staffdel: d => {
    const S = D.meta.staff || { list: {} },
      x = (S.list || {})[d.id];
    if (!x) return;
    ask('حذف الموظف «' + x.name + '»؟ (فواتيره السابقة تبقى باسمه)', [], () => {
      const l = { ...S.list };
      delete l[d.id];
      if (stfSave(S, l)) render(true);
    });
  },
accadd: () =>
    ask(
      'حساب جديد',
      [
        ['n', 'اسم المستخدم', 'text', ''],
        accRole('cashier'),
        ['p', 'كلمة المرور', 'password', ''],
        ['p2', 'تأكيد كلمة المرور', 'password', '']
      ],
      o => accDo('create', { username: o.n, display_name: o.n, role: o.r, password: o.p }, 'تمت إضافة الحساب'),
      (o, r) => (!o.n ? 'اكتب اسم المستخدم' : accPwChk(o, r))
    ),
accedit: d => {
    const x = accOne(d.id);
    if (!x) return;
    ask('تعديل حساب', [['n', 'الاسم الظاهر', 'text', x.display_name || x.username], accRole(x.role)], o =>
      accDo('update', { user_id: d.id, display_name: o.n, role: o.r }, 'تم الحفظ')
    );
  },
accpw: d => {
    const x = accOne(d.id);
    if (!x) return;
    ask(
      'كلمة مرور جديدة — ' + (x.display_name || x.username),
      [
        ['p', 'كلمة المرور', 'password', ''],
        ['p2', 'تأكيد كلمة المرور', 'password', '']
      ],
      o => accDo('password', { user_id: d.id, password: o.p }, 'تم تغيير كلمة المرور'),
      accPwChk
    );
  },
accrec: d => {
    const x = accOne(d.id);
    if (!x) return;
    ask(
      'إيميل استرجاع كلمة المرور',
      [['m', 'الإيميل (اتركه فاضي لإلغاء الربط)', 'email', (x.rec && x.rec.email) || '']],
      async o => {
        const m = o.m.toLowerCase();
        if (!m) return accDo('rec_del', {}, 'انلغى ربط الإيميل');
        const r = await STF.fn('rec_set', { email: m });
        if (!r.ok) return toast(r.error);
        V.accL = null;
        render(true);
        const s = await STF.recSend(m);
        if (s) return toast(s);
        ask('اكتب الكود اللي وصلك على ' + m, [['c', 'الكود', 'text', '']], async o2 => {
          const r2 = await STF.recCode(m, o2.c, 'rec_ok');
          toast(r2.ok ? 'تم ربط الإيميل — إذا نسيت كلمة المرور بيوصلك كود عليه' : r2.error);
          V.accL = null;
          render(true);
        });
      },
      (o, r) => (r.m && !lgMail(r.m) ? 'اكتب الإيميل صح' : '')
    );
  },
accact: d => {
    const x = accOne(d.id);
    if (x) accDo('update', { user_id: d.id, active: !x.active }, x.active ? 'تم إيقاف الحساب' : 'تم تفعيل الحساب');
  },
logout: () => {
    V.hist = [];
    V.staff = null;
    const m = $('#m');
    if (m) m.style.display = 'none';
    V.pt = false;
    V.li = false;
    V.lgm = '';
    V.tab = 'home';
    render(true);
  },
});
