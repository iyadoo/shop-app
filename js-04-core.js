/* ════════════════════════════════════════════════════════════
   js-04-core.js — قلب البرنامج. الأقسام بالترتيب:
   ١. الأساسيات: أدوات صغيرة، البيانات D، الحالة V، التخزين المحلي، الرسائل
   ٢. حماية البيع: تنبيهات المخزون، متوسط التكلفة، تقريب المبالغ، سجل التدقيق، منع البيع تحت الصفر
   ٣. الحفظ: put و del (كل تعديل على البيانات بيمر من هون)
   ٤. حسابات الصندوق والفواتير (الوردية، الترقيم، المجاميع)
   ٥. شاشة البيع (pos)
   ٦. شاشة الفواتير: القائمة، التعديل، الأرشيف
   ٧. شاشة الصندوق
   ٨. شاشة المواد والمخزون
   ٩. التقارير وحركة المادة
   ١٠. المحاسبة
   ١١. استيراد البيانات من Excel والحركة اليومية
   ١٢. العملاء والديون
   ١٣. التبويبات، الوضع (pos/admin)، المظهر والأيقونات
   ١٤. الصفحة الرئيسية: الطقس والساعة
   ١٥. الإعدادات
   ١٦. لوحة المؤشرات
   ١٧. الجرد بالأمر (ذكاء اصطناعي)
   ١٨. العملة
   ١٩. الإعداد الأول والتحديثات
   ٢٠. فتح الصندوق الإجباري، أيقونات التنقل، زر الرجوع
   ٢١. الرسم: render
   ٢٢. الطباعة والباركود
   ٢٣. النسخ الاحتياطي على الكمبيوتر
   ٢٤. إتمام البيع وحفظ الفاتورة
   ٢٥. نموذج المادة: الأكواد والبطاقات
   ٢٦. الفواتير المعلّقة والبحث بشاشة البيع
   ٢٧. المشتريات
   ٢٨. استيراد المواد من Excel
   ٢٩. قارئ الباركود بالكاميرا
   ٣٠. التركيز على خانة البحث
   ٣١. الموظفين والصلاحيات
   ٣٢. تسجيل الدخول ولوحة الأرقام والرموز
   ٣٣. إغلاق الصندوق
   ٣٤. قفل التعديل على الفواتير القديمة
   ٣٥. تشفير الرموز وقفل الشاشات
   ٣٦. الأوامر A (كل زر data-a=... إله أمر هون)
   ٣٧. أحداث الصفحة (كبس، كتابة، لوحة المفاتيح) وأول رسم
   ٣٨. السحابة Supabase: المزامنة، الطابور، النسخ والاسترجاع
   (ترتيب الأسماء مهم: const/let ما بينستعملوا قبل ما ينعرّفوا)
   ════════════════════════════════════════════════════════════ */

/* ════════════════════════════════════════════════════════════
   ١. الأساسيات: أدوات صغيرة، البيانات D، الحالة V، التخزين المحلي، الرسائل
   ════════════════════════════════════════════════════════════ */
const $ = s => document.querySelector(s),
  e = s =>
    String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]),
  N = x => (Math.round((x || 0) * 100) / 100).toLocaleString('en'),
  fd = t => new Date(t).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' }),
  uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const D = {
    items: {},
    cats: {},
    invs: {},
    shifts: {},
    custs: {},
    meta: {},
    holds: {},
    purchases: {},
    clients: {},
    expenses: {}
  },
  PAY = { cash: 'كاش', visa: 'فيزا', click: 'CliQ', debt: 'دين' };
let db = null,
  V = {
    tab: 'home',
    cart: [],
    ret: false,
    pay: 'cash',
    cust: '',
    q: '',
    cat: '',
    inv: null,
    sel: -1,
    stm: null,
    rq: '',
    last: null
  };
function loadLS() {
  try {
    Object.assign(D, JSON.parse(localStorage.getItem('shopdata') || '{}'));
  } catch (x) {}
}
function saveLS() {
  try {
    localStorage.setItem('shopdata', JSON.stringify(D));
  } catch (x) {}
}
function toast(t) {
  const x = $('#t');
  x.textContent = t;
  x.style.opacity = 1;
  clearTimeout(toast.h);
  toast.h = setTimeout(() => (x.style.opacity = 0), 2200);
}

/* ════════════════════════════════════════════════════════════
   ٢. حماية البيع: تنبيهات المخزون، متوسط التكلفة، تقريب المبالغ، سجل التدقيق، منع البيع تحت الصفر
   ════════════════════════════════════════════════════════════ */
/* v221: صندوق مسكّر، تنبيهات البيع، متوسط التكلفة المرجّح */
const isClosed = i => !!(i && i.sh && D.shifts[i.sh] && D.shifts[i.sh].close);
let lastW = '',
  pSnap = null;
function stockWarn(id) {
  const it = D.items[id];
  if (!it || V.ret) return;
  const inC = V.cart.filter(l => l.id == id).reduce((a, l) => a + (+l.q || 0), 0),
    left = (+it.qty || 0) - inC;
  let m = '';
  if (left < 0) m = '⚠ ' + it.name + ': الكمية بالمخزون ' + N(+it.qty || 0) + ' بس';
  else if (!(+it.cost > 0)) m = '⚠ ' + it.name + ': ما إلها تكلفة — الربح رح يطلع غلط';
  if (m && m != lastW) {
    lastW = m;
    toast(m);
    setTimeout(() => {
      if (lastW == m) lastW = '';
    }, 4000);
  }
}
function avgCost(o, S0) {
  const agg = {};
  for (const l of o.lines) {
    if (!S0[l.id]) continue;
    const a = agg[l.id] || (agg[l.id] = { q: 0, v: 0 });
    a.q += +l.q || 0;
    a.v += (+l.q || 0) * (+l.p || 0);
  }
  const q0 = V.quiet;
  V.quiet = true;
  try {
    for (const [iid, a] of Object.entries(agg)) {
      const it = D.items[iid];
      if (!it || !(a.q > 0)) continue;
      const s = S0[iid],
        oq = Math.max(0, s.q),
        avg = s.c > 0 && oq > 0 ? (oq * s.c + a.v) / (oq + a.q) : a.v / a.q;
      const nc = Math.round(avg * 1000) / 1000;
      if (nc > 0 && Math.abs(nc - (+it.cost || 0)) > 1e-9)
        putBase('items', iid, { ...it, cost: nc, lpc: Math.round((a.v / a.q) * 1000) / 1000 });
    }
  } finally {
    V.quiet = q0;
  }
}
/* v226: تقريب المبالغ لـ3 خانات + فحص تطابق الفاتورة */
const rnd3 = x => {
  const n = +x;
  return isFinite(n) ? Math.round(n * 1000) / 1000 : 0;
};
const fixInvMoney = o => {
  if (!o || typeof o != 'object' || !Array.isArray(o.lines)) return o;
  const n = { ...o };
  n.lines = o.lines.map(l =>
    l && typeof l == 'object'
      ? { ...l, ...(l.p != null ? { p: rnd3(l.p) } : {}), ...(l.c != null ? { c: rnd3(l.c) } : {}) }
      : l
  );
  if (n.total != null) n.total = rnd3(n.total);
  if (n.disc != null) n.disc = rnd3(n.disc);
  if (n.pay && typeof n.pay == 'object') {
    const p = {};
    for (const k in n.pay) p[k] = typeof n.pay[k] == 'number' ? rnd3(n.pay[k]) : n.pay[k];
    n.pay = p;
  }
  if (!n.void && n.lines.length && n.total != null) {
    const sum = rnd3(n.lines.reduce((a, l) => a + (+l.q || 0) * (+l.p || 0), 0)),
      want = rnd3(sum - (+n.disc || 0));
    if (Math.abs(want - n.total) > 0.0005) {
      const d = rnd3(sum - n.total);
      console.warn('inv mismatch', n.no, { sum, disc: n.disc, total: n.total });
      n.disc = d;
      n.adj = 1;
      if (!V.quiet) toast('⚠ انصلح خصم الفاتورة ' + (n.no || '') + ' ليطابق الإجمالي (' + M(n.total) + ')');
    }
    if (n.pay) {
      const ps = rnd3(Object.values(n.pay).reduce((a, v) => a + (typeof v == 'number' ? v : 0), 0));
      if (Math.abs(ps - n.total) > 0.0005 && !V.quiet)
        toast('⚠ مجموع طرق الدفع (' + M(ps) + ') مش مطابق لإجمالي الفاتورة (' + M(n.total) + ')');
    }
  }
  return n;
};
const fixPurMoney = o => {
  if (!o || typeof o != 'object') return o;
  const n = { ...o };
  if (Array.isArray(o.lines))
    n.lines = o.lines.map(l => (l && typeof l == 'object' && l.p != null ? { ...l, p: rnd3(l.p) } : l));
  for (const k of ['total', 'disc', 'paid']) if (typeof n[k] == 'number') n[k] = rnd3(n[k]);
  return n;
};
const fixMoney = (c, o) => {
  if (c == 'invs') return fixInvMoney(o);
  if (c == 'purchases') return fixPurMoney(o);
  if (c == 'expenses' && o && typeof o.amt == 'number') return { ...o, amt: rnd3(o.amt) };
  if (c == 'items' && o && typeof o == 'object') {
    const n = { ...o };
    for (const k of ['price', 'cost', 'lpc']) if (typeof n[k] == 'number') n[k] = rnd3(n[k]);
    return n;
  }
  return o;
};
/* v228: سجل التدقيق + منع البيع تحت الصفر (auditLog بـ js-19) */
function auditPut(c, id, o) {
  if (c == 'meta' && (id == 'dlog' || id == 'pdlog') && o && Array.isArray(o.list) && o.list[0]) {
    const prev = ((D.meta[id] || {}).list || [])[0];
    const e0 = o.list[0];
    if (!prev || prev.at !== e0.at)
      auditLog(
        id == 'dlog'
          ? e0.void
            ? 'inv_void'
            : e0.full
              ? 'inv_delete'
              : 'inv_delete'
          : e0.edit
            ? 'pur_edit'
            : 'pur_delete',
        { ref: e0.id, before: e0.inv || e0.before || e0.pur || null }
      );
  } else if (c == 'invs' && D.invs && D.invs[id] && o) {
    const b = D.invs[id];
    if (
      !b.void &&
      !o.void &&
      (b.total !== o.total ||
        JSON.stringify(b.lines) !== JSON.stringify(o.lines) ||
        JSON.stringify(b.pay) !== JSON.stringify(o.pay))
    )
      auditLog('inv_edit', {
        ref: id,
        no: b.no,
        before: { total: b.total, lines: b.lines, pay: b.pay, disc: b.disc || 0 },
        after: { total: o.total, lines: o.lines, pay: o.pay, disc: o.disc || 0 }
      });
  } else if (c == 'items' && D.items && D.items[id] && o) {
    const b = D.items[id];
    const ch = {};
    if (!V.quiet) for (const k of ['price', 'cost', 'name', 'code']) if (b[k] !== o[k]) ch[k] = [b[k], o[k]];
    if (Object.keys(ch).length) auditLog('item_edit', { ref: id, name: b.name, ch });
  } else if (
    c == 'shifts' &&
    D.shifts &&
    D.shifts[id] &&
    o &&
    D.shifts[id].close &&
    o.close &&
    D.shifts[id].close !== o.close
  )
    auditLog('shift_reclose', { ref: id });
}
const negShort = id => {
  const it = D.items[id];
  if (!it || V.ret) return false;
  const inC = V.cart.filter(l => l.id == id).reduce((a, l) => a + (+l.q || 0), 0);
  return (+it.qty || 0) - inC - 1 < 0;
};
function negGate(id, go) {
  if (!window.auditLog || !(D.meta.neg && D.meta.neg.on)) return go();
  if (!id || !negShort(id)) return go();
  const it = D.items[id];
  if (!(D.meta.pw && D.meta.pw.h)) {
    toast('⚠ ' + it.name + ': الكمية ما بتكفي');
    return;
  }
  pinVerify('الكمية ما بتكفي (' + it.name + ': ' + N(+it.qty || 0) + ') — رمز المدير للموافقة', D.meta.pw).then(ok => {
    if (ok) {
      auditLog('neg_sale', { ref: id, name: it.name, qty: +it.qty || 0 });
      go();
    }
  });
}

/* ════════════════════════════════════════════════════════════
   ٣. الحفظ: put و del (كل تعديل على البيانات بيمر من هون)
   ════════════════════════════════════════════════════════════ */
/* put: الطبقات المدموجة بالترتيب (كانت أغلفة فوق بعض بملفات 16..19) */
function put(c, id, o) {
  /* v228 سجل التدقيق */ if (window.auditLog)
    try {
      auditPut(c, id, o);
    } catch (x) {}
  /* v226 تقريب */ if (window.__fixInv) o = fixMoney(c, o);
  /* v221 فاتورة مشتريات جديدة → متوسط التكلفة */ const np =
    c == 'purchases' && pSnap && o && o.lines && !(D.purchases && D.purchases[id]);
  /* v207 زبون جديد برقم → رسالة ترحيب واتساب */ const wa =
    window.waWelcome && c == 'clients' && !V.quiet && o && o.phone && !(D.clients && D.clients[id]);
  const r = putBase(c, id, o);
  if (wa && !V.ret) waWelcome(id, o.phone, o.name);
  if (np) {
    const S0 = pSnap;
    pSnap = null;
    avgCost(o, S0);
  }
  return r;
}
/* v232: حماية من خلط ملفات قديمة وجديدة (لو نت ضعيف جاب ملف قديم من الكاش): الأغلفة القديمة بتنكشف وبنعيد التحميل مرة وحدة */
window.addEventListener('load', () => {
  try {
    const mixed = window.put !== put0__ || window.render !== render0__ || window.del !== del0__;
    if (!mixed) {
      sessionStorage.removeItem('mixfix');
      return;
    }
    console.warn('mixed versions');
    if (sessionStorage.getItem('mixfix')) return;
    sessionStorage.setItem('mixfix', '1');
    (typeof caches != 'undefined'
      ? caches.keys().then(ks => Promise.all(ks.map(k => caches.delete(k))))
      : Promise.resolve()
    )
      .catch(() => {})
      .then(() => location.reload());
  } catch (x) {}
});
function putBase(c, id, o) {
  D[c][id] = o;
  if (window.bkDirty) bkDirty();
  if (db)
    db.collection(c)
      .doc(id)
      .set(o)
      .catch(() => toast('تعذر الحفظ — تحقق من صلاحيات الكتابة'));
  else saveLS();
  if (!V.quiet) render(true);
}
function del(c, id) {
  /* v228 سجل التدقيق */ if (window.auditLog)
    try {
      if ((c == 'items' || c == 'invs' || c == 'purchases' || c == 'expenses') && D[c] && D[c][id])
        auditLog('delete_' + c, { ref: id, before: D[c][id] });
    } catch (x) {}
  delete D[c][id];
  if (window.bkDirty) bkDirty();
  if (db)
    db.collection(c)
      .doc(id)
      .delete()
      .catch(() => {});
  else saveLS();
  if (!V.quiet) render(true);
}
const put0__ = put,
  render0__ = render,
  del0__ = del;

/* ════════════════════════════════════════════════════════════
   ٤. حسابات الصندوق والفواتير (الوردية، الترقيم، المجاميع)
   ════════════════════════════════════════════════════════════ */
const curShift = () => Object.entries(D.shifts).find(([, s]) => !s.close),
  gk = i => {
    const n = +(i.g || i.no);
    return isFinite(n) ? n : -1e9 + (+i.ts || 0) / 1e6;
  },
  nextG = () => Math.max(0, ...Object.values(D.invs).map(gk)) + 1,
  nextNo = () =>
    Math.max(
      0,
      ...Object.values(D.invs)
        .filter(i => !i.rs)
        .map(i => +i.no || 0)
    ) + 1,
  retNo = () => {
    const L = Object.values(D.invs);
    return Math.max(L.filter(i => i.ret && !i.rs).length, ...L.filter(i => i.rs).map(i => +i.no || 0)) + 1;
  },
  gross = () => V.cart.reduce((s, l) => s + l.p * l.q, 0),
  dAmt = () => {
    const d = V.disc;
    if (!d || !(d.v > 0)) return 0;
    const g = gross();
    return Math.min(g, d.t == 'p' ? (g * d.v) / 100 : d.v);
  },
  dl = () => {
    const g = gross(),
      a = dAmt();
    if (!(a > 0) || !(g > 0)) return V.cart;
    const f = (g - a) / g;
    return V.cart.map(l => ({ ...l, p0: l.p, p: Math.round(l.p * f * CP) / CP }));
  },
  tot = () => Math.round(dl().reduce((s, l) => s + l.p * l.q, 0) * CP) / CP;
function ask(t, fs, cb) {
  const m = $('#m');
  m.innerHTML =
    `<div class=box><h3>${e(t)}</h3>${fs.map(([k, l, ty, v, op, ph]) => `<label>${e(l)}${ty == 'sel' ? `<select data-k=${k}>${ph === null ? '' : `<option value="">${e(ph || 'بدون صنف')}</option>`}${op.map(([id, c]) => `<option value="${id}" ${v == id ? 'selected' : ''}>${e(typeof c == 'string' ? c : c.name)}</option>`).join('')}</select>` : `<input data-k=${k} type=${ty == 'ro' ? 'text' : ty || 'text'} value="${e(v)}" ${ty == 'number' ? 'step=any inputmode=decimal' : ''}${ty == 'ro' ? ' readonly style="opacity:.75;font-weight:700;letter-spacing:1px;direction:ltr;text-align:center"' : ''}>`}</label>`).join('')}<div class=row>` +
    `<button class=pri id=ok>موافق</button><button id=no>إلغاء</button></div></div>`;
  m.style.display = 'flex';
  const f = m.querySelector('input');
  if (f) f.focus();
  m.querySelectorAll('input').forEach(
    i =>
      (i.onkeydown = ev => {
        if (ev.key == 'Enter') $('#ok').click();
        if (ev.key == 'Escape') $('#no').click();
      })
  );
  $('#no').onclick = () => (m.style.display = 'none');
  $('#ok').onclick = () => {
    const o = {};
    m.querySelectorAll('[data-k]').forEach(
      i => (o[i.dataset.k] = i.type == 'number' ? parseFloat(i.value) || 0 : i.value.trim())
    );
    m.style.display = 'none';
    cb(o);
  };
}
function shiftTot(id) {
  const r = { cash: 0, visa: 0, click: 0, debt: 0, n: 0 };
  for (const i of Object.values(D.invs))
    if (i.sh == id) {
      const g = i.ret ? -1 : 1,
        p = pm(i);
      for (const k in p) r[k] += g * p[k];
      r.n++;
    }
  return r;
}
function agg(f, t) {
  const r = { n: 0, sales: 0, profit: 0, cash: 0, visa: 0, click: 0, debt: 0, ret: 0 };
  for (const i of Object.values(D.invs)) {
    if (i.ts < f || i.ts >= t) continue;
    const g = i.ret ? -1 : 1;
    r.n++;
    r.sales += g * i.total;
    const p = pm(i);
    for (const k in p) r[k] += g * p[k];
    if (i.ret) r.ret += i.total;
    r.profit += g * i.lines.reduce((s, l) => s + (l.p - (l.c || 0)) * l.q, 0);
  }
  return r;
}
function grid() {
  const q = V.q.trim();
  return (
    Object.entries(D.items)
      .filter(
        ([, i]) =>
          (!V.cat || i.cat == V.cat) && (!q || (i.name + ' ' + (i.code || '')).toLowerCase().includes(q.toLowerCase()))
      )
      .slice(0, 60)
      .map(
        ([id, i]) =>
          `<button class=it data-a=add data-id=${id}><span>${e(i.name)}</span><b>${M(i.price)}</b><small class="${(i.qty || 0) <= (i.min || 0) ? 'bad' : ''}">${N(i.qty)}` +
          `</small></button>`
      )
      .join('') || '<p class=mut>لا توجد مواد — أضفها من تبويب المواد</p>'
  );
}

/* ════════════════════════════════════════════════════════════
   ٥. شاشة البيع (pos)
   ════════════════════════════════════════════════════════════ */
const lt = i =>
  String(i.code || (D.cats[i.cat] || {}).code || (i.name || '?').trim())
    .trim()
    .charAt(0)
    .toUpperCase();
const TC = ['#ef4444', '#22c55e', '#3b82f6', '#eab308', '#a855f7', '#14b8a6', '#ec4899', '#64748b'];
function posTiles() {
  const ck = Object.keys(D.cats),
    col = id => TC[Math.max(0, ck.indexOf(id)) % TC.length] || TC[7];
  if (!V.cat) {
    const cnt = {},
      pv = {};
    for (const i of Object.values(D.items)) {
      const k = i.cat || '';
      cnt[k] = (cnt[k] || 0) + 1;
      (pv[k] = pv[k] || []).push(i);
    }
    const FSV = cd =>
      '<svg class=fsv viewBox="40 80 440 340" width="64" height="50" stroke-linejoin="round" stroke-linecap="round">' +
      '<path class=fb d="M68 372V128Q68 104 92 104H206Q222 104 230 116L256 160H372Q402 160 402 190V214"/>' +
      '<path class=ff d="M92 392Q70 392 76 372L114 240Q122 210 150 210H436Q452 210 448 228L408 368Q400 ' +
      '392 372 392Z"/>' +
      (cd ? '<text x="265" y="350" text-anchor="middle" class=ft>' + cd + '</text>' : '') +
      '</svg>';
    const fold = (k, nm) => {
      const kk = k == '_' ? '' : k,
        ix = ck.indexOf(k);
      return (
        `<button class=frow data-a=pcat data-id=${k}>${FSV(e(((D.cats[k] || {}).code || '').charAt(0).toUpperCase()))}<span class=ftx>` +
        `<b>${e(nm)}</b><small>${cnt[kk] || 0} مادة</small></span><span class=chev>‹</span></button>`
      );
    };
    let h = ck.map(k => fold(k, D.cats[k].name)).join('');
    if (cnt['']) h += fold('_', 'بدون صنف');
    return (
      h +
      (`<button class="frow ghost" data-a=pcat data-id=*><svg class=fsv viewBox="0 0 64 56" width="56" height="50" fill=none stroke=currentColor stroke-width=3.5 stroke-linejoin=round>` +
        `<rect x=8 y=22 width=48 height=26 rx=4 /><rect x=14 y=13 width=36 height=26 rx=4 opacity=.6 />` +
        `<rect x=20 y=5 width=24 height=26 rx=4 opacity=.35 /></svg><span class=ftx><b>كل المواد</b>` +
        `<small>${Object.keys(D.items).length} مادة</small></span><span class=chev>‹</span></button>`)
    );
  }
  const L = Object.entries(D.items)
    .filter(([, i]) => V.cat == '*' || (V.cat == '_' ? !i.cat : i.cat == V.cat))
    .sort((a, b) => a[1].name.localeCompare(b[1].name, 'ar'))
    .slice(0, 80);
  return (
    `<button class="frow ghost" data-a=pcat data-id=""><svg class=fsv viewBox="0 0 64 56" width="40" height="36" fill=none stroke=currentColor stroke-width=5 stroke-linecap=round stroke-linejoin=round>` +
      `<path d="M18 10l22 18-22 18"/></svg><span class=ftx><b>رجوع للأصناف</b><small>${V.cat == '*' ? 'كل المواد' : e((D.cats[V.cat] || {}).name || 'بدون صنف')}</small>` +
      `</span></button>` +
      L.map(
        ([id, i]) =>
          `<button class="frow irow" data-a=add data-id=${id}><span class=lt>${e(lt(i))}</span><span class=ftx>` +
          `<b>${e(i.name)}</b><small>${i.tag ? '#' + e(i.tag) + ' · ' : ''}${i.code ? e(i.code) + ' · ' : ''}الكمية: <u class="${(i.qty || 0) <= (i.min || 0) ? 'bad' : ''}">${N(i.qty)}` +
          `</u></small></span><b class=ip>${M(i.price)}</b></button>`
      ).join('') || '<p class=mut style="text-align:center">لا توجد مواد</p>'
  );
}
const IS = p =>
    `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}` +
    `</svg>`,
  AI = {
    plus: IS('<path d="M12 5v14M5 12h14"/>'),
    refresh: IS(
      '<path d="M20 11a8 8 0 0 0-14.5-4.2L4 9"/><path d="M4 4v5h5"/><path d="M4 13a8 8 0 0 0 14.5 4.2L20 15"/>' +
        '<path d="M20 20v-5h-5"/>'
    ),
    cash: IS(
      '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 ' +
        '9.5v.01M17.5 14.5v.01"/>'
    ),
    cart: IS(
      '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.4a1 ' +
        '1 0 0 0 1 .8h8.6a1 1 0 0 0 1-.8L20 8H6"/>'
    ),
    trash: IS(
      '<path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12"/>' +
        '<path d="M9 7V4h6v3"/>'
    ),
    prev: IS(
      '<path d="M5 4h11a1 1 0 0 1 1 1v6"/><path d="M5 4v16l2.5-1.6L10 20l2.5-1.6"/><path d="M8 9h5M8 13h3"/>' +
        '<path d="M21 14a5 5 0 1 0-1.7 3.8"/><path d="M21 10v4h-4"/>'
    ),
    ret: IS('<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
    prt: IS(
      '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><rect x="7" y="14" width="10" height="7" rx="1"/>' +
        '<circle cx="17.5" cy="12" r=".6"/>'
    ),
    file: IS(
      '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>' +
        '<path d="M12 11v6M9.5 14.5L12 17l2.5-2.5"/>'
    )
  };
function pos() {
  const sh = curShift(),
    n = V.cart.reduce((s, l) => s + l.q, 0);
  return (
    `${UI().co ? `<div class=brand>${e(UI().co)}</div>` : ''}<div class=pos><div class=pl><div class=sbr>` +
    `<div class=sb><span class=sbi><svg viewBox="0 0 24 24" width="22" height="22" fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>` +
    `<circle cx=11 cy=11 r=7 /><path d="M20 20l-3.6-3.6"/></svg></span><input id=q placeholder="ابحث باسم المادة أو الباركود" value="${e(V.q)}" autocomplete=off>` +
    `<button class=sbx data-a=closesp title="مسح البحث" tabindex=-1>×</button><span class=sbk>F4</span>` +
    `<button class=scn data-a=scan title="مسح الباركود بالكاميرا" aria-label="مسح الباركود بالكاميرا" tabindex=-1>` +
    `<svg viewBox="0 0 24 24" width="24" height="24" fill=none stroke=currentColor stroke-width=1.8 stroke-linecap=round stroke-linejoin=round>` +
    `<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/>` +
    `<path d="M8 8v8M11 8v8M14 8v8M17 8v8"/></svg></button></div><span class="cst ${db ? 'ok' : ''}" title="${db ? 'متصل' : 'محلي'}">${NI.wifi}` +
    `</span></div><div class=qa>${[
      ['custom', AI.plus, 'بند حر', 'fr'],
      ['pinv', AI.prev, 'فاتورة سابقة', ''],
      ['ret', AI.ret, 'مرتجع', 'rg' + (V.ret ? ' on' : '')],
      ['prt', AI.prt, 'طباعة', ''],
      ['close', AI.cash, 'إغلاق الصندوق', 'cls'],
      ['refresh', AI.refresh, 'تحديث الشاشة', '']
    ]
      .map(([a, i, l, c]) => `<button data-a=${a} class="${c}">${i}<span>${l}</span></button>`)
      .join('')}</div>` +
    `<div class="tiles flist" id=pt>${posList()}</div></div>
<div class=pr><div class=ph2><h3 class="${V.ret ? 'ret' : ''}">` +
    `<span class=cbg>${ICO.cart}${n ? `<i>${n}</i>` : ''}</span>${V.pe && D.invs[V.pe] ? 'فاتورة سابقة #' + D.invs[V.pe].no : 'فاتورة #<span id=ino>' + (V.ret ? retNo() : nextNo()) + '</span>'}${V.ret ? ' — مرتجع' : ''}` +
    `</h3><button data-a=wait title="تعليق الفاتورة (F3)"><svg viewBox="0 0 24 24" fill=none stroke=currentColor stroke-width=2 stroke-linecap=round>` +
    `<rect x=6 y=5 width=4 height=14 rx=1 /><rect x=14 y=5 width=4 height=14 rx=1 /></svg></button>` +
    `<button class=dg data-a=new title="مسح الفاتورة">${AI.trash}</button></div>
<button class=acu data-a=addcust>${V.cpre ? '👤 ' + e(V.cpre.cn || '') + ' <small dir=ltr>' + e(V.cpre.cp) + '</small>' : '+ إضافة عميل'}` +
    `</button><div class=cinfo style="padding-top:0"><small>${fd(Date.now())}</small></div>${holdsHtml()}
<div class=lines>` +
    `<div class=lh><span>المادة</span><span>الكمية</span><span>إفرادي</span><span>إجمالي</span>` +
    `<span></span></div>${
      V.cart
        .map(
          (l, i) =>
            `<div class="ln lg ${V.sel == i ? 'sel' : ''}" data-a=pr data-i=${i}><span class=nm>${tgb(l)}${e(l.n)}</span>` +
            `<span class=qc><button data-a=dec data-i=${i}>−</button><b>${l.q}</b><button data-a=inc data-i=${i}>+</button>` +
            `</span><span class=up><button class=pbt data-a=pr data-i=${i} title="تغيير السعر"><span>${M(l.p)}</span>` +
            `</button></span><b class=lt2>${M(l.p * l.q)}</b><span class=ct><button class=rmb data-a=rm data-i=${i} title="حذف من السلة">${AI.trash}` +
            `</button></span></div>`
        )
        .join('') || '<p class=mut style="text-align:center;margin-top:30px">الفاتورة فارغة</p>'
    }</div>
<div class=ft>` +
    `<div class=sbt><span>المجموع الفرعي · ${n} ${n == 1 ? 'قطعة' : 'قطع'}</span><span>${M(gross())} ${CUR}</span>` +
    `</div>${
      V.cart.length
        ? `<div class=sbt><span><button class=dsb data-a=disc>${dAmt() > 0 ? '✎ تعديل الخصم' : '＋ إضافة خصم'}</button>` +
          `</span><span class=bad>${dAmt() > 0 ? '− ' + M(gross() - tot()) + ' ' + CUR : ''}</span></div>`
        : ''
    }
<button class="pri co ${V.ret ? 'rt' : 'sl'}" data-a=save>` +
    `<span>Checkout <small>F2</small></span><b>${M(tot())} ${CUR}</b></button></div></div></div>
<div class=stat>` +
    `<span>${sh ? '<span class=ok>● الصندوق مفتوح</span>' : '<button class=pri data-a=open>فتح صندوق</button>'}</span>` +
    `<span class=mut>${V.staff ? '👤 ' + e(V.staff.name) + ' · ' : ''}${fd(Date.now())}</span><span>${db ? '<span class=ok>● متصل</span>' : '<span class=mut>● محلي</span>'}</span>` +
    `</div>`
  );
}

/* ════════════════════════════════════════════════════════════
   ٦. شاشة الفواتير: القائمة، التعديل، الأرشيف
   ════════════════════════════════════════════════════════════ */
function invRange() {
  let f, t;
  if (V.rg) {
    f = new Date((V.idt || tdy()) + 'T00:00:00');
    t = new Date((V.idt2 || V.idt || tdy()) + 'T00:00:00');
    if (t < f) {
      const x = f;
      f = t;
      t = x;
    }
  } else f = t = new Date(tdy() + 'T00:00:00');
  t = new Date(t);
  t.setDate(t.getDate() + 1);
  return [f, t];
}
function invNav() {
  const [f, t] = invRange();
  return Object.entries(D.invs)
    .filter(([id, i]) => V.rg || id == V.inv || (i.ts >= f.getTime() && i.ts < t.getTime()))
    .sort((a, b) => gk(a[1]) - gk(b[1]))
    .map(x => x[0]);
}
function invList() {
  const q = V.rq.trim(),
    [f, t] = invRange();
  if (isNaN(f) || isNaN(t)) return '<p class=mut>اختر التاريخ</p>';
  const inR = i => i.ts >= f.getTime() && i.ts < t.getTime();
  const L = Object.entries(D.invs)
      .filter(([, i]) => (q ? String(i.no) == q && (V.rg || inR(i)) : inR(i)))
      .sort((a, b) => gk(b[1]) - gk(a[1])),
    sum = L.reduce((s, [, i]) => s + (i.ret ? -1 : 1) * i.total, 0);
  return (
    `<div class=kv><span>${q ? 'نتيجة البحث' : V.rg ? 'الفواتير من ' + dt(f.getTime()) + ' إلى ' + dt(t.getTime() - 864e5) : 'فواتير اليوم ' + dt(f.getTime())}: ${L.length}` +
    `</span><b>${M(sum)} ${CUR}</b></div>` +
    (L.map(
      ([id, i]) =>
        `<div style="display:flex;gap:6px;align-items:center"><button class=row data-nr=inv data-a=vi data-id=${id} style="flex:1">` +
        `<b>#${i.no}</b><span>${dt(i.ts)}</span><span>${new Date(i.ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span>` +
        `<b class="${i.ret ? 'bad' : ''}">${i.ret ? '-' : ''}${M(i.total)}</b></button>${MODE != 'pos' && canEd(i) ? `<button data-a=iedit data-id=${id}>تعديل</button>` : ''}${MODE != 'pos' && isTdy(i) ? `<button class=bad data-a=invdel data-id=${id}>حذف</button>` : ''}` +
        `</div>`
    ).join('') || '<p class=mut>' + (V.rg ? 'لا توجد فواتير في هذه الفترة' : 'لا توجد فواتير اليوم') + '</p>')
  );
}
const eTot = () => V.ec.lines.reduce((s, l) => s + l.p * l.q, 0);
function eRes() {
  const q = (V.eq || '').trim().toLowerCase();
  if (!q) return '';
  return (
    Object.entries(D.items)
      .filter(([, i]) => (String(i.code || '') + ' ' + i.name).toLowerCase().includes(q))
      .slice(0, 15)
      .map(
        ([id, i]) =>
          `<button class=row data-nr=er data-a=eadd data-id=${id}><b dir=ltr>${e(i.code || '—')}</b><span>${e(i.name)}` +
          `</span><span>${M(i.price)}</span></button>`
      )
      .join('') || '<p class=mut>لا توجد نتائج</p>'
  );
}
function invEdit() {
  const o = V.ec,
    tt = eTot();
  return (
    `<div class=card><button data-a=ecancel>← إلغاء التعديل</button><h3>تعديل فاتورة #${D.invs[V.ei].no}</h3>` +
    `<label>التاريخ<input id=ed type=date value="${e(o.d)}"></label><label>الوقت<input id=et type=time value="${e(o.t)}">` +
    `</label><div class=chips><button data-a=eret class="${o.ret ? 'on' : ''}">${o.ret ? 'نوع الفاتورة: مرتجع' : 'نوع الفاتورة: بيع'}</button>` +
    `</div></div>
<div class=card><div class=sb><span class=sbi><svg viewBox="0 0 24 24" width="22" height="22" fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>` +
    `<circle cx=11 cy=11 r=7 /><path d="M20 20l-3.6-3.6"/></svg></span><input id=eq data-nav=er placeholder="ابحث عن مادة لإضافتها" value="${e(V.eq || '')}" autocomplete=off>` +
    `<button class=sbx data-a=clrsb data-for=eq title="مسح البحث" tabindex=-1>×</button></div><div id=er>${eRes()}` +
    `</div></div>
<div class=card><table><tr><th>المادة</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th>` +
    `<th></th></tr>${
      o.lines
        .map(
          (l, i) =>
            `<tr data-a=eln data-i=${i} style="cursor:pointer"><td>${tgb(l)}${e(l.n)}</td><td>${N(l.q)}</td>` +
            `<td>${M(l.p)}</td><td>${M(l.p * l.q)}</td><td><button data-a=edel data-i=${i}>×</button></td>` +
            `</tr>`
        )
        .join('') || '<tr><td class=mut>لا توجد مواد</td></tr>'
    }</table>
<div class=tot>` +
    `<span>الإجمالي</span><b>${M(tt)} ${CUR}</b></div><div class=kv><span>طريقة الدفع<br><b>${pl({ pay: o.pay, total: tt })}${o.cust ? ' · ' + e(o.cust) : ''}` +
    `</b></span><button class=pri data-a=epay>تعديل طريقة الدفع</button></div><div class=btns><button class=pri data-a=esave>حفظ التعديلات</button>` +
    `</div></div>`
  );
}
const arvList = () => {
  const d = V.ad || {},
    q = (V.aq || '').trim(),
    f = V.af ? new Date(V.af + 'T00:00').getTime() : 0,
    t = V.at ? new Date(V.at + 'T00:00').getTime() + 864e5 : 9e15;
  const L = Object.entries(d)
      .filter(([, i]) => (q ? String(i.no) == q : i.ts >= f && i.ts < t))
      .sort((a, b) => (b[1].ts || 0) - (a[1].ts || 0)),
    sum = L.reduce((s, [, i]) => s + (i.ret ? -1 : 1) * (+i.total || 0), 0),
    n = L.length;
  const rows = L.slice(0, 300)
    .map(
      ([id, i]) =>
        `<div class=kv data-a=arvo data-id="${e(id)}" style="cursor:pointer"><span>#${e(i.no)} ${i.ret ? '<span class=bad>(مرتجع)</span>' : ''}<br>` +
        `<small>${fd(i.ts)} · ${pl(i)}</small></span><b>${M(i.total)}</b></div>`
    )
    .join('');
  return (
    `<div class=kv><span>عدد الفواتير: <b>${n}</b></span><span>الصافي: <b>${M(sum)} ${CUR}</b></span></div>` +
    (rows || '<p class=mut>لا توجد فواتير</p>') +
    (n > 300 ? '<p class=mut>يُعرض أول 300 فاتورة — ضيّق التاريخ أو ابحث بالرقم</p>' : '')
  );
};
function arvPaint() {
  const l = document.getElementById('avl');
  if (l) l.innerHTML = arvList();
}
function arv() {
  if (!window.LOCAL) return '<div class=card><h3>الأرشيف</h3><p class=mut>متوفر في نسخة الويندوز فقط.</p></div>';
  if (V.ai && V.ad && V.ad[V.ai]) {
    const i = V.ad[V.ai];
    return (
      `<div class=card><div class=btns style="margin:0 0 8px"><button data-a=arvb>← قائمة الفواتير</button>` +
      `</div><h3>فاتورة #${e(i.no)} ${i.ret ? '(مرتجع)' : ''} — أرشيف ${e(V.ay)}</h3><p>${fd(i.ts)} · ${pl(i)}` +
      `${i.sn ? ' · 👤 ' + e(i.sn) : ''}${i.cust ? ' · ' + e(i.cust) : ''}${i.cp ? ' · ' + e(i.cn || '') + ' <span dir=ltr>' + e(i.cp) + '</span>' : ''}</p>` +
      `<table>${(i.lines || []).map(l => `<tr><td>${tgb(l)}${e(l.n)}</td><td>${N(l.q)}×${M(l.p)}</td><td>${M(l.p * l.q)}</td></tr>`).join('')}</table>` +
      `<div class=tot><span>الإجمالي</span><b>${M(i.total)} ${CUR}</b></div><div class=btns><button class=pri data-a=arvp>طباعة</button>` +
      `</div></div>`
    );
  }
  if (!V.ays) {
    if (!V.aload) {
      V.aload = 1;
      fetch('/api/archives')
        .then(r => r.json())
        .then(a => {
          V.ays = a;
        })
        .catch(() => {
          V.ays = [];
        })
        .finally(() => {
          V.aload = 0;
          render(true);
        });
    }
    return '<div class=card><p class=mut>جاري التحميل...</p></div>';
  }
  const ch = V.ays.map(y => `<button class="${V.ay == y ? 'pri' : ''}" data-a=arvy data-y=${y}>${y}</button>`).join('');
  let body = '';
  if (!V.ys && 0) {
  }
  if (!V.ays.length)
    body =
      '<p class=mut>لا توجد سنوات مؤرشفة بعد. من الإعدادات اختر "أرشفة سنة" لنقل فواتير سنة سابقة إلى الأرشيف.</p>';
  else if (!V.ay) body = '<p class=mut>اختر السنة لعرض فواتيرها.</p>';
  else if (!V.ad) body = '<p class=mut>جاري قراءة أرشيف ' + e(V.ay) + ' (قد يستغرق بضع ثوانٍ)...</p>';
  else
    body =
      `${V.aerr ? '<p class=bad>' + e(V.aerr) + '</p>' : ''}<div class=btns><label style="flex:1">من تاريخ<input id=avf type=date value="${e(V.af || '')}" onchange="V.af=this.value;arvPaint()">` +
      `</label><label style="flex:1">إلى تاريخ<input id=avt type=date value="${e(V.at || '')}" onchange="V.at=this.value;arvPaint()">` +
      `</label></div><div class=sb><input id=avq placeholder="بحث برقم الفاتورة" inputmode=numeric value="${e(V.aq || '')}" oninput="V.aq=this.value;arvPaint()" autocomplete=off>` +
      `</div><div id=avl>${arvList()}</div>`;
  return `<div class=card><h3>أرشيف الفواتير</h3><div class=btns>${ch || ''}</div>${body}</div>`;
}
function invs() {
  if (V.ei && V.ec) return invEdit();
  if (V.inv && D.invs[V.inv]) {
    const i = D.invs[V.inv];
    const OL = invNav(),
      ix = OL.indexOf(V.inv);
    return (
      `<div class=card><div class=btns style="margin:0 0 8px"><button data-a=back>← قائمة الفواتير</button>` +
      `<button data-a=tab data-id=pos>← المبيعات</button><button data-a=iprev ${ix <= 0 ? 'disabled' : ''}>الفاتورة السابقة ▶</button>` +
      `<button data-a=inext ${ix >= OL.length - 1 ? 'disabled' : ''}>◀ الفاتورة التالية</button></div><h3>فاتورة #${i.no} ${i.ret ? '(مرتجع)' : ''}` +
      `</h3><p>${fd(i.ts)} · ${pl(i)}${i.sn ? ' · 👤 ' + e(i.sn) : ''}${i.cust ? ' · ' + e(i.cust) : ''}${i.cp ? ' · ' + e(i.cn || '') + ' <span dir=ltr>' + e(i.cp) + '</span>' : ''}</p>` +
      `<table>${i.lines.map(l => `<tr><td>${tgb(l)}${e(l.n)}</td><td>${N(l.q)}×${M(l.p)}</td><td>${M(l.p * l.q)}</td></tr>`).join('')}</table>` +
      `<div class=tot><span>الإجمالي</span><b>${M(i.total)} ${CUR}</b></div><div class=btns><button class=pri data-a=prt2 data-id=${V.inv}>طباعة</button>${MODE != 'pos' && canEd(i) ? `<button data-a=iedit data-id=${V.inv}>تعديل</button>` : ''}` +
      `${MODE != 'pos' && isTdy(i) ? `<button class=bad data-a=invdel data-id=${V.inv}>حذف الفاتورة</button>` : ''}</div>` +
      `</div>`
    );
  }
  return (
    `<div class=card>${
      V.rg
        ? `<div class=btns style="margin:0 0 8px"><button data-a=tab data-id=set>← الإعدادات</button>` +
          `</div><div class=btns><label style="flex:1">من تاريخ<input id=idt type=date value="${e(V.idt)}">` +
          `</label><label style="flex:1">إلى تاريخ<input id=idt2 type=date value="${e(V.idt2 || V.idt)}">` +
          `</label></div><div class=btns><button data-a=itoday>اليوم</button></div>`
        : `<h3>فواتير اليوم</h3>`
    }<div class=sb>` +
    `<span class=sbi><svg viewBox="0 0 24 24" width="22" height="22" fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>` +
    `<circle cx=11 cy=11 r=7 /><path d="M20 20l-3.6-3.6"/></svg></span><input id=rq data-nav=inv placeholder="${V.rg ? 'بحث برقم الفاتورة (كل التواريخ)' : 'بحث برقم فاتورة اليوم'}" inputmode=numeric value="${e(V.rq)}">` +
    `<button class=sbx data-a=clrsb data-for=rq title="مسح البحث" tabindex=-1>×</button></div><div id=rl>${invList()}` +
    `</div></div>`
  );
}

/* ════════════════════════════════════════════════════════════
   ٧. شاشة الصندوق
   ════════════════════════════════════════════════════════════ */
function box() {
  const cur = curShift();
  let h = '';
  if (cur) {
    const [id, s] = cur,
      t = shiftTot(id);
    h +=
      `<div class=card><h3>الصندوق مفتوح منذ ${fd(s.open)}</h3><div class=kv><span>الافتتاحي</span>` +
      `<b>${M(s.oa)}</b></div>${Object.entries(PAY)
        .map(([k, v]) => `<div class=kv><span>${v}</span><b>${M(t[k])}</b></div>`)
        .join(
          ''
        )}${bxE(id) ? `<div class=kv><span>مصاريف من الصندوق</span><b class=bad>-${M(bxE(id))}</b></div>` : ''}` +
      `<div class=kv><span>المتوقع كاش بالصندوق</span><b>${M(s.oa + t.cash - bxE(id))}</b></div><button data-a=bxexp style="margin-top:8px">＋ مصروف من الصندوق</button>` +
      `<br><button class=pri data-a=close>إغلاق الصندوق</button></div>`;
  } else h += '<div class=card><p>الصندوق مغلق</p><button class=pri data-a=open>فتح صندوق</button></div>';
  if (window.LOCAL)
    h +=
      '<div class=card><h3>النسخ الاحتياطي</h3><p class=mut>عند كل إغلاق صندوق تُحفظ نسخة تلقائياً بملفات Excel داخل مجلد البرنامج (Data\\Backup\\Closings).</p>' +
      '<button data-a=bkp>نسخة احتياطية الآن</button></div>';
  else
    h +=
      '<div class=card><h3>النسخ الاحتياطي على الكمبيوتر</h3><p class=mut>بعد أي عملية (بيع، مرتجع، ' +
      'مشتريات، أي تعديل) تنحفظ نسخة كاملة تلقائياً بمجلد Auto، ومع كل إغلاق صندوق تنحفظ نسخة الإغلاق وتقرير Excel. هاي إضافة للنسخة السحابية.</p>' +
      '<p>المجلد: <b>' +
      (window.BK && BK.name ? e(BK.name) : 'لم يتم اختياره بعد') +
      '</b>' +
      (window.BK && BK.last ? ' — آخر نسخة تلقائية: ' + fd(BK.last) : '') +
      (window.BK && BK.need ? ' <b class=bad>(النسخ التلقائي بحاجة تفعيل)</b>' : '') +
      '</p><div class=btns><button data-a=bkdir>اختيار المجلد</button>' +
      (window.BK && BK.need && BK.name ? '<button class=pri data-a=bkon>تفعيل النسخ التلقائي</button>' : '') +
      '<button data-a=bkp>نسخة احتياطية الآن</button></div></div>';
  return (
    h +
    `<div class=card><h3>الإغلاقات السابقة</h3>${
      Object.entries(D.shifts)
        .filter(([, s]) => s.close)
        .sort((a, b) => b[1].close - a[1].close)
        .slice(0, 30)
        .map(
          ([id, s]) =>
            `<div class=kv><span>${fd(s.open)} ← ${fd(s.close)}<br><small>المبيعات ${M(closeSum(id, s).total)}</small>` +
            `</span><span><button data-a=cprt data-id=${id}>طباعة</button> <button data-a=cfile data-id=${id}>ملف</button>` +
            `</span></div>`
        )
        .join('') || '<p class=mut>لا يوجد</p>'
    }</div>`
  );
}

/* ════════════════════════════════════════════════════════════
   ٨. شاشة المواد والمخزون
   ════════════════════════════════════════════════════════════ */
const grpOf = () => D.meta.grp || {},
  gN = v => (v == null ? '' : typeof v == 'string' ? v : v.name),
  gC = v => (v && typeof v == 'object' ? v.code || '' : ''),
  nc = x =>
    String(x || '')
      .trim()
      .toUpperCase()
      .replace(/\s+/g, '')
      .slice(0, 10);
const gOpts = () => Object.entries(grpOf()).map(([id, v]) => [id, { name: gN(v) + (gC(v) ? ' [' + gC(v) + ']' : '') }]);
const codeTaken = (c, kind, self) =>
  Object.entries(kind == 'g' ? grpOf() : D.cats).some(([id, v]) => id != self && gC(v).toUpperCase() == c);
const itemsList = () => {
  const q = (V.iq || '').trim().toLowerCase(),
    G = grpOf(),
    op = k => (q || (V.op || {})[k] ? ' open' : ''),
    by = {};
  for (const [id, i] of Object.entries(D.items)) {
    const c = D.cats[i.cat] || {},
      h = (
        String(i.tag || '') +
        ' ' +
        String(i.code || '') +
        ' ' +
        i.name +
        ' ' +
        (c.name || '') +
        ' ' +
        gN(G[c.grp]) +
        ' ' +
        (c.code || '') +
        ' ' +
        gC(G[c.grp])
      ).toLowerCase();
    if (!q || h.includes(q)) (by[D.cats[i.cat] ? i.cat : ''] = by[D.cats[i.cat] ? i.cat : ''] || []).push([id, i]);
  }
  const itm = L =>
    L.length
      ? `<div class=ptw><table class=ptb><thead><tr><th>رمز البطاقة</th><th>المادة</th><th>الباركود</th>` +
        `<th>سعر البيع</th><th>التكلفة</th><th>الكمية</th><th></th></tr></thead><tbody>${L.sort(cmpCode)
          .map(
            ([id, i]) =>
              `<tr data-nr=itm data-a=edit data-id=${id}><td>${i.tag ? '#' + e(i.tag) : ''}</td><td class=nm>${e(i.name)}</td>` +
              `<td dir=ltr>${e(i.code || '')}</td><td>${M(i.price || 0)}</td><td>${i.cost > 0 ? M(i.cost) : '—'}</td>` +
              `<td class="${(i.qty || 0) <= 0 ? 'bad' : ''}">${N(i.qty || 0)}</td><td><button data-a=edit data-id=${id}>تعديل</button> <button data-a=delitem data-id=${id}>حذف</button>` +
              `</td></tr>`
          )
          .join('')}</tbody>` +
        `</table></div>`
      : '';
  const cat = k => {
    const L = by[k] || [];
    if (q && !L.length) return '';
    return (
      `<details class=sub data-k=c${k}${op('c' + k)}><summary>📂 ${e(D.cats[k].name)}${D.cats[k].code ? ' <span class=cd>' + e(D.cats[k].code) + '</span>' : ''} (${L.length})</summary>` +
      `<div class=btns><button class=pri data-a=additem data-id=${k}>+ مادة جديدة بهالصنف</button>` +
      `<button data-a=editcat data-id=${k}>تعديل الصنف</button>${(() => {
        const r = lastCode(k);
        return r.last
          ? '<span class=mut style="align-self:center">آخر كود: <b dir=ltr>' +
              e(r.last) +
              '</b> ← الجاي: <b dir=ltr>' +
              e(r.next) +
              '</b></span>'
          : '';
      })()}<button data-a=delcat data-id=${k}>حذف الصنف</button>` +
      `</div>${itm(L) || '<p class=mut>لا توجد مواد</p>'}</details>`
    );
  };
  const grp = gid => {
    const ck = Object.keys(D.cats).filter(k => (gid ? D.cats[k].grp == gid : !G[D.cats[k].grp])),
      inner = ck.map(cat).join('');
    if (q && !inner) return '';
    if (!gid && !inner) return '';
    return (
      `<details class=card data-k=g${gid || '_'}${op('g' + (gid || '_'))}><summary>🗂 ${gid ? e(gN(G[gid])) + (gC(G[gid]) ? ' <span class=cd>' + e(gC(G[gid])) + '</span>' : '') : 'بدون مجموعة'} (${ck.length} صنف)</summary>${
        gid
          ? `<div class=btns><button data-a=addcat data-id=${gid}>+ صنف في المجموعة</button><button data-a=editgrp data-id=${gid}>تعديل المجموعة</button>` +
            `<button data-a=delgrp data-id=${gid}>حذف المجموعة</button></div>`
          : ''
      }` + `${inner || '<p class=mut>لا توجد أصناف</p>'}</details>`
    );
  };
  const un = by[''],
    h =
      [...Object.keys(G), ''].map(grp).join('') +
      (un
        ? `<details class=card data-k=u${op('u')}><summary>مواد بدون صنف (${un.length})</summary>${itm(un)}</details>`
        : '');
  return h || '<p class=mut>لا توجد نتائج</p>';
};
function items() {
  return (
    `<div class=btns><button class=pri data-a=addgrp>+ مجموعة جديدة</button><button class=pri data-a=addcat>+ صنف جديد</button>` +
    `<button class=pri data-a=additem>+ مادة جديدة</button><button data-a=tagall>ترقيم المواد (رمز البطاقة)</button>` +
    `<button data-a=chpw>تغيير كلمة المرور</button></div><div class=btns><button data-a=xdl>تنزيل نموذج Excel</button>` +
    `<button class=pri data-a=xup>رفع من Excel</button><button data-a=xpaste>لصق من Excel</button>` +
    `</div><div class=card><div class=sb><span class=sbi><svg viewBox="0 0 24 24" width="22" height="22" fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>` +
    `<circle cx=11 cy=11 r=7 /><path d="M20 20l-3.6-3.6"/></svg></span><input id=iq data-nav=itm placeholder="ابحث عن مادة (الاسم أو الباركود)" value="${e(V.iq || '')}" autocomplete=off>` +
    `<button class=sbx data-a=clrsb data-for=iq title="مسح البحث" tabindex=-1>×</button></div></div>` +
    `<div id=il>${itemsList()}</div>`
  );
}
const sRows = () => {
  const q = (V.sqq || '').trim();
  return (
    Object.entries(D.items)
      .filter(
        ([, i]) => !q || (i.name + ' ' + (i.code || '') + ' ' + (i.tag || '')).toLowerCase().includes(q.toLowerCase())
      )
      .sort(cmpCode)
      .map(
        ([id, i]) =>
          `<tr data-nr=stk data-a=cnt data-id=${id}><td>${e(i.name)}<br><small>${i.tag ? '#' + e(i.tag) + ' · ' : ''}${e((D.cats[i.cat] || {}).name || 'بدون صنف')}` +
          `${i.code ? ' · ' + e(i.code) : ''}</small></td><td class="${(i.qty || 0) <= (i.min || 0) ? 'bad' : ''}">${N(i.qty)}</td>` +
          `<td>${M((i.qty || 0) * (i.cost || 0))}</td><td><button class=pri data-a=cnt data-id=${id}>جرد</button>` +
          `</td></tr>`
      )
      .join('') || '<tr><td class=mut>لا توجد مواد</td></tr>'
  );
};
function stock() {
  return (
    `<div class=btns><button class="${V.rcon ? 'on' : 'pri'}" data-a=rcon>${V.rcon ? '✓ إخفاء مطابقة المخزون' : '⚖️ مطابقة المخزون مع الفواتير'}</button>` +
    `</div>` +
    (V.rcon && window.reconHtml ? reconHtml() : '') +
    (window.astCard ? astCard() : jrCard()) +
    stock0()
  );
}
function stock0() {
  let c = 0,
    s = 0;
  const g = {};
  for (const [id, i] of Object.entries(D.items)) {
    (g[i.cat || ''] = g[i.cat || ''] || []).push([id, i]);
    c += (i.qty || 0) * (i.cost || 0);
    s += (i.qty || 0) * (i.price || 0);
  }
  const ks = [...Object.keys(D.cats), ''].filter(k => g[k]),
    nm = k => (k ? D.cats[k].name : 'بدون صنف'),
    st = L => ({
      n: L.length,
      q: L.reduce((t, [, i]) => t + (i.qty || 0), 0),
      c: L.reduce((t, [, i]) => t + (i.qty || 0) * (i.cost || 0), 0)
    });
  if (!V.sm)
    return '<div class=card><p>اختر طريقة الجرد للبدء</p><button class=pri data-a=pickm>اختيار طريقة الجرد</button></div>';
  if (!ks.length) return '<div class=card><p class=mut>لا توجد مواد — أضفها من تبويب المواد</p></div>';
  const top =
    `<div class=card><div class=top><b>طريقة الجرد: ${V.sm == 'item' ? 'جرد المادة' : 'جرد الصنف'}</b>` +
    `<button data-a=pickm>تغيير الطريقة</button></div><div class=kv><span>تكلفة المخزون</span><b>${M(c)}` +
    `</b></div><div class=kv><span>قيمته بسعر البيع</span><b>${M(s)}</b></div></div>`;
  if (V.sm == 'item')
    return (
      top +
      (`<div class=card><div class=sb><span class=sbi><svg viewBox="0 0 24 24" width="22" height="22" fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>` +
        `<circle cx=11 cy=11 r=7 /><path d="M20 20l-3.6-3.6"/></svg></span><input id=sq data-nav=stk placeholder="بحث باسم المادة أو الكود" value="${e(V.sqq || '')}">` +
        `<button class=sbx data-a=clrsb data-for=sq title="مسح البحث" tabindex=-1>×</button></div><table>` +
        `<tr><th>المادة</th><th>الكمية</th><th>التكلفة</th><th></th></tr><tbody id=sl>${sRows()}</tbody>` +
        `</table></div>`)
    );
  const sum = ks
    .map(k => {
      const r = st(g[k]);
      return (
        `<tr><td>${e(nm(k))}</td><td>${r.n}</td><td>${N(r.q)}</td><td>${M(r.c)}</td><td><button class=pri data-a=cntcat data-id="${k}">جرد</button>` +
        `</td></tr>`
      );
    })
    .join('');
  return (
    top +
    (`<div class=card><h3>الأصناف</h3><table><tr><th>الصنف</th><th>المواد</th><th>الكمية</th><th>التكلفة</th>` +
      `<th></th></tr>${sum}<tr><td><b>الإجمالي</b></td><td><b>${Object.keys(D.items).length}</b></td>` +
      `<td><b>${N(Object.values(D.items).reduce((t, i) => t + (i.qty || 0), 0))}</b></td><td><b>${M(c)}</b>` +
      `</td><td></td></tr></table></div>`)
  );
}

/* ════════════════════════════════════════════════════════════
   ٩. التقارير وحركة المادة
   ════════════════════════════════════════════════════════════ */
function repRes() {
  const f = new Date(V.rf + 'T00:00:00'),
    t = new Date(V.rt + 'T00:00:00');
  if (!V.rf || !V.rt || isNaN(f) || isNaN(t)) return '<p class=mut>اختر التاريخين</p>';
  if (t < f) return '<p class=bad>تاريخ "إلى" قبل تاريخ "من"</p>';
  t.setDate(t.getDate() + 1);
  const r = agg(f.getTime(), t.getTime());
  const row = (l, v, c, q) =>
    `<div class=kv><span>${l}</span><b class="${c || ''}">${q ? N(v) : M(v) + ' ' + CUR}</b></div>`;
  return (
    row('عدد الفواتير', r.n, '', 1) +
    row('مجموع المبيعات (بعد خصم المرتجعات)', r.sales) +
    row('مبيعات الكاش', r.cash) +
    row('مبيعات الفيزا', r.visa) +
    row('مبيعات CliQ', r.click) +
    row('مبيعات الدين', r.debt) +
    row('المرتجعات', r.ret, 'bad') +
    row('إجمالي الربح', r.profit, 'ok')
  );
}
const mvList = () => {
  const q = (V.mq || '').trim().toLowerCase();
  if (!q) return '';
  return (
    Object.entries(D.items)
      .filter(([, i]) => (String(i.tag || '') + ' ' + String(i.code || '') + ' ' + i.name).toLowerCase().includes(q))
      .sort((a, b) => (String(b[1].tag || '') == q) - (String(a[1].tag || '') == q))
      .slice(0, 8)
      .map(
        ([id, i]) =>
          `<button class=row data-nr=mv data-a=mvsel data-id=${id}><b>${e(i.name)}</b><span>${i.tag ? '#' + e(i.tag) + ' · ' : ''}${e(i.code || '')}` +
          `</span></button>`
      )
      .join('') || '<p class=mut>لا توجد نتائج</p>'
  );
};
function mvRes() {
  const it = D.items[V.mv];
  if (!V.mv || !it) return '';
  const all = V.mall,
    f = new Date(V.rf + 'T00:00:00'),
    t = new Date(V.rt + 'T00:00:00');
  t.setDate(t.getDate() + 1);
  if (!all && (isNaN(f) || isNaN(t))) return '<p class=mut>اختر التاريخين</p>';
  const mine = l => l.id == V.mv || (l.id == null && l.n == it.name),
    E = [];
  for (const [id, i] of Object.entries(D.invs))
    for (const l of i.lines || [])
      if (mine(l)) E.push({ k: i.ret ? 'ret' : 'sal', id, no: i.no, ts: i.ts, q: l.q, p: l.p, sg: i.ret ? 1 : -1 });
  for (const [id, p] of Object.entries(D.purchases))
    for (const l of p.lines || []) if (mine(l)) E.push({ k: 'pur', id, no: p.no, ts: p.ts, q: l.q, p: l.p, sg: 1 });
  E.sort((a, b) => a.ts - b.ts);
  const F = all ? -Infinity : f.getTime(),
    T = all ? Infinity : t.getTime(),
    cur = it.qty || 0,
    net = a => a.reduce((x, y) => x + y.sg * y.q, 0);
  const open = cur - net(E.filter(x => x.ts >= F)),
    R = E.filter(x => x.ts >= F && x.ts < T),
    later = E.filter(x => x.ts >= T);
  const sum = k => R.filter(x => x.k == k).reduce((x, y) => x + y.q, 0),
    pu = sum('pur'),
    sa = sum('sal'),
    rt = sum('ret'),
    close = open + pu - sa + rt;
  const tm = ts => new Date(ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
    KN = { pur: 'مشتريات', sal: 'مبيعات', ret: 'مرتجع' };
  let bal = open;
  const box = (l, v, c) => `<div class=mvb style="${c ? 'color:' + c : ''}"><small>${l}</small><b>${v}</b></div>`;
  const txt =
    `<p class=mvs>${all ? 'منذ البداية' : 'في هذه الفترة'}: كان عندنا <b>${N(open)}</b> ${all ? '(كمية افتتاحية/تسويات خارج الفواتير)' : 'من هذه المادة في بداية الفترة'}، اشترينا <b>${N(pu)}` +
    `</b>، بعنا <b>${N(sa)}</b>، ورجع مرتجع <b>${N(rt)}</b> — فصار الصافي بالمخزون <b>${N(close)}</b>${later.length ? ' (ثم حدثت ' + later.length + ' حركة بعد الفترة، والمخزون الحالي ' + N(cur) + ')' : ''}.</p>`;
  const chk =
    !later.length && Math.abs(close - cur) > 1e-9
      ? `<p class=bad>⚠ الصافي المحسوب (${N(close)}) لا يطابق المخزون الحالي (${N(cur)})</p>`
      : '';
  return (
    `<div class=mvg>${box('رصيد البداية', N(open))}${box('+ مشتريات', N(pu), '#16a34a')}${box('− مبيعات', N(sa), 'var(--bad)')}${box('+ مرتجعات', N(rt), '#d97706')}` +
    `${box('= الصافي بالمخزون', N(close))}${box('المخزون الحالي', N(cur))}</div>` +
    txt +
    chk +
    (R.length
      ? `<div class=ptw><table class=ptb><thead><tr><th>التاريخ</th><th>الوقت</th><th>النوع</th><th>المستند</th>` +
        `<th>الكمية</th><th>السعر</th><th>الإجمالي</th><th>رصيد المخزون</th></tr></thead><tbody><tr class=pw0>` +
        `<td colspan=7>رصيد البداية</td><td><b>${N(open)}</b></td></tr>${R.map(x => {
          bal += x.sg * x.q;
          return (
            `<tr data-a="${x.k == 'pur' ? 'mvpur' : 'mvinv'}" data-id=${x.id} style="cursor:pointer" class="${x.k == 'ret' ? 'bad' : ''}">` +
            `<td>${dt(x.ts)}</td><td>${tm(x.ts)}</td><td>${KN[x.k]}</td><td>#${x.no}</td><td style="direction:ltr;font-weight:700;color:${x.sg > 0 ? '#16a34a' : 'var(--bad)'}">${x.sg > 0 ? '+' : '−'}` +
            `${N(x.q)}</td><td>${M(x.p)}</td><td>${M(x.p * x.q)}</td><td><b>${N(bal)}</b></td></tr>`
          );
        }).join('')}</tbody>` +
        `</table></div>`
      : '<p class=mut>لا توجد حركات لهذه المادة في هذه الفترة</p>')
  );
}
const REPS = [
  ['sum', 'ملخص المبيعات', 'chart'],
  ['mat', 'حركة المادة', 'box'],
  ['day', 'الحركة اليومية', 'cal']
];
const dkey = ts => {
  const d = new Date(ts);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};
function dayRes() {
  const f = new Date(V.rf + 'T00:00:00'),
    t = new Date(V.rt + 'T00:00:00');
  if (!V.rf || !V.rt || isNaN(f) || isNaN(t)) return '<p class=mut>اختر التاريخين (من / إلى) لعرض الحركة</p>';
  if (t < f) return '<p class=bad>تاريخ "إلى" قبل تاريخ "من"</p>';
  t.setDate(t.getDate() + 1);
  const days = {};
  for (const [id, i] of Object.entries(D.invs)) {
    if (i.ts < f.getTime() || i.ts >= t.getTime()) continue;
    const k = dkey(i.ts),
      g = i.ret ? -1 : 1,
      r = (days[k] = days[k] || { n: 0, sales: 0, cash: 0, visa: 0, click: 0, debt: 0, ret: 0, profit: 0, L: [] });
    r.n++;
    r.sales += g * i.total;
    const p = pm(i);
    for (const c in p) if (c in r) r[c] += g * p[c];
    if (i.ret) r.ret += i.total;
    r.profit += g * i.lines.reduce((x, l) => x + (l.p - (l.c || 0)) * l.q, 0);
    r.L.push([id, i]);
  }
  const ks = Object.keys(days).sort();
  if (!ks.length) return '<p class=mut>لا توجد حركة في هذه الفترة</p>';
  const T0 = { n: 0, sales: 0, cash: 0, visa: 0, click: 0, debt: 0, ret: 0, profit: 0 };
  ks.forEach(k => {
    for (const c in T0) T0[c] += days[k][c];
  });
  const tm = ts => new Date(ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const row = (l, r, x) =>
    `<tr ${x || ''}><td>${l}</td><td>${r.n}</td><td>${M(r.sales)}</td><td>${M(r.cash)}</td><td>${M(r.visa)}</td>` +
    `<td>${M(r.click)}</td><td>${M(r.debt)}</td><td class=bad>${M(r.ret)}</td><td class=ok>${M(r.profit)}</td>` +
    `</tr>`;
  return (
    `<div style="overflow:auto"><table class=dtb><tr><th>اليوم</th><th>فواتير</th><th>المبيعات</th>` +
    `<th>كاش</th><th>فيزا</th><th>CliQ</th><th>دين</th><th>مرتجع</th><th>الربح</th></tr>${ks
      .map(
        k =>
          row(k, days[k], `data-a=dayx data-id=${k} style="cursor:pointer" class="${V.dx == k ? 'sel' : ''}"`) +
          (V.dx == k
            ? `<tr><td colspan=9><div class=dsub>${days[k].L.sort((a, b) => a[1].ts - b[1].ts)
                .map(
                  ([id, i]) =>
                    `<button class=row data-a=mvinv data-id=${id}><b>#${i.no}${i.ret ? ' (مرتجع)' : ''}</b><span>${tm(i.ts)}</span>` +
                    `<span>${e(pl(i))}</span><b class="${i.ret ? 'bad' : ''}">${i.ret ? '-' : ''}${M(i.total)}</b></button>`
                )
                .join('')}</div>` + `</td></tr>`
            : '')
      )
      .join('')}${row('<b>الإجمالي</b>', T0, 'style="font-weight:700"')}` +
    `</table></div><p class=mut>اضغط على اليوم لعرض فواتيره.</p>`
  );
}
function rep() {
  if (!V.rf) {
    const n = new Date();
    V.rf = n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-01';
    V.rt = tdy();
  }
  if (!V.rv)
    return (
      `<div class=card><h3>التقارير</h3><div class=stg>${REPS.map(([k, l, i]) => `<button class=sti data-a=rv data-id=${k}>${ICO[i]}<span>${l}</span></button>`).join('')}</div>` +
      `</div>`
    );
  const cur = REPS.find(r => r[0] == V.rv),
    dc =
      `<div class=card><div class=drg><label>من تاريخ<input id=rf type=date value="${e(V.rf)}"></label>` +
      `<label>إلى تاريخ<input id=rt type=date value="${e(V.rt)}"></label></div></div>`;
  return (
    `<div class=card><div class=btns style="margin:0"><button data-a=rvback>→ كل التقارير</button>` +
    `</div><h3 style="margin-bottom:0">${cur[1]}</h3></div>` +
    (V.rv == 'sum'
      ? dc + `<div class=card id=rr>${repRes()}</div>`
      : V.rv == 'day'
        ? dc + `<div class=card id=dr>${dayRes()}</div>`
        : dc +
          (`<div class=card>${
            V.mv && D.items[V.mv]
              ? `<div class=kv><b>${e(D.items[V.mv].name)}</b><button data-a=mvclr>تغيير المادة</button></div>`
              : `<div class=sb><span class=sbi><svg viewBox="0 0 24 24" width="22" height="22" fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>` +
                `<circle cx=11 cy=11 r=7 /><path d="M20 20l-3.6-3.6"/></svg></span><input id=mq data-nav=mv placeholder="ابحث عن مادة (الاسم أو رمز البطاقة أو الباركود)" value="${e(V.mq || '')}" autocomplete=off>` +
                `<button class=sbx data-a=clrsb data-for=mq title="مسح البحث" tabindex=-1>×</button></div><div id=ml>${mvList()}` +
                `</div>`
          }
<label style="display:flex;gap:8px;align-items:center;margin-top:8px">` +
            `<input type=checkbox data-a=mall ${V.mall ? 'checked' : ''} style="width:auto;margin:0"> كل التواريخ (بدون التقيّد بـ من / إلى)</label>` +
            `<div id=mr>${mvRes()}</div></div>`))
  );
}

/* ════════════════════════════════════════════════════════════
   ١٠. المحاسبة
   ════════════════════════════════════════════════════════════ */
const ACC = [
  ['sum', 'الأرباح والخسائر'],
  ['sal', 'المبيعات'],
  ['pur', 'المشتريات'],
  ['ret', 'المرتجعات'],
  ['exp', 'المصاريف'],
  ['itm', 'أرباح المواد'],
  ['pos', 'المخزون والذمم']
];
function accRange() {
  const f = new Date((V.af || tdy()) + 'T00:00:00'),
    t = new Date((V.at || V.af || tdy()) + 'T00:00:00');
  if (isNaN(f) || isNaN(t)) return null;
  if (t < f) return null;
  t.setDate(t.getDate() + 1);
  return [f.getTime(), t.getTime()];
}
function accCalc(f, t) {
  const R = {
    n: 0,
    nr: 0,
    gross: 0,
    ret: 0,
    cogs: 0,
    cogsR: 0,
    pay: { cash: 0, visa: 0, click: 0, debt: 0 },
    days: {},
    items: {},
    sInv: [],
    rInv: [],
    noCost: 0,
    disc: 0,
    nc: {},
    pur: [],
    purT: 0,
    exp: [],
    expT: 0,
    expC: {}
  };
  for (const i of Object.values(D.invs)) {
    if (i.ts < f || i.ts >= t) continue;
    const g = i.ret ? -1 : 1,
      tt = +i.total || 0,
      cost = (i.lines || []).reduce((s, l) => s + (l.c || 0) * l.q, 0),
      dk = dkey(+i.ts),
      d = (R.days[dk] = R.days[dk] || { n: 0, s: 0, r: 0, c: 0 });
    if (i.ret) {
      R.nr++;
      R.ret += tt;
      R.cogsR += cost;
      d.r += tt;
      d.c -= cost;
      R.rInv.push(i);
    } else {
      R.n++;
      R.gross += tt;
      R.disc += +i.disc || 0;
      R.cogs += cost;
      d.n++;
      d.s += tt;
      d.c += cost;
      R.sInv.push(i);
    }
    const p = pm(i);
    for (const k in p) if (k in R.pay) R.pay[k] += g * p[k];
    for (const l of i.lines || []) {
      if (!(l.c > 0) && !l.nc) {
        R.noCost++;
        const kk = l.id || l.n,
          y = (R.nc[kk] = R.nc[kk] || { id: l.id, n: l.n, tg: tgOf(l), ln: 0, q: 0 });
        y.ln++;
        y.q += l.q;
      }
      const k = l.id || l.n,
        x = (R.items[k] = R.items[k] || { tg: tgOf(l), n: l.n, q: 0, s: 0, c: 0 });
      x.q += g * l.q;
      x.s += g * l.p * l.q;
      x.c += g * (l.c || 0) * l.q;
    }
  }
  for (const p of Object.values(D.purchases))
    if (p.ts >= f && p.ts < t) {
      R.pur.push(p);
      R.purT += +p.total || 0;
    }
  for (const [id, x] of Object.entries(D.expenses))
    if (x.ts >= f && x.ts < t) {
      R.exp.push({ id, ...x });
      R.expT += +x.amt || 0;
      R.expC[x.cat || '—'] = (R.expC[x.cat || '—'] || 0) + (+x.amt || 0);
    }
  R.net = R.gross - R.ret;
  R.cogsN = R.cogs - R.cogsR;
  R.gp = R.net - R.cogsN;
  R.np = R.gp - R.expT;
  return R;
}
const aSg = v => (v < 0 ? 'bad' : 'ok'),
  aRow = (l, v, c, b) =>
    `<div class=kv><span>${b ? '<b>' + l + '</b>' : l}</span><b class="${c || ''}">${M(v)} ${CUR}</b></div>`;
const aTbl = (h, rows, ft) =>
  `<div style="overflow:auto"><table><tr>${h.map(x => '<th>' + x + '</th>').join('')}</tr>${rows.map(r => '<tr>' + r.map(x => '<td>' + x + '</td>').join('') + '</tr>').join('') || '<tr><td class=mut>لا توجد بيانات</td></tr>'}${ft ? '<tr>' + ft.map(x => '<th>' + x + '</th>').join('') + '</tr>' : ''}` +
  `</table></div>`;
function accBody() {
  const rg = accRange();
  if (!rg) return '<p class=bad>اختر فترة صحيحة (تاريخ "إلى" بعد "من")</p>';
  const R = accCalc(rg[0], rg[1]),
    k = V.ac || 'sum',
    pc = (a, b) => (b ? Math.round((a / b) * 1000) / 10 + '%' : '—');
  const warn = R.noCost
    ? `<p class=bad>⚠ ${R.noCost} بند مباع بدون تكلفة مسجّلة — الأرباح تظهر أعلى من الحقيقة. سجّل تكلفة المواد (من فاتورة مشتريات أو تعديل المادة).</p>` +
      `<details class=sub open><summary>عرض المواد المباعة بدون تكلفة (${Object.keys(R.nc).length} مادة)</summary>` +
      `<div class=ptw><table class=ptb><thead><tr><th>رمز البطاقة</th><th>المادة</th><th>عدد السطور</th>` +
      `<th>الكمية</th><th>التكلفة الحالية</th><th></th></tr></thead><tbody>${Object.values(R.nc)
        .sort((a, b) => b.ln - a.ln)
        .map(y => {
          const it = D.items[y.id];
          return (
            `<tr><td>${y.tg ? '#' + e(y.tg) : ''}</td><td class=nm>${e(y.n)}</td><td>${y.ln}</td><td>${N(y.q)}</td>` +
            `<td>${it && it.cost > 0 ? M(it.cost) : '—'}</td><td>${it ? `<button class=pri data-a=ncset data-id=${y.id}>${it.cost > 0 ? 'تطبيق التكلفة' : 'تحديد التكلفة'}</button>` : '<span class=mut>مادة محذوفة</span>'}</td>` +
            `</tr>`
          );
        })
        .join('')}</tbody>` +
      `</table></div></details>`
    : '';
  if (k == 'sum')
    return (
      warn +
      (`<h4>قائمة الدخل</h4>${aRow('المبيعات الإجمالية (' + R.n + ' فاتورة)', R.gross)}${R.disc > 0 ? aRow('   منها خصومات ممنوحة (مخصومة مسبقاً)', R.disc) : ''}${aRow('(−) المرتجعات (' + R.nr + ')', R.ret, 'bad')}` +
        `${aRow('صافي المبيعات', R.net, '', 1)}${aRow('(−) تكلفة البضاعة المباعة', R.cogsN)}${aRow('مجمل الربح (' + pc(R.gp, R.net) + ')', R.gp, aSg(R.gp), 1)}${aRow('(−) المصاريف', R.expT)}` +
        `<div class=tot><span>${R.np < 0 ? 'صافي الخسارة' : 'صافي الربح'}</span><b class="${aSg(R.np)}">${M(R.np)} ${CUR}` +
        `</b></div>
<h4>تفصيل المقبوضات (صافي بعد المرتجعات)</h4>${aRow('كاش', R.pay.cash)}${aRow('فيزا', R.pay.visa)}${aRow('CliQ', R.pay.click)}` +
        `${aRow('دين (آجل)', R.pay.debt)}
<h4>المشتريات والسيولة</h4>${aRow('مشتريات الفترة (' + R.pur.length + ' فاتورة)', R.purT)}${aRow('سيولة تقديرية: (كاش+فيزا+CliQ) − المشتريات − المصاريف', R.pay.cash + R.pay.visa + R.pay.click - R.purT - R.expT, aSg(R.pay.cash + R.pay.visa + R.pay.click - R.purT - R.expT))}` +
        `<p class=mut>الربح محسوب على تكلفة المادة وقت البيع. المشتريات لا تُخصم من الربح مباشرة لأنها تتحوّل لمخزون، وتظهر كتكلفة عند بيعها.</p>`)
    );
  if (k == 'stf') {
    const G = {},
      g = n => (G[n] = G[n] || { n, c: 0, s: 0, rc: 0, r: 0, d: 0, pf: 0, cash: 0, visa: 0, click: 0, debt: 0 }),
      pfl = i => i.lines.reduce((t, l) => t + (l.p - (l.c || 0)) * l.q, 0);
    R.sInv.forEach(i => {
      const x = g(i.sn || 'بدون موظف');
      x.c++;
      x.s += i.total;
      x.d += i.disc || 0;
      x.pf += pfl(i);
      const p = pm(i);
      for (const q of ['cash', 'visa', 'click', 'debt']) x[q] += p[q] || 0;
    });
    R.rInv.forEach(i => {
      const x = g(i.sn || 'بدون موظف');
      x.rc++;
      x.r += i.total;
      x.pf -= pfl(i);
      const p = pm(i);
      for (const q of ['cash', 'visa', 'click', 'debt']) x[q] -= p[q] || 0;
    });
    const L = Object.values(G).sort((a, b) => b.s - b.r - (a.s - a.r)),
      T = L.reduce((t, x) => {
        for (const q in x) if (typeof x[q] == 'number') t[q] = (t[q] || 0) + x[q];
        return t;
      }, {});
    return (
      warn +
      (staffOn() ? '' : '<p class=mut>نظام الموظفين متوقف حالياً — الفواتير الجديدة لا تُسجَّل باسم موظف.</p>') +
      aTbl(
        [
          'الموظف',
          'فواتير',
          'المبيعات',
          'مرتجعات',
          'الصافي',
          'الخصومات',
          'الربح',
          'متوسط الفاتورة',
          'كاش',
          'فيزا',
          'CliQ',
          'دين'
        ],
        L.map(x => [
          e(x.n),
          x.c,
          M(x.s),
          x.rc ? x.rc + ' · ' + M(x.r) : '—',
          `<b>${M(x.s - x.r)}</b>`,
          x.d ? M(x.d) : '—',
          `<b class="${aSg(x.pf)}">${M(x.pf)}</b>`,
          x.c ? M(x.s / x.c) : '—',
          M(x.cash),
          M(x.visa),
          M(x.click),
          M(x.debt)
        ]),
        [
          'المجموع',
          T.c || 0,
          M(T.s || 0),
          T.rc ? T.rc + ' · ' + M(T.r) : '—',
          M((T.s || 0) - (T.r || 0)),
          M(T.d || 0),
          M(T.pf || 0),
          '',
          M(T.cash || 0),
          M(T.visa || 0),
          M(T.click || 0),
          M(T.debt || 0)
        ]
      )
    );
  }
  if (k == 'sal') {
    const ds = Object.keys(R.days).sort();
    return (
      warn +
      aTbl(
        ['التاريخ', 'فواتير', 'مبيعات', 'مرتجعات', 'الصافي', 'التكلفة', 'الربح'],
        ds.map(d => {
          const x = R.days[d],
            nt = x.s - x.r,
            pf = nt - x.c;
          return [d, x.n, M(x.s), M(x.r), M(nt), M(x.c), `<b class="${aSg(pf)}">${M(pf)}</b>`];
        }),
        ['المجموع', R.n, M(R.gross), M(R.ret), M(R.net), M(R.cogsN), M(R.gp)]
      ) +
      `<h4>فواتير المبيعات</h4>` +
      aTbl(
        ['#', 'التاريخ', 'الدفع', 'الإجمالي', 'الربح'],
        R.sInv
          .sort((a, b) => a.ts - b.ts)
          .map(i => {
            const pf = i.total - i.lines.reduce((s, l) => s + (l.c || 0) * l.q, 0);
            return [i.no, fd(i.ts), pl(i), M(i.total), `<span class="${aSg(pf)}">${M(pf)}</span>`];
          })
      )
    );
  }
  if (k == 'pur') {
    const sp = {};
    R.pur.forEach(p => {
      const s = p.sup || 'بدون مورد';
      sp[s] = (sp[s] || 0) + p.total;
    });
    return (
      aTbl(
        ['#', 'التاريخ', 'المورد', 'عدد المواد', 'الإجمالي'],
        R.pur.sort((a, b) => a.ts - b.ts).map(p => [p.no, dt(p.ts), e(p.sup || '—'), p.lines.length, M(p.total)]),
        ['المجموع', '', '', R.pur.reduce((s, p) => s + p.lines.length, 0), M(R.purT)]
      ) +
      `<h4>حسب المورد</h4>` +
      aTbl(
        ['المورد', 'الإجمالي'],
        Object.entries(sp)
          .sort((a, b) => b[1] - a[1])
          .map(([s, v]) => [e(s), M(v)])
      )
    );
  }
  if (k == 'ret')
    return aTbl(
      ['#', 'التاريخ', 'الدفع', 'القيمة', 'التكلفة المستردة'],
      R.rInv
        .sort((a, b) => a.ts - b.ts)
        .map(i => [i.no, fd(i.ts), pl(i), M(i.total), M(i.lines.reduce((s, l) => s + (l.c || 0) * l.q, 0))]),
      ['المجموع', '', '', M(R.ret), M(R.cogsR)]
    );
  if (k == 'exp')
    return (
      `<div class=btns><button class=pri data-a=expadd>+ مصروف جديد</button></div>` +
      aTbl(
        ['التاريخ', 'البند', 'ملاحظة', 'المبلغ', ''],
        R.exp
          .sort((a, b) => a.ts - b.ts)
          .map(x => [
            dt(x.ts),
            e(x.cat || ''),
            e(x.note || ''),
            M(x.amt),
            `<button data-a=expdel data-id=${x.id}>×</button>`
          ]),
        ['المجموع', '', '', M(R.expT), '']
      ) +
      `<h4>حسب البند</h4>` +
      aTbl(
        ['البند', 'المبلغ'],
        Object.entries(R.expC)
          .sort((a, b) => b[1] - a[1])
          .map(([c, v]) => [e(c), M(v)])
      )
    );
  if (k == 'itm') {
    const L = Object.values(R.items).sort((a, b) => b.s - b.c - (a.s - a.c));
    return (
      warn +
      aTbl(
        ['رمز البطاقة', 'المادة', 'الكمية', 'المبيعات', 'التكلفة', 'الربح', 'الهامش'],
        L.map(x => {
          const pf = x.s - x.c;
          return [e(x.tg || ''), e(x.n), N(x.q), M(x.s), M(x.c), `<b class="${aSg(pf)}">${M(pf)}</b>`, pc(pf, x.s)];
        }),
        ['', 'المجموع', '', M(R.net), M(R.cogsN), M(R.gp), pc(R.gp, R.net)]
      )
    );
  }
  const its = Object.values(D.items),
    ic = its.reduce((s, i) => s + Math.max(0, i.qty || 0) * (i.cost || 0), 0),
    ir = its.reduce((s, i) => s + Math.max(0, i.qty || 0) * (i.price || 0), 0),
    neg = its.filter(i => (i.qty || 0) < 0).length,
    deb = Object.values(D.custs).reduce((s, c) => s + (c.bal || 0), 0);
  return (
    `<p class=mut>الحالة الحالية (لا تتأثر بالفترة)</p>${aRow('قيمة المخزون بالتكلفة', ic)}${aRow('قيمة المخزون بسعر البيع', ir)}${aRow('الربح المتوقع من المخزون', ir - ic, 'ok')}` +
    `${neg ? `<p class=bad>⚠ ${neg} مادة كميتها بالسالب — راجع المشتريات أو الجرد.</p>` : ''}${aRow('ذمم العملاء (الديون المستحقة لك)', deb, deb > 0 ? 'bad' : '')}<p class=mut>عدد المواد: ${its.length}` +
    `</p>`
  );
}
function acc() {
  if (!V.af) {
    const n = new Date();
    V.af = n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-01';
    V.at = tdy();
  }
  return (
    `<div class=card><div class=btns style="margin:0 0 8px"><button data-a=accx>📥 تصدير Excel</button>` +
    `</div><h3>المحاسبة</h3><div class=drg><label>من تاريخ<input id=af type=date value="${e(V.af)}">` +
    `</label><label>إلى تاريخ<input id=at type=date value="${e(V.at)}"></label></div><div class=btns>${[
      ['today', 'اليوم'],
      ['month', 'هذا الشهر'],
      ['pmonth', 'الشهر الماضي'],
      ['year', 'هذه السنة']
    ]
      .map(([k, l]) => `<button data-a=accp data-id=${k}>${l}</button>`)
      .join('')}` +
    `</div></div><div class=card><div class=btns style="margin:0 0 8px">${ACC.concat(
      Object.keys((D.meta.staff || {}).list || {}).length ? [['stf', 'تقرير الكاشير']] : []
    )
      .map(([k, l]) => `<button class="${(V.ac || 'sum') == k ? 'pri' : ''}" data-a=acct data-id=${k}>${l}</button>`)
      .join('')}</div>` +
    `<div id=acr>${accBody()}</div></div>`
  );
}

/* ════════════════════════════════════════════════════════════
   ١١. استيراد البيانات من Excel والحركة اليومية
   ════════════════════════════════════════════════════════════ */
const IMP = {
  itm: {
    t: 'المواد',
    d: 'الاسم، الباركود، كود الصنف (من أكوادك المعرّفة)، سعر البيع، حد التنبيه. المادة الموجودة تتحدّث بدل ما تتكرر.'
  },
  pur: {
    t: 'فواتير المشتريات',
    f: 'purchases-import.xlsx',
    sh: 'المشتريات',
    h: [
      'رقم الفاتورة',
      'التاريخ (YYYY-MM-DD)',
      'المورد',
      'رمز البطاقة / الباركود',
      'اسم المادة',
      'الكمية',
      'سعر التكلفة (للوحدة)'
    ],
    ex: [
      [1, '2026-01-15', 'مورد الأقمشة', '1001', 'بدلة رسمية', 10, 30],
      [1, '2026-01-15', 'مورد الأقمشة', '1002', 'قميص قطن', 20, 8]
    ],
    d: 'كل سطر مادة داخل الفاتورة، ونفس رقم الفاتورة = فاتورة واحدة. تُضاف الكميات للمخزون وتتحدّث التكلفة.',
    c: { no: 0, date: 1, sup: 2, code: 3, name: 4, q: 5, p: 6 }
  },
  ret: {
    t: 'فواتير مردودات المبيعات',
    f: 'returns-import.xlsx',
    sh: 'المردودات',
    h: [
      'رقم الفاتورة',
      'التاريخ (YYYY-MM-DD)',
      'طريقة الدفع (كاش / فيزا)',
      'رمز البطاقة / الباركود',
      'اسم المادة',
      'الكمية',
      'سعر البيع (للوحدة)'
    ],
    ex: [[1, '2026-02-03', 'كاش', '1001', 'بدلة رسمية', 1, 45]],
    d: 'كل سطر مادة مرتجعة، ونفس رقم الفاتورة = فاتورة مرتجع واحدة. تُعاد الكميات للمخزون. طريقة الدفع: كاش أو فيزا.',
    c: { no: 0, date: 1, pay: 2, code: 3, name: 4, q: 5, p: 6 }
  },
  sal: {
    t: 'فواتير المبيعات',
    f: 'sales-import.xlsx',
    sh: 'المبيعات',
    h: [
      'رقم الفاتورة',
      'التاريخ (YYYY-MM-DD)',
      'طريقة الدفع (كاش / فيزا / CliQ / دين)',
      'هاتف العميل',
      'اسم العميل',
      'رمز البطاقة / الباركود',
      'اسم المادة',
      'الكمية',
      'سعر البيع (للوحدة)'
    ],
    ex: [
      [1, '2026-02-01', 'كاش', '0791234567', 'أحمد', '1001', 'بدلة رسمية', 1, 45],
      [1, '2026-02-01', 'كاش', '0791234567', 'أحمد', '1002', 'قميص قطن', 2, 12.5],
      [2, '2026-02-01', 'دين', '0797654321', 'سامر', '1002', 'قميص قطن', 1, 12.5]
    ],
    d:
      'كل سطر مادة داخل الفاتورة، ونفس رقم الفاتورة = فاتورة واحدة (كرّر التاريخ والدفع والعميل بكل ' +
      'سطر). تُخصم الكميات من المخزون. الدين يتطلب اسم العميل. الهاتف يُسجَّل في العملاء.',
    c: { no: 0, date: 1, pay: 2, ph: 3, cn: 4, code: 5, name: 6, q: 7, p: 8 }
  }
};
const iD = s => String(s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)),
  iNum = v => {
    if (typeof v == 'number') return v;
    const s = iD(v).trim().replace(/,/g, '.');
    return s === '' ? NaN : +s;
  };
function iDate(v) {
  let y, m, d;
  if (typeof v == 'number' && v > 20000) {
    const x = new Date(Math.round((v - 25569) * 86400000));
    y = x.getUTCFullYear();
    m = x.getUTCMonth() + 1;
    d = x.getUTCDate();
  } else {
    const s = iD(v).trim();
    let r = s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/);
    if (r) {
      y = +r[1];
      m = +r[2];
      d = +r[3];
    } else if ((r = s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})/))) {
      d = +r[1];
      m = +r[2];
      y = +r[3];
    } else return null;
  }
  const x = new Date(y, m - 1, d);
  return x.getFullYear() == y && x.getMonth() == m - 1 && x.getDate() == d ? [y, m, d] : null;
}
function iTime(v) {
  if (v === '' || v == null) return [12, 0];
  if (typeof v == 'number') {
    const t = Math.round((v % 1) * 1440);
    return [Math.floor(t / 60) % 24, t % 60];
  }
  const r = iD(v)
    .trim()
    .match(/^(\d{1,2})[:.](\d{2})/);
  return r && +r[1] < 24 && +r[2] < 60 ? [+r[1], +r[2]] : null;
}
function impParse(k, rows) {
  const C = IMP[k].c,
    err = [],
    G = {};
  let st = 0;
  if (rows.length && isNaN(iNum(rows[0][C.no])) && String(rows[0][C.no]).trim() !== '') st = 1;
  const find = (code, name) => {
    code = String(code).trim();
    name = String(name).trim();
    return (
      Object.entries(D.items).find(([, i]) => code && i.code && String(i.code) == code) ||
      Object.entries(D.items).find(([, i]) => code && i.tag && String(i.tag) == code) ||
      Object.entries(D.items).find(([, i]) => name && i.name.trim() == name)
    );
  };
  const PM = {
    'كاش': 'cash',
    'نقد': 'cash',
    'نقدي': 'cash',
    'cash': 'cash',
    'فيزا': 'visa',
    'visa': 'visa',
    'cliq': 'click',
    'كليك': 'click',
    'دين': 'debt',
    'ذمم': 'debt',
    'debt': 'debt'
  };
  rows.forEach((r, ix) => {
    if (ix < st || r.every(x => String(x).trim() === '')) return;
    if (k == 'pur' && String(r[C.q]).trim() === '' && String(r[C.p]).trim() === '') return;
    const ln = ix + 1,
      bad = m => err.push('سطر ' + ln + ': ' + m);
    const no = String(r[C.no]).trim();
    if (!no) return bad('رقم الفاتورة فارغ');
    const dd = iDate(r[C.date]);
    if (!dd) return bad('التاريخ غير صحيح');
    let tm = [12, 0],
      pay = 'cash';
    if (C.time != null) {
      tm = iTime(r[C.time]);
      if (!tm) return bad('الوقت غير صحيح');
    }
    if (C.pay != null) {
      pay = PM[iD(r[C.pay]).trim().toLowerCase()];
      if (!pay) return bad('طريقة الدفع غير معروفة');
      if (k == 'ret' && pay != 'cash' && pay != 'visa') return bad('المردود: كاش أو فيزا فقط');
    }
    const it = find(r[C.code], r[C.name]);
    if (!it) return bad('المادة غير موجودة بالبرنامج (' + (r[C.name] || r[C.code]) + ')');
    const q = iNum(r[C.q]),
      p = iNum(r[C.p]);
    if (!(q > 0)) return bad('الكمية غير صحيحة');
    if (isNaN(p) || p < 0) return bad('السعر غير صحيح');
    const cn = C.cn != null ? String(r[C.cn]).trim() : '',
      ph = C.ph != null ? iD(r[C.ph]).replace(/\D/g, '') : '';
    if (pay == 'debt' && !cn) return bad('الدين يتطلب اسم العميل');
    if (C.ph != null && String(r[C.ph]).trim() && ph.length < 5) return bad('رقم الهاتف غير صحيح');
    const g = (G[no] = G[no] || {
      no,
      ts: new Date(dd[0], dd[1] - 1, dd[2], 12, 0).getTime() + Object.keys(G).length,
      pay,
      cn,
      ph,
      sup: C.sup != null ? String(r[C.sup]).trim() : '',
      lines: []
    });
    g.lines.push({ id: it[0], tg: it[1].tag, n: it[1].name, q, p, c: it[1].cost || 0 });
  });
  return { err, groups: Object.values(G).sort((a, b) => a.ts - b.ts) };
}
function impDo(k, rows) {
  const r = impParse(k, rows),
    m = $('#m');
  if (r.err.length) {
    m.innerHTML =
      `<div class="box wide"><h3>تعذّر الاستيراد — صحّح الأسطر التالية</h3><p class=mut>لم يتم استيراد أي شيء. (${r.err.length} خطأ)</p>` +
      `<div class=mvl>${r.err
        .slice(0, 30)
        .map(x => `<div class=kv><span>${e(x)}</span></div>`)
        .join('')}${r.err.length > 30 ? '<p class=mut>…</p>' : ''}` +
      `</div><div class=row><button id=no>إغلاق</button></div></div>`;
    m.style.display = 'flex';
    $('#no').onclick = () => (m.style.display = 'none');
    return;
  }
  if (!r.groups.length) return toast('لا توجد بيانات صالحة بالملف');
  const tl = r.groups.reduce((s, g) => s + g.lines.reduce((a, l) => a + l.q * l.p, 0), 0);
  m.innerHTML =
    `<div class=box><h3>استيراد ${e(IMP[k].t)}</h3><p>${r.groups.length} فاتورة — الإجمالي ${M(tl)} ${CUR}` +
    `</p><p class=mut>${k == 'pur' ? 'ستُضاف الكميات للمخزون.' : k == 'ret' ? 'ستُعاد الكميات للمخزون.' : 'ستُخصم الكميات من المخزون.'} الفواتير تأخذ أرقاماً جديدة متسلسلة حسب التاريخ.</p>` +
    `<div class=row><button class=pri id=ok>استيراد</button><button id=no>إلغاء</button></div></div>`;
  m.style.display = 'flex';
  $('#no').onclick = () => (m.style.display = 'none');
  $('#ok').onclick = () => {
    m.style.display = 'none';
    impApply(k, r.groups);
  };
}
function impApply(k, G) {
  V.quiet = true;
  const dq = {},
    dc = {};
  let no = k == 'pur' ? pNo() : nextNo(),
    gg = nextG();
  for (const g of G) {
    const tot = g.lines.reduce((s, l) => s + l.q * l.p, 0);
    g.lines.forEach(l => {
      dq[l.id] = (dq[l.id] || 0) + (k == 'sal' ? -l.q : l.q);
      if (k == 'pur') dc[l.id] = l.p;
    });
    if (k == 'pur')
      put('purchases', uid(), {
        no: no++,
        ts: g.ts,
        created: Date.now(),
        sup: g.sup,
        lines: g.lines.map(({ id, tg, n, q, p }) => ({ id, tg, n, q, p })),
        total: tot,
        ino: g.no,
        imp: 1
      });
    else {
      const pay = { cash: 0, visa: 0, click: 0, debt: 0 };
      pay[g.pay] = tot;
      put('invs', uid(), {
        no: no++,
        g: gg++,
        ts: g.ts,
        lines: g.lines,
        total: tot,
        pay,
        cust: g.pay == 'debt' ? g.cn : '',
        ...(g.ph ? { cp: g.ph, cn: g.cn } : {}),
        ret: k == 'ret',
        ino: g.no,
        imp: 1
      });
      if (g.ph)
        put('clients', g.ph, {
          name: g.cn || (D.clients[g.ph] || {}).name || '',
          phone: g.ph,
          ts: Math.max(g.ts, (D.clients[g.ph] || {}).ts || 0)
        });
      if (g.pay == 'debt') {
        const cid = Object.keys(D.custs).find(x => D.custs[x].name == g.cn) || uid(),
          c = D.custs[cid] || { name: g.cn, bal: 0 };
        put('custs', cid, { ...c, name: g.cn, bal: (c.bal || 0) + tot });
      }
    }
  }
  for (const id in dq) {
    const it = D.items[id];
    if (it) put('items', id, { ...it, qty: (it.qty || 0) + dq[id], ...(dc[id] != null ? { cost: dc[id] } : {}) });
  }
  V.quiet = false;
  render(true);
  toast('تم استيراد ' + G.length + ' فاتورة');
}

const XT = {
    date: ['التاريخ'],
    no: ['رقم الفاتورة'],
    typ: ['الحركة'],
    pay: ['طريقة الدفع'],
    name: ['اسم المادة'],
    bc: ['رمز الباركود', 'رمز المادة'],
    q: ['الكمية'],
    p: ['الافرادي'],
    net: ['المجموع الصافي']
  },
  PMX = { 'نقدا': 'كاش', 'بطاقة مصرفية': 'فيزا' };
function xtParse(rows) {
  const hi = rows.findIndex(
    r => r.some(c => String(c).trim() == 'رقم الفاتورة') && r.some(c => String(c).trim() == 'اسم المادة')
  );
  if (hi < 0) return { err: 'هذا ليس تقرير الحركة اليومية (لم أجد عمودي رقم الفاتورة واسم المادة)' };
  const hd = rows[hi].map(c => String(c).trim()),
    ix = {};
  for (const k in XT) {
    const j = hd.findIndex(h => XT[k].includes(h));
    if (j >= 0) ix[k] = j;
  }
  for (const k of ['date', 'no', 'typ', 'name', 'bc', 'q', 'p'])
    if (ix[k] === undefined) return { err: 'عمود ناقص بالتقرير: ' + XT[k][0] };
  const S = [],
    R = [],
    P = [],
    bad = [],
    it = {};
  let cur = null;
  const nn = v => {
    const x = parseFloat(String(v).replace(/,/g, ''));
    return isNaN(x) ? null : x;
  };
  for (let n = hi + 1; n < rows.length; n++) {
    const r = rows[n],
      g = k => (ix[k] === undefined ? '' : String(r[ix[k]] == null ? '' : r[ix[k]]).trim());
    if (!r.some(c => String(c).trim() !== '')) continue;
    if (g('no') !== '') {
      const m = g('date').match(/(\d{1,2})-(\d{1,2})-(\d{4})/),
        t = g('typ'),
        kind = t.includes('مردود') ? 'ret' : t.includes('مشتريات') ? 'pur' : t.includes('مبيعات') ? 'sal' : '';
      if (!m || !kind) {
        bad.push('سطر ' + (n + 1) + ': ' + (!m ? 'تاريخ غير مفهوم' : 'نوع حركة غير معروف (' + t + ')'));
        cur = null;
        continue;
      }
      const pay = g('pay');
      cur = {
        kind,
        no: g('no'),
        date: m[3] + '-' + String(m[2]).padStart(2, '0') + '-' + String(m[1]).padStart(2, '0'),
        pay: PMX[pay] || pay
      };
      continue;
    }
    const name = g('name');
    if (!name || !cur) continue;
    const q = nn(g('q')),
      p = nn(g('p')),
      net = ix.net === undefined ? null : nn(g('net')),
      bc = g('bc') || name;
    if (!(q > 0) || p == null) {
      bad.push('سطر ' + (n + 1) + ': كمية أو سعر غير صحيح');
      continue;
    }
    const D4 = cur.kind == 'pur' ? 1e4 : CP;
    let u = p;
    if (net != null && Math.abs(p * q - net) > 0.005) u = Math.round((net / q) * D4) / D4;
    (cur.kind == 'pur' ? P : cur.kind == 'ret' ? R : S).push(
      cur.kind == 'pur'
        ? [cur.no, cur.date, 'مورد غير محدد', bc, name, q, u]
        : cur.kind == 'ret'
          ? [cur.no, cur.date, cur.pay, bc, name, q, u]
          : [cur.no, cur.date, cur.pay, '', '', bc, name, q, u]
    );
    const o = (it[bc] = it[bc] || { bc, name, price: null });
    o.name = name;
    if (cur.kind == 'sal') o.price = p;
  }
  return { S, R, P, bad, items: Object.values(it) };
}
const xtLet = x => (/^[A-Za-z]/.test(x.bc) ? x.bc[0].toUpperCase() : '');
function xtDo(rows) {
  const r = xtParse(rows);
  if (r.err) return toast(r.err);
  const m = $('#m');
  const ex = { sal: new Set(), ret: new Set(), pur: new Set() };
  Object.values(D.invs).forEach(i => {
    if (i.imp && i.ino != null) (i.ret ? ex.ret : ex.sal).add(String(i.ino));
  });
  Object.values(D.purchases).forEach(p => {
    if (p.imp && p.ino != null) ex.pur.add(String(p.ino));
  });
  let skip = 0;
  for (const [k, a] of [
    ['sal', 'S'],
    ['ret', 'R'],
    ['pur', 'P']
  ]) {
    const b0 = new Set(r[a].map(x => x[0])).size;
    r[a] = r[a].filter(x => !ex[k].has(String(x[0])));
    skip += b0 - new Set(r[a].map(x => x[0])).size;
  }
  if (!r.S.length && !r.R.length && !r.P.length)
    return toast('كل فواتير هذا التقرير مستوردة سابقاً (' + skip + ' فاتورة) — لا يوجد جديد');
  const cid = {};
  Object.entries(D.cats).forEach(([id, c]) => {
    if (String(c.code || '').trim()) cid[String(c.code).trim().toUpperCase()] = id;
  });
  const nw = r.items.filter(x => !xFind({ code: x.bc, name: x.name })),
    need = [...new Set(nw.map(xtLet).filter(c => c && !cid[c]))].sort(),
    unk = nw.filter(x => !xtLet(x)),
    tl = a => a.reduce((s, x) => s + x[x.length - 2] * x[x.length - 1], 0),
    cn = a => new Set(a.map(x => x[0])).size;
  const opts = [...new Set([...Object.keys(cid), ...need])].sort();
  m.innerHTML =
    `<div class=box><h3>استيراد الحركة اليومية الشامل</h3><div class=kv><span>مبيعات</span><b>${cn(r.S)} فاتورة — ${M(tl(r.S))} ${CUR}` +
    `</b></div><div class=kv><span>مردودات</span><b>${cn(r.R)} فاتورة — ${M(tl(r.R))} ${CUR}</b>` +
    `</div><div class=kv><span>مشتريات</span><b>${cn(r.P)} فاتورة — ${M(tl(r.P))} ${CUR}</b></div>` +
    `<div class=kv><span>مواد</span><b>${nw.length} جديدة، ${r.items.length - nw.length} موجودة</b>` +
    `</div>${need.length ? `<p class=mut>سيتم إنشاء أصناف ناقصة تلقائياً: ${need.join('، ')} (باسم «صنف X» وتقدر تعدّل الاسم لاحقاً).</p>` : ''}${
      unk.length
        ? `<p class=mut>${unk.length} مادة بدون حرف صنف بالباركود (مثل: ${e(unk[0].name)}). اختر صنفها:</p>` +
          `<select id=xtu style="width:100%;padding:8px;border-radius:10px;font:inherit">${opts.map(c => `<option>${e(c)}</option>`).join('')}</select>`
        : ''
    }` +
    `${r.bad.length ? `<p class=mut>تم تجاهل ${r.bad.length} سطر غير صالح (${e(r.bad.slice(0, 3).join('، '))})</p>` : ''}${skip ? `<p class=mut>تم تجاهل ${skip} فاتورة مستوردة سابقاً (لن تتكرر).</p>` : ''}` +
    `<p class=mut>الفواتير ستأخذ أرقاماً جديدة متسلسلة حسب التاريخ، وتُرقَّم المواد حسب الصنف ثم الاسم. قد تستغرق العملية دقيقة.</p>` +
    `<div class=row><button class=pri id=ok>استيراد الكل</button><button id=no>إلغاء</button></div>` +
    `</div>`;
  m.style.display = 'flex';
  $('#no').onclick = () => (m.style.display = 'none');
  $('#ok').onclick = () => {
    const uc = unk.length ? $('#xtu').value : '';
    m.style.display = 'none';
    toast('جاري الاستيراد…');
    setTimeout(() => xtGo(r, nw, need, uc, cid), 50);
  };
}
function xtGo(r, nw, need, uc, cid) {
  V.quiet = true;
  try {
    for (const c of need) {
      const id = uid();
      put('cats', id, { name: 'صنف ' + c, code: c, grp: '' });
      cid[c] = id;
    }
    for (const x of nw) {
      const cat = cid[xtLet(x) || uc];
      put('items', uid(), {
        tag: 0,
        name: x.name,
        code: x.bc,
        cat,
        price: x.price == null ? 0 : x.price,
        min: 3,
        cost: 0,
        qty: 0
      });
    }
    const Lt = Object.entries(D.items)
      .filter(([, i]) => !i.tag)
      .sort((a, b) => {
        const ca = String((D.cats[a[1].cat] || {}).code || '~'),
          cb = String((D.cats[b[1].cat] || {}).code || '~');
        return ca.localeCompare(cb) || String(a[1].name).localeCompare(String(b[1].name), 'ar');
      });
    let T = tagMax() + 1;
    for (const [id, i] of Lt) put('items', id, { ...i, tag: T++ });
  } finally {
    V.quiet = false;
  }
  let n = 0;
  for (const k of ['pur', 'sal', 'ret']) {
    const rows = [IMP[k].h, ...(k == 'pur' ? r.P : k == 'sal' ? r.S : r.R)];
    if (rows.length < 2) continue;
    const pr = impParse(k, rows);
    if (pr.err.length) {
      const m = $('#m');
      m.innerHTML =
        `<div class="box wide"><h3>توقّف الاستيراد عند ${e(IMP[k].t)}</h3><p class=mut>تم استيراد المواد وما قبل هذا القسم. صحّح الأخطاء التالية:</p>` +
        `<div class=mvl>${pr.err
          .slice(0, 30)
          .map(x => `<div class=kv><span>${e(x)}</span></div>`)
          .join('')}</div>` +
        `<div class=row><button id=no>إغلاق</button></div></div>`;
      m.style.display = 'flex';
      $('#no').onclick = () => (m.style.display = 'none');
      return;
    }
    impApply(k, pr.groups);
    n += pr.groups.length;
  }
  render(true);
  toast('تم استيراد ' + nw.length + ' مادة و' + n + ' فاتورة');
}
function imp() {
  return (
    `<div class=card><h3>استيراد البيانات</h3><p class=mut>نزّل النموذج، عبّيه في Excel، ثم ارفعه. استورد المواد أولاً لأن الفواتير تعتمد عليها. استيراد المواد يتطلب تعريف الأصناف وأكوادها في شاشة المواد أولاً.</p>` +
    `</div><div class=card><h3>استيراد الحركة اليومية الشامل (من النظام القديم)</h3><p class=mut>ارفع تقرير «الحركة اليومية» كما هو من النظام القديم (فيه المبيعات والمردودات والمشتريات). بيدخل المواد والفواتير بخطوة وحدة.</p>` +
    `<div class=btns><button class=pri data-a=xtra>رفع التقرير</button></div></div>${['itm', 'pur', 'ret', 'sal']
      .map(
        (k, i) =>
          `<div class=card><h3>${i + 1}. ${e(IMP[k].t)}</h3><p class=mut>${e(IMP[k].d)}</p><div class=btns>` +
          `<button data-a=impdl data-k=${k}>تنزيل النموذج</button><button class=pri data-a=impup data-k=${k}>رفع الملف</button>` +
          `</div></div>`
      )
      .join('')}`
  );
}

/* ════════════════════════════════════════════════════════════
   ١٢. العملاء والديون
   ════════════════════════════════════════════════════════════ */
const clList = () => {
  const q = (V.cq || '').trim().toLowerCase(),
    st = {};
  for (const i of Object.values(D.invs))
    if (i.cp) {
      const r = (st[i.cp] = st[i.cp] || { n: 0, t: 0 });
      r.n++;
      r.t += (i.ret ? -1 : 1) * i.total;
    }
  return (
    Object.values(D.clients)
      .filter(c => !q || (c.name || '').toLowerCase().includes(q) || c.phone.includes(q))
      .sort((a, b) => (b.ts || 0) - (a.ts || 0))
      .map(c => {
        const r = st[c.phone] || { n: 0, t: 0 };
        return (
          `<div class=kv data-nr=cst data-a=clv data-id=${c.phone}><span>${e(c.name || 'بدون اسم')}<br>` +
          `<b dir=ltr>${e(c.phone)}</b></span><span>${r.n} فاتورة · ${M(r.t)} ${CUR}<span class=clx><button class=clw data-a=wasend data-id=${c.phone} title="إرسال ترحيب واتساب">💬</button>` +
          `<button class=cldb data-a=cldel data-id=${c.phone} title="حذف العميل">🗑</button></span></span>` +
          `</div>`
        );
      })
      .join('') || '<p class=mut>لا يوجد عملاء</p>'
  );
};
function cl() {
  if (V.cl && D.clients[V.cl]) {
    const c = D.clients[V.cl],
      L = Object.entries(D.invs)
        .filter(([, i]) => i.cp == c.phone)
        .sort((a, b) => b[1].ts - a[1].ts),
      T = L.reduce((s, [, i]) => s + (i.ret ? -1 : 1) * i.total, 0);
    return (
      `<div class=card><button data-a=clback>← رجوع</button><h3>${e(c.name || 'بدون اسم')} · <span dir=ltr>${e(c.phone)}` +
      `</span></h3><div class=btns><button data-a=cledit data-id=${c.phone}>تعديل الاسم</button><button data-a=cldel data-id=${c.phone}>حذف العميل</button>` +
      `</div><div class=tot><span>${L.length} فاتورة — إجمالي المشتريات</span><b>${M(T)} ${CUR}</b>` +
      `</div>${
        L.map(
          ([id, i]) =>
            `<details class=sub><summary>#${i.no} · ${fd(i.ts)} · ${M(i.total)} ${CUR}${i.ret ? ' (مرتجع)' : ''}</summary>` +
            `<table>${i.lines.map(l => `<tr><td>${tgb(l)}${e(l.n)}</td><td>${N(l.q)}×${M(l.p)}</td><td>${M(l.p * l.q)}</td></tr>`).join('')}</table>` +
            `<p class=mut>${pl(i)}</p></details>`
        ).join('') || '<p class=mut>لا توجد فواتير</p>'
      }</div>`
    );
  }
  return (
    `<div class=card><h3>العملاء</h3><div class=sb><span class=sbi><svg viewBox="0 0 24 24" width="22" height="22" fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>` +
    `<circle cx=11 cy=11 r=7 /><path d="M20 20l-3.6-3.6"/></svg></span><input id=cq data-nav=cst placeholder="ابحث برقم الهاتف أو الاسم" value="${e(V.cq || '')}" autocomplete=off>` +
    `<button class=sbx data-a=clrsb data-for=cq title="مسح البحث" tabindex=-1>×</button></div><div id=cll>${clList()}` +
    `</div></div>`
  );
}
function debt() {
  if (V.stm && D.custs[V.stm]) {
    const c = D.custs[V.stm],
      ev = [
        ...Object.values(D.invs)
          .filter(i => pm(i).debt && i.cust == c.name)
          .map(i => ({ t: i.ts, x: 'فاتورة #' + i.no + (i.ret ? ' (مرتجع)' : ''), v: (i.ret ? -1 : 1) * pm(i).debt })),
        ...(c.hist || []).map(h => ({ t: h.t, x: 'تسديد', v: -h.a }))
      ].sort((a, b) => a.t - b.t);
    let b = 0;
    return (
      `<div class=card><button data-a=back>← رجوع</button><h3>كشف حساب: ${e(c.name)}</h3><table><tr>` +
      `<th>التاريخ</th><th>البيان</th><th>المبلغ</th><th>الرصيد</th></tr>${ev
        .map(v => {
          b += v.v;
          return `<tr><td>${fd(v.t)}</td><td>${v.x}</td><td>${M(v.v)}</td><td>${M(b)}</td></tr>`;
        })
        .join('')}</table>` +
      `<div class=tot><span>الرصيد</span><b>${M(c.bal)}</b></div></div>`
    );
  }
  return (
    `<div class=card><h3>ديون الزبائن</h3><div class=sb><span class=sbi><svg viewBox="0 0 24 24" width="22" height="22" fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>` +
    `<circle cx=11 cy=11 r=7 /><path d="M20 20l-3.6-3.6"/></svg></span><input id=dq data-nav=cst placeholder="ابحث عن زبون" value="${e(V.dq || '')}" autocomplete=off>` +
    `<button class=sbx data-a=clrsb data-for=dq title="مسح البحث" tabindex=-1>×</button></div><div id=dl>${debtList()}` +
    `</div></div>`
  );
}
const debtList = () => {
  const q = (V.dq || '').trim().toLowerCase();
  return (
    Object.entries(D.custs)
      .filter(([, c]) => !q || c.name.toLowerCase().includes(q))
      .sort((a, b) => b[1].bal - a[1].bal)
      .map(
        ([id, c]) =>
          `<div class=kv data-nr=cst data-a=stm data-id=${id}><span>${e(c.name)}<br><b class="${c.bal > 0 ? 'bad' : ''}">${M(c.bal)}` +
          `</b></span><span><button data-a=stm data-id=${id}>كشف</button> <button class=pri data-a=pay2 data-id=${id}>تسديد</button>` +
          `</span></div>`
      )
      .join('') || '<p class=mut>لا يوجد ديون</p>'
  );
};

/* ════════════════════════════════════════════════════════════
   ١٣. التبويبات، الوضع (pos/admin)، المظهر والأيقونات
   ════════════════════════════════════════════════════════════ */
const T = [
  ['home', 'الرئيسية', home],
  ['pos', 'بيع', pos],
  ['inv', 'الفواتير', invs],
  ['box', 'الصندوق', box],
  ['items', 'المواد', items],
  ['stock', 'جرد المواد', stock],
  ['buy', 'فاتورة مشتريات', buy],
  ['rep', 'التقارير', rep],
  ['debt', 'الديون', debt],
  ['cl', 'العملاء', cl],
  ['imp', 'استيراد البيانات', imp],
  ['acc', 'المحاسبة', acc],
  ['arv', 'الأرشيف', arv],
  ['set', 'الإعدادات', settings]
];
const MODE = (() => {
    try {
      return (new URLSearchParams(location.search).get('m') || '').toLowerCase() == 'pos' ? 'pos' : 'acc';
    } catch (x) {
      return 'acc';
    }
  })(),
  POSOK = ['pos', 'inv'];
window.MODE = MODE;
document.documentElement.dataset.mode = MODE;
document.title = MODE == 'pos' ? 'POS — GRAND' : 'ACC — GRAND';
const NAV = MODE == 'pos' ? ['pos', 'inv'] : ['home', 'pos', 'inv', 'set'],
  SUB = MODE == 'pos' ? [] : ['box', 'items', 'stock', 'buy', 'rep', 'debt', 'cl', 'imp', 'acc', 'arv'];
const SKINS = [
  ['', 'الافتراضي', ['#f5f6f8', '#ffffff', '#0f766e']],
  ['ocean', 'المحيط', ['#eaf3fb', '#ffffff', '#0369a1']],
  ['sunset', 'الغروب', ['#fff3e8', '#fffdfb', '#ea580c']],
  ['forest', 'الغابة', ['#0d1812', '#14241b', '#34d399']],
  ['royal', 'الملكي', ['#120e1f', '#1b1530', '#a78bfa']],
  ['rose', 'الورد', ['#fdf1f5', '#ffffff', '#be185d']],
  ['glass', 'زجاج أبيض وأسود (مخصص)', ['glass']],
  ['glasslight', 'زجاج أبيض', ['glasslight']],
  ['aurora', 'الشفق (زجاج ملوّن)', ['aurora']],
  ['modern', 'عصري فاتح', ['#f4f6fb', '#ffffff', '#4f46e5']],
  ['sand', 'رملي دافئ', ['#f5efe6', '#fffcf7', '#8b5e34']]
];
window.CUR = 'JD';
window.CD = 3;
window.CP = 1000;
const UI = () => D.meta.ui || {},
  saveUI = o => put('meta', 'ui', { ...UI(), ...o });
function applyUI() {
  const u = UI(),
    r = document.documentElement;
  const cc = u.cur || 'JOD';
  window.CUR = cc == 'JOD' ? 'JD' : cc;
  window.CD = curDec(cc);
  window.CP = Math.pow(10, CD);
  const fz = Math.min(1.5, Math.max(0.7, +u.fs || 1));
  if (fz == 1) r.style.removeProperty('zoom');
  else r.style.zoom = String(fz);
  if (/^#[0-9a-f]{6}$/i.test(u.pri || '')) {
    const h = u.pri.slice(1),
      L =
        0.299 * parseInt(h.slice(0, 2), 16) + 0.587 * parseInt(h.slice(2, 4), 16) + 0.114 * parseInt(h.slice(4, 6), 16);
    r.style.setProperty('--pri', u.pri);
    r.style.setProperty('--on', L > 150 ? '#111' : '#fff');
  } else {
    r.style.removeProperty('--pri');
    r.style.removeProperty('--on');
  }
  if (V.mr && window.I18N) I18N.sync(u.lang);
  if (u.theme == 'light' || u.theme == 'dark') r.dataset.theme = u.theme;
  else delete r.dataset.theme;
  if (u.skin && SKINS.some(k => k[0] == u.skin)) r.dataset.skin = u.skin;
  else delete r.dataset.skin;
  r.style.setProperty('--is', String(Math.min(1.6, Math.max(0.6, +u.is || 1))));
}
const IC = p =>
    `<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${p}` +
    `</svg>`,
  ICO = {
    imp: IC('<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 19h16"/>'),
    cust: IC(
      '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 ' +
        '0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>'
    ),
    arch: IC(
      '<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9"/>' +
        '<path d="M10 13h4"/>'
    ),
    inv: IC('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>'),
    cash: IC(
      '<rect x="3" y="11" width="18" height="9" rx="2"/><path d="M7 11V5h10v6"/><path d="M8 15h2M12 15h2M16 15h0"/>' +
        '<path d="M9 8h6"/>'
    ),
    box: IC('<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>'),
    cal: IC(
      '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8 ' +
        '14h2M12 14h2M16 14h0M8 18h2M12 18h2"/>'
    ),
    tag: IC('<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.4"/>'),
    clip: IC('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 14l2 2 4-4"/>'),
    cart: IC(
      '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.4a1 ' +
        '1 0 0 0 1 .8h8.6a1 1 0 0 0 1-.8L20 8H6"/>'
    ),
    chart: IC(
      '<path d="M4 20V4M4 20h16"/><rect x="7" y="12" width="3" height="5"/><rect x="12" y="8" width="3" height="9"/>' +
        '<rect x="17" y="5" width="3" height="12"/>'
    ),
    wallet: IC(
      '<path d="M3 7a2 2 0 0 1 2-2h13v4"/><rect x="3" y="7" width="18" height="13" rx="2"/><circle ' +
        'cx="16.5" cy="13.5" r="1.3"/>'
    ),
    key: IC('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M14 9l2 2"/>'),
    sliders: IC(
      '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/>' +
        '<circle cx="18" cy="18" r="2"/>'
    )
  },
  COLS = ['#0f766e', '#2563eb', '#16a34a', '#7c3aed', '#ea580c', '#dc2626', '#db2777', '#374151'];
const IB = p =>
    `<svg viewBox="0 0 24 24" width="58" height="58" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${p}` +
    `</svg>`,
  HI = {
    home: IB('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>'),
    pos: IB(
      '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.4a1 1 0 0 0 1 .8h8.6a1 1 0 0 0 1-.8L20 8H6"/>' +
        '<path d="M11 9h6M11 12h5"/>'
    ),
    inv: IB('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>'),
    box: IB(
      '<rect x="3" y="11" width="18" height="9" rx="2"/><path d="M7 11V5h10v6"/><path d="M8 15h2M12 15h2M16 15h0"/>' +
        '<path d="M9 8h6"/>'
    ),
    set: IB(
      '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 ' +
        '1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 ' +
        '0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 ' +
        '0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 ' +
        '0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 ' +
        '2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'
    )
  };

/* ════════════════════════════════════════════════════════════
   ١٤. الصفحة الرئيسية: الطقس والساعة
   ════════════════════════════════════════════════════════════ */
const GLB =
  '<svg viewBox="0 0 24 24" width=20 height=20 fill=none stroke=currentColor stroke-width=1.8 stroke-linecap=round stroke-linejoin=round>' +
  '<circle cx=12 cy=12 r=9 /><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg>';
const WXC = [
  ['عمّان', 31.95, 35.93],
  ['إربد', 32.55, 35.85],
  ['الزرقاء', 32.07, 36.09],
  ['العقبة', 29.53, 35.01],
  ['السلط', 32.04, 35.73],
  ['مادبا', 31.72, 35.79],
  ['الكرك', 31.18, 35.7],
  ['معان', 30.19, 35.73],
  ['جرش', 32.27, 35.9],
  ['عجلون', 32.33, 35.75],
  ['المفرق', 32.34, 36.21],
  ['الطفيلة', 30.84, 35.6]
];
const WXS = (b, c) => `<svg viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`,
  WXSUN =
    '<circle cx="32" cy="32" r="11" fill="#fbbf24" stroke="#f59e0b" stroke-width="2"/><g stroke="#fbbf24" stroke-width="3">' +
    '<path d="M32 8v6M32 50v6M8 32h6M50 32h6M15 15l4 4M45 45l4 4M49 15l-4 4M19 45l-4 4"/></g>',
  WXMOON = '<path d="M44 40A18 18 0 0 1 24 14a18 18 0 1 0 20 26z" fill="#fde68a" stroke="#facc15" stroke-width="2"/>',
  WXCLD = (x, y) =>
    `<path d="M${18 + x} ${46 + y}h26a9 9 0 0 0 1-17.9A12 12 0 0 0 22 31a8 8 0 0 0-4 15z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>`,
  WXICO = (c, d) => {
    const sun = d ? WXSUN : WXMOON;
    if (c == 0) return WXS(sun);
    if (c <= 2) return WXS(`<g transform="translate(-6 -8) scale(.7) translate(14 6)">${sun}</g>` + WXCLD(0, 4));
    if (c == 3) return WXS(WXCLD(0, 0));
    if (c == 45 || c == 48)
      return WXS(WXCLD(0, -4) + '<path d="M16 50h32M20 57h24" stroke="#94a3b8" stroke-width="3"/>');
    if ((c >= 71 && c <= 77) || c == 85 || c == 86)
      return WXS(
        WXCLD(0, -6) +
          '<g stroke="#bae6fd" stroke-width="2.5"><path d="M24 48v8M20 52h8M34 50v8M30 54h8M44 48v8M40 52h8"/></g>'
      );
    if (c >= 95)
      return WXS(WXCLD(0, -6) + '<path d="M34 44l-6 9h7l-4 8" stroke="#facc15" stroke-width="3" fill="none"/>');
    if (c >= 51)
      return WXS(
        WXCLD(0, -6) + '<g stroke="#38bdf8" stroke-width="3"><path d="M24 48l-3 8M34 48l-3 8M44 48l-3 8"/></g>'
      );
    return WXS(WXCLD(0, 0));
  },
  WXT = c =>
    c == 0
      ? 'صافٍ'
      : c <= 2
        ? 'غائم جزئياً'
        : c == 3
          ? 'غائم'
          : c == 45 || c == 48
            ? 'ضباب'
            : c >= 95
              ? 'عاصفة رعدية'
              : (c >= 71 && c <= 77) || c == 85 || c == 86
                ? 'ثلوج'
                : c >= 80
                  ? 'زخات مطر'
                  : c >= 61
                    ? 'مطر'
                    : c >= 51
                      ? 'رذاذ'
                      : 'غائم',
  WXCOL = (c, d) =>
    !d
      ? '#6366f1'
      : c == 0
        ? '#fbbf24'
        : c <= 3
          ? '#60a5fa'
          : c >= 95
            ? '#a855f7'
            : c >= 71 && c <= 77
              ? '#93c5fd'
              : c >= 51
                ? '#38bdf8'
                : '#94a3b8';
function wxInner() {
  const w = V.wx,
    ct = V.wxn || '';
  if (!w)
    return `<div class=wxe>${V.wxe ? '<div>تعذر تحميل الطقس</div><button data-a=wxr>إعادة المحاولة</button>' : '<div>جاري تحميل الطقس...</div>'}</div>`;
  const cu = w.current,
    d = w.daily,
    lg = UI().lang == 'en' ? 'en' : 'ar',
    wd = t => new Date(t + 'T12:00').toLocaleDateString(lg, { weekday: 'short' }),
    R = Math.round;
  return (
    `<div class=wxm><div class=wxi>${WXICO(cu.weather_code, cu.is_day)}</div><div class=wxt><b>${R(cu.temperature_2m)}°</b>` +
    `<span>${WXT(cu.weather_code)}</span></div><button class=wxc data-a=wxcity>${ct}</button></div>
<div class=wxd>` +
    `<div><small>إحساس</small><b>${R(cu.apparent_temperature)}°</b></div><div><small>رطوبة</small>` +
    `<b>${R(cu.relative_humidity_2m)}%</b></div><div><small>رياح</small><b dir=ltr>${R(cu.wind_speed_10m)} km/h</b>` +
    `</div></div>
<div class=wxf>${d.time
      .slice(0, 5)
      .map(
        (t, k) =>
          `<div><small>${k ? wd(t) : lg == 'en' ? 'Today' : 'اليوم'}</small>${WXICO(d.weather_code[k], 1)}<b>${R(d.temperature_2m_max[k])}°</b> <small>${R(d.temperature_2m_min[k])}°</small>` +
          `</div>`
      )
      .join('')}</div>`
  );
}
function wxPaint() {
  const el = document.getElementById('wx');
  if (!el) return;
  const w = V.wx;
  el.style.setProperty('--wxc', w ? WXCOL(w.current.weather_code, w.current.is_day) : '#38bdf8');
  el.innerHTML = wxInner();
}
const jf = async (u, ms) => {
  const ac = new AbortController(),
    t = setTimeout(() => ac.abort(), ms || 8000);
  try {
    const r = await fetch(u, { signal: ac.signal });
    if (!r.ok) throw 0;
    return await r.json();
  } finally {
    clearTimeout(t);
  }
};
async function wxLoc(force) {
  const m = UI().wx | 0;
  if (m > 0) {
    const c = WXC[m - 1];
    return { la: c[1], lo: c[2], name: c[0] };
  }
  let c = null;
  try {
    c = JSON.parse(localStorage.getItem('wxl') || 'null');
  } catch (x) {}
  if (!force && c && Date.now() - c.t < 21600000) return c;
  let la,
    lo,
    nm = '';
  try {
    const p = await new Promise((ok, no) =>
      navigator.geolocation
        ? navigator.geolocation.getCurrentPosition(ok, no, { timeout: 7000, maximumAge: 3600000 })
        : no()
    );
    la = p.coords.latitude;
    lo = p.coords.longitude;
  } catch (x) {}
  if (la == null) {
    try {
      const d = await jf('https://ipwho.is/');
      if (d && d.success !== false && d.latitude != null) {
        la = d.latitude;
        lo = d.longitude;
        nm = d.city || '';
      }
    } catch (x) {}
  }
  if (la == null) {
    la = 31.95;
    lo = 35.93;
    nm = 'عمّان';
  }
  try {
    const g = await jf(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${la}&longitude=${lo}&localityLanguage=${UI().lang == 'en' ? 'en' : 'ar'}` +
        ``,
      6000
    );
    nm = g.city || g.locality || g.principalSubdivision || nm;
  } catch (x) {}
  const r = { la, lo, name: nm || 'موقعي', t: Date.now() };
  try {
    localStorage.setItem('wxl', JSON.stringify(r));
  } catch (x) {}
  return r;
}
async function wxLoad(force) {
  const m = UI().wx | 0;
  let c = null;
  try {
    c = JSON.parse(localStorage.getItem('wxc') || 'null');
  } catch (x) {}
  if (!force && c && c.m == m && Date.now() - c.t < 1200000) {
    V.wx = c.d;
    V.wxn = c.n;
    V.wxe = false;
    return wxPaint();
  }
  if (V.wxl) return;
  V.wxl = 1;
  if (!V.wx && c && c.m == m) {
    V.wx = c.d;
    V.wxn = c.n;
    wxPaint();
  }
  try {
    const L = await wxLoc(force),
      d = await jf(
        `https://api.open-meteo.com/v1/forecast?latitude=${L.la}&longitude=${L.lo}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`,
        9000
      );
    if (!d.current || !d.daily) throw 0;
    V.wx = d;
    V.wxn = L.name;
    V.wxe = false;
    try {
      localStorage.setItem('wxc', JSON.stringify({ m, t: Date.now(), d, n: L.name }));
    } catch (x) {}
  } catch (x) {
    V.wxe = true;
  }
  V.wxl = 0;
  wxPaint();
}
const wxBox = () => {
  setTimeout(() => {
    wxPaint();
    wxLoad();
  }, 0);
  return '<div class=wx id=wx></div>';
};
const WGL = [
    ['wx', 'الطقس'],
    ['sales', 'مبيعات اليوم'],
    ['clock', 'الساعة والتاريخ'],
    ['stock', 'تنبيه المخزون']
  ],
  wgOn = () => UI().wg || ['wx'];
const wgX = k => `<button class=wgx data-a=wgx data-k=${k} title="إزالة" aria-label="إزالة">✕</button>`,
  wgToday = () => {
    const t = tdy();
    let n = 0,
      tot = 0,
      rn = 0,
      rt = 0;
    for (const i of Object.values(D.invs)) {
      if (!i.ts) continue;
      const d = new Date(i.ts),
        k =
          d.getFullYear() +
          '-' +
          String(d.getMonth() + 1).padStart(2, '0') +
          '-' +
          String(d.getDate()).padStart(2, '0');
      if (k != t) continue;
      if (i.ret) {
        rn++;
        rt += +i.total || 0;
      } else {
        n++;
        tot += +i.total || 0;
      }
    }
    return { n, tot, rn, rt };
  },
  wgClk = () => {
    const lg = UI().lang == 'en' ? 'en' : 'ar',
      d = new Date();
    return (
      `<small>${d.toLocaleDateString(lg, { weekday: 'long' })}</small><b>${d.toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit', hour12: false })}</b>` +
      `<span>${d.toLocaleDateString(lg, { day: 'numeric', month: 'long', year: 'numeric' })}</span>`
    );
  },
  WGH = {
    wx: () => `<div class="wgw wide">${wgX('wx')}${wxBox()}</div>`,
    sales: () => {
      const x = wgToday();
      return (
        `<div class=wgw>${wgX('sales')}<div class=wc style="--c:#16a34a"><small>مبيعات اليوم</small>` +
        `<b>${M(x.tot)}</b><span>${x.n} فاتورة</span>${x.rn ? `<span class=bad>مرتجع ${M(x.rt)}</span>` : ''}</div>` +
        `</div>`
      );
    },
    clock: () => `<div class=wgw>${wgX('clock')}<div class="wc ck" id=wclk style="--c:#6366f1">${wgClk()}</div></div>`,
    stock: () => {
      const L = Object.values(D.items).filter(i => (i.qty || 0) <= (i.min || 0) && (i.min || i.qty <= 0));
      L.sort((a, b) => (a.qty || 0) - (b.qty || 0));
      return (
        `<div class=wgw>${wgX('stock')}<div class=wc style="--c:${L.length ? '#f59e0b' : '#16a34a'}"><small>تنبيه المخزون</small>${
          L.length
            ? `<b class=bad>${L.length}</b><ul>${L.slice(0, 3)
                .map(i => `<li><span>${e(i.name)}</span><span class=bad>${N(i.qty)}</span></li>`)
                .join('')}</ul>`
            : '<b>✓</b><span>لا يوجد نقص</span>'
        }` + `</div></div>`
      );
    }
  };
function wgBox() {
  const on = wgOn().filter(k => WGH[k]);
  return `<div class=wgs>${on.map(k => WGH[k]()).join('')}</div><button class=wgb data-a=wgedit>${on.length ? '+ إضافة / إزالة ودجات' : '+ إضافة ودجات'}</button>`;
}
setInterval(() => {
  const c = document.getElementById('wclk');
  if (c) c.innerHTML = wgClk();
}, 1000);
function home() {
  const u = UI(),
    h = new Date().getHours(),
    g = h < 12 ? 'صباح الخير' : h < 18 ? 'مساء الخير' : 'مساء الخير';
  return (
    `<div class=hm><button class=lgb data-a=lang title="Language">${GLB}<span>${UI().lang == 'en' ? 'عربي' : 'EN'}</span>` +
    `</button><div class=hmt><div class=hmb>${e(u.co || 'GRAND')}</div><div class=hmg>${g} — ${dt(Date.now())}</div>` +
    `</div>${wgBox()}<div class=hmg2>${[
      ['pos', 'بيع', 'شاشة المبيعات وإنشاء الفواتير'],
      ['inv', 'الفواتير', 'مراجعة الفواتير السابقة'],
      ['set', 'الإعدادات', 'الصندوق والمواد والتقارير والمزيد']
    ]
      .map(([k, l, d]) => `<button class=hmc data-a=tab data-id=${k}>${HI[k]}<b>${l}</b><small>${d}</small></button>`)
      .join('')}</div>` +
    `</div>`
  );
}

/* ════════════════════════════════════════════════════════════
   ١٥. الإعدادات
   ════════════════════════════════════════════════════════════ */
function settings() {
  if (V.sv == 'page') return pageSet();
  if (V.sv == 'staff') return staffSet();
  if (V.sv == 'kpi') return kpiSet();
  const LC = window.LOCAL,
    G = [
      [
        'المبيعات والصندوق',
        'الفواتير، الصندوق والعملاء',
        [
          ['box', 'الصندوق', 'cash'],
          ['@invr', 'الفواتير', 'inv'],
          ['cl', 'العملاء', 'cust']
        ]
      ],
      [
        'المخزون والمشتريات',
        'المواد، الجرد، فواتير الشراء والاستيراد',
        [
          ['items', 'المواد', 'tag'],
          ['stock', 'جرد المواد', 'clip'],
          ['buy', 'فاتورة مشتريات', 'cart'],
          ['imp', 'استيراد البيانات', 'imp']
        ]
      ],
      [
        'التقارير والمحاسبة',
        'الأرباح، الحركة، والأرشيف',
        [
          ['rep', 'التقارير', 'chart'],
          ['acc', 'المحاسبة', 'chart'],
          ['@kpipg', 'مؤشر المبيعات', 'chart'],
          ...(LC
            ? [
                ['@arch', 'أرشفة سنة', 'arch'],
                ['arv', 'عرض الأرشيف', 'inv']
              ]
            : [])
        ]
      ],
      [
        'الأمان',
        'رموز الدخول وحماية الأقسام',
        [
          ['@chlp', 'رمز دخول البرنامج', 'key'],
          ['@chpw', 'رمز الإعدادات والأقسام', 'key'],
          ['@staffpg', 'الموظفون والصلاحيات', 'cust']
        ]
      ],
      [
        'النظام والمظهر',
        'الشكل العام وفحص البرنامج',
        [
          ['@pgset', 'إعدادات الصفحة', 'sliders'],
          ['@diag', 'فحص النظام', 'chart'],
          ['@setupwiz', 'شاشة التثبيت (الإعداد الأولي)', 'sliders'],
          ['@sbpg', 'الربط مع Supabase (سحابة)', 'imp'],
          ['@updpg', 'التحديثات', 'imp'],
          ['@zerosales', 'تصفير المبيعات (فواتير/مرتجعات/إغلاقات)', 'imp'],
          ['@bkp', 'نسخة احتياطية (تنزيل)', 'imp']
        ]
      ]
    ];
  return (
    `<div class=card><h3 style="margin-bottom:8px">الإعدادات</h3><div class=sb><span class=sbi>` +
    `<svg viewBox="0 0 24 24" width="22" height="22" fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>` +
    `<circle cx=11 cy=11 r=7 /><path d="M20 20l-3.6-3.6"/></svg></span><input id=stq placeholder="ابحث في الإعدادات…" autocomplete=off>` +
    `</div></div>` +
    G.map(
      ([t, d, L]) =>
        `<div class="card sgrp"><div class=sgh><b>${t}</b><small>${d}</small></div><div class=stg>${L.map(
          ([k, l, i]) =>
            `<button class=sti data-l="${l}" data-a=${k[0] == '@' ? k.slice(1) : 'tab'} data-id=${k}>${ICO[i]}<span>${l}` +
            `</span></button>`
        ).join('')}</div>` + `</div>`
    ).join('')
  );
}
document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.id != 'stq') return;
  const q = t.value.trim().toLowerCase();
  document.querySelectorAll('.sgrp').forEach(g => {
    let n = 0;
    g.querySelectorAll('.sti').forEach(b => {
      const m =
        !q || b.dataset.l.toLowerCase().includes(q) || g.querySelector('.sgh b').textContent.toLowerCase().includes(q);
      b.style.display = m ? '' : 'none';
      if (m) n++;
    });
    g.style.display = n ? '' : 'none';
  });
});
function pageSet() {
  const u = UI(),
    cur = (u.pri || '').toLowerCase();
  return (
    `<div class=card><h3>إعدادات الصفحة</h3>
<label class=mut>اسم الشركة (يظهر بشاشة المبيعات وعلى فواتير البيع)</label>` +
    `<input id=co value="${e(u.co || '')}" placeholder="مثال: GRAND" autocomplete=off>
<label class=mut style="display:block;margin-top:12px">العملة</label>${curBox('curs')}
<label class=mut style="display:block;margin-top:12px">ثيمات البرنامج</label>` +
    `<div class=skg>${SKINS.map(
      ([k, l, c]) =>
        `<button class="skb ${(u.skin || '') == k ? 'on' : ''}" data-a=skin data-id="${k}"><span class=skp style="${
          c[0] == 'aurora'
            ? 'background:radial-gradient(60px 50px at 0 0,#14200f,transparent),radial-gradient(70px 60px ' +
              'at 45% 30%,#d9aa36,transparent),radial-gradient(70px 70px at 100% 90%,#3d78cb,transparent),#223315'
            : c[0] == 'glasslight'
              ? 'background:radial-gradient(50px 40px at 85% 0,#d6e4ff,transparent),radial-gradient(50px 40px ' +
                'at 0 100%,#f6dce8,transparent),linear-gradient(160deg,#f6f7fb,#e6e9f1)'
              : c[0] == 'glass'
                ? 'background:radial-gradient(60px 40px at 80% 0,#fff5,transparent),linear-gradient(160deg,#2a2a30,#050506)'
                : ''
        }">${
          c[0] == 'aurora'
            ? '<i style="background:#ffffff2e;margin:8px;border-radius:7px;border:1px solid #fff5"></i><i ' +
              'style="background:#ffffff2e;margin:8px 8px 8px 0;border-radius:7px;border:1px solid #fff5">' +
              '</i><i style="background:#fff;margin:8px 8px 8px 0;border-radius:7px"></i>'
            : c[0] == 'glasslight'
              ? '<i style="background:#ffffffb3;margin:8px;border-radius:6px;border:1px solid #1b2a4a22"></i>' +
                '<i style="background:#ffffffb3;margin:8px 8px 8px 0;border-radius:6px;border:1px solid #1b2a4a22">' +
                '</i><i style="background:#16181d;margin:8px 8px 8px 0;border-radius:6px"></i>'
              : c[0] == 'glass'
                ? '<i style="background:#ffffff14;margin:8px;border-radius:6px;border:1px solid #fff4"></i><i ' +
                  'style="background:#ffffff14;margin:8px 8px 8px 0;border-radius:6px;border:1px solid #fff4">' +
                  '</i><i style="background:#fff;margin:8px 8px 8px 0;border-radius:6px"></i>'
                : c.map(x => `<i style="background:${x}"></i>`).join('')
        }` + `</span>${l}</button>`
    ).join('')}</div>` +
    `<p class=mut style="margin:2px 0">الثيم يغيّر ألوان البرنامج وشكله، ويتجاوز خيارات اللون والمظهر أدناه.</p>
<label class=mut style="display:block;margin-top:12px">لون البرنامج</label>` +
    `<div class=sw>${COLS.map(
      c =>
        `<button class="swb ${cur == c ? 'on' : ''}" data-a=pcol data-id=${c} style="background:${c}" title="${c}">` +
        `</button>`
    ).join('')}<input type=color id=cc value="${/^#[0-9a-f]{6}$/i.test(cur) ? cur : '#0f766e'}" title="لون مخصص">` +
    `</div>
<label class=mut style="display:block;margin-top:12px">المظهر</label><div class=btns style="margin:4px 0">${[
      ['auto', 'تلقائي'],
      ['light', 'فاتح'],
      ['dark', 'داكن']
    ]
      .map(([k, l]) => `<button data-a=pth data-id=${k} class="${(u.theme || 'auto') == k ? 'on' : ''}">${l}</button>`)
      .join('')}` +
    `</div>
<label class=mut style="display:block;margin-top:12px">حجم الأيقونات (الرئيسية والإعدادات والتقارير)</label>` +
    `<div class=isz><span>صغير</span><input id=isz type=range min=0.6 max=1.6 step=0.05 value="${+u.is || 1}">` +
    `<span>كبير</span></div><div class=btns style="margin:4px 0">${[
      [0.8, 'صغير'],
      [1, 'وسط'],
      [1.25, 'كبير'],
      [1.5, 'كبير جداً']
    ]
      .map(([v, l]) => `<button data-a=pis data-id=${v} class="${(+u.is || 1) == v ? 'on' : ''}">${l}</button>`)
      .join('')}</div>
<label class=mut style="display:block;margin-top:12px">حجم الخط</label>` +
    `<div class=btns style="margin:4px 0">${[
      [0.85, 'صغير'],
      [1, 'وسط'],
      [1.15, 'كبير'],
      [1.3, 'كبير جداً']
    ]
      .map(([v, l]) => `<button data-a=pfs data-id=${v} class="${(+u.fs || 1) == v ? 'on' : ''}">${l}</button>`)
      .join('')}</div>
<div class=btns>` +
    `<button data-a=pres>إعادة الألوان والحجم للأصل</button></div></div>`
  );
}

/* ════════════════════════════════════════════════════════════
   ١٦. لوحة المؤشرات
   ════════════════════════════════════════════════════════════ */
function kpiRange() {
  const n = new Date(),
    f = new Date(n);
  f.setDate(f.getDate() - 29);
  V.kf = dkey(f.getTime());
  V.kt = dkey(n.getTime());
}
function kpiPaint() {
  const x = document.getElementById('kpb');
  if (x) x.innerHTML = kpiBody();
}
function kpiBody() {
  const f0 = new Date((V.kf || '') + 'T00:00:00'),
    t0 = new Date((V.kt || '') + 'T00:00:00');
  if (isNaN(f0) || isNaN(t0) || t0 < f0) return '<p class=bad>اختر فترة صحيحة (تاريخ "إلى" بعد "من")</p>';
  const nd = Math.round((t0 - f0) / 864e5) + 1;
  const t1 = new Date(t0);
  t1.setDate(t1.getDate() + 1);
  const R = accCalc(f0.getTime(), t1.getTime());
  const pf0 = new Date(f0);
  pf0.setDate(pf0.getDate() - nd);
  const P = accCalc(pf0.getTime(), f0.getTime());
  const gr = V.kg || (nd <= 45 ? 'd' : nd <= 200 ? 'w' : nd <= 1100 ? 'm' : 'y'),
    pad = x => String(x).padStart(2, '0');
  const bk = d => {
    if (gr == 'd') return dkey(d.getTime());
    if (gr == 'y') return String(d.getFullYear());
    if (gr == 'm') return d.getFullYear() + '-' + pad(d.getMonth() + 1);
    const x = new Date(d);
    x.setDate(x.getDate() - x.getDay());
    return dkey(x.getTime());
  };
  const B = new Map();
  for (let d = new Date(f0); d < t1; d.setDate(d.getDate() + 1)) {
    const k = bk(d);
    if (!B.has(k)) B.set(k, { k, s: 0, r: 0, c: 0, n: 0 });
  }
  for (const [dk, x] of Object.entries(R.days)) {
    const b = B.get(bk(new Date(dk + 'T00:00:00')));
    if (b) {
      b.s += x.s;
      b.r += x.r;
      b.c += x.c;
      b.n += x.n;
    }
  }
  const A = [...B.values()].map(b => ({ k: b.k, net: b.s - b.r, pf: b.s - b.r - b.c, n: b.n })),
    showP = V.kp !== 0;
  const lbl = k => (gr == 'm' || gr == 'y' ? k : k.slice(8) + '/' + k.slice(5, 7));
  const W = 700,
    H = 300,
    ml = 62,
    mr = 12,
    mt = 14,
    mb = 44,
    pw = W - ml - mr,
    ph = H - mt - mb;
  let hi = Math.max(1e-9, ...A.map(a => a.net), ...(showP ? A.map(a => a.pf) : [0])),
    lo = Math.min(0, ...A.map(a => a.net), ...(showP ? A.map(a => a.pf) : [0]));
  const stp = Math.pow(10, Math.floor(Math.log10(hi - lo || 1)));
  let u = stp;
  for (const m of [1, 2, 2.5, 5, 10]) {
    u = stp * m;
    if ((hi - lo) / u <= 5) break;
  }
  hi = Math.ceil(hi / u) * u;
  lo = Math.floor(lo / u) * u;
  if (hi == lo) hi = lo + u;
  const Y = v => mt + ph - ((v - lo) / (hi - lo)) * ph,
    bw = pw / A.length,
    X = i => ml + bw * i + bw / 2,
    fv = v =>
      Math.abs(v) >= 1000
        ? (v / 1000).toLocaleString('en', { maximumFractionDigits: 1 }) + 'k'
        : v.toLocaleString('en', { maximumFractionDigits: u < 1 ? 2 : 0 });
  let g = '';
  for (let v = lo; v <= hi + u / 1e3; v += u)
    g +=
      `<line x1=${ml} x2=${W - mr} y1=${Y(v)} y2=${Y(v)} stroke="var(--bd)"/><text x=${ml - 6} y=${Y(v) + 4} text-anchor=end font-size=11 fill="var(--mut)">${fv(v)}` +
      `</text>`;
  const bwi = Math.max(1, bw * 0.7),
    ev = Math.ceil(A.length / 9);
  g += A.map(
    (a, i) =>
      `<rect x=${X(i) - bwi / 2} y=${Math.min(Y(a.net), Y(0))} width=${bwi} height=${Math.max(1, Math.abs(Y(a.net) - Y(0)))} rx=2 fill="var(--pri)" opacity=.85>` +
      `<title>${lbl(a.k)} — صافي المبيعات: ${M(a.net)} ${CUR} — ${a.n} فاتورة${showP ? ' — الربح: ' + M(a.pf) + ' ' + CUR : ''}</title>` +
      `</rect>`
  ).join('');
  if (showP)
    g +=
      `<polyline fill=none stroke="#f59e0b" stroke-width=2.5 stroke-linejoin=round points="${A.map((a, i) => X(i) + ',' + Y(a.pf)).join(' ')}"/>` +
      (A.length <= 60
        ? A.map(
            (a, i) =>
              `<circle cx=${X(i)} cy=${Y(a.pf)} r=3 fill="#f59e0b"><title>${lbl(a.k)} — الربح: ${M(a.pf)} ${CUR}` +
              `</title></circle>`
          ).join('')
        : '');
  g += A.map((a, i) =>
    i % ev
      ? ''
      : `<text x=${X(i)} y=${H - mb + 16} text-anchor=middle font-size=11 fill="var(--mut)">${lbl(a.k)}</text>`
  ).join('');
  const best = A.reduce((m, a) => (a.net > m.net ? a : m), A[0]),
    ch = (a, b) => (b > 0 ? Math.round(((a - b) / b) * 1000) / 10 : null),
    cn = ch(R.net, P.net),
    cp = ch(R.gp, P.gp);
  const cs = v =>
    v == null
      ? '<small>لا توجد فترة سابقة للمقارنة</small>'
      : `<small class="${v < 0 ? 'bad' : 'ok'}">${v > 0 ? '▲ ' : v < 0 ? '▼ ' : ''}${Math.abs(v)}% عن الفترة السابقة</small>`;
  const tile = (l, v, x) => `<div class=kt><small>${l}</small><b>${v}</b>${x || ''}</div>`;
  const TI = {};
  for (const iv of [...R.sInv, ...R.rInv]) {
    const g = iv.ret ? -1 : 1,
      L = iv.lines || [],
      sm = L.reduce((s, l) => s + (+l.p || 0) * (+l.q || 0), 0),
      fc = sm > 0 ? (+iv.total || 0) / sm : 1;
    for (const l of L) {
      const k = l.id || l.n,
        x = (TI[k] = TI[k] || { tg: tgOf(l), n: l.n, q: 0, s: 0 });
      x.q += g * (+l.q || 0);
      x.s += g * (+l.p || 0) * (+l.q || 0) * fc;
    }
  }
  const top = Object.values(TI)
    .filter(x => x.q > 0 || x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, 10);
  return (
    `<div class=kgrid>${tile('صافي المبيعات', M(R.net) + ' ' + CUR, cs(cn))}${tile('عدد الفواتير', R.n, '<small>مرتجعات: ' + R.nr + '</small>')}${tile('متوسط الفاتورة', M(R.n ? R.gross / R.n : 0) + ' ' + CUR)}` +
    `${tile('مجمل الربح', M(R.gp) + ' ' + CUR, cs(cp))}${tile('هامش الربح', (R.net ? Math.round((R.gp / R.net) * 1000) / 10 : 0) + '%')}${tile('المرتجعات', M(R.ret) + ' ' + CUR, '<small>' + R.nr + ' فاتورة</small>')}` +
    `${tile('الخصومات', M(R.disc) + ' ' + CUR)}${tile('المصاريف', M(R.expT) + ' ' + CUR)}${tile('صافي الربح (بعد المصاريف)', M(R.np) + ' ' + CUR)}${tile('المشتريات', M(R.purT) + ' ' + CUR, '<small>' + R.pur.length + ' فاتورة</small>')}` +
    `${tile('أفضل ' + (gr == 'd' ? 'يوم' : gr == 'w' ? 'أسبوع' : gr == 'y' ? 'سنة' : 'شهر'), M(best.net) + ' ' + CUR, '<small>' + lbl(best.k) + '</small>')}${tile('متوسط المبيعات اليومي', M(R.net / nd) + ' ' + CUR, '<small>' + nd + ' يوم</small>')}` +
    `</div>
<div class=kleg><span><i style="background:var(--pri)"></i>صافي المبيعات</span>${showP ? '<span><i style="background:#f59e0b"></i>مجمل الربح</span>' : ''}<span class=mut>(${gr == 'd' ? 'يومي' : gr == 'w' ? 'أسبوعي' : gr == 'y' ? 'سنوي' : 'شهري'} — ${A.length} نقطة)</span>` +
    `</div>
<svg class=kchart viewBox="0 0 ${W} ${H}" role=img aria-label="مؤشر المبيعات">${g}</svg>
${R.noCost ? '<p class=mut>ملاحظة: ' + R.noCost + ' بند مباع بدون تكلفة، فمجمل الربح قد يظهر أعلى من الحقيقة.</p>' : ''}
<h4>أكثر المواد مبيعاً بالفترة</h4>${aTbl(
      ['رمز البطاقة', 'المادة', 'الكمية', 'المبيعات (' + CUR + ')'],
      top.map(x => [x.tg ? '#' + e(x.tg) : '', e(x.n), N(x.q), M(x.s)])
    )}
<h4>المقبوضات (صافي)</h4>${aRow('كاش', R.pay.cash)}` +
    `${aRow('فيزا', R.pay.visa)}${aRow('CliQ', R.pay.click)}${aRow('دين (آجل)', R.pay.debt)}`
  );
}
function kpiSet() {
  if (!V.kf) kpiRange();
  const gr = V.kg || 'a';
  return (
    `<div class=card><h3>مؤشر المبيعات</h3><div class=drg><label>من تاريخ<input id=kf type=date value="${e(V.kf)}" onchange="V.kf=this.value;V.kpr=null;kpiPaint()">` +
    `</label><label>إلى تاريخ<input id=kt type=date value="${e(V.kt)}" onchange="V.kt=this.value;V.kpr=null;kpiPaint()">` +
    `</label></div>
<div class=btns>${[
      ['7', 'آخر 7 أيام'],
      ['30', 'آخر 30 يوم'],
      ['month', 'هذا الشهر'],
      ['pmonth', 'الشهر الماضي'],
      ['90', 'آخر 3 شهور'],
      ['year', 'هذه السنة'],
      ['pyear', 'السنة الماضية'],
      ['all', 'كل الفترة']
    ]
      .map(([k, l]) => `<button class="${V.kpr == k ? 'pri' : ''}" data-a=kpp data-id=${k}>${l}</button>`)
      .join('')}</div>
<div class=btns>${[
      ['a', 'تجميع تلقائي'],
      ['d', 'يومي'],
      ['w', 'أسبوعي'],
      ['m', 'شهري'],
      ['y', 'سنوي']
    ]
      .map(([k, l]) => `<button class="${gr == k ? 'pri' : ''}" data-a=kpg data-id=${k}>${l}</button>`)
      .join('')}` +
    `<button class="${V.kp === 0 ? '' : 'pri'}" data-a=kpl>خط الربح</button></div></div><div class=card id=kpb>${kpiBody()}` +
    `</div>`
  );
}

/* ════════════════════════════════════════════════════════════
   ١٧. الجرد بالأمر (ذكاء اصطناعي)
   ════════════════════════════════════════════════════════════ */
const jNz = x =>
  String(x == null ? '' : x)
    .toLowerCase()
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/[ً-ْـ]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();
function jScore(q, i) {
  const n = jNz(i.name),
    tk = q.split(' ').filter(Boolean);
  let b = 0;
  for (const t of tk) {
    if (/^\d+$/.test(t) && (String(i.tag || '') == t || jNz(i.code) == t)) b = Math.max(b, 100);
  }
  if (n == q) b = Math.max(b, 90);
  else if (q && n.includes(q)) b = Math.max(b, 70);
  else if (q && q.includes(n) && n.length > 2) b = Math.max(b, 60);
  const hay = n + ' ' + jNz(i.code) + ' ' + (i.tag || '');
  if (tk.length && tk.every(t => hay.includes(t))) b = Math.max(b, 50 + Math.min(9, tk.length));
  return b;
}
function jCands(q) {
  return Object.entries(D.items)
    .map(([id, i]) => [id, jScore(q, i)])
    .filter(x => x[1] > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
}
function jParse(txt) {
  return String(txt || '')
    .split(/[\n،,;؛]+/)
    .map(x => x.trim())
    .filter(Boolean)
    .map(seg => {
      let s = jNz(seg);
      const nums = s.match(/\d+(?:\.\d+)?/g) || [];
      if (!nums.length) return { t: seg, q: null, ch: null, c: [] };
      const last = nums[nums.length - 1],
        p = s.lastIndexOf(last);
      let q = +last,
        rest = (s.slice(0, p) + ' ' + s.slice(p + last.length))
          .replace(/(الكميه|كميه|عدد|حبات|حبه|قطعه|قطع|الجرد|جرد)/g, ' ')
          .replace(/[=:×x]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
      if (!rest) {
        return { t: seg, q, ch: null, c: [] };
      }
      const c = jCands(rest),
        ch = c.length && c[0][1] >= 50 && (c.length == 1 || c[0][1] > c[1][1]) ? c[0][0] : null;
      return { t: seg, q, ch, c: c.map(x => x[0]) };
    });
}
async function jAi(rows) {
  let sm = null;
  try {
    sm = await claude.use('sample');
  } catch (x) {}
  if (!sm || !sm.json) return null;
  let ids = Object.keys(D.items);
  if (ids.length > 400) {
    const u = new Set();
    rows.forEach(r => r.c.forEach(i => u.add(i)));
    ids = [...u];
  }
  if (!ids.length) return null;
  const list = ids
    .map(id => {
      const i = D.items[id];
      return id + '|' + (i.tag || '') + '|' + (i.code || '') + '|' + i.name;
    })
    .join('\n');
  const pr =
    'أنت مساعد جرد لمحل. هذه قائمة المواد بصيغة id|رمز البطاقة|الكود|الاسم:\n' +
    list +
    '\n\nنص الجرد من المستخدم (كل سطر أو فاصلة = مادة وكميتها الفعلية):\n' +
    rows.map(r => r.t).join('\n') +
    ('\n\nطابق كل سطر مع مادة واحدة من القائمة (حسب الاسم أو جزء منه أو رمز البطاقة أو الكود، مع ' +
      'تجاهل الأخطاء الإملائية البسيطة). إذا لم تكن متأكداً أو في أكثر من احتمال معقول فاجعل id = ' +
      'null. لا تخترع مواد. أرجع JSON فقط على شكل مصفوفة بنفس عدد وترتيب الأسطر: [{"i":0,"id":"...أو ' +
      'null","q":الكمية رقم أو null}]');
  try {
    const r = await sm.json(pr);
    if (!Array.isArray(r)) return null;
    return r;
  } catch (x) {
    return null;
  }
}
function jrCard() {
  return (
    `<div class=card><h3>جرد بالأمر (ذكاء اصطناعي)</h3><p class=mut style="margin:2px 0 8px">اكتب اسم المادة أو جزءاً منها أو رمز البطاقة مع الكمية الفعلية، مادة بكل سطر أو افصل بفاصلة. مثال: شاي 24، سكر 10، 1005 عدد 7</p>` +
    `<textarea id=jt rows=3 style="width:100%;box-sizing:border-box" placeholder="شاي 24&#10;سكر 10&#10;1005 7" oninput="V.jt=this.value">${e(V.jt || '')}` +
    `</textarea><div class=btns><button class=pri data-a=jrun>${V.jb ? 'جاري التحليل…' : 'تحليل ومطابقة'}</button>${V.jr ? '<button data-a=jclr>مسح</button>' : ''}` +
    `</div><div id=jrb>${jrHtml()}</div></div>`
  );
}
function jrHtml() {
  const R = V.jr;
  if (!R) return '';
  if (!R.length) return '<p class=bad>ما لقيت شي بالنص</p>';
  const all = Object.entries(D.items)
    .sort((a, b) => String(a[1].name).localeCompare(String(b[1].name), 'ar'))
    .slice(0, 300);
  const ok = R.filter(r => r.ch && r.q != null).length;
  return (
    `<div style="overflow:auto"><table><tr><th>النص</th><th>المادة</th><th>المسجل</th><th>الفعلي</th>` +
    `<th>الفرق</th></tr>${R.map((r, k) => {
      const ids = r.c.length ? r.c : all.map(x => x[0]),
        it = r.ch && D.items[r.ch],
        df = it && r.q != null ? r.q - (it.qty || 0) : null;
      return (
        `<tr><td>${e(r.t)}${r.ai ? ' <small class=mut>(ذكاء)</small>' : ''}</td><td><select onchange="V.jr[${k}].ch=this.value||null;jrPaint()">` +
        `<option value="">— غير محدد —</option>${ids
          .map(id =>
            D.items[id]
              ? `<option value="${e(id)}" ${id == r.ch ? 'selected' : ''}>${r.tg !== 0 && D.items[id].tag ? '#' + e(D.items[id].tag) + ' ' : ''}${e(D.items[id].name)}` +
                `</option>`
              : ''
          )
          .join('')}</select>` +
        `</td><td>${it ? N(it.qty || 0) : '—'}</td><td><input type=number step=any style="width:80px" value="${r.q == null ? '' : r.q}" oninput="V.jr[${k}].q=this.value===''?null:+this.value">` +
        `</td><td class="${df == null ? '' : df < 0 ? 'bad' : df > 0 ? 'ok' : ''}">${df == null ? '—' : (df > 0 ? '+' : '') + N(df)}</td>` +
        `</tr>`
      );
    }).join('')}</table>` +
    `</div><div class=btns><button class=pri data-a=jsave>حفظ الجرد (${ok} مادة)</button></div>${ok < R.length ? '<p class=bad>السطور غير المحددة أو بدون كمية ما رح تنحفظ.</p>' : ''}`
  );
}
function jrPaint() {
  const x = document.getElementById('jrb');
  if (x) x.innerHTML = jrHtml();
}

/* ════════════════════════════════════════════════════════════
   ١٨. العملة
   ════════════════════════════════════════════════════════════ */
const CURFB = (
  'JOD SAR AED KWD QAR BHD OMR EGP IQD LBP SYP ILS USD EUR GBP TRY MAD DZD TND LYD SDG YER JPY ' +
  'CNY INR PKR CHF CAD AUD NZD RUB UAH PLN CZK SEK NOK DKK HUF RON BGN BRL MXN ARS CLP COP PEN ' +
  'ZAR NGN KES GHS ETB TZS UGX MYR IDR THB VND PHP SGD HKD KRW TWD BDT LKR AFN IRR'
).split(' ');
const curDec = c =>
  /^(JOD|KWD|BHD|OMR|TND|LYD|IQD)$/.test(c)
    ? 3
    : /^(JPY|KRW|VND|CLP|ISK|UGX|PYG|XAF|XOF|RWF|KMF|DJF|GNF|XPF|VUV)$/.test(c)
      ? 0
      : 2;
function curCodes() {
  let L = [];
  try {
    L = Intl.supportedValuesOf('currency');
  } catch (x) {}
  if (!L.length) L = CURFB.slice();
  const f = [
    'JOD',
    'SAR',
    'AED',
    'KWD',
    'QAR',
    'BHD',
    'OMR',
    'EGP',
    'IQD',
    'LBP',
    'SYP',
    'ILS',
    'USD',
    'EUR',
    'GBP',
    'TRY'
  ];
  return [...f.filter(c => L.includes(c) || CURFB.includes(c)), ...L.filter(c => !f.includes(c)).sort()];
}
function curName(c) {
  let n = '';
  try {
    n = new Intl.DisplayNames([UI().lang == 'en' ? 'en' : 'ar'], { type: 'currency' }).of(c);
  } catch (x) {}
  return n && n != c ? n : '';
}
function curBox(id) {
  const u = UI(),
    c = u.cur || 'JOD';
  return (
    `<input list=${id}l value="${e(c + (curName(c) ? ' — ' + curName(c) : ''))}" placeholder="ابحث عن العملة أو اكتب رمزها" autocomplete=off onfocus="this.select()" onchange="curPick(this.value)">` +
    `<datalist id=${id}l>${curCodes()
      .map(x => `<option value="${x}${curName(x) ? ' — ' + e(curName(x)) : ''}">`)
      .join('')}</datalist>` +
    `<small class=mut>مثال: ${M(1250.5)} ${CUR}</small>`
  );
}
function curPick(v) {
  const m = /^\s*([A-Za-z]{3})/.exec(v || '');
  const c = m && m[1].toUpperCase();
  if (!c || !curCodes().includes(c)) {
    toast('اختر عملة من القائمة');
    render(true);
    return;
  }
  saveUI({ cur: c });
}

/* ════════════════════════════════════════════════════════════
   ١٩. الإعداد الأول والتحديثات
   ════════════════════════════════════════════════════════════ */
function needSetup() {
  return !!V.mr && !UI().setup && !D.meta.lp && !Object.keys(D.items).length && !Object.keys(D.invs).length;
}
function swDraw() {
  const el = V.swm ? $('#m') : $('#lg');
  if (!el) return;
  try {
    const ac = document.activeElement;
    if (ac && el.contains(ac) && ac.blur) ac.blur();
  } catch (x) {}
  const u = UI(),
    old = el.querySelector('#sw'),
    sc = old ? old.scrollTop : 0;
  if (V.swc === undefined) V.swc = u.co || '';
  const th = (() => {
    const p = pageSet(),
      a = p.indexOf('<label class=mut style="display:block;margin-top:12px">ثيمات'),
      b = p.lastIndexOf('<div class=btns><button data-a=pres>');
    return p.slice(a, b);
  })().replace('<label class=mut style="display:block;margin-top:12px">العملة</label>', '');
  el.innerHTML =
    `<div class="box wide" id=sw style="width:min(680px,96vw);max-height:92vh;overflow:auto;text-align:start">` +
    `<h2>مرحباً بك — شاشة التثبيت</h2><p class=mut>جهّز البرنامج حسب متجرك. تقدر تغيّر أي شي لاحقاً من الإعدادات.</p>
<label class=mut>١. اسم الشركة</label>` +
    `<input id=swco value="${e(V.swc)}" placeholder="مثال: GRAND" autocomplete=off oninput="V.swc=this.value">
<label class=mut style="display:block;margin-top:12px">٢. العملة</label>${curBox('curw')}
<label class=mut style="display:block;margin-top:12px">٣. لغة البرنامج</label>` +
    `<div class=btns style="margin:4px 0">${[
      ['ar', 'العربية'],
      ['en', 'English']
    ]
      .map(
        ([k, l]) =>
          `<button data-a=swlang data-id=${k} class="${(u.lang == 'en' ? 'en' : 'ar') == k ? 'on pri' : ''}">${l}</button>`
      )
      .join('')}</div>
<label class=mut style="display:block;margin-top:12px">٤. المظهر وحجم الخط والأيقونات</label>${th.replace(/^<label[^>]*>ثيمات البرنامج<\/label>/, '<label class=mut style="display:block;margin-top:6px">الثيمات</label>')}
<div class=btns style="margin-top:14px">` +
    `<button class=pri data-a=swdone style="flex:1">${V.swm ? 'حفظ وإغلاق' : 'ابدأ الاستخدام'}</button>` +
    `</div></div>`;
  if (V.swm) el.style.display = 'flex';
  const n = el.querySelector('#sw');
  if (n) n.scrollTop = sc;
}

async function updApi(p, post) {
  const r = await fetch('/api/update-' + p, { method: post ? 'POST' : 'GET' });
  return r.json();
}
async function updApply() {
  try {
    toast('جاري تنزيل التحديث…');
    const j = await updApi('apply', 1);
    if (!j.ok) throw new Error(j.error || 'فشل التحديث');
    toast(j.same ? 'أنت على آخر نسخة' : 'تم التحديث — جاري إعادة التحميل');
    if (!j.same) setTimeout(() => location.reload(), 1200);
  } catch (x) {
    toast('تعذر التحديث: ' + (x.message || x));
  }
}
let updT = null;
function updAuto() {
  if (!window.LOCAL || updT) return;
  updT = 1;
  (async () => {
    let j;
    try {
      j = await updApi('check');
    } catch (x) {
      return;
    }
    if (!j || !j.ok || !j.available) return;
    const g = document.createElement('div');
    g.id = 'ugate';
    g.dir = 'rtl';
    const draw = err => {
      g.innerHTML =
        '<div class=ub><h3>تحديث إجباري</h3><p>يتوفر إصدار جديد من البرنامج (' +
        e(String(j.latest)) +
        (j.notes ? ' — ' + e(j.notes) : '') +
        ').<br>يجب التحديث قبل المتابعة. (تُحفظ نسخة من الإصدار الحالي)</p>' +
        (err ? '<p style="color:#dc2626">تعذر التحديث: ' + e(err) + '</p>' : '') +
        '<button id=ugo>' +
        (err ? 'إعادة المحاولة' : 'تحديث الآن') +
        '</button>' +
        (err ? '<button class=sec id=uskip>متابعة بدون تحديث</button>' : '') +
        '</div>';
      g.querySelector('#ugo').onclick = async () => {
        const b = g.querySelector('#ugo');
        b.disabled = true;
        b.textContent = 'جاري تنزيل التحديث…';
        try {
          const r = await updApi('apply', 1);
          if (!r.ok) throw new Error(r.error || 'فشل');
          if (r.same) {
            g.remove();
            return;
          }
          b.textContent = 'تم — جاري إعادة التحميل';
          setTimeout(() => location.reload(), 1000);
        } catch (x) {
          draw(x.message || String(x));
        }
      };
      const k = g.querySelector('#uskip');
      if (k) k.onclick = () => g.remove();
    };
    draw();
    document.body.appendChild(g);
  })();
}
async function updModal() {
  const m = $('#m');
  if (!window.LOCAL) {
    m.innerHTML =
      '<div class=box><h3>التحديثات</h3><p class=mut>التحديث التلقائي متوفر في نسخة الوندز فقط. النسخة المنشورة بالرابط بتتحدّث لحالها عند فتح الصفحة (Ctrl+F5).</p>' +
      '<div class=btns><button data-a=mclose>إغلاق</button></div></div>';
    m.style.display = 'flex';
    return;
  }
  m.innerHTML =
    '<div class=box><h3>التحديثات</h3><p class=mut id=updm>جاري الفحص…</p><div class=btns><button class=pri data-a=updgo id=updgo style="display:none">تحديث الآن</button>' +
    '<button data-a=updrb>الرجوع للنسخة السابقة</button><button data-a=mclose>إغلاق</button></div></div>';
  m.style.display = 'flex';
  try {
    const j = await updApi('check'),
      el = $('#updm');
    if (!el) return;
    if (!j.ok) {
      el.textContent = 'تعذر الفحص: ' + (j.error || '');
      return;
    }
    el.textContent =
      'الإصدار الحالي: ' +
      j.current +
      ' — أحدث إصدار: ' +
      j.latest +
      (j.available ? ' — يوجد تحديث' + (j.notes ? ': ' + j.notes : '') : ' — أنت على آخر إصدار');
    if (j.available) $('#updgo').style.display = '';
  } catch (x) {
    const el = $('#updm');
    if (el) el.textContent = 'تعذر الاتصال: ' + (x.message || x);
  }
}

/* ════════════════════════════════════════════════════════════
   ٢٠. فتح الصندوق الإجباري، أيقونات التنقل، زر الرجوع
   ════════════════════════════════════════════════════════════ */
function needShift() {
  const m = $('#m');
  if (curShift()) {
    if (V.fo) {
      V.fo = false;
      m.style.display = 'none';
    }
    return;
  }
  if (V.li && V.mr && V.tab == 'pos' && m.style.display != 'flex')
    setTimeout(() => {
      if (V.tab == 'pos' && !curShift() && $('#m').style.display != 'flex') A.openForce();
    }, 0);
}
const NI = {
  home: IC('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>'),
  pos: IC(
    '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.2a1.5 ' +
      '1.5 0 0 0 1.5 1.2h8.2a1.5 1.5 0 0 0 1.5-1.1L21 8H6"/>'
  ),
  inv: IC('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>'),
  set: IC(
    '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 ' +
      '1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 ' +
      '0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 ' +
      '0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 ' +
      '0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 ' +
      '2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'
  ),
  lock: IC('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  unlock: IC('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>'),
  keys: IC(
    '<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>'
  ),
  box: IC('<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/>'),
  items: IC('<path d="M3 12l9-9h7v7l-9 9z"/><circle cx="15" cy="9" r="1.2"/>'),
  stock: IC('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>'),
  buy: IC(
    '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.2a1.5 ' +
      '1.5 0 0 0 1.5 1.2h8.2a1.5 1.5 0 0 0 1.5-1.1L21 8H6"/>'
  ),
  rep: IC('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  debt: IC('<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 15h2"/>'),
  cl: IC(
    '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 ' +
      '0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>'
  ),
  imp: IC('<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 19h16"/>'),
  acc: IC('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>')
};
NI.wifi = IC('<path d="M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r=".8"/>');
NI.logout = IC('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>');
function leaveHook() {
  const cur = V.tab,
    pt = V._pt;
  V._pt = cur;
  if (pt === undefined || pt === cur) {
    V._bk = false;
    return;
  }
  if (!V._bk) {
    V.hist = V.hist || [];
    if (V.hist[V.hist.length - 1] !== pt) V.hist.push(pt);
    if (V.hist.length > 25) V.hist.shift();
  }
  V._bk = false;
  if (cur == 'home') V.hist = [];
  ['iq', 'dq', 'cq', 'sqq', 'mq', 'plq', 'pq', 'rq', 'aq', 'eq'].forEach(k => (V[k] = ''));
  const R = {
    pos: () => {
      V.q = '';
      V.cat = '';
      V.sa = false;
      V.si = 0;
    },
    inv: () => {
      V.inv = null;
      V.rg = false;
      V.ei = null;
      V.ec = null;
      V.idt = tdy();
      V.idt2 = tdy();
    },
    box: () => {
      V.stm = null;
    },
    stock: () => {
      V.sm = null;
      V.cnt = null;
      V.jr = null;
      V.jt = '';
    },
    buy: () => {
      V.pv = null;
      V.pn = false;
      V.pc = [];
      V.pp = {};
      V.ps = '';
      V.pd = tdy();
    },
    rep: () => {
      V.rv = null;
      V.mv = null;
      V.mall = false;
      V.dx = null;
      V.rf = undefined;
      V.rt = undefined;
    },
    acc: () => {
      V.af = undefined;
      V.at = undefined;
      V.ac = null;
    },
    cl: () => {
      V.cl = null;
    },
    arv: () => {
      V.ai = null;
      V.ad = null;
      V.ay = null;
      V.aerr = '';
    },
    debt: () => {},
    items: () => {},
    imp: () => {},
    set: () => {
      V.sv = null;
      V.kf = undefined;
      V.kg = null;
    }
  };
  try {
    (R[pt] || (() => {}))();
  } catch (x) {}
}
function goBack() {
  const t = V.tab;
  let d = true;
  if (t == 'inv' && (V.inv || V.ei)) {
    V.inv = null;
    V.ei = null;
    V.ec = null;
  } else if (t == 'buy' && (V.pv || V.pn)) {
    V.pv = null;
    V.pn = false;
  } else if (t == 'rep' && (V.mv || V.rv)) {
    if (V.mv) V.mv = null;
    else V.rv = null;
  } else if (t == 'box' && V.stm) V.stm = null;
  else if (t == 'cl' && V.cl) V.cl = null;
  else if (t == 'arv' && V.ai) V.ai = null;
  else if (t == 'set' && V.sv) V.sv = null;
  else if (t == 'stock' && V.sm) V.sm = null;
  else d = false;
  if (d) return render(true);
  const h = V.hist || [];
  let p;
  while (h.length) {
    p = h.pop();
    if (p && p !== t) break;
    p = null;
  }
  if (!p) return toast('لا توجد صفحة سابقة');
  V._bk = true;
  A.tab({ id: p, back: 1 });
}
const canBack = () => {
  const t = V.tab;
  return !!(
    (V.hist || []).length ||
    (t == 'inv' && (V.inv || V.ei)) ||
    (t == 'buy' && (V.pv || V.pn)) ||
    (t == 'rep' && (V.mv || V.rv)) ||
    (t == 'box' && V.stm) ||
    (t == 'cl' && V.cl) ||
    (t == 'arv' && V.ai) ||
    (t == 'set' && V.sv) ||
    (t == 'stock' && V.sm)
  );
};
NI.back = IC('<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>');

/* ════════════════════════════════════════════════════════════
   ٢١. الرسم: render
   ════════════════════════════════════════════════════════════ */
let _ac = 0;
let _as = '';
function autoCost() {
  const n = Date.now(),
    sg = Object.keys(D.items).length + '/' + Object.keys(D.invs).length + '/' + Object.keys(D.purchases).length;
  if (sg == _as && _ac && n - _ac < 2500) return;
  _ac = n;
  _as = sg;
  try {
    fixCosts(null);
  } catch (x) {}
}
function liteUpd() {
  const x = document.getElementById('ino');
  if (x && !(V.pe && D.invs[V.pe])) x.textContent = V.ret ? retNo() : nextNo();
}
/* render: الطبقات المدموجة بالترتيب (كانت أغلفة فوق بعض بملفات 08..17) */
function render(f) {
  const V17 = window.voidInv; /* موجود بعد تحميل js-17 */
  /* v221 قفل الفاتورة الملغاة/المسكّرة + إخفاء الديون */ if (V17)
    try {
      if (V.tab == 'ivf' && V.F && V.F.id && V.F.k != 'pur') {
        const i = D.invs[V.F.id];
        if (i && (i.void || isClosed(i))) V.F.lock = true;
      }
      if (V.tab == 'debt') V.tab = 'home';
    } catch (x) {}
  /* v208 خط اسم الشركة */ if (window.cofApply)
    try {
      cofApply();
    } catch (x) {}
  const r = render12(f);
  /* v202 رأس الصفحة بالثيم 35 */ if (window.ui35Head)
    try {
      ui35Head();
    } catch (x) {}
  /* v221 شريط الفاتورة الملغاة */ if (V17)
    try {
      if (V.tab == 'ivf' && V.F && V.F.id) {
        const i = D.invs[V.F.id];
        const m = document.getElementById('main');
        if (i && m && !m.querySelector('.vban')) {
          const card = m.querySelector('.card');
          if (i.void) {
            if (card)
              card.insertAdjacentHTML(
                'afterbegin',
                `<div class=vban>🚫 هالفاتورة ملغاة${i.vt ? ' بتاريخ ' + fd(i.vt) : ''}${i.vby ? ' — ' + e(i.vby) : ''} — المبلغ الأصلي ${M((i.vo || {}).total || 0)} ${CUR}` +
                  `</div>`
              );
            const b = m.querySelector('[data-a=ivdelf]');
            if (b) b.remove();
          } else if (isClosed(i) && card)
            card.insertAdjacentHTML(
              'afterbegin',
              '<div class=vban style="background:rgba(118,118,128,.1);color:#3a3a3c">🔒 صندوق هالفاتورة مسكّر ' +
                '— للتصحيح اعمل فاتورة مرتجع</div>'
            );
        }
      }
    } catch (x) {}
  return r;
}
function render12(f) {
  /* v199 شاشة المواد: الكتابة بالجدول ما بتعيد رسم الصفحة */
  if (!f && V.tab == 'items' && !V.nwon) {
    const a = document.activeElement;
    if (a && a.closest && a.closest('#ixw') && (a.tagName == 'INPUT' || a.tagName == 'SELECT')) return;
  }
  /* v196 */ try {
    if (V.admOk && !V.unlocked) V.unlocked = true;
  } catch (x) {}
  let r;
  /* v191 شاشة الفاتورة: الكتابة جوّا الفاتورة ما بتعيد رسم الصفحة */
  const IV = window.ivOpen;
  /* موجود بعد تحميل js-11 */ if (
    !(IV && !f && V.tab == 'ivf' && (a => a && a.closest && a.closest('#ivf'))(document.activeElement))
  ) {
    r = renderBase(f);
    if (IV)
      try {
        const m = document.getElementById('main');
        if (m) m.classList.toggle('wide', V.tab == 'pos' || V.tab == 'ivf');
      } catch (x) {}
  }
  {
    /* v195 الإعدادات عريضة */ try {
      const m = document.getElementById('main');
      if (m && V.tab == 'set' && V.admOk && !V.sv) m.classList.add('wide');
    } catch (x) {}
    /* v196 زر رجوع بأول الصفحة (نفس سجل زر الرجوع فوق) */ try {
      const m = document.getElementById('main');
      if (m && V.tab != 'home' && canBack() && !m.querySelector(':scope>.gbk'))
        m.insertAdjacentHTML('afterbegin', '<button class=gbk data-a=goback>→ رجوع</button>');
    } catch (x) {}
    /* v198 زر فاتورة مشتريات جديدة */ try {
      if (V.tab == 'ivf' && V.F && V.F.k == 'pur') {
        const f = document.getElementById('ivf');
        if (f && !f.querySelector('.ivnwt'))
          f.insertAdjacentHTML(
            'afterbegin',
            '<div class=ivnwt><button class=pri data-a=ivnew>＋ إنشاء فاتورة مشتريات جديدة</button></div>'
          );
      }
    } catch (x) {}
    /* v199 المواد عريضة */ try {
      const m = document.getElementById('main');
      if (m && V.tab == 'items') m.classList.add('wide');
    } catch (x) {}
  }
  return r;
}
function renderBase(f) {
  if (!f && V.tab == 'set' && !V.admOk) return;
  /* v178 */ if (MODE == 'pos') {
    if (!POSOK.includes(V.tab)) V.tab = 'pos';
    V.rg = false;
  }
  if (V.lgm == 'setup' || V.swm) swDraw();
  if (!V.cart.length) V.disc = null;
  autoTag();
  autoCost();
  leaveHook();
  const a = document.activeElement;
  if (!f && a && a.classList && a.classList.contains('pqi')) return liteUpd();
  if (
    !f &&
    a &&
    /^(q|cu|rq|sq|pq|plq|ps|pd|rf|rt|idt|idt2|ed|et|eq|iq|dq|cq|af|at|co|mq|avq|avf|avt|jsi|jsta|rcq)$/.test(a.id)
  )
    return liteUpd();
  applyUI();
  $('#nav').innerHTML =
    /* زر الرجوع واحد بس: "→ رجوع" بأول الصفحة */ NAV.map(
      (k, n) =>
        `<button data-a=tab data-id=${k} title="${T.find(t => t[0] == k)[1]} (Alt+${n + 1})" aria-label="${T.find(t => t[0] == k)[1]}" class="${V.tab == k ? 'on' : ''}">${NI[k]}` +
        `</button>`
    ).join('') +
    (SUB.includes(V.tab)
      ? `<button class=on data-a=tab data-id=${V.tab} title="${T.find(t => t[0] == V.tab)[1]}">${NI[V.tab] || ICO.chart}</button>`
      : '') +
    `<button class=bt data-a=logout title="خروج" aria-label="خروج">${NI.logout}</button>` +
    '<span class=gap></span>' +
    (V.unlocked
      ? `<button class=bt data-a=lock title="قفل">${NI.unlock}</button>`
      : `<button class=bt data-a=lockinfo title="مقفل">${NI.lock}</button>`) +
    `<button class=bt data-a=keys title="F1">${NI.keys}</button>`;
  $('#main').classList.toggle('wide', V.tab == 'pos');
  needShift();
  $('#main').innerHTML = T.find(t => t[0] == V.tab)[2]();
  sp();
  lgUpdate();
  if (V.tab == 'pos' && FINE()) setTimeout(keepQ, 0);
}

/* ════════════════════════════════════════════════════════════
   ٢٢. الطباعة والباركود
   ════════════════════════════════════════════════════════════ */
const C128 = (
  '212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 ' +
  '122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 ' +
  '321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 ' +
  '211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 ' +
  '213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 ' +
  '121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 ' +
  '241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 ' +
  '412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 ' +
  '211214 211232 2331112'
).split(' ');
const bar128 = t => {
  const v = [104];
  for (const ch of t) v.push(ch.charCodeAt(0) - 32);
  let sum = 104;
  for (let i = 1; i < v.length; i++) sum += i * v[i];
  v.push(sum % 103, 106);
  let x = 10,
    r = '';
  for (const c of v) {
    const p = C128[c];
    for (let k = 0; k < p.length; k++) {
      const w = +p[k];
      if (k % 2 == 0) r += `<rect x="${x}" y="0" width="${w}" height="40"/>`;
      x += w;
    }
  }
  x += 10;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${x} 40" preserveAspectRatio="none" style="width:75%;height:60px;display:block;margin:12px auto;shape-rendering:crispEdges" fill="#000">${r}` +
    `</svg>`
  );
};
const M = x => (+x || 0).toLocaleString('en', { minimumFractionDigits: CD, maximumFractionDigits: CD }),
  N2 = x => (+x || 0).toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  rcDate = ts => {
    const d = new Date(ts),
      p = x => String(x).padStart(2, '0');
    return (
      p(d.getDate()) +
      '/' +
      p(d.getMonth() + 1) +
      '/' +
      d.getFullYear() +
      '  ' +
      d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
    );
  },
  PEN = { cash: 'Cash', visa: 'Visa', click: 'CliQ', debt: 'Debt' };
const rcHtml = o => {
  const R = 'text-align:right;direction:ltr;white-space:nowrap',
    ln = '<div style="border-top:1.5px solid #000;margin:7px 0"></div>',
    co = UI().co || 'GRAND',
    pr = Object.entries(pm(o)).filter(v => v[1]),
    cell = 'padding:4px 0;vertical-align:top';
  return (
    `<div style="font-family:Arial,Tahoma,sans-serif;direction:ltr;text-align:left;font-size:12px;color:#000;padding:4px 2px">
<div style="text-align:center;font-size:${co.length > 14 ? 22 : 32}px;font-weight:bold;letter-spacing:1px;line-height:1.15">${e(co)}` +
    `</div>${o.ret ? '<div style="text-align:center;font-size:12px;font-weight:bold;margin-top:2px;font-family:Arial,sans-serif">RETURN</div>' : ''}
<table style="width:100%;border-collapse:collapse;margin-top:8px;font-size:11.5px">` +
    `<tr><td style="text-align:left"><span dir=ltr>Invoice No: <b>${o.no}</b></span></td><td style="${R}">${rcDate(o.ts)}` +
    `</td></tr></table>${ln}
<table style="width:100%;border-collapse:collapse;font-size:12px">` +
    `<tr style="font-weight:bold;font-size:11.5px"><td style="padding:0 0 4px;border-bottom:1px solid #000;width:46%">Item</td>` +
    `<td style="padding:0 0 4px;border-bottom:1px solid #000;text-align:center">Qty</td><td style="padding:0 0 4px;border-bottom:1px solid #000;${R}">Price</td>` +
    `<td style="padding:0 0 4px;border-bottom:1px solid #000;${R}">Total</td></tr>${o.lines
      .map(
        l =>
          `<tr><td dir=auto style="${cell};text-align:left">${e(l.n)}</td><td style="${cell};text-align:center">${N(l.q)}` +
          `</td><td style="${cell};${R}">${M(l.p0 || l.p)}</td><td style="${cell};${R}">${M((l.p0 || l.p) * l.q)}</td>` +
          `</tr>`
      )
      .join('')}</table>${ln}
<table style="width:100%;border-collapse:collapse;font-size:12px">${
      o.disc > 0
        ? `<tr><td style="padding:2px 0">Sub Total</td><td style="${R}">${M(o.total + o.disc)}</td></tr>` +
          `<tr><td style="padding:2px 0">Discount</td><td style="${R}">-${M(o.disc)}</td></tr>`
        : ''
    }` +
    `<tr><td style="padding:3px 0;font-size:15px;font-weight:bold">${o.ret ? 'Return Total' : 'Grand Total'}</td>` +
    `<td style="${R};font-size:15px;font-weight:bold">${M(o.total)} ${CUR}</td></tr><tr><td style="padding:3px 0">Payment</td>` +
    `<td style="text-align:right;white-space:nowrap">${pr.length ? (pr.length == 1 ? PEN[pr[0][0]] || pr[0][0] : pr.map(([k, v]) => (PEN[k] || k) + ' ' + M(v)).join(' + ')) : '—'}</td>` +
    `</tr></table>${ln}
<div style="text-align:center;margin-top:6px;font-family:Arial,sans-serif;font-size:14px;direction:ltr">Thank you for your visit</div>
<div style="text-align:center;margin-top:4px;font-family:Arial,sans-serif;font-size:15px;font-weight:bold;direction:ltr;letter-spacing:1px">0775785896</div>` +
    `<div style="text-align:center;margin-top:4px;font-family:Arial,sans-serif;font-size:13px;font-weight:bold;letter-spacing:2px;direction:ltr">Tabarbour</div>` +
    `</div>`
  );
};
function winPrint() {
  window.print();
}
function printInv(o) {
  if (window.LOCAL) return saveInv(o);
  $('#rc').innerHTML = rcHtml(o);
  I18N.now();
  try {
    winPrint();
  } catch (x) {
    toast('استخدم زر "ملف للطباعة"');
  }
}

/* ════════════════════════════════════════════════════════════
   ٢٣. النسخ الاحتياطي على الكمبيوتر
   ════════════════════════════════════════════════════════════ */
/* v222-223: نسخة احتياطية على الكمبيوتر مع كل إغلاق صندوق وبعد كل عملية (حتى لما البرنامج يشتغل كموقع) */
window.BK = (function () {
  const sup = !!window.showDirectoryPicker,
    o = { sup, name: '', pending: null };
  let H = null;
  const idb = () =>
    new Promise((ok, no) => {
      const r = indexedDB.open('posbk', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('h');
      r.onsuccess = () => ok(r.result);
      r.onerror = () => no(r.error);
    });
  const get = async () => {
    try {
      const d = await idb();
      return await new Promise(ok => {
        const q = d.transaction('h').objectStore('h').get('dir');
        q.onsuccess = () => ok(q.result || null);
        q.onerror = () => ok(null);
      });
    } catch (x) {
      return null;
    }
  };
  const put = async h => {
    try {
      const d = await idb();
      await new Promise(ok => {
        const t = d.transaction('h', 'readwrite');
        t.objectStore('h').put(h, 'dir');
        t.oncomplete = ok;
        t.onerror = ok;
      });
    } catch (x) {}
  };
  o.load = async () => {
    H = await get();
    o.name = H ? H.name : '';
    return H;
  };
  o.pick = async () => {
    if (!sup) {
      toast('المتصفح ما بيدعم اختيار مجلد — افتح البرنامج من Edge أو Chrome');
      return false;
    }
    try {
      const h = await showDirectoryPicker({ id: 'posbk', mode: 'readwrite', startIn: 'documents' });
      H = h;
      o.name = h.name;
      await put(h);
      toast('تم اختيار مجلد النسخ الاحتياطي: ' + h.name);
      setTimeout(() => o.auto(), 300);
      return true;
    } catch (x) {
      return false;
    }
  };
  o.perm = async ask => {
    if (!H) await o.load();
    if (!H) return false;
    const m = { mode: 'readwrite' };
    try {
      if ((await H.queryPermission(m)) == 'granted') return true;
      if (ask && (await H.requestPermission(m)) == 'granted') return true;
    } catch (x) {}
    return false;
  };
  o.write = async (files, ask) => {
    if (!sup || !files || !(await o.perm(ask))) return false;
    try {
      for (const [n, b] of files) {
        const f = await H.getFileHandle(n, { create: true }),
          w = await f.createWritable();
        await w.write(b);
        await w.close();
      }
      return true;
    } catch (x) {
      console.warn('bk', x);
      return false;
    }
  };
  o.dl = files =>
    (files || []).forEach(([n, b]) => {
      const u = URL.createObjectURL(b),
        a = document.createElement('a');
      a.href = u;
      a.download = n;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(u), 6e4);
    });
  o.bar = () => {
    let b = document.getElementById('bkbar');
    if (b) b.remove();
    b = document.createElement('div');
    b.id = 'bkbar';
    b.style.cssText =
      'position:fixed;left:50%;transform:translateX(-50%);bottom:16px;z-index:9999;background:#fff;color:#111;border:1px ' +
      'solid #0002;border-radius:16px;padding:12px 16px;box-shadow:0 6px 24px #0003;display:flex;gap:10px;align-items:center;flex-wrap:wrap;max-width:94vw;font-size:14px';
    b.innerHTML =
      '<span>💾 ' +
      (H
        ? 'النسخة الاحتياطية جاهزة — اكبس لحفظها بمجلد <b></b>'
        : 'اختار مرة وحدة مجلد النسخ الاحتياطي على الكمبيوتر (مثلاً ShopApp\\Data\\Backup\\Closings)') +
      ('</span><button style="background:#16a34a;color:#fff;border:0;border-radius:999px;padding:8px ' +
        '16px;font-weight:bold;cursor:pointer">') +
      (H ? 'احفظ النسخة' : 'اختيار المجلد وحفظ النسخة') +
      ('</button><button style="background:#e5e7eb;border:0;border-radius:999px;padding:8px 14px;cursor:pointer">تنزيل ' +
        'بدلها</button>');
    if (H) b.querySelector('b').textContent = H.name;
    const [sv, dl] = b.querySelectorAll('button');
    sv.onclick = async () => {
      if (!H && !(await o.pick())) return;
      if (await o.write(o.pending, true)) {
        b.remove();
        o.pending = null;
        toast('تم حفظ النسخة الاحتياطية بمجلد ' + o.name + ' ✓');
      } else toast('ما انحفظت النسخة — جرّب مرة ثانية أو اختار المجلد من جديد');
    };
    dl.onclick = () => {
      o.dl(o.pending);
      o.pending = null;
      b.remove();
      toast('تم تنزيل النسخة بمجلد التنزيلات');
    };
    document.body.appendChild(b);
  };
  o.save = async files => {
    if (await o.write(files, true)) {
      toast('تم حفظ النسخة الاحتياطية على الكمبيوتر بمجلد ' + o.name + ' ✓');
      return true;
    }
    if (!sup) {
      o.dl(files);
      toast('تم تنزيل النسخة الاحتياطية بمجلد التنزيلات');
      return true;
    }
    o.pending = files;
    o.bar();
    return false;
  };
  o.load();
  /* v223: نسخة تلقائية على الكمبيوتر بعد أي عملية (بيع، مرتجع، مشتريات، تعديل…) */
  let T = null,
    busy = false,
    again = false,
    asked = false;
  o.last = +(localStorage.getItem('bkautolast') || 0);
  o.need = false;
  const z = n => String(n).padStart(2, '0'),
    snap = ds => {
      const d = new Date(),
        b = new Blob(['{"app":"POS BY IYAD","at":' + Date.now() + ',"data":' + ds + '}'], { type: 'application/json' });
      return [
        ['ShopData-latest.json', b],
        ['ShopData-' + d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + '.json', b]
      ];
    };
  o.auto = async ask => {
    if (window.LOCAL || !sup) return false;
    if (busy) {
      again = true;
      return false;
    }
    busy = true;
    try {
      if (!(await o.perm(ask))) {
        o.need = true;
        o.autoBar();
        return false;
      }
      const ds = JSON.stringify(D);
      if (ds === o.ls) return true;
      const sub = await H.getDirectoryHandle('Auto', { create: true });
      for (const [n, b] of snap(ds)) {
        const f = await sub.getFileHandle(n, { create: true }),
          w = await f.createWritable();
        await w.write(b);
        await w.close();
      }
      o.ls = ds;
      o.need = false;
      o.last = Date.now();
      try {
        localStorage.setItem('bkautolast', o.last);
      } catch (x) {}
      const bb = document.getElementById('bkbar');
      if (bb && bb.dataset.auto) bb.remove();
      return true;
    } catch (x) {
      console.warn('bkauto', x);
      return false;
    } finally {
      busy = false;
      if (again) {
        again = false;
        setTimeout(() => o.auto(), 1500);
      }
    }
  };
  window.bkDirty = () => {
    if (window.LOCAL || !sup) return;
    clearTimeout(T);
    T = setTimeout(() => o.auto(), 4000);
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && T) {
      clearTimeout(T);
      T = null;
      o.auto();
    }
  });
  o.autoBar = () => {
    if (asked || document.getElementById('bkbar')) return;
    asked = true;
    const b = document.createElement('div');
    b.id = 'bkbar';
    b.dataset.auto = 1;
    b.style.cssText =
      'position:fixed;left:50%;transform:translateX(-50%);bottom:16px;z-index:9999;background:#fff;color:#111;border:1px ' +
      'solid #0002;border-radius:16px;padding:12px 16px;box-shadow:0 6px 24px #0003;display:flex;gap:10px;align-items:center;flex-wrap:wrap;max-width:94vw;font-size:14px';
    b.innerHTML =
      '<span>💾 ' +
      (H
        ? 'اكبس لتفعيل النسخ الاحتياطي التلقائي على الكمبيوتر (اختار «السماح بكل زيارة» إذا طلعلك)'
        : 'اختار مجلد النسخ الاحتياطي على الكمبيوتر عشان تنحفظ نسخة تلقائياً بعد كل عملية') +
      ('</span><button style="background:#16a34a;color:#fff;border:0;border-radius:999px;padding:8px ' +
        '16px;font-weight:bold;cursor:pointer">') +
      (H ? 'تفعيل' : 'اختيار المجلد') +
      '</button><button style="background:#e5e7eb;border:0;border-radius:999px;padding:8px 14px;cursor:pointer">لاحقاً</button>';
    const [ok, no] = b.querySelectorAll('button');
    ok.onclick = async () => {
      if (!H && !(await o.pick())) return;
      if (await o.perm(true)) {
        b.remove();
        await o.auto();
        toast('تم تفعيل النسخ التلقائي بمجلد ' + o.name + '\\Auto ✓');
        if (window.render)
          try {
            render(true);
          } catch (x) {}
      } else toast('ما انعطى الإذن — جرّب مرة ثانية');
    };
    no.onclick = () => b.remove();
    document.body.appendChild(b);
  };
  /* v224: كمان أي تعديل بيجي من التلفون أو جهاز ثاني (بيوصل عن طريق السحابة) بينحفظ كل دقيقة */
  setInterval(() => {
    if (!window.LOCAL && sup && H && !o.need) o.auto();
  }, 60e3);
  setTimeout(async () => {
    if (window.LOCAL || !sup) return;
    await o.load();
    if (!H || !(await o.perm(false))) o.autoBar();
    else o.auto();
  }, 6000);
  return o;
})();
async function backupClose(id, s) {
  try {
    const pad = x => String(x).padStart(2, '0'),
      n = new Date(),
      nm =
        (s ? 'Closing-' : 'Manual-') +
        n.getFullYear() +
        '-' +
        pad(n.getMonth() + 1) +
        '-' +
        pad(n.getDate()) +
        '_' +
        pad(n.getHours()) +
        pad(n.getMinutes());
    let body = new Blob([]);
    if (s && typeof XLSX != 'undefined') {
      const u = s.sum || {},
        inv = Object.entries(D.invs)
          .filter(([, i]) => i.sh == id)
          .map(x => x[1])
          .sort((a, b) => a.ts - b.ts),
        A2 = XLSX.utils.aoa_to_sheet,
        wb = XLSX.utils.book_new(),
        ty = i => (i.ret ? 'مرتجع' : 'بيع'),
        sg = i => (i.ret ? -1 : 1),
        sm = A2([
          ['ملخص إغلاق الصندوق'],
          ['وقت الفتح', fd(s.open)],
          ['وقت الإغلاق', fd(s.close)],
          ['المبلغ الافتتاحي', s.oa || 0],
          ['مبيعات الكاش', u.cash || 0],
          ['مبيعات الفيزا', u.visa || 0],
          ['مبيعات CliQ', u.click || 0],
          ['مبيعات الدين', u.debt || 0],
          ['إجمالي المبيعات', u.total || 0],
          ['المتوقع كاش بالصندوق', s.exp == null ? (s.oa || 0) + (u.cash || 0) : s.exp],
          ['الكاش المعدود', s.cnt == null ? '' : s.cnt],
          ['عدد الفواتير', inv.length]
        ]),
        iv = A2([
          [
            'رقم الفاتورة',
            'التاريخ والوقت',
            'النوع',
            'كاش',
            'فيزا',
            'CliQ',
            'دين',
            'الإجمالي',
            'الزبون',
            'اسم العميل',
            'هاتف العميل'
          ],
          ...inv.map(i => {
            const p = pm(i);
            return [
              i.no,
              fd(i.ts),
              ty(i),
              p.cash || 0,
              p.visa || 0,
              p.click || 0,
              p.debt || 0,
              sg(i) * i.total,
              i.cust || '',
              i.cn || '',
              i.cp || ''
            ];
          })
        ]),
        ln = A2([
          ['رقم الفاتورة', 'النوع', 'رمز البطاقة', 'المادة', 'الكمية', 'السعر', 'المجموع'],
          ...inv.flatMap(i =>
            (i.lines || []).map(l => [i.no, ty(i), tgOf(l), l.n, sg(i) * l.q, l.p, sg(i) * l.p * l.q])
          )
        ]),
        st = A2([
          ['رمز البطاقة', 'الباركود', 'المادة', 'الصنف', 'سعر البيع', 'التكلفة', 'الكمية'],
          ...Object.values(D.items).map(i => [
            i.tag || '',
            i.code || '',
            i.name,
            (D.cats[i.cat] || {}).name || '',
            i.price || 0,
            i.cost || 0,
            i.qty || 0
          ])
        ]),
        db2 = A2([['الزبون', 'الرصيد'], ...Object.values(D.custs).map(c => [c.name, c.bal || 0])]);
      [sm, iv, ln, st, db2].forEach(
        w =>
          (w['!cols'] = [
            { wch: 24 },
            { wch: 24 },
            { wch: 30 },
            { wch: 14 },
            { wch: 14 },
            { wch: 14 },
            { wch: 14 },
            { wch: 14 },
            { wch: 22 }
          ])
      );
      XLSX.utils.book_append_sheet(wb, sm, 'ملخص الصندوق');
      XLSX.utils.book_append_sheet(wb, iv, 'الفواتير');
      XLSX.utils.book_append_sheet(wb, ln, 'تفاصيل المواد');
      XLSX.utils.book_append_sheet(wb, st, 'المخزون');
      body = new Blob([XLSX.write(I18N.wb(wb), { bookType: 'xlsx', type: 'array' })]);
    }
    if (!window.LOCAL) {
      const fs = [
        [
          nm + '-ShopData.json',
          new Blob([JSON.stringify({ app: 'POS BY IYAD', at: Date.now(), data: D })], { type: 'application/json' })
        ]
      ];
      if (body.size) fs.push([nm + '-Report.xlsx', body]);
      await BK.save(fs);
      return;
    }
    await new Promise(r => setTimeout(r, 2500));
    const r = await fetch('/api/backup?name=' + encodeURIComponent(nm), { method: 'POST', body });
    if (!r.ok) throw 0;
    toast('تم النسخ الاحتياطي: ' + (await r.text()));
  } catch (x) {
    toast('تعذر النسخ الاحتياطي — تحقق من مجلد البرنامج');
  }
}

/* ════════════════════════════════════════════════════════════
   ٢٤. إتمام البيع وحفظ الفاتورة
   ════════════════════════════════════════════════════════════ */
let AC = null;
function coinSound() {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const c = AC,
      t = c.currentTime;
    if (c.state == 'suspended') c.resume();
    const tone = (f, st, du, vol) => {
      [
        [1, 'square', vol],
        [2.76, 'sine', vol * 0.5],
        [5.4, 'sine', vol * 0.25]
      ].forEach(([m, ty, v]) => {
        const o = c.createOscillator(),
          g = c.createGain();
        o.type = ty;
        o.frequency.value = f * m;
        g.gain.setValueAtTime(0.0001, t + st);
        g.gain.exponentialRampToValueAtTime(v, t + st + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + st + du);
        o.connect(g);
        g.connect(c.destination);
        o.start(t + st);
        o.stop(t + st + du + 0.02);
      });
    };
    tone(987.8, 0, 0.09, 0.07);
    tone(1318.5, 0.085, 0.55, 0.08);
    tone(2637, 0.09, 0.18, 0.02);
  } catch (x) {}
}
function saleDone(no, total, ret) {
  coinSound();
  let n = $('#sdn');
  if (!n) {
    n = document.createElement('div');
    n.id = 'sdn';
    n.onclick = () => n.classList.remove('on');
    document.body.appendChild(n);
  }
  n.className = ret ? 'ret' : '';
  n.innerHTML =
    '<span class=sdi><svg viewBox="0 0 24 24" width=26 height=26 fill=none stroke=currentColor stroke-width=3 stroke-linecap=round stroke-linejoin=round>' +
    '<path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span><b>تم حفظ الفاتورة #' +
    no +
    (ret ? ' (مرتجع)' : '') +
    '</b><small>' +
    M(total) +
    ' JD</small></span>';
  void n.offsetWidth;
  n.classList.add('on');
  clearTimeout(saleDone.h);
  saleDone.h = setTimeout(() => n.classList.remove('on'), 2600);
}
async function saveInv(o) {
  try {
    const d = await claude.use('downloads');
    if (!d) return toast('الحفظ غير متاح هنا');
    await d.save({
      filename: 'invoice-' + o.no + '.html',
      data: new Blob(
        [
          '<!DOCTYPE html><html dir=rtl lang=ar><meta charset=utf-8><title>فاتورة ' +
            o.no +
            '</title><body style="font-family:Tahoma,Arial;max-width:80mm;margin:auto" onload="print()">' +
            I18N.html(rcHtml(o)) +
            '</body></html>'
        ],
        { type: 'text/html' }
      )
    });
  } catch (x) {
    toast('لم يتم الحفظ');
  }
}

/* ════════════════════════════════════════════════════════════
   ٢٥. نموذج المادة: الأكواد والبطاقات
   ════════════════════════════════════════════════════════════ */
const pm = i => (typeof i.pay == 'string' ? { [i.pay]: i.total } : i.pay || {}),
  pl = i =>
    Object.entries(pm(i))
      .filter(v => v[1])
      .map(([k, v]) => PAY[k] + ' ' + M(v))
      .join(' + ') || '—';
const cur = () =>
  V.cart.length
    ? {
        no: V.ret ? retNo() : nextNo(),
        ts: Date.now(),
        lines: dl(),
        disc: Math.round((gross() - tot()) * CP) / CP,
        total: tot(),
        pay: {},
        ret: V.ret,
        cust: ''
      }
    : V.last && D.invs[V.last];
function tgOf(l) {
  const t = (D.items[l.id] || {}).tag;
  return t || l.tg || '';
}
const tgb = l => (tgOf(l) ? `<b class=tgb>#${e(tgOf(l))}</b> ` : '');
let _at = 0;
function autoTag() {
  if (_at) return;
  const L = Object.entries(D.items).filter(([, i]) => i && i.name && !i.tag);
  if (!L.length) return;
  _at = 1;
  const q = V.quiet;
  V.quiet = true;
  try {
    let T = tagMax() + 1;
    L.sort((a, b) => String(a[1].name).localeCompare(String(b[1].name), 'ar')).forEach(([id, i]) =>
      put('items', id, { ...i, tag: T++ })
    );
  } finally {
    V.quiet = q;
    _at = 0;
  }
}
const tagMax = () =>
    Object.values(D.items).reduce((m, i) => {
      const t = parseInt(i.tag);
      return t > m ? t : m;
    }, 1000),
  nextTag = () => tagMax() + 1;
function cmpCode(a, b) {
  const x = String(a[1].code || '').trim(),
    y = String(b[1].code || '').trim();
  if (!x !== !y) return x ? -1 : 1;
  return x.localeCompare(y, 'en', { numeric: true, sensitivity: 'base' }) || (+a[1].tag || 0) - (+b[1].tag || 0);
}
function lastCode(cat) {
  let best = null,
    bn = -1,
    bl = 3,
    pf = '';
  for (const i of Object.values(D.items)) {
    if ((i.cat || '') != (cat || '')) continue;
    const m = /^([A-Za-z]+)(\d+)/.exec(String(i.code || '').trim());
    if (!m) continue;
    const n = +m[2];
    if (n > bn) {
      bn = n;
      best = String(i.code).trim();
      bl = m[2].length;
      pf = m[1].toUpperCase();
    }
  }
  if (!best) {
    const c = D.cats[cat];
    return { last: '', next: c && c.code ? c.code + '001' : '' };
  }
  return { last: best, next: pf + String(bn + 1).padStart(bl, '0') };
}
function codeHint(cat) {
  if (!cat) return '';
  const r = lastCode(cat);
  return r.last
    ? ' — آخر كود بالصنف: ' + r.last + ' ← الرقم الجاي: ' + r.next
    : r.next
      ? ' — أول كود بالصنف: ' + r.next
      : '';
}
function itemForm(id, pc) {
  const i = id ? D.items[id] : pc && D.cats[pc] ? { cat: pc } : {};
  ask(
    id ? 'تعديل مادة' : 'مادة جديدة' + (pc && D.cats[pc] ? ' — ' + D.cats[pc].name : ''),
    [
      ['tag', 'رمز البطاقة (تلقائي)', 'ro', i.tag || nextTag()],
      ['name', 'الاسم', 'text', i.name],
      ['code', 'الباركود (اختياري)' + codeHint(i.cat), 'text', i.code],
      [
        'cat',
        'الصنف',
        'sel',
        i.cat || '',
        Object.entries(D.cats).map(([id, c]) => [id, { name: c.name + (c.code ? ' [' + c.code + ']' : '') }])
      ],
      ['price', 'سعر البيع (' + CUR + ')', 'number', i.price || 0],
      ['min', 'حد التنبيه', 'number', i.min == null ? 3 : i.min]
    ],
    o => {
      if (!o.name) return toast('اكتب الاسم');
      o.tag = i.tag || nextTag();
      put('items', id || uid(), { cost: 0, qty: 0, ...i, ...o });
    }
  );
}

/* ════════════════════════════════════════════════════════════
   ٢٦. الفواتير المعلّقة والبحث بشاشة البيع
   ════════════════════════════════════════════════════════════ */
const holdsHtml = () => {
  const h = Object.entries(D.holds).sort((a, b) => a[1].ts - b[1].ts);
  return h.length
    ? `<div class=chips>${h
        .map(
          ([id, x], i) =>
            `<span><button data-a=resume data-id=${id}>⏸ ${i + 1} · ${new Date(x.ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })} · ${M(x.cart.reduce((s, l) => s + l.p * l.q, 0))}` +
            `</button><button data-a=delhold data-id=${id}>×</button></span>`
        )
        .join('')}</div>`
    : '';
};
const spRes = q => {
  q = q.toLowerCase();
  return Object.entries(D.items)
    .map(([id, i]) => [
      id,
      i,
      String(i.tag || '') == q ||
      String(i.code || '')
        .toLowerCase()
        .includes(q) ||
      String(i.tag || '').includes(q)
        ? 0
        : String(i.name || '')
              .toLowerCase()
              .includes(q)
          ? 1
          : 2
    ])
    .filter(x => x[2] < 2)
    .sort(
      q
        ? (a, b) => a[2] - b[2] || String(a[1].code || '').localeCompare(String(b[1].code || ''))
        : (a, b) => String(a[1].name).localeCompare(String(b[1].name), 'ar')
    )
    .slice(0, 200);
};
function posList() {
  const q = V.q.trim();
  if (!q && !V.sa)
    return '<div class=hint0>ابحث باسم المادة أو اكتب جزءاً من الكود لتظهر المواد — أو اضغط F4 لعرض الكل</div>';
  const r = spRes(q);
  V.si = Math.max(0, Math.min(V.si || 0, r.length - 1));
  return (
    `<div class=shd><b>نتائج البحث (${r.length})</b><button data-a=closesp>إغلاق ×</button></div>` +
    (r
      .map(
        ([id, i], n) =>
          `<button class="frow irow${n == V.si ? ' act' : ''}" data-n=${n} data-a=addq data-id=${id}><span class=lt>${e(lt(i))}` +
          `</span><span class=ftx><b>${e(i.name)}</b><small>${i.tag ? '#' + e(i.tag) + ' · ' : ''}${i.code ? e(i.code) + ' · ' : ''}الكمية: <u class="${(i.qty || 0) <= (i.min || 0) ? 'bad' : ''}">${N(i.qty)}` +
          `</u></small></span><b class=ip>${M(i.price)}</b></button>`
      )
      .join('') || '<p class=mut style="text-align:center">لا توجد نتائج</p>')
  );
}
function sp() {
  $('#sp').style.display = 'none';
  const pt = $('#pt');
  if (!pt || V.tab != 'pos') return;
  pt.innerHTML = posList();
  const qa = $('.qa');
  if (qa) qa.style.display = V.q.trim() || V.sa ? 'none' : '';
  const ac = pt.querySelector('.act');
  if (ac) ac.scrollIntoView({ block: 'nearest' });
}

/* ════════════════════════════════════════════════════════════
   ٢٧. المشتريات
   ════════════════════════════════════════════════════════════ */
const tdy = () => {
    const d = new Date();
    return (
      d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
    );
  },
  dt = t => new Date(t).toLocaleDateString('en-GB'),
  pTot = () => V.pc.reduce((t, l) => t + l.p * l.q, 0),
  pNo = () => Math.max(0, ...Object.values(D.purchases).map(p => p.no)) + 1;
V.idt = tdy();
V.idt2 = tdy();
V.rg = false;
V.pc = [];
V.pd = tdy();
V.ps = '';
V.pq = '';
V.pv = null;
V.pn = false;
V.plq = '';
V.pp = {};
const pIds = () => {
  const x = new Set();
  Object.values(D.purchases).forEach(p => (p.lines || []).forEach(l => l.id && x.add(l.id)));
  return x;
};
const itMoves = id => {
  const it = D.items[id] || {},
    E = [],
    mine = l => l.id == id || (l.id == null && l.n == it.name);
  for (const i of Object.values(D.invs)) for (const l of i.lines || []) if (mine(l)) E.push(i.ret ? l.q : -l.q);
  for (const p of Object.values(D.purchases)) for (const l of p.lines || []) if (mine(l)) E.push(l.q);
  return E.reduce((a, b) => a + b, 0);
};
const stockOpen = id => (D.items[id]?.qty || 0) - itMoves(id);
function fixCosts(ids) {
  let n = 0;
  const q = V.quiet;
  V.quiet = true;
  try {
    for (const [k, i] of Object.entries(D.invs)) {
      let ch = false;
      const L = (i.lines || []).map(l => {
        const it = D.items[l.id];
        if (it && (!ids || ids.has(l.id)) && !(l.c > 0) && it.cost > 0) {
          ch = true;
          n++;
          return { ...l, c: it.cost };
        }
        return l;
      });
      if (ch) put('invs', k, { ...i, lines: L });
    }
  } finally {
    V.quiet = q;
  }
  return n;
}
function reconPur(L, cov) {
  const q = V.quiet;
  V.quiet = true;
  const ids = new Set();
  try {
    L.forEach(l => {
      const it = D.items[l.id];
      if (!it) return;
      const add = l.q - (cov[l.id] || 0),
        cost = l.p > 0 ? l.p : it.cost || 0;
      put('items', l.id, { ...it, qty: (it.qty || 0) + add, cost });
      ids.add(l.id);
    });
  } finally {
    V.quiet = q;
  }
  const fixed = fixCosts(ids);
  return { fixed, neg: [...ids].filter(id => (D.items[id].qty || 0) < -1e-9).map(id => D.items[id].name) };
}
const restock = () => {
  const n = Date.now(),
    from = n - 30 * 864e5,
    sold = {};
  for (const i of Object.values(D.invs)) {
    if (i.ts < from) continue;
    const g = i.ret ? -1 : 1;
    for (const l of i.lines || []) if (l.id) sold[l.id] = (sold[l.id] || 0) + g * l.q;
  }
  return Object.entries(D.items)
    .map(([id, i]) => {
      const s = Math.max(0, sold[id] || 0),
        r = s / 30,
        q = i.qty || 0,
        d = r > 0 ? q / r : Infinity,
        low = (i.min > 0 && q <= i.min) || (r > 0 && d <= 14) || (q <= 0 && s > 0);
      return { id, i, s, q, d, sug: Math.max(1, Math.ceil(r * 30 - Math.max(q, 0))), low };
    })
    .filter(x => x.low)
    .sort((a, b) => a.d - b.d);
};
const pRest = () => {
  const L = restock();
  if (!L.length) return '';
  return (
    `<div class="card pwn" style="border-color:#d97706;background:color-mix(in srgb,#d97706 7%,var(--card))">` +
    `<b>📦 ${L.length} مادة قاربت على النفاد — اقتراح إعادة الطلب</b><p class=mut style="margin:4px 0">الكمية المقترحة تكفي 30 يوماً حسب معدل بيعك آخر 30 يوماً.</p>` +
    `<div class=ptw><table class=ptb><thead><tr><th>رمز البطاقة</th><th>المادة</th><th>المخزون</th>` +
    `<th>مباع (30 يوم)</th><th>يكفي لـ</th><th>المقترح</th></tr></thead><tbody>${L.slice(0, 40)
      .map(
        x =>
          `<tr><td>${x.i.tag ? '#' + e(x.i.tag) : ''}</td><td class=nm>${e(x.i.name)}</td><td class="${x.q <= 0 ? 'bad' : ''}">${N(x.q)}` +
          `</td><td>${N(x.s)}</td><td>${x.d == Infinity ? '—' : x.q <= 0 ? 'نفد' : Math.floor(x.d) + ' يوم'}</td><td>` +
          `<b>${N(x.sug)}</b></td></tr>`
      )
      .join('')}</tbody>` +
    `</table></div><div class=btns><button class=pri data-a=prest>إنشاء فاتورة مشتريات بالكميات المقترحة</button>` +
    `</div></div>`
  );
};
const pPend = () => {
  const x = pIds();
  return Object.entries(D.items)
    .filter(([id, i]) => !x.has(id) && ((i.qty || 0) <= 0 || !(i.cost > 0)))
    .sort((a, b) => (a[1].tag || 0) - (b[1].tag || 0));
};
const pGrid = () => {
  const q = V.pq.trim().toLowerCase(),
    pe = new Set(pPend().map(x => x[0])),
    LN = {};
  V.pc.forEach(l => (LN[l.id] = l));
  const r = Object.entries(D.items)
    .filter(([, i]) => !q || (i.name + ' ' + (i.code || '') + ' ' + (i.tag || '')).toLowerCase().includes(q))
    .sort((a, b) => pe.has(b[0]) - pe.has(a[0]) || (a[1].tag || 0) - (b[1].tag || 0));
  if (!r.length) return '<p class=mut>لا توجد مواد — عرّفها من تبويب المواد وستظهر هنا تلقائياً</p>';
  return (
    `<div class=ptw><table class=ptb><thead><tr><th>رمز البطاقة</th><th>المادة</th><th>الصنف</th>` +
    `<th>المخزون</th><th>الكمية</th><th>سعر التكلفة</th><th>الإجمالي</th><th>الحالة</th></tr></thead>` +
    `<tbody>${r
      .slice(0, 400)
      .map(([id, i]) => {
        const l = LN[id];
        return (
          `<tr data-id=${id} class="${pe.has(id) ? 'pw' : ''}${l ? ' on' : ''}"><td>${i.tag ? '#' + e(i.tag) : ''}</td>` +
          `<td class=nm>${e(i.name)}</td><td>${e((D.cats[i.cat] || {}).name || '')}</td><td>${N(i.qty)}</td>` +
          `<td><input class=pqi data-f=q inputmode=decimal autocomplete=off placeholder=0 value="${l ? l.q : ''}">` +
          `</td><td><input class=pqi data-f=p inputmode=decimal autocomplete=off placeholder="${i.cost > 0 ? M(i.cost) : '0.000'}" value="${l ? l.p : V.pp[id] != null ? e(V.pp[id]) : ''}">` +
          `</td><td class=tt>${l ? M(l.q * l.p) : ''}</td><td class=st>${pStat(id, !!l, pe.has(id))}</td></tr>`
        );
      })
      .join('')}</tbody>` +
    `</table></div>${r.length > 400 ? '<p class=mut>يظهر أول 400 — استخدم البحث</p>' : ''}`
  );
};
const pStat = (id, on, pend) =>
  on ? '<span class=okb>✓ في الفاتورة</span>' : pend ? '<span class=wb>⚠ لم تُنزَّل كمية/تكلفة</span>' : '';
document.addEventListener('input', ev => {
  const t = ev.target;
  if (!t.classList || !t.classList.contains('pqi')) return;
  const tr = t.closest('tr'),
    id = tr.dataset.id,
    it = D.items[id];
  if (!it) return;
  const qv = iNum(tr.querySelector('[data-f=q]').value),
    pr = tr.querySelector('[data-f=p]').value,
    pv = iNum(pr);
  V.pp[id] = pr;
  const li = V.pc.findIndex(l => l.id == id);
  if (qv > 0) {
    const p = pv >= 0 ? pv : it.cost || 0;
    if (li < 0) V.pc.push({ id, tg: it.tag, n: it.name, q: qv, p });
    else {
      V.pc[li].q = qv;
      V.pc[li].p = p;
    }
  } else if (li >= 0) V.pc.splice(li, 1);
  const l = V.pc.find(x => x.id == id);
  tr.classList.toggle('on', !!l);
  tr.querySelector('.tt').textContent = l ? M(l.q * l.p) : '';
  tr.querySelector('.st').innerHTML = pStat(id, !!l, tr.classList.contains('pw'));
  const a = $('#ptt'),
    b = $('#pcn');
  if (a) a.textContent = M(pTot()) + ' ' + CUR;
  if (b) b.textContent = V.pc.length;
});
document.addEventListener(
  'keydown',
  ev => {
    const t = ev.target;
    if (!t.classList || !t.classList.contains('pqi')) return;
    const k = ev.key;
    if (k != 'Enter' && k != 'ArrowDown' && k != 'ArrowUp') return;
    ev.preventDefault();
    ev.stopImmediatePropagation();
    const f = t.dataset.f,
      tr = t.closest('tr');
    let n;
    if (k == 'Enter' && f == 'q') n = tr.querySelector('[data-f=p]');
    else {
      const rows = [...document.querySelectorAll('#pg tbody tr')],
        i = rows.indexOf(tr),
        r = rows[k == 'ArrowUp' ? i - 1 : i + 1];
      n = r && r.querySelector('[data-f=' + (k == 'Enter' ? 'q' : f) + ']');
      if (!n && k == 'Enter') n = $('#pq');
    }
    if (n) {
      n.focus();
    }
  },
  true
);
document.addEventListener('focusin', ev => {
  const t = ev.target;
  if (t.classList && t.classList.contains('pqi')) setTimeout(() => t.select && t.select(), 0);
});
const pWarn = btn => {
  const L = pPend();
  if (!L.length) return '';
  return (
    `<div class="card pwn"><b>⚠ ${L.length} ${L.length == 1 ? 'مادة جديدة' : 'مواد جديدة'} لم تُنزَّل ${L.length == 1 ? 'لها' : 'لها'} كمية وتكلفة</b>` +
    `<p>${L.slice(0, 14)
      .map(([, i]) => `<span class=chip>${i.tag ? '#' + e(i.tag) + ' ' : ''}${e(i.name)}</span>`)
      .join('')}${L.length > 14 ? '<span class=mut> … و' + (L.length - 14) + ' أخرى</span>' : ''}` +
    `</p><div class=btns><button class=pri data-a=ppend>${btn}</button></div></div>`
  );
};
const pMulti = () => {
  const m = {};
  for (const [pid, p] of Object.entries(D.purchases))
    for (const l of p.lines || []) {
      const k = l.id || 'n:' + l.n;
      (m[k] = m[k] || { id: l.id, n: l.n, tg: tgOf(l), L: [] }).L.push({
        pid,
        no: p.no,
        ts: p.ts,
        sup: p.sup || '',
        q: +l.q || 0,
        p: +l.p || 0
      });
    }
  const q = (V.plq || '').trim().toLowerCase();
  return Object.values(m)
    .filter(x => new Set(x.L.map(y => y.pid)).size > 1 && (!q || (x.n + ' ' + (x.tg || '')).toLowerCase().includes(q)))
    .map(x => {
      x.L.sort((a, b) => a.ts - b.ts || a.no - b.no);
      x.n = x.id && D.items[x.id] ? D.items[x.id].name : x.n;
      return x;
    })
    .sort((a, b) => b.L.length - a.L.length || (+a.tg || 0) - (+b.tg || 0));
};
const pMultiHtml = () => {
  const R = pMulti();
  if (!R.length) return '<p class=mut>ما في ولا مادة انشرت بأكثر من فاتورة.</p>';
  return (
    `<p class=mut style="margin:6px 0">كل مادة موجودة بأكثر من فاتورة مشتريات، ومعها الفواتير. اكبس رقم الفاتورة لتفتحها. السطر الأحمر يعني نفس الكمية ونفس السعر بأكثر من فاتورة — راجعه.</p>` +
    `<div class=ptw><table class=ptb><thead><tr><th>رمز البطاقة</th><th>المادة</th><th>عدد الفواتير</th>` +
    `<th>مجموع الكمية</th><th>المخزون الحالي</th><th>الفواتير (التاريخ · الكمية × السعر)</th></tr>` +
    `</thead><tbody>${R.map(x => {
      const sim = x.L.some((a, i) => x.L.some((b, j) => j > i && a.q == b.q && a.p == b.p));
      return (
        `<tr class="${sim ? 'pw' : ''}"><td>${x.tg ? '#' + e(x.tg) : ''}</td><td class=nm>${e(x.n)}</td><td>${new Set(x.L.map(y => y.pid)).size}</td>` +
        `<td>${N(x.L.reduce((t, y) => t + y.q, 0))}</td><td>${x.id && D.items[x.id] ? N(D.items[x.id].qty || 0) : '—'}</td>` +
        `<td style="white-space:normal">${x.L.map(
          y =>
            `<button class=lnk data-a=pvi data-id=${y.pid}>#${y.no}</button> <small>${dt(y.ts)} · ${N(y.q)} × ${M(y.p)}` +
            `${y.sup ? ' · ' + e(y.sup) : ''}</small>`
        ).join('<br>')}</td>` +
        `</tr>`
      );
    }).join('')}</tbody>` +
    `</table></div>`
  );
};
function pEditSave() {
  const id = V.pedit,
    old = D.purchases[id];
  if (!old) {
    V.pedit = null;
    V.pn = false;
    return render(true);
  }
  const z = V.pc.find(l => !(l.q > 0));
  if (z) return toast('حدّد كمية للمادة: ' + z.n);
  if (!V.pc.length) return toast('الفاتورة فارغة — إذا بدك تلغيها استعمل حذف الفاتورة');
  const ts = new Date(V.pd + 'T12:00:00').getTime();
  if (!V.pd || isNaN(ts)) return toast('اختر تاريخ الفاتورة');
  const extra = (old.lines || []).filter(l => !l.id || !D.items[l.id]),
    L = V.pc.map(l => ({ id: l.id, tg: l.tg, n: l.n, q: +l.q, p: +l.p })),
    oq = {},
    nq = {};
  (old.lines || []).forEach(l => {
    if (l.id) oq[l.id] = (oq[l.id] || 0) + (+l.q || 0);
  });
  L.forEach(l => (nq[l.id] = (nq[l.id] || 0) + l.q));
  const all = [...L, ...extra],
    tot = Math.round(all.reduce((t, x) => t + (+x.q || 0) * (+x.p || 0), 0) * 1000) / 1000,
    np = { ...old, ts, sup: V.ps.trim(), lines: all, total: tot, edited: Date.now() };
  V.quiet = true;
  let ch = 0;
  try {
    put('purchases', id, np);
    for (const iid of new Set([...Object.keys(oq), ...Object.keys(nq)])) {
      const it = D.items[iid];
      if (!it) continue;
      const dq = (nq[iid] || 0) - (oq[iid] || 0);
      const last = Object.entries(D.purchases)
        .filter(([, x]) => (x.lines || []).some(y => y.id == iid))
        .sort((a, b) => b[1].ts - a[1].ts || b[1].no - a[1].no)[0];
      let cost = it.cost;
      if (last) {
        const y = last[1].lines.filter(y => y.id == iid).pop();
        if (y && y.p > 0) cost = y.p;
      }
      if (dq || cost != it.cost) {
        ch++;
        put('items', iid, { ...it, qty: (it.qty || 0) + dq, cost });
      }
    }
    const lg = (D.meta.pdlog || {}).list || [];
    put('meta', 'pdlog', {
      list: [{ at: Date.now(), by: V.staff ? V.staff.name : '', id, edit: true, before: old }, ...lg].slice(0, 30)
    });
  } finally {
    V.quiet = false;
  }
  V.pedit = null;
  V.pn = false;
  V.pc = [];
  V.pp = {};
  V.ps = '';
  V.pd = tdy();
  V.pv = id;
  toast('تم حفظ تعديل فاتورة المشتريات #' + old.no + (ch ? ' — تعدّلت ' + ch + ' مادة بالمخزون' : ''));
  render(true);
}
const pSig = p =>
    Math.round((+p.total || 0) * 1000) +
    '|' +
    (p.lines || [])
      .map(l => (l.id || l.n) + ':' + l.q + ':' + l.p)
      .sort()
      .join(','),
  pDups = () => {
    const c = {};
    Object.values(D.purchases).forEach(p => {
      const k = pSig(p);
      c[k] = (c[k] || 0) + 1;
    });
    return c;
  };
const pList = () => {
  const q = (V.plq || '').trim().toLowerCase(),
    DU = pDups();
  return (
    Object.entries(D.purchases)
      .filter(
        ([, p]) =>
          (!V.pdup || DU[pSig(p)] > 1) &&
          (!q ||
            (
              String(p.no) +
              ' ' +
              (p.sup || '') +
              ' ' +
              dt(p.ts) +
              ' ' +
              (p.lines || []).map(l => l.n + ' ' + (tgOf(l) || '')).join(' ')
            )
              .toLowerCase()
              .includes(q))
      )
      .sort((a, b) => b[1].ts - a[1].ts || b[1].no - a[1].no)
      .slice(0, 300)
      .map(
        ([id, p]) =>
          `<tr class="${DU[pSig(p)] > 1 ? 'pw' : ''}"><td>#${p.no}${DU[pSig(p)] > 1 ? ' <small class=bad title="في فاتورة ثانية بنفس المواد والكميات والمبلغ">⚠ مكررة؟</small>' : ''}</td>` +
          `<td>${dt(p.ts)}</td><td class=nm>${e(p.sup || '—')}</td><td>${(p.lines || []).length}</td><td>` +
          `<b>${M(p.total)}</b></td><td style="white-space:nowrap"><button data-a=pvi data-id=${id}>عرض</button> <button class=pri data-a=ppr data-id=${id}>طباعة</button>` +
          `</td></tr>`
      )
      .join('') || '<tr><td colspan=6 class=mut>لا توجد فواتير مشتريات</td></tr>'
  );
};
const purHtml = p => {
  const c = 'font-family:Arial,Tahoma,sans-serif;direction:ltr;text-align:left;font-size:13px;color:#000;padding:8px',
    h = 'border-bottom:2px solid #000;padding:5px;text-align:right',
    d = 'border-bottom:1px solid #999;padding:5px;text-align:right';
  return (
    `<div style="${c}"><div style="text-align:center;font-size:28px;font-weight:bold">${e(UI().co || 'GRAND')}</div>` +
    `<div style="text-align:center;font-size:15px;margin:2px 0 12px">PURCHASE INVOICE</div><div style="line-height:1.7">Invoice No: <b>${p.no}` +
    `</b><br>Date: ${dt(p.ts)}<br>${p.sup ? 'Supplier: <b>' + e(p.sup) + '</b><br>' : ''}</div><table style="width:100%;border-collapse:collapse;margin-top:8px">` +
    `<tr><td style="${h}">#</td><td style="${h}">Card</td><td style="${h};text-align:left">Item</td>` +
    `<td style="${h}">Qty</td><td style="${h}">Unit Cost</td><td style="${h}">Total</td></tr>${(p.lines || [])
      .map(
        (l, n) =>
          `<tr><td style="${d}">${n + 1}</td><td style="${d}">${tgOf(l) ? e(tgOf(l)) : ''}</td><td dir=auto style="${d};text-align:left">${e(l.n)}` +
          `</td><td style="${d}">${N(l.q)}</td><td style="${d}">${M(l.p)}</td><td style="${d}">${M(l.q * l.p)}</td>` +
          `</tr>`
      )
      .join('')}</table>` +
    `<div style="text-align:right;font-size:17px;margin-top:12px"><b>Total: ${M(p.total)} ${CUR}</b>` +
    `</div></div>`
  );
};
async function savePur(p) {
  if (!p) return;
  try {
    const d = await claude.use('downloads');
    if (!d) return toast('الحفظ غير متاح هنا');
    await d.save({
      filename: 'purchase-' + p.no + '.html',
      data: new Blob(
        [
          '<!DOCTYPE html><html dir=rtl lang=ar><meta charset=utf-8><title>فاتورة مشتريات ' +
            p.no +
            '</title><body style="font-family:Tahoma,Arial;max-width:190mm;margin:auto" onload="print()">' +
            I18N.html(purHtml(p)) +
            '</body></html>'
        ],
        { type: 'text/html' }
      )
    });
  } catch (x) {
    toast('لم يتم الحفظ');
  }
}
async function purPdfBytes(p) {
  const W = 760,
    host = document.createElement('div');
  host.style.cssText =
    'position:fixed;left:-9999px;top:0;width:' + W + 'px;background:#fff;color:#000;padding:0;box-sizing:border-box';
  host.innerHTML = purHtml(p);
  document.body.appendChild(host);
  const H = Math.max(host.scrollHeight, 60);
  let xml;
  try {
    xml = new XMLSerializer().serializeToString(host.firstElementChild);
  } finally {
    host.remove();
  }
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    W +
    '" height="' +
    H +
    '"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" style="background:#fff;width:' +
    W +
    'px">' +
    xml +
    '</div></foreignObject></svg>';
  const img = await new Promise((ok, no) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = () => no(new Error('render'));
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
  const K = 2,
    PH = Math.floor((W * 842) / 595),
    n = Math.max(1, Math.ceil(H / PH)),
    pages = [];
  for (let i = 0; i < n; i++) {
    const h = Math.min(PH, H - i * PH),
      c = document.createElement('canvas');
    c.width = W * K;
    c.height = PH * K;
    const x = c.getContext('2d');
    x.fillStyle = '#fff';
    x.fillRect(0, 0, c.width, c.height);
    x.drawImage(img, 0, i * PH, W, h, 0, 0, W * K, h * K);
    const u = atob(c.toDataURL('image/jpeg', 0.92).split(',')[1]),
      b = new Uint8Array(u.length);
    for (let j = 0; j < u.length; j++) b[j] = u.charCodeAt(j);
    pages.push({ b, w: c.width, h: c.height });
  }
  const te = new TextEncoder(),
    parts = [],
    off = [];
  let len = 0;
  const add = x => {
      const a = typeof x == 'string' ? te.encode(x) : x;
      parts.push(a);
      len += a.length;
    },
    obj = (id, body) => {
      off[id] = len;
      add(id + ' 0 obj\n');
      add(body);
      add('\nendobj\n');
    };
  add('%PDF-1.4\n');
  const kids = pages.map((_, i) => 3 + i * 3 + ' 0 R').join(' ');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Kids [' + kids + '] /Count ' + n + ' >>');
  pages.forEach((g, i) => {
    const pi = 3 + i * 3,
      ci = pi + 1,
      ii = pi + 2,
      cs = 'q 595 0 0 842 0 0 cm /Im0 Do Q';
    obj(
      pi,
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents ' +
        ci +
        ' 0 R /Resources << /XObject << /Im0 ' +
        ii +
        ' 0 R >> >> >>'
    );
    obj(ci, '<< /Length ' + cs.length + ' >>\nstream\n' + cs + '\nendstream');
    off[ii] = len;
    add(
      ii +
        ' 0 obj\n<< /Type /XObject /Subtype /Image /Width ' +
        g.w +
        ' /Height ' +
        g.h +
        ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' +
        g.b.length +
        ' >>\nstream\n'
    );
    add(g.b);
    add('\nendstream\nendobj\n');
  });
  const tot = 3 + n * 3,
    xr = len;
  add('xref\n0 ' + tot + '\n0000000000 65535 f \n');
  for (let i = 1; i < tot; i++) add(String(off[i]).padStart(10, '0') + ' 00000 n \n');
  add('trailer\n<< /Size ' + tot + ' /Root 1 0 R >>\nstartxref\n' + xr + '\n%%EOF');
  const out = new Uint8Array(len);
  let o = 0;
  parts.forEach(a => {
    out.set(a, o);
    o += a.length;
  });
  return out;
}
async function pdfPur(p) {
  if (!p) return;
  try {
    toast('جاري تجهيز ملف PDF…');
    const b = await purPdfBytes(p),
      d = await claude.use('downloads');
    if (!d) return toast('الحفظ غير متاح هنا');
    await d.save({ filename: 'purchase-' + p.no + '.pdf', data: new Blob([b], { type: 'application/pdf' }) });
  } catch (x) {
    toast('تعذر إنشاء PDF');
  }
}
function printPur(p) {
  if (!p) return;
  if (window.LOCAL) return savePur(p);
  const r = $('#rc');
  r.innerHTML = purHtml(p);
  r.classList.add('wide');
  I18N.now();
  try {
    winPrint();
  } catch (x) {
    toast('تعذرت الطباعة');
  } finally {
    r.classList.remove('wide');
  }
}
function buy() {
  if (V.pv && D.purchases[V.pv]) {
    const p = D.purchases[V.pv];
    return (
      `<div class=card><div class=btns style="margin:0 0 8px"><button data-a=pback>← رجوع</button>` +
      `<button class=pri data-a=ppr data-id=${V.pv}>طباعة الفاتورة</button><button data-a=ppdf data-id=${V.pv}>تصدير PDF</button>` +
      `</div><h3>فاتورة مشتريات #${p.no}</h3><p>${dt(p.ts)}${p.sup ? ' · ' + e(p.sup) : ''}</p>${pDups()[pSig(p)] > 1 ? '<p class=bad><b>⚠ في فاتورة مشتريات ثانية بنفس المواد والكميات والمبلغ — غالباً مكررة.</b></p>' : ''}<div class=ptw>` +
      `<table class=ptb><thead><tr><th>رمز البطاقة</th><th>المادة</th><th>الكمية</th><th>التكلفة</th>` +
      `<th>الإجمالي</th><th></th></tr></thead><tbody>${(p.lines || [])
        .map(
          (l, li) =>
            `<tr><td>${tgOf(l) ? '#' + e(tgOf(l)) : ''}</td><td class=nm>${e(l.n)}</td><td>${N(l.q)}</td><td>${M(l.p)}</td>` +
            `<td>${M(l.q * l.p)}</td><td><button class=bad data-a=purldel data-id=${V.pv} data-i=${li}>حذف المادة</button>` +
            `</td></tr>`
        )
        .join('')}</tbody>` +
      `</table></div><div class=tot><span>المجموع</span><b>${M(p.total)} ${CUR}</b></div><div class=btns>` +
      `<button class=pri data-a=puredit data-id=${V.pv}>✏️ تعديل الفاتورة</button><button class=bad data-a=purdel data-id=${V.pv}>🗑 حذف فاتورة المشتريات</button>` +
      `</div></div>`
    );
  }
  if (!V.pn)
    return (
      `<div class=card><div class=btns style="margin:0"><button class=pri data-a=pnewi>＋ إنشاء فاتورة مشتريات جديدة</button>` +
      `<button data-a=ptpl>⬇ نموذج Excel</button><button data-a=pimp>⬆ استيراد من Excel</button><button data-a=pexp>⬇ تصدير المشتريات Excel</button>` +
      `<button data-a=pfix>🔧 تحديث تكاليف المبيعات السابقة</button></div></div>${pWarn('إنشاء فاتورة بهذه المواد')}${pRest()}` +
      `<div class=card><h3>فواتير المشتريات السابقة (${Object.keys(D.purchases).length})</h3>${(() => {
        const DU = pDups(),
          n = Object.values(D.purchases).filter(p => DU[pSig(p)] > 1).length,
          m = pMulti().length;
        return (
          `<div class=btns>${n ? `<button class="${V.pdup ? 'on' : 'bad'}" data-a=pdupt>${V.pdup ? '✓ عرض الكل' : '⚠ في ' + n + ' فواتير مشكوك إنها مكررة — اعرضها'}</button>` : ''}<button class="${V.pmul ? 'on' : ''}" data-a=pmult>${V.pmul ? '✓ إخفاء قائمة المواد المكررة' : '📋 مواد انشرت أكثر من مرة (' + m + ')'}` +
          `</button>${V.pmul && m ? '<button data-a=pmulx>⬇ Excel</button>' : ''}</div>`
        );
      })()}${V.pmul ? pMultiHtml() : ''}` +
      `<div class=sb><span class=sbi><svg viewBox="0 0 24 24" width="22" height="22" fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>` +
      `<circle cx=11 cy=11 r=7 /><path d="M20 20l-3.6-3.6"/></svg></span><input id=plq placeholder="ابحث برقم الفاتورة أو المورد أو التاريخ أو مادة" value="${e(V.plq || '')}">` +
      `</div><div class=ptw><table class=ptb><thead><tr><th>رقم</th><th>التاريخ</th><th>المورد</th>` +
      `<th>عدد المواد</th><th>الإجمالي</th><th></th></tr></thead><tbody id=pll>${pList()}</tbody>` +
      `</table></div></div>`
    );
  return (
    `${V.pedit && D.purchases[V.pedit] ? '<div class="card pwn" style="border-color:var(--pri)"><b>✏️ تعديل فاتورة مشتريات #' + D.purchases[V.pedit].no + '</b> — عدّل الكميات والأسعار أو ضيف مواد، وبعدين احفظ. الكميات بالمخزون بتتعدل بالفرق بس.</div>' : ''}<div class="card top">` +
    `<div><small>رقم الفاتورة</small><b>#${V.pedit && D.purchases[V.pedit] ? D.purchases[V.pedit].no : pNo()}</b>` +
    `</div><div><small>تاريخ الفاتورة (يمكن اختيار أي تاريخ)</small><input id=pd type=date value="${e(V.pd)}">` +
    `</div></div>
<div class=card><input id=ps placeholder="اسم المورد (اختياري)" value="${e(V.ps)}">` +
    `</div>${V.pedit ? '' : pWarn('الانتقال للمواد الجديدة')}
<div class=card><h3>المواد — اكتب الكمية والتكلفة مباشرة (Enter للتالي، ↑↓ للتنقل)</h3>` +
    `<div class=sb><span class=sbi><svg viewBox="0 0 24 24" width="22" height="22" fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>` +
    `<circle cx=11 cy=11 r=7 /><path d="M20 20l-3.6-3.6"/></svg></span><input id=pq placeholder="ابحث باسم المادة أو رمز البطاقة أو الباركود" value="${e(V.pq)}">` +
    `<button class=sbx data-a=clrsb data-for=pq title="مسح البحث" tabindex=-1>×</button></div><div id=pg>${pGrid()}` +
    `</div></div>
<div class=card style="position:sticky;bottom:0;z-index:3;box-shadow:0 -4px 14px #0002">` +
    `<div class=tot><span>المجموع الكامل (<b id=pcn>${V.pc.length}</b> بند)</span><b id=ptt>${M(pTot())} ${CUR}` +
    `</b></div><div class=btns><button class=pri data-a=psave>${V.pedit ? 'حفظ التعديل' : 'حفظ الفاتورة'}</button>` +
    `<button data-a=pcancel>${V.pedit ? 'إلغاء التعديل' : 'إلغاء'}</button></div></div>`
  );
}

/* ════════════════════════════════════════════════════════════
   ٢٨. استيراد المواد من Excel
   ════════════════════════════════════════════════════════════ */
const XH = {
  name: ['الاسم', 'اسم المادة', 'المادة', 'name'],
  code: ['الباركود', 'الكود', 'باركود', 'barcode', 'code'],
  ccode: ['كود الصنف (إجباري)', 'category code (required)', 'كود الصنف', 'رمز الصنف', 'category code', 'cat code'],
  cat: ['الصنف', 'اسم الصنف', 'القسم', 'category'],
  price: ['سعر البيع', 'sale price', 'السعر', 'price'],
  min: ['حد التنبيه', 'alert level', 'الحد الأدنى', 'min']
};
const catCodes = () =>
  Object.values(D.cats)
    .filter(c => String(c.code || '').trim())
    .sort((x, y) => (String(x.code).toUpperCase() < String(y.code).toUpperCase() ? -1 : 1));
const noCats = () => {
  if (catCodes().length) return false;
  toast('عرّف الأصناف وأكوادها في شاشة المواد أولاً، ثم استورد المواد');
  return true;
};
function xParse(rows) {
  rows = rows.filter(r => r.some(c => String(c).trim() !== ''));
  if (!rows.length) return { err: 'الملف فارغ' };
  const hd = rows[0].map(c => String(c).trim().toLowerCase()),
    ix = {};
  for (const k in XH) {
    const j = hd.findIndex(h => XH[k].some(n => n.toLowerCase() == h));
    if (j >= 0) ix[k] = j;
  }
  let body = rows;
  if (ix.name !== undefined) body = rows.slice(1);
  else {
    ix.name = 0;
    ix.code = 1;
    ix.ccode = 2;
    ix.price = 3;
    ix.min = 4;
  }
  const out = [],
    off = body === rows ? 1 : 2;
  body.forEach((r, n) => {
    const g = k => (ix[k] === undefined ? '' : String(r[ix[k]] == null ? '' : r[ix[k]]).trim()),
      name = g('name');
    if (!name) return;
    const pr = parseFloat(g('price').replace(/,/g, '')),
      mn = parseFloat(g('min'));
    out.push({
      row: n + off,
      name,
      code: g('code'),
      ccode: g('ccode') || g('cat'),
      price: isNaN(pr) ? null : pr,
      min: isNaN(mn) ? null : mn
    });
  });
  return { rows: out };
}
const xFind = r =>
  Object.entries(D.items).find(([, i]) => r.code && i.code && String(i.code) == r.code) ||
  Object.entries(D.items).find(([, i]) => i.name.trim() == r.name);
function xDo(rows) {
  const r = xParse(rows);
  if (r.err || !r.rows.length) return toast(r.err || 'لا توجد مواد صالحة بالملف');
  const cid = {};
  Object.entries(D.cats).forEach(([id, c]) => {
    if (String(c.code || '').trim()) cid[String(c.code).trim().toUpperCase()] = id;
  });
  const R = [],
    bad = [];
  for (const x of r.rows) {
    const k = String(x.ccode || '').toUpperCase();
    const why = !x.ccode ? 'بدون كود صنف' : !cid[k] ? 'الكود ' + k + ' غير معرّف' : '';
    if (why) bad.push(x.row + ' (' + why + ')');
    else {
      x.cat = cid[k];
      R.push(x);
    }
  }
  if (!R.length)
    return toast(
      'لم يتم استيراد أي مادة — كود الصنف إجباري ويجب أن يكون من الأكواد المعرّفة في شاشة المواد (' +
        Object.keys(cid).join(' ، ') +
        '). ' +
        bad.slice(0, 4).join('، ')
    );
  let up = 0;
  R.forEach(x => {
    if (xFind(x)) up++;
  });
  ask(
    'استيراد المواد — ' +
      R.length +
      ' سطر: ' +
      (R.length - up) +
      ' جديد، ' +
      up +
      ' تحديث' +
      (bad.length
        ? ' | سيتم رفض ' +
          bad.length +
          ' سطر (كود الصنف إجباري): سطر ' +
          bad.slice(0, 12).join('، ') +
          (bad.length > 12 ? '…' : '')
        : ''),
    [],
    () => {
      V.quiet = true;
      try {
        let T = tagMax() + 1;
        for (const x of R) {
          const cat = x.cat,
            f = xFind(x);
          if (f) {
            const [id, i] = f;
            put('items', id, {
              ...i,
              tag: i.tag || T++,
              name: x.name,
              code: x.code || i.code || '',
              cat,
              price: x.price == null ? i.price : x.price,
              min: x.min == null ? i.min : x.min
            });
          } else
            put('items', uid(), {
              tag: T++,
              name: x.name,
              code: x.code,
              cat,
              price: x.price == null ? 0 : x.price,
              min: x.min == null ? 3 : x.min,
              cost: 0,
              qty: 0
            });
        }
      } finally {
        V.quiet = false;
      }
      toast('تم استيراد ' + R.length + ' مادة' + (bad.length ? ' — مرفوض: ' + bad.length : ''));
      render(true);
    }
  );
}
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.id != 'xf' || !t.files[0]) return;
  const f = t.files[0];
  if (typeof XLSX == 'undefined') {
    t.value = '';
    return toast('تعذر تحميل مكتبة Excel — تحقق من الإنترنت');
  }
  const rd = new FileReader();
  rd.onload = async () => {
    try {
      const wb = await XLSX.read(rd.result, { type: 'array' }),
        ws = wb.Sheets[wb.SheetNames[0]];
      xDo(XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' }));
    } catch (x) {
      toast('تعذر قراءة الملف');
    }
    t.value = '';
  };
  rd.readAsArrayBuffer(f);
});

/* ════════════════════════════════════════════════════════════
   ٢٩. قارئ الباركود بالكاميرا
   ════════════════════════════════════════════════════════════ */
const scLoadZX = () =>
  window.ZXing
    ? Promise.resolve()
    : new Promise((ok, no) => {
        const x = document.createElement('script');
        x.src = window.LOCAL ? '/zxing.js' : 'https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js';
        if (!window.LOCAL) {
          x.integrity = 'sha384-BzBxP10ZE72aitqj5UMmUsbKFliP/DZqA8Wq+BNNhlIJDGoEd1tpkMYXOg9+n6sB';
          x.crossOrigin = 'anonymous';
        }
        x.onload = () => (window.ZXing ? ok() : no());
        x.onerror = no;
        document.head.appendChild(x);
      });
function zxDec(cv) {
  const Z = window.ZXing;
  if (!Z) return null;
  try {
    if (!window.__zr) {
      const h = new Map();
      h.set(Z.DecodeHintType.POSSIBLE_FORMATS, [
        Z.BarcodeFormat.CODE_128,
        Z.BarcodeFormat.EAN_13,
        Z.BarcodeFormat.EAN_8,
        Z.BarcodeFormat.UPC_A,
        Z.BarcodeFormat.CODE_39,
        Z.BarcodeFormat.QR_CODE
      ]);
      h.set(Z.DecodeHintType.TRY_HARDER, true);
      window.__zr = new Z.MultiFormatReader();
      window.__zr.setHints(h);
    }
    return window.__zr
      .decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(cv))))
      .getText();
  } catch (x) {
    return null;
  }
}
async function scDecode(cv) {
  if (window.BarcodeDetector) {
    try {
      if (!window.__bd) {
        try {
          window.__bd = new BarcodeDetector({
            formats: ['code_128', 'ean_13', 'ean_8', 'upc_a', 'code_39', 'qr_code']
          });
        } catch (x) {
          window.__bd = new BarcodeDetector();
        }
      }
      const r = await window.__bd.detect(cv);
      if (r && r[0] && r[0].rawValue) return r[0].rawValue;
    } catch (x) {}
  }
  return zxDec(cv);
}

/* ════════════════════════════════════════════════════════════
   ٣٠. التركيز على خانة البحث
   ════════════════════════════════════════════════════════════ */
const FINE = () => matchMedia('(pointer:fine)').matches;
const keepQ = () => {
  if (V.tab != 'pos' || !V.li || !document.hasFocus()) return;
  const m = $('#m');
  if ((m && m.style.display && m.style.display != 'none') || V.pt) return;
  const a = document.activeElement;
  if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.id != 'q') return;
  const f = $('#q');
  if (f && a !== f) f.focus({ preventScroll: true });
};
document.addEventListener('focusout', () => {
  if (FINE()) setTimeout(keepQ, 60);
});
document.addEventListener('click', () => {
  if (FINE()) setTimeout(keepQ, 60);
});
setInterval(() => {
  if (FINE()) keepQ();
}, 1200);
const focusMain = () =>
  setTimeout(() => {
    if (!document.hasFocus()) return;
    if (!FINE() && V.tab != 'pos') return;
    const f = document.querySelector('#main input[data-nav]') || (V.tab == 'pos' ? $('#q') : null);
    if (f) f.focus();
  }, 0);
function navSync() {
  document.querySelectorAll('input[data-nav]').forEach(inp => {
    const rows = [...document.querySelectorAll('[data-nr="' + inp.dataset.nav + '"]')];
    if (rows.length && !rows.some(r => r.classList.contains('act'))) rows[0].classList.add('act');
  });
}

/* ════════════════════════════════════════════════════════════
   ٣١. الموظفين والصلاحيات
   ════════════════════════════════════════════════════════════ */
const ROLES = {
    cashier: { n: 'كاشير', d: 'بيع، إغلاق الصندوق، العملاء والديون فقط', p: [] },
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
  TABP = { items: 'stk', stock: 'stk', buy: 'stk', imp: 'stk', rep: 'rep', acc: 'rep', arv: 'rep', set: 'set' };
const staffOn = () => {
  const S = D.meta.staff;
  return !!(S && S.on && Object.values(S.list || {}).some(x => x.active !== false));
};
const can = p => {
  if (!staffOn()) return true;
  if (!V.staff) return false;
  const r = ROLES[V.staff.role];
  return !!r && r.p.includes(p);
};
const noPerm = () => toast('ليس لديك صلاحية لهذا الإجراء');
function staffPick() {
  const el = $('#lg'),
    S = D.meta.staff || { list: {} },
    L = Object.entries(S.list || {}).filter(([, x]) => x.active !== false);
  el.className = 'kp';
  el.style.display = 'flex';
  window.__kp = null;
  el.innerHTML =
    `<div class=kb><div class=kl>POS BY IYAD</div><h3>من يستخدم البرنامج؟</h3><div class=stp>${L.map(
      ([id, x]) =>
        `<button class=stb data-sid="${id}"><span class=sta>${e((x.name || '?').charAt(0))}</span><b>${e(x.name)}</b>` +
        `<small>${ROLES[x.role] ? ROLES[x.role].n : ''}</small></button>`
    ).join('')}</div>` + `<button class=kx data-sid="">رجوع</button></div>`;
  el.onclick = async ev => {
    const b = ev.target.closest('[data-sid]');
    if (!b) return;
    const id = b.dataset.sid;
    if (!id) {
      V.pend = false;
      V.lgm = '';
      lgUpdate();
      return;
    }
    const x = S.list[id];
    if (!x) return;
    const ok = await pinVerify('رمز ' + x.name, { h: x.h, n: x.n || 4 });
    if (ok) {
      V.staff = { id, name: x.name, role: x.role };
      V.pend = false;
      lgFin();
    }
  };
}
function staffSet() {
  const S = D.meta.staff || { on: false, list: {} },
    L = Object.entries(S.list || {}),
    on = !!S.on;
  return (
    `<div class=card><h3>الموظفون والصلاحيات</h3><div class="kv"><span><b class="${on ? 'okb' : 'bad'}">${on ? '● النظام مفعّل' : '○ النظام متوقف'}` +
    `</b><br><small class=mut>${on ? 'عند فتح البرنامج يختار كل موظف اسمه ويدخل رمزه، وتُسجَّل الفواتير باسمه.' : 'البرنامج يعمل بدون موظفين كما هو الآن.'}</small>` +
    `</span><button class="${on ? '' : 'pri'}" data-a=staffon>${on ? 'إيقاف النظام' : 'تشغيل النظام'}</button>` +
    `</div></div>
<div class=card><h3>الأدوار والصلاحيات</h3>${Object.values(ROLES)
      .map(
        r =>
          `<div class=kv><b>${r.n}</b><span class=mut style="flex:1;text-align:start;margin-inline-start:12px">${r.d}` +
          `</span></div>`
      )
      .join('')}</div>
<div class=card>` +
    `<div class=btns style="margin:0 0 8px"><button class=pri data-a=staffadd>＋ إضافة موظف</button>` +
    `</div>${
      L.map(
        ([id, x]) =>
          `<div class=kv><span><b>${e(x.name)}</b> <small class=mut>${(ROLES[x.role] || {}).n || ''}${x.active === false ? ' — موقوف' : ''}</small>` +
          `</span><span><button data-a=staffedit data-id=${id}>تعديل</button> <button data-a=staffpin data-id=${id}>الرمز</button> <button data-a=staffact data-id=${id}>${x.active === false ? 'تفعيل' : 'إيقاف'}` +
          `</button> <button class=clr data-a=staffdel data-id=${id}>حذف</button></span></div>`
      ).join('') || '<p class=mut>لا يوجد موظفون — أضف أول موظف بدور مدير</p>'
    }</div>`
  );
}
const stfSave = (S, list) => {
  const n = { ...S, list };
  if (n.on && !Object.values(list).some(x => x.role == 'manager' && x.active !== false)) {
    toast('يجب أن يبقى مدير فعّال واحد على الأقل');
    return false;
  }
  put('meta', 'staff', n);
  return true;
};

/* ════════════════════════════════════════════════════════════
   ٣٢. تسجيل الدخول ولوحة الأرقام والرموز
   ════════════════════════════════════════════════════════════ */
function lgUpdate() {
  const el = $('#lg');
  if (V.li) {
    if (el.style.display != 'none') {
      el.style.display = 'none';
      el.innerHTML = '';
      V.lgm = '';
      window.__kp = null;
    }
    $('#nav').inert = false;
    $('#main').inert = false;
    return;
  }
  $('#nav').inert = true;
  $('#main').inert = true;
  const mode = !V.mr ? 'load' : needSetup() ? 'setup' : V.pend ? 'staff' : D.meta.lp ? 'in' : 'new';
  if (V.lgm == mode) return;
  V.lgm = mode;
  el.style.display = 'flex';
  if (mode == 'load') {
    el.className = '';
    el.innerHTML = '<div class=box><h2>POS BY IYAD</h2><p class=mut>جاري التحميل...</p></div>';
    return;
  }
  if (mode == 'setup') {
    el.className = '';
    return swDraw();
  }
  if (mode == 'staff') return staffPick();
  lgKp(mode);
}
const KAB = { 2: 'ABC', 3: 'DEF', 4: 'GHI', 5: 'JKL', 6: 'MNO', 7: 'PQRS', 8: 'TUV', 9: 'WXYZ' },
  KOK =
    '<svg width=30 height=30 viewBox="0 0 24 24" fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>' +
    '<path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  KBS =
    '<svg width=30 height=30 viewBox="0 0 24 24" fill=none stroke=currentColor stroke-width=1.8 stroke-linecap=round stroke-linejoin=round>' +
    '<path d="M9 5h11a1 1 0 011 1v12a1 1 0 01-1 1H9l-6-7z"/><path d="M13 9.5l5 5M18 9.5l-5 5"/></svg>';
function kpBuild(el, c) {
  let pin = '',
    busy = false,
    txt = false;
  const L = c.len || 4,
    q = s => el.querySelector(s);
  const key = k => `<button class=k data-k=${k}><b>${k}</b><i>${KAB[k] || ''}</i></button>`;
  const msg = t => {
    const m = q('.kmsg');
    if (m) m.textContent = t || '';
  };
  const dots = () => {
    const d = q('.kd');
    if (!d) return;
    while (d.children.length < pin.length) d.appendChild(document.createElement('i'));
    for (let i = 0; i < d.children.length; i++) d.children[i].classList.toggle('on', i < pin.length);
  };
  function paint() {
    txt = false;
    pin = '';
    el.className = 'kp';
    el.innerHTML =
      `<div class=kb><div class=kl>POS BY IYAD</div>${V.kpPage ? '<div class=kpg>' + e(V.kpPage) + '</div>' : ''}<h3>${c.title}` +
      `</h3><div class=kd>${'<i></i>'.repeat(L)}</div><div class=kmsg></div><div class=kg>${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(key).join('')}${c.len ? '<button class="k sp" tabindex=-1></button>' : `<button class="k ic" data-k=ok>${KOK}</button>`}` +
      `${key(0)}<button class="k ic" data-k=bs>${KBS}</button></div>${c.txt ? '<button class=kx data-k=txt>استخدم كلمة مرور نصية</button>' : ''}${c.cancel ? '<button class=kx data-k=cancel>إلغاء</button>' : ''}` +
      `</div>`;
    if (c.msg) msg(c.msg);
  }
  function paintTxt() {
    txt = true;
    el.innerHTML =
      `<div class=kb><div class=kl>POS BY IYAD</div>${V.kpPage ? '<div class=kpg>' + e(V.kpPage) + '</div>' : ''}<h3>${c.title}` +
      `</h3><input id=kt class=kti type=password autocomplete=off placeholder="كلمة المرور"><div class=kmsg>` +
      `</div><button class=kok data-k=tok>دخول</button><button class=kx data-k=back>العودة للوحة الأرقام</button>${c.cancel ? '<button class=kx data-k=cancel>إلغاء</button>' : ''}` +
      `</div>`;
    const f = q('#kt');
    if (f) f.focus();
  }
  async function submit() {
    if (busy) return;
    const v = txt ? (q('#kt') || {}).value || '' : pin;
    if (!v) return;
    busy = true;
    let r;
    try {
      r = await c.onDone(v);
    } catch (x) {
      r = 'حدث خطأ';
    }
    busy = false;
    if (r === 'skip') return;
    if (r) {
      const d = q('.kd');
      if (d) {
        d.classList.remove('sh');
        void d.offsetWidth;
        d.classList.add('sh');
      }
      msg(r);
      if (!txt) {
        pin = '';
        dots();
      }
    }
  }
  function press(k) {
    if (busy) return;
    if (k == 'bs') {
      pin = pin.slice(0, -1);
      dots();
    } else if (k == 'ok' || k == 'tok') submit();
    else if (k == 'cancel') c.cancel && c.cancel();
    else if (k == 'txt') paintTxt();
    else if (k == 'back') paint();
    else {
      if (pin.length >= (c.len || 12)) return;
      pin += k;
      try {
        navigator.vibrate && navigator.vibrate(6);
      } catch (x) {}
      dots();
      msg('');
      if (c.len && pin.length == c.len) requestAnimationFrame(submit);
    }
  }
  el.onpointerdown = ev => {
    const b = ev.target.closest('[data-k]');
    if (!b) return;
    if (b.dataset.k == 'tok' || b.dataset.k == 'back' || b.dataset.k == 'txt') {
      return;
    }
    ev.preventDefault();
    press(b.dataset.k);
  };
  el.onclick = ev => {
    const b = ev.target.closest('[data-k]');
    if (b && ['tok', 'back', 'txt', 'cancel'].includes(b.dataset.k)) press(b.dataset.k);
  };
  window.__kp = ev => {
    if (txt) {
      if (ev.key == 'Enter') {
        ev.preventDefault();
        submit();
      } else if (ev.key == 'Escape' && c.cancel) {
        ev.preventDefault();
        c.cancel();
      }
      return;
    }
    if (ev.repeat && ev.key != 'Backspace') {
      ev.preventDefault();
      return;
    }
    const fl = k => {};
    if (/^\d$/.test(ev.key)) {
      ev.preventDefault();
      fl(ev.key);
      press(ev.key);
    } else if (ev.key == 'Backspace') {
      ev.preventDefault();
      fl('bs');
      press('bs');
    } else if (ev.key == 'Enter') {
      ev.preventDefault();
      if (!c.len) {
        fl('ok');
        press('ok');
      }
    } else if (ev.key == 'Escape' && c.cancel) {
      ev.preventDefault();
      c.cancel();
    }
  };
  paint();
}
function lgKp(mode) {
  const el = $('#lg');
  if (mode == 'in') {
    const lp = D.meta.lp;
    kpBuild(el, {
      title: 'أدخل رمز المرور',
      len: lp.n || 0,
      txt: true,
      onDone: async p => {
        if (p.length < 4) return 'الرمز 4 أرقام على الأقل';
        if (!(await pinOk(p, lp.h))) return 'رمز المرور خاطئ';
        if (!lp.n && /^\d+$/.test(p)) put('meta', 'lp', { ...lp, n: p.length });
        lgFin();
      }
    });
  } else {
    const s1 = m =>
      kpBuild(el, {
        title: 'أنشئ رمز المرور',
        len: 4,
        msg: m,
        onDone: async a => {
          kpBuild(el, {
            title: 'أعد إدخال الرمز',
            len: 4,
            onDone: async b => {
              if (a !== b) {
                s1('الرمزان غير متطابقين');
                return 'skip';
              }
              put('meta', 'lp', { h: await pinHash(a), n: 4 });
              lgFin();
            }
          });
          return 'skip';
        }
      });
    s1();
  }
}
function lgFin() {
  window.__kp = null;
  if (staffOn() && !V.staff) {
    V.pend = true;
    V.lgm = '';
    lgUpdate();
    return;
  }
  V.pend = false;
  V.lgm = '';
  V.li = true;
  V.tab = 'home';
  V.unlocked = false;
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
async function pinVerify(title, rec) {
  const ok = await pinAsk({
    go: (pp, done) =>
      kpBuild(pp, {
        title,
        len: rec.n || 0,
        txt: true,
        cancel: () => done(false),
        onDone: async p => {
          if (p.length < 4) return 'الرمز 4 أرقام على الأقل';
          if (!(await pinOk(p, rec.h))) return 'رمز المرور خاطئ';
          if (!rec.n && /^\d+$/.test(p) && D.meta.pw && D.meta.pw.h == rec.h)
            put('meta', 'pw', { ...D.meta.pw, n: p.length });
          done(true);
        }
      })
  });
  return ok === true;
}
function pinNew(title) {
  return pinAsk({
    go: (pp, done) => {
      const s1 = m =>
        kpBuild(pp, {
          title,
          len: 4,
          msg: m,
          cancel: () => done(null),
          onDone: async a => {
            kpBuild(pp, {
              title: 'أعد إدخال الرمز',
              len: 4,
              cancel: () => done(null),
              onDone: async b => {
                if (a !== b) {
                  s1('الرمزان غير متطابقين');
                  return 'skip';
                }
                done(a);
              }
            });
            return 'skip';
          }
        });
      s1();
    }
  });
}
const lgErr = t => {
  const x = $('#lge');
  if (x) x.textContent = t;
};

/* ════════════════════════════════════════════════════════════
   ٣٣. إغلاق الصندوق
   ════════════════════════════════════════════════════════════ */
const peName = i => {
  const p = pm(i),
    k = Object.keys(p).filter(x => p[x] > 0),
    N0 = { cash: 'Cash', visa: 'Visa', click: 'CliQ', debt: 'Debt' };
  return k.length > 1 ? 'Split' : k.length == 1 ? N0[k[0]] : 'Cash';
};
function shiftDet(id) {
  const L = Object.values(D.invs)
      .filter(i => i.sh == id)
      .sort((a, b) => a.ts - b.ts),
    S = { n: 0, t: 0 },
    R = { n: 0, t: 0 };
  const list = L.map(i => {
    const o = i.ret ? R : S;
    o.n++;
    o.t += i.total;
    return { no: i.no, ts: i.ts, ret: !!i.ret, pay: peName(i), total: i.total };
  });
  return { sn: S.n, st: S.t, rn: R.n, rt: R.t, list };
}
const hhmm = ts => new Date(ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const closeSum = (id, s) =>
  s.sum ||
  (t => ({
    cash: t.cash,
    visa: t.visa,
    click: t.click,
    debt: t.debt,
    total: t.cash + t.visa + t.click + t.debt,
    n: t.n
  }))(shiftTot(id));
const closeHtml = (s, id) => {
  const u = closeSum(id, s),
    c = 'font-family:Arial,Tahoma,sans-serif;direction:ltr;text-align:left;font-size:13px;color:#000;padding:4px',
    ln = '<div style="border-top:1px solid #000;margin:8px 0"></div>',
    th = '<div style="border-top:2px solid #000;margin:8px 0"></div>',
    R = 'text-align:right;white-space:nowrap',
    tb = '<table style="width:100%;border-collapse:collapse;font-size:14px">',
    row = (l, v) => `<tr><td style="padding:3px 0">${l}</td><td style="${R}">${v}</td></tr>`,
    tot = (u.cash || 0) + (u.visa || 0) + (u.click || 0);
  return (
    `<div style="${c}"><div style="text-align:center;font-size:34px;font-weight:bold;line-height:1.1">GRAND</div>` +
    `<div style="text-align:center;font-size:15px;font-weight:bold;margin-top:2px">SHIFT CLOSING</div>${ln}
${tb}` +
    `${row('Opened', rcDate(s.open))}${row('Closed', rcDate(s.close))}</table>${ln}
${tb}<tr style="font-weight:bold">` +
    `<td>Payment</td><td style="${R}">Sales</td></tr></table>${ln}
${tb}${row('Cash', M(u.cash))}</table>${ln}` +
    `${tb}${row('Visa', M(u.visa))}</table>${ln}${tb}${row('CliQ', M(u.click))}</table>${th}
${tb}<tr style="font-weight:bold;font-size:16px">` +
    `<td>Total</td><td style="${R}">${M(tot)} ${CUR}</td></tr></table>${ln}${s.bxe ? `${tb}${row('Cash expenses', '-' + M(s.bxe))}${row('Expected cash', M(s.exp))}</table>${ln}` : ''}</div>`
  );
};
function printClosing(s, id) {
  if (window.LOCAL) return saveClose(s, id);
  $('#rc').innerHTML = closeHtml(s, id);
  I18N.now();
  try {
    winPrint();
  } catch (x) {
    saveClose(s, id);
  }
}
async function saveClose(s, id) {
  try {
    const d = await claude.use('downloads');
    if (!d) return toast('الحفظ غير متاح هنا');
    await d.save({
      filename: 'closing-' + s.close + '.html',
      data: new Blob(
        [
          '<!DOCTYPE html><html dir=rtl lang=ar><meta charset=utf-8><title>SHIFT CLOSING</title><body ' +
            'style="max-width:80mm;margin:auto" onload="print()">' +
            I18N.html(closeHtml(s, id)) +
            '</body></html>'
        ],
        { type: 'text/html' }
      )
    });
  } catch (x) {
    toast('لم يتم الحفظ');
  }
}
function cdel(t, cb) {
  const pw = D.meta.pw;
  if (!pw || !pw.h) return toast('أنشئ كلمة مرور الأقسام أولاً');
  pinVerify(t, pw).then(ok => {
    if (ok) cb();
  });
}

/* ════════════════════════════════════════════════════════════
   ٣٤. قفل التعديل على الفواتير القديمة
   ════════════════════════════════════════════════════════════ */
const EDMAX = 30 * 864e5,
  canEd = i => !!i && Date.now() - i.ts <= EDMAX,
  posLock = () => {
    if (MODE != 'pos') return false;
    toast('تعديل وحذف الفواتير مش متاحين بشاشة البيع (POS)');
    return true;
  },
  isTdy = i => !!i && dkey(i.ts) == dkey(Date.now()),
  edOld = () => toast('ما بتقدر تعدّل فاتورة مضى عليها أكثر من شهر — اعمل فاتورة مرتجع بدلها');
function unlockThen(cb) {
  if (V.unlocked) return cb();
  const pw = D.meta.pw;
  if (!pw || !pw.h) return toast('أنشئ كلمة مرور الأقسام أولاً: افتح تبويب المواد');
  pinVerify('تعديل الفواتير', pw).then(ok => {
    if (ok) {
      V.unlocked = true;
      render(true);
      cb();
    }
  });
}

/* ════════════════════════════════════════════════════════════
   ٣٥. تشفير الرموز وقفل الشاشات
   ════════════════════════════════════════════════════════════ */
const LK = ['box', 'items', 'stock', 'buy', 'rep', 'debt', 'acc', 'arv', 'set'];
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
      for (const k of ['lp', 'pw', 'adm']) {
        const r = D.meta[k];
        if (r && r.h === oldH) put('meta', k, { ...r, h: newH });
      }
      const S = D.meta.staff;
      if (S && S.list) {
        let ch = 0;
        const L = { ...S.list };
        for (const id in L)
          if (L[id] && L[id].h === oldH) {
            L[id] = { ...L[id], h: newH };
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
window.pinOk = pinOk;
window.pinHash = pinHash;
async function sha(s) {
  if (!(window.crypto && crypto.subtle)) return btoa(unescape(encodeURIComponent('shop:' + s)));
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('shop:' + s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
function gate(tab) {
  if (db && !V.mr) return toast('جاري التحميل، حاول بعد لحظة');
  const go = () => {
      V.unlocked = true;
      V.tab = tab;
      V.inv = null;
      V.stm = null;
      render(true);
      focusMain();
    },
    h = D.meta.pw && D.meta.pw.h;
  const pg = (T.find(t => t[0] == tab) || [])[1] || '';
  V.kpPage = pg;
  if (!h) {
    const pr = pinNew('أنشئ رمز الأقسام المحمية');
    V.kpPage = '';
    return pr.then(async p => {
      if (!p) return;
      if (D.meta.lp && (await pinOk(p, D.meta.lp.h))) {
        toast('اختر رمزاً مختلفاً عن رمز دخول البرنامج');
        return gate(tab);
      }
      put('meta', 'pw', { h: await pinHash(p), n: 4 });
      toast('تم إنشاء رمز الإعدادات');
      go();
    });
  }
  const pv = pinVerify('أدخل رمز المرور', D.meta.pw);
  V.kpPage = '';
  pv.then(ok => {
    if (ok) go();
  });
}

/* ════════════════════════════════════════════════════════════
   ٣٦. الأوامر A (كل زر data-a=... إله أمر هون)
   ════════════════════════════════════════════════════════════ */
const A = {
  tab: d => {
    if (d && d.id == 'items') {
      V.nwon = false;
      V.ixc = null;
      V.ixo = {};
      V.ixq = '';
    }
    if (MODE == 'pos' && !POSOK.includes(d.id)) d = { ...d, id: 'pos' };
    const nd = TABP[d.id];
    if (nd && !can(nd)) return noPerm();
    V.rg = false;
    V.sv = null;
    V.rv = null;
    if (LK.includes(d.id) && !V.unlocked && !d.back) return gate(d.id);
    /* الرجوع لصفحة كنت فيها بهالجلسة ما بيطلب الرمز مرة ثانية — القفل والخروج بيمسحوا السجل */ V.sa = false;
    V.pv = null;
    V.ei = null;
    V.ec = null;
    V.tab = d.id;
    V.inv = null;
    V.stm = null;
    V.cl = null;
    render(true);
    focusMain();
  },
  wait: () => {
    if (V.pe) return toast('أنت تعدّل فاتورة سابقة — ادفع للحفظ أو الغِ التعديل');
    if (!V.cart.length) return toast('الفاتورة فارغة');
    put('holds', uid(), { ts: Date.now(), cart: V.cart, ret: V.ret });
    V.cart = [];
    V.ret = false;
    V.sel = -1;
    toast('تم تعليق الفاتورة — ابدأ فاتورة جديدة');
    render(true);
  },
  resume: d => {
    const h = D.holds[d.id];
    if (!h) return;
    if (V.cart.length) put('holds', uid(), { ts: Date.now(), cart: V.cart, ret: V.ret });
    V.cart = h.cart.map(l => ({ ...l }));
    V.ret = !!h.ret;
    V.sel = -1;
    del('holds', d.id);
  },
  delhold: d => ask('حذف الفاتورة المعلّقة؟', [], () => del('holds', d.id)),
  addq: d => {
    /* v228 */ return negGate(d.id, () => {
      const r = (() => {
        V.q = '';
        V.sa = false;
        A.add(d);
      })();
      /* v221 */ try {
        if (d.id) stockWarn(d.id);
      } catch (x) {}
      return r;
    });
  },
  closesp: () => {
    V.q = '';
    V.sa = false;
    render(true);
    const f = $('#q');
    if (f) f.focus();
  },
  cntcat: d => {
    const k = d.id,
      L = Object.entries(D.items)
        .filter(([, i]) => (i.cat || '') == k)
        .sort(cmpCode);
    if (!L.length) return toast('لا توجد مواد');
    ask(
      'جرد صنف: ' + (k ? D.cats[k].name : 'بدون صنف'),
      L.map(([id, i]) => [
        id,
        (i.code ? i.code + ' — ' : '') + i.name + ' (المسجل ' + N(i.qty) + ')',
        'number',
        i.qty || 0
      ]),
      o => {
        let n = 0;
        for (const [id, i] of L) {
          const q = o[id];
          if (q !== (i.qty || 0)) {
            n++;
            put('items', id, { ...i, qty: q });
          }
        }
        toast(n ? 'تم تعديل ' + n + ' مادة' : 'لا توجد فروقات');
      }
    );
  },
  ptpl: async () => {
    if (typeof XLSX == 'undefined') return toast('تعذر تحميل مكتبة Excel');
    const t = IMP.pur,
      pe = new Set(pPend().map(x => x[0])),
      L = Object.entries(D.items).sort((a, b) => pe.has(b[0]) - pe.has(a[0]) || (a[1].tag || 0) - (b[1].tag || 0)),
      d = tdy(),
      wb = XLSX.utils.book_new(),
      w = XLSX.utils.aoa_to_sheet([
        [...t.h, 'ملاحظة (لا تُستورد)'],
        ...L.map(([id, i]) => [
          1,
          d,
          '',
          String(i.tag || i.code || ''),
          i.name,
          '',
          '',
          pe.has(id) ? 'مادة جديدة — لم تُنزَّل كمية/تكلفة' : ''
        ])
      ]);
    w['!cols'] = [
      { wch: 12 },
      { wch: 14 },
      { wch: 18 },
      { wch: 20 },
      { wch: 30 },
      { wch: 10 },
      { wch: 18 },
      { wch: 34 }
    ];
    XLSX.utils.book_append_sheet(wb, w, t.sh);
    const w2 = XLSX.utils.aoa_to_sheet([
      ['كيف تعبّي نموذج المشتريات'],
      ['1. كل المواد الموجودة بالنظام مكتوبة مسبقاً (المواد الجديدة أولاً) برمز البطاقة واسم المادة.'],
      ['2. اكتب الكمية وسعر التكلفة فقط للمواد التي اشتريتها. السطور التي كميتها فاضية يتم تجاهلها.'],
      ['3. رقم الفاتورة: كل السطور بنفس الرقم = فاتورة واحدة. لفاتورة ثانية غيّر الرقم (2، 3 …) وكرّر المادة إن لزم.'],
      ['4. التاريخ بصيغة YYYY-MM-DD ويمكن أن يكون سابقاً. المورد اختياري.'],
      ['5. لا تغيّر أسماء العناوين ولا ترتيب الأعمدة. عمود الملاحظة لا يُستورد.'],
      ['6. بعد الحفظ ارجع لشاشة المشتريات واضغط "استيراد من Excel".']
    ]);
    w2['!cols'] = [{ wch: 100 }];
    XLSX.utils.book_append_sheet(wb, w2, 'تعليمات');
    const buf = XLSX.write(I18N.wb(wb), { bookType: 'xlsx', type: 'array' });
    try {
      const x = await claude.use('downloads');
      if (!x) return toast('الحفظ غير متاح هنا');
      await x.save({
        filename: 'purchases-template.xlsx',
        data: new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      });
    } catch (x) {
      toast('لم يتم الحفظ');
    }
  },
  pimp: () => A.impup({ k: 'pur' }),
  ncset: d => {
    const it = D.items[d.id];
    if (!it) return;
    const done = () => {
      const n = fixCosts(new Set([d.id]));
      toast('تم تحديث تكلفة ' + n + ' سطر');
      render(true);
    };
    if (it.cost > 0) return done();
    ask('تكلفة: ' + it.name, [['c', 'تكلفة الوحدة (' + CUR + ')', 'number', '']], o => {
      if (!(o.c > 0)) return toast('اكتب تكلفة صحيحة');
      put('items', d.id, { ...it, cost: +o.c });
      done();
    });
  },
  prest: () => {
    V.pn = true;
    V.pv = null;
    V.pq = '';
    V.pc = [];
    V.pp = {};
    restock().forEach(x => V.pc.push({ id: x.id, tg: x.i.tag, n: x.i.name, q: x.sug, p: x.i.cost || 0 }));
    render(true);
    toast('عدّل الكميات والتكاليف ثم احفظ عند استلام البضاعة');
  },
  pfix: () => {
    const n = fixCosts(null);
    toast(
      n
        ? 'تم تحديث تكلفة ' + n + ' سطر مبيع/مرتجع كان بدون تكلفة'
        : 'لا توجد سطور مبيعات بدون تكلفة (أو المواد بدون تكلفة مسجّلة)'
    );
    render(true);
  },
  pexp: async () => {
    if (typeof XLSX == 'undefined') return toast('تعذر تحميل مكتبة Excel');
    const P = Object.values(D.purchases).sort((a, b) => a.ts - b.ts || a.no - b.no);
    if (!P.length) return toast('لا توجد فواتير مشتريات للتصدير');
    const t = IMP.pur,
      wb = XLSX.utils.book_new(),
      dk = ts => {
        const x = new Date(ts),
          z = n => String(n).padStart(2, '0');
        return x.getFullYear() + '-' + z(x.getMonth() + 1) + '-' + z(x.getDate());
      },
      w = XLSX.utils.aoa_to_sheet([
        [...t.h, 'الإجمالي'],
        ...P.flatMap(p =>
          (p.lines || []).map(l => [
            p.no,
            dk(p.ts),
            p.sup || '',
            String(tgOf(l) || ''),
            l.n,
            l.q,
            l.p,
            Math.round(l.q * l.p * CP) / CP
          ])
        )
      ]);
    w['!cols'] = [
      { wch: 12 },
      { wch: 14 },
      { wch: 18 },
      { wch: 20 },
      { wch: 30 },
      { wch: 10 },
      { wch: 18 },
      { wch: 12 }
    ];
    XLSX.utils.book_append_sheet(wb, w, t.sh);
    const buf = XLSX.write(I18N.wb(wb), { bookType: 'xlsx', type: 'array' });
    try {
      const x = await claude.use('downloads');
      if (!x) return toast('الحفظ غير متاح هنا');
      await x.save({
        filename: 'purchases-export.xlsx',
        data: new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      });
    } catch (x) {
      toast('لم يتم الحفظ');
    }
  },
  staffpg: () => {
    V.sv = 'staff';
    render(true);
  },
  staffon: () => {
    const S = D.meta.staff || { on: false, list: {} };
    if (S.on) {
      put('meta', 'staff', { ...S, on: false });
      V.staff = null;
      toast('تم إيقاف نظام الموظفين');
      return render(true);
    }
    if (!Object.values(S.list || {}).some(x => x.role == 'manager' && x.active !== false))
      return toast('أضف موظفاً بدور مدير أولاً');
    put('meta', 'staff', { ...S, on: true });
    toast('تم التشغيل — سجّل الدخول باسم موظف');
    A.logout();
  },
  staffadd: () =>
    ask(
      'موظف جديد',
      [
        ['n', 'الاسم', 'text', ''],
        ['r', 'الدور', 'sel', 'cashier', Object.entries(ROLES).map(([k, r]) => [k, r.n + ' — ' + r.d]), null]
      ],
      async o => {
        const n = (o.n || '').trim();
        if (!n) return toast('اكتب الاسم');
        const pin = await pinNew('رمز ' + n);
        if (!pin) return;
        const S = D.meta.staff || { on: false, list: {} };
        if (
          stfSave(S, { ...(S.list || {}), [uid()]: { name: n, role: o.r, h: await pinHash(pin), n: 4, active: true } })
        )
          toast('تمت إضافة الموظف');
      }
    ),
  staffedit: d => {
    const S = D.meta.staff || { list: {} },
      x = (S.list || {})[d.id];
    if (!x) return;
    ask(
      'تعديل موظف',
      [
        ['n', 'الاسم', 'text', x.name],
        ['r', 'الدور', 'sel', x.role, Object.entries(ROLES).map(([k, r]) => [k, r.n + ' — ' + r.d]), null]
      ],
      o => {
        const n = (o.n || '').trim();
        if (!n) return toast('اكتب الاسم');
        if (stfSave(S, { ...S.list, [d.id]: { ...x, name: n, role: o.r } })) toast('تم الحفظ');
      }
    );
  },
  staffpin: async d => {
    const S = D.meta.staff || { list: {} },
      x = (S.list || {})[d.id];
    if (!x) return;
    const pin = await pinNew('رمز جديد لـ ' + x.name);
    if (!pin) return;
    put('meta', 'staff', { ...S, list: { ...S.list, [d.id]: { ...x, h: await pinHash(pin), n: 4 } } });
    toast('تم تغيير الرمز');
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

  goback: () => goBack(),
  pickm: () =>
    ask(
      'جرد المواد — اختر طريقة الجرد',
      [
        [
          'm',
          'طريقة الجرد',
          'sel',
          '',
          [
            ['item', { name: '1 - جرد المادة' }],
            ['cat', { name: '2 - جرد الصنف' }]
          ],
          '— اختر —'
        ]
      ],
      o => {
        if (!o.m) {
          toast('اختر طريقة الجرد');
          return A.pickm();
        }
        V.sm = o.m;
        V.sqq = '';
        render(true);
      }
    ),
  padd: d => {
    const it = D.items[d.id];
    if (!it) return;
    let i = V.pc.findIndex(l => l.id == d.id);
    if (i < 0) {
      V.pc.push({ id: d.id, tg: it.tag, n: it.name, q: 1, p: it.cost || 0 });
      i = V.pc.length - 1;
    }
    render(true);
    A.pedit({ i });
  },
  pedit: d => {
    const l = V.pc[d.i];
    if (!l) return;
    ask(
      l.n,
      [
        ['q', 'الكمية', 'number', l.q],
        ['p', 'السعر الإفرادي (' + CUR + ')', 'number', l.p]
      ],
      o => {
        if (o.q <= 0) return toast('الكمية يجب أن تكون أكبر من صفر');
        l.q = o.q;
        l.p = o.p;
        render(true);
      }
    );
  },
  pdel: d => {
    V.pc.splice(d.i, 1);
    render(true);
  },
  pnew: () => {
    V.pc = [];
    V.ps = '';
    V.pd = tdy();
    render(true);
  },
  pnewi: () => {
    V.pn = true;
    V.pv = null;
    V.pc = [];
    V.pp = {};
    V.ps = '';
    V.pd = tdy();
    V.pq = '';
    render(true);
  },
  ppend: () => {
    V.pn = true;
    V.pv = null;
    V.pq = '';
    render(true);
    const f = document.querySelector('#pg tbody tr [data-f=q]');
    if (f) f.focus();
    toast('المواد الجديدة في أول الجدول — اكتب الكمية والتكلفة');
  },
  ppr: d => printPur(D.purchases[d.id]),
  pfile: d => savePur(D.purchases[d.id]),
  ppdf: d => pdfPur(D.purchases[d.id]),
  pcancel: () => {
    if (V.pedit) {
      const id = V.pedit;
      V.pedit = null;
      V.pn = false;
      V.pc = [];
      V.pp = {};
      V.ps = '';
      V.pd = tdy();
      V.pv = id;
      return render(true);
    }
    if (!V.pc.length) {
      V.pn = false;
      return render(true);
    }
    ask('إلغاء الفاتورة؟ سيتم حذف البنود المضافة', [], () => {
      V.pc = [];
      V.pp = {};
      V.ps = '';
      V.pn = false;
      render(true);
    });
  },
  pvi: d => {
    V.pv = d.id;
    render(true);
  },
  pdupt: () => {
    V.pdup = !V.pdup;
    render(true);
  },
  pmult: () => {
    V.pmul = !V.pmul;
    render(true);
  },
  puredit: d => {
    const p = D.purchases[d.id];
    if (!p) return;
    V.pedit = d.id;
    V.pn = true;
    V.pv = null;
    V.pq = '';
    V.ps = p.sup || '';
    V.pd = dkey(p.ts);
    V.pc = [];
    V.pp = {};
    (p.lines || []).forEach(l => {
      if (!l.id || !D.items[l.id]) return;
      const x = V.pc.find(y => y.id == l.id);
      if (x) {
        x.p = (x.p * x.q + l.p * l.q) / (x.q + l.q || 1);
        x.q += l.q;
      } else V.pc.push({ id: l.id, tg: l.tg, n: l.n, q: l.q, p: l.p });
    });
    V.pc.forEach(l => (V.pp[l.id] = String(l.p)));
    render(true);
  },
  purldel: d => {
    const p = D.purchases[d.id],
      li = +d.i,
      l = p && (p.lines || [])[li];
    if (!l) return;
    const it = l.id && D.items[l.id],
      neg = it && (it.qty || 0) - l.q < 0;
    cdel(
      'حذف «' +
        l.n +
        '» من فاتورة المشتريات #' +
        p.no +
        '؟ الكمية رح تنقص ' +
        N(l.q) +
        (it ? ' (المخزون الحالي ' + N(it.qty || 0) + ' بيصير ' + N((it.qty || 0) - l.q) + ')' : '') +
        (neg ? ' — ⚠ رح يصير مخزون سالب' : '') +
        '.',
      () => {
        V.quiet = true;
        try {
          const L = p.lines.filter((x, i) => i != li),
            tot = Math.round(L.reduce((t, x) => t + (+x.q || 0) * (+x.p || 0), 0) * 1000) / 1000;
          if (L.length) put('purchases', d.id, { ...p, lines: L, total: tot, edited: Date.now() });
          else del('purchases', d.id);
          if (it) {
            let cost = it.cost;
            const prev = Object.entries(D.purchases)
              .filter(([k, x]) => (x.lines || []).some((y, j) => y.id == l.id && !(k == d.id && j == li)))
              .sort((a, b) => b[1].ts - a[1].ts || b[1].no - a[1].no)[0];
            if (prev) {
              const y = prev[1].lines.filter((y, j) => y.id == l.id && !(prev[0] == d.id && j == li)).pop();
              if (y && y.p > 0) cost = y.p;
            }
            put('items', l.id, { ...D.items[l.id], qty: (D.items[l.id].qty || 0) - l.q, cost });
          }
          const lg = (D.meta.pdlog || {}).list || [];
          put('meta', 'pdlog', {
            list: [{ at: Date.now(), by: V.staff ? V.staff.name : '', id: d.id, line: l, no: p.no }, ...lg].slice(0, 30)
          });
        } finally {
          V.quiet = false;
        }
        if (!D.purchases[d.id]) V.pv = null;
        toast('تم حذف «' + l.n + '» من الفاتورة #' + p.no);
        render(true);
      }
    );
  },
  pmulx: async () => {
    if (typeof XLSX == 'undefined') return toast('تعذر تحميل مكتبة Excel');
    const R = pMulti(),
      rows = [
        [
          'رمز البطاقة',
          'المادة',
          'رقم فاتورة المشتريات',
          'التاريخ',
          'المورد',
          'الكمية',
          'السعر',
          'الإجمالي',
          'المخزون الحالي'
        ]
      ];
    R.forEach(x =>
      x.L.forEach(y =>
        rows.push([
          x.tg || '',
          x.n,
          y.no,
          dt(y.ts),
          y.sup,
          y.q,
          y.p,
          Math.round(y.q * y.p * 1000) / 1000,
          x.id && D.items[x.id] ? D.items[x.id].qty || 0 : ''
        ])
      )
    );
    const wb = XLSX.utils.book_new(),
      ws = XLSX.utils.aoa_to_sheet(rows);
    ws['!cols'] = [12, 32, 12, 12, 16, 8, 10, 12, 12].map(w => ({ wch: w }));
    XLSX.utils.book_append_sheet(wb, ws, 'مواد مكررة بالمشتريات');
    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    try {
      const x = await claude.use('downloads');
      if (!x) return toast('الحفظ غير متاح هنا');
      await x.save({
        filename: 'purchases-repeated-items-' + tdy() + '.xlsx',
        data: new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      });
    } catch (x) {
      toast('لم يتم الحفظ');
    }
  },
  purdel: d => {
    const p = D.purchases[d.id];
    if (!p) return;
    const L = (p.lines || []).filter(l => l.id && D.items[l.id]),
      neg = L.filter(l => (D.items[l.id].qty || 0) - l.q < 0);
    cdel(
      'حذف فاتورة المشتريات #' +
        p.no +
        ' (' +
        M(p.total) +
        ' ' +
        CUR +
        ') نهائياً؟ رح تنقص الكميات: ' +
        L.map(l => l.n + ' −' + N(l.q)).join('، ') +
        (neg.length ? ' — ⚠ رح يصير مخزون سالب لـ: ' + neg.map(l => l.n).join('، ') : ''),
      () => {
        V.quiet = true;
        try {
          for (const l of L) {
            const it = D.items[l.id];
            let cost = it.cost;
            const prev = Object.entries(D.purchases)
              .filter(([k, x]) => k != d.id && (x.lines || []).some(y => y.id == l.id))
              .sort((a, b) => b[1].ts - a[1].ts || b[1].no - a[1].no)[0];
            if (prev) {
              const y = prev[1].lines.find(y => y.id == l.id);
              if (y && y.p > 0) cost = y.p;
            }
            put('items', l.id, { ...it, qty: (it.qty || 0) - l.q, cost });
          }
          const lg = (D.meta.pdlog || {}).list || [];
          put('meta', 'pdlog', {
            list: [{ at: Date.now(), by: V.staff ? V.staff.name : '', id: d.id, pur: p }, ...lg].slice(0, 30)
          });
          del('purchases', d.id);
        } finally {
          V.quiet = false;
        }
        V.pv = null;
        toast('تم حذف فاتورة المشتريات #' + p.no + ' وإنقاص الكميات');
        render(true);
      }
    );
  },
  pback: () => {
    V.pv = null;
    render(true);
  },
  psave: d => {
    /* v221 لقطة المخزون قبل المشتريات (متوسط التكلفة) */ pSnap = null;
    if (!V.pedit && V.pc && V.pc.length) {
      pSnap = {};
      for (const l of V.pc) {
        const it = D.items[l.id];
        if (it && !pSnap[l.id]) pSnap[l.id] = { q: +it.qty || 0, c: +it.cost || 0 };
      }
    }
    return (() => {
      if (V.pedit) return pEditSave();
      if (!V.pc.length) return toast('الفاتورة فارغة');
      const z = V.pc.find(l => !(l.q > 0));
      if (z) return toast('حدّد كمية للمادة: ' + z.n);
      const ts = new Date(V.pd + 'T12:00:00').getTime();
      if (!V.pd || isNaN(ts)) return toast('اختر تاريخ الفاتورة');
      const had = pIds(),
        cand = V.pc.filter(l => D.items[l.id] && !had.has(l.id) && stockOpen(l.id) > 1e-9);
      const fin = o => {
        const cov = {};
        V.pc.forEach(l => {
          if (o && o['c_' + l.id] == 'yes') cov[l.id] = Math.min(stockOpen(l.id), l.q);
        });
        const L = V.pc.map(l => ({ ...l })),
          R = reconPur(L, cov);
        put('purchases', uid(), { no: pNo(), ts, created: Date.now(), sup: V.ps.trim(), lines: L, total: pTot() });
        V.pc = [];
        V.pp = {};
        V.ps = '';
        V.pd = tdy();
        V.pn = false;
        toast(
          'تم حفظ الفاتورة' +
            (R.fixed ? ' — حُدّثت تكلفة ' + R.fixed + ' سطر مبيع/مرتجع سابق' : '') +
            (R.neg.length ? ' — ⚠ مخزون سالب: ' + R.neg.join('، ') : '')
        );
        render(true);
      };
      if (!cand.length) return fin({});
      ask(
        'رصيد موجود مسبقاً بدون فاتورة مشتريات',
        cand.slice(0, 10).map(l => [
          'c_' + l.id,
          l.n + ' — يوجد رصيد ' + N(stockOpen(l.id)) + ' مسجّل بالجرد. هل كمية الفاتورة (' + N(l.q) + ') تشمله؟',
          'sel',
          'no',
          [
            ['no', 'لا — أضفها فوق الرصيد'],
            ['yes', 'نعم — الفاتورة تغطي الرصيد الموجود']
          ],
          null
        ]),
        fin
      );
    })();
  },
  xup: () => {
    if (noCats()) return;
    $('#xf').click();
  },
  xpaste: () => {
    if (noCats()) return;
    const m = $('#m');
    m.innerHTML =
      '<div class=box><h3>لصق من Excel</h3><p class=mut>انسخ الأعمدة (الاسم، الباركود، كود الصنف [إجباري، ' +
      'من أكوادك المعرّفة]، سعر البيع، حد التنبيه) مع صف العناوين من Excel والصقها هنا. يمكن تضمين صف العناوين.</p>' +
      '<textarea id=xt rows=8 style="width:100%;box-sizing:border-box;font:inherit;background:var(--bg);color:var(--fg);border:1px solid var(--bd);border-radius:10px;padding:8px">' +
      '</textarea><div class=row><button class=pri id=ok>متابعة</button><button id=no>إلغاء</button></div></div>';
    m.style.display = 'flex';
    $('#no').onclick = () => (m.style.display = 'none');
    $('#ok').onclick = () => {
      const rows = $('#xt')
        .value.split(/\r?\n/)
        .map(l => l.split('\t'));
      m.style.display = 'none';
      xDo(rows);
    };
  },
  xdl: async () => {
    if (noCats()) return;
    if (typeof XLSX == 'undefined') return toast('تعذر تحميل مكتبة Excel — تحقق من الإنترنت');
    const wb = XLSX.utils.book_new(),
      CL = catCodes(),
      w1 = XLSX.utils.aoa_to_sheet([
        [
          'الاسم',
          'الباركود',
          'كود الصنف (إجباري)',
          'سعر البيع',
          'حد التنبيه',
          'الصنف (تلقائي)',
          '',
          'الأكواد المعتمدة',
          'اسم الصنف'
        ],
        ...CL.map(c => ['', '', '', '', '', '', '', c.code.toUpperCase(), c.name])
      ]),
      w3 = XLSX.utils.aoa_to_sheet([
        ['كود الصنف', 'اسم الصنف', 'كود المجموعة', 'اسم المجموعة'],
        ...Object.values(D.cats).map(c => [c.code || '', c.name, gC(grpOf()[c.grp]), gN(grpOf()[c.grp])])
      ]),
      w2 = XLSX.utils.aoa_to_sheet([
        ['تعليمات تعبئة النموذج'],
        ['1. عبّي الورقة الأولى (المواد) تحت العناوين، كل مادة بسطر، ولا تغيّر أسماء العناوين.'],
        ['2. الاسم إجباري. الباركود والصنف وحد التنبيه اختيارية.'],
        [
          '3. كود الصنف إجباري، ويجب أن يكون من الأكواد التي عرّفتها أنت في شاشة المواد (انظر العمودين ' +
            'H وI في الورقة الأولى وورقة الأصناف). السطر بدون كود أو بكود غير معرّف يتم رفضه مع ذكر رقم السطر.'
        ],
        ['4. الكمية والتكلفة ما إلها أعمدة، لأنها بتنزل من فاتورة المشتريات.'],
        ['5. المادة الموجودة (نفس الباركود أو الاسم) بتتحدّث بدل ما تتكرر.'],
        [''],
        ['مثال على سطر: بدلة رسمية | 1001 | A | 45 | 3']
      ]);
    for (let r = 2; r <= 500; r++)
      w1['F' + r] = {
        t: 's',
        f: 'IF(C' + r + '="","",IFERROR(VLOOKUP(UPPER(C' + r + '),$H$2:$I$100,2,FALSE),"كود غير صحيح"))',
        v: ''
      };
    w1['!ref'] = 'A1:I500';
    w1['!cols'] = [
      { wch: 32 },
      { wch: 18 },
      { wch: 20 },
      { wch: 12 },
      { wch: 12 },
      { wch: 24 },
      { wch: 3 },
      { wch: 16 },
      { wch: 26 }
    ];
    w2['!cols'] = [{ wch: 80 }];
    w3['!cols'] = [{ wch: 14 }, { wch: 26 }, { wch: 14 }, { wch: 26 }];
    XLSX.utils.book_append_sheet(wb, w1, 'المواد');
    XLSX.utils.book_append_sheet(wb, w3, 'الأصناف');
    XLSX.utils.book_append_sheet(wb, w2, 'تعليمات');
    const buf = XLSX.write(I18N.wb(wb), { bookType: 'xlsx', type: 'array' });
    try {
      const d = await claude.use('downloads');
      if (!d) return toast('الحفظ غير متاح هنا');
      await d.save({
        filename: 'items-template.xlsx',
        data: new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      });
    } catch (x) {
      toast('لم يتم الحفظ');
    }
  },
  logout: () => {
    V.admOk = false;
    V.hist = [];
    V.staff = null;
    V.pend = false;
    const m = $('#m');
    if (m) m.style.display = 'none';
    V.pt = false;
    V.li = false;
    V.lgm = '';
    V.tab = 'home';
    V.unlocked = false;
    render(true);
  },
  login: async () => {
    const a = ($('#lp') || {}).value || '';
    if (!D.meta.lp) {
      const b = ($('#lp2') || {}).value || '';
      if (a.length < 4) return lgErr('كلمة المرور 4 أحرف على الأقل');
      if (a !== b) return lgErr('كلمتا المرور غير متطابقتين');
      put('meta', 'lp', { h: await pinHash(a) });
    } else if (!(await pinOk(a, D.meta.lp.h))) {
      lgErr('كلمة المرور خاطئة');
      const f = $('#lp');
      if (f) {
        f.value = '';
        f.focus();
      }
      return;
    }
    V.li = true;
    V.tab = 'home';
    V.unlocked = false;
    render(true);
    if (!curShift()) A.open();
  },
  invr: () => {
    V.rg = true;
    V.idt = tdy();
    V.idt2 = tdy();
    V.rq = '';
    V.inv = null;
    V.ei = null;
    V.ec = null;
    V.sa = false;
    V.pv = null;
    V.tab = 'inv';
    render(true);
  },
  itoday: () => {
    V.idt = tdy();
    V.idt2 = tdy();
    V.rq = '';
    render(true);
  },
  iedit: d => {
    if (posLock()) return;
    /* v221 */ const i = D.invs[d && d.id];
    if (i && i.void) return toast('هالفاتورة ملغاة');
    if (isClosed(i)) return toast('صندوق هالفاتورة مسكّر — ما بتنعدّل، اعمل فاتورة مرتجع بدالها');
    return !can('edit')
      ? noPerm()
      : !canEd(D.invs[d.id])
        ? edOld()
        : unlockThen(() => {
            const i = D.invs[d.id];
            if (!i) return;
            const dd = new Date(i.ts),
              p = x => String(x).padStart(2, '0');
            V.tab = 'inv';
            V.ei = d.id;
            V.eq = '';
            V.inv = null;
            V.ec = {
              lines: i.lines.map(l => ({ ...l })),
              pay: { cash: 0, visa: 0, click: 0, debt: 0, ...pm(i) },
              cust: i.cust || '',
              ret: !!i.ret,
              d: dd.getFullYear() + '-' + p(dd.getMonth() + 1) + '-' + p(dd.getDate()),
              t: p(dd.getHours()) + ':' + p(dd.getMinutes())
            };
            render(true);
          });
  },
  invdel: d => {
    if (posLock()) return;
    /* v221 إلغاء بدل حذف */ if (typeof can == 'function' && !can('edit')) return noPerm();
    const i = D.invs[d.id];
    if (!i) return;
    if (!isTdy(i))
      return toast('الإلغاء من هون مسموح لفواتير اليوم فقط — للفواتير القديمة استعمل شاشة فواتير المبيعات بالإعدادات');
    voidInv(d.id);
  },
  ecancel: () => {
    V.ei = null;
    V.ec = null;
    render(true);
  },
  eret: () => {
    V.ec.ret = !V.ec.ret;
    render(true);
  },
  eln: d => {
    const l = V.ec.lines[d.i];
    if (!l) return;
    ask(
      l.n,
      [
        ['q', 'الكمية', 'number', l.q],
        ['p', 'السعر (' + CUR + ')', 'number', l.p]
      ],
      o => {
        if (o.q <= 0) return toast('الكمية يجب أن تكون أكبر من صفر');
        l.q = o.q;
        l.p = o.p;
        render(true);
      }
    );
  },
  edel: d => {
    V.ec.lines.splice(d.i, 1);
    render(true);
  },
  eadd: d => {
    const it = D.items[d.id];
    if (!it) return;
    const l = V.ec.lines.find(x => x.id == d.id);
    if (l) l.q++;
    else V.ec.lines.push({ id: d.id, tg: it.tag, n: it.name, q: 1, p: it.price || 0, c: it.cost || 0 });
    V.eq = '';
    render(true);
  },
  epay: () => A.epayx(false),
  epayx: go =>
    A.ptype(o => {
      V.ec.pay = { cash: o.cash || 0, visa: o.visa || 0, click: o.click || 0, debt: o.debt || 0 };
      V.ec.cust = o.cust || '';
      if (go) A.esave();
      else render(true);
    }, eTot()),
  esave: () => {
    const o = V.ec,
      old = D.invs[V.ei];
    if (!old) return;
    if (!canEd(old) || Date.now() - new Date(o.d + 'T' + o.t).getTime() > EDMAX) return edOld();
    if (!o.lines.length) return toast('الفاتورة فارغة');
    const ts = new Date(o.d + 'T' + o.t).getTime();
    if (isNaN(ts)) return toast('اختر التاريخ والوقت');
    const t = eTot(),
      sp = o.pay.cash + o.pay.visa + o.pay.click + o.pay.debt;
    if (Math.abs(sp - t) > 0.0005) {
      toast('الدفع لا يطابق الإجمالي الجديد — اختر طريقة الدفع');
      return A.epayx(true);
    }
    const id = V.ei,
      gO = old.ret ? -1 : 1,
      gN = o.ret ? -1 : 1,
      dl = {},
      po = pm(old);
    V.quiet = true;
    try {
      old.lines.forEach(l => {
        dl[l.id] = (dl[l.id] || 0) + gO * l.q;
      });
      o.lines.forEach(l => {
        dl[l.id] = (dl[l.id] || 0) - gN * l.q;
      });
      put('invs', id, {
        ...old,
        ts,
        lines: o.lines,
        total: t,
        pay: { cash: o.pay.cash, visa: o.pay.visa, click: o.pay.click, debt: o.pay.debt },
        cust: o.pay.debt > 0 ? o.cust : '',
        ret: o.ret,
        edited: Date.now()
      });
      for (const k in dl) {
        const it = D.items[k];
        if (it && Math.abs(dl[k]) > 1e-9) put('items', k, { ...it, qty: (it.qty || 0) + dl[k] });
      }
      if ((po.debt || 0) > 0 && old.cust) {
        const cid = Object.keys(D.custs).find(k => D.custs[k].name == old.cust);
        if (cid) {
          const c = D.custs[cid];
          put('custs', cid, { ...c, bal: (c.bal || 0) - gO * po.debt });
        }
      }
      if (o.pay.debt > 0) {
        const cid = Object.keys(D.custs).find(k => D.custs[k].name == o.cust) || uid();
        const c = D.custs[cid] || { name: o.cust, bal: 0 };
        put('custs', cid, { ...c, name: o.cust, bal: (c.bal || 0) + gN * o.pay.debt });
      }
      const sh = D.shifts[old.sh];
      if (sh && sh.close) {
        const u = closeSum(old.sh, {});
        put('shifts', old.sh, { ...sh, sum: u, exp: sh.oa + u.cash });
      }
    } finally {
      V.quiet = false;
    }
    V.ei = null;
    V.ec = null;
    toast('تم حفظ التعديلات');
    render(true);
  },
  keys: () => {
    const m = $('#m'),
      r = [
        ['F1', 'عرض هذه القائمة'],
        ['F2', 'إغلاق الفاتورة (شاشة البيع)'],
        ['F3', 'الانتظار (شاشة البيع)'],
        ['F4', 'البحث عن مادة'],
        ['↑ ↓', 'التنقل بين النتائج أو مواد الفاتورة'],
        ['Enter', 'اختيار النتيجة المظلّلة'],
        ['Tab', 'تغيير سعر المادة المحددة بالفاتورة'],
        ['Esc', 'إغلاق النافذة أو مسح البحث'],
        ['1 – 5', 'اختيار نوع البيع عند إغلاق الفاتورة'],
        ['Alt + 1…4', 'التنقل بين الشاشات']
      ];
    m.innerHTML =
      `<div class=box><h3>اختصارات الكيبورد</h3>${r.map(([k, v]) => `<div class=kv><b dir=ltr>${k}</b><span>${v}</span></div>`).join('')}<div class=row>` +
      `<button class=pri id=no>إغلاق</button></div></div>`;
    m.style.display = 'flex';
    $('#no').onclick = () => (m.style.display = 'none');
    $('#no').focus();
  },
  lockinfo: () => toast('الأقسام المحمية مقفلة — ادخل لأي قسم محمي بكلمة المرور'),
  lock: () => {
    V.admOk = false;
    V.unlocked = false;
    V.hist = [];
    if (LK.includes(V.tab)) V.tab = 'home';
    V.inv = null;
    V.stm = null;
    render(true);
  },
  chpw: async () => {
    const pw = D.meta.pw;
    if (pw && pw.h && !(await pinVerify('الرمز الحالي للإعدادات والأقسام', pw))) return;
    const n = await pinNew('رمز الإعدادات والأقسام الجديد');
    if (!n) return;
    if (D.meta.lp && (await pinOk(n, D.meta.lp.h))) return toast('اختر رمزاً مختلفاً عن رمز دخول البرنامج');
    put('meta', 'pw', { h: await pinHash(n), n: 4 });
    toast('تم تغيير رمز الإعدادات والأقسام');
  },
  chlp: async () => {
    const lp = D.meta.lp;
    if (lp && lp.h && !(await pinVerify('رمز دخول البرنامج الحالي', lp))) return;
    const n = await pinNew('رمز دخول البرنامج الجديد');
    if (!n) return;
    if (D.meta.pw && (await pinOk(n, D.meta.pw.h))) return toast('اختر رمزاً مختلفاً عن رمز الإعدادات');
    put('meta', 'lp', { h: await pinHash(n), n: 4 });
    toast('تم تغيير رمز دخول البرنامج');
  },
  cat: d => {
    V.cat = d.id;
    render(true);
  },
  pcat: d => {
    V.cat = d.id || '';
    render(true);
  },
  add: d => {
    /* v228 منع البيع تحت الصفر */ return negGate(d.id, () => {
      const r = (() => {
        const it = D.items[d.id];
        if (!it) return;
        let i = V.cart.findIndex(l => l.id == d.id);
        if (i < 0) {
          V.cart.push({ id: d.id, tg: it.tag, n: it.name, p: it.price, c: it.cost || 0, q: 1 });
          i = V.cart.length - 1;
        } else V.cart[i].q++;
        V.sel = i;
        render(true);
      })();
      /* v221 تنبيه البيع */ try {
        if (d.id) stockWarn(d.id);
      } catch (x) {}
      return r;
    });
  },
  inc: d => {
    /* v228 */ return negGate((V.cart[d.i] || {}).id, () => {
      const r = (() => {
        V.cart[d.i].q++;
        render(true);
      })();
      /* v221 */ try {
        const id = (V.cart[d.i] || {}).id;
        if (id) stockWarn(id);
      } catch (x) {}
      return r;
    });
  },
  dec: d => {
    if (V.cart[d.i].q > 1) V.cart[d.i].q--;
    render(true);
  },
  rm: d => {
    V.cart.splice(d.i, 1);
    V.sel = -1;
    if (!V.cart.length) V.pe = null;
    render(true);
  },
  pr: d => {
    V.sel = +d.i;
    A.chg();
  },
  chg: () => {
    const l = V.cart[V.sel];
    if (!l) return toast('اختر مادة من الفاتورة أولاً');
    ask('تغيير السعر — ' + l.n, [['p', 'السعر الجديد (' + CUR + ')', 'number', l.p]], o => {
      l.p = o.p;
      render(true);
      const f = $('#q');
      if (f) f.focus();
    });
  },
  ret: () => {
    if (!can('ret')) return noPerm();
    V.ret = !V.ret;
    render(true);
  },
  new: () => {
    V.pe = null;
    V.cart = [];
    V.ret = false;
    V.sel = -1;
    V.cust = '';
    V.cpre = null;
    render(true);
  },
  custom: () =>
    ask(
      'بند حر (غير مسجّل بالمواد)',
      [
        ['n', 'الوصف', 'text', ''],
        ['p', 'السعر (' + CUR + ')', 'number', ''],
        ['q', 'الكمية', 'number', 1],
        ['c', 'التكلفة (اختياري)', 'number', '']
      ],
      o => {
        const n = (o.n || '').trim(),
          pr = +o.p,
          q = +o.q;
        if (!n || !(pr >= 0) || o.p === '' || !(q > 0)) return toast('اكتب الوصف والسعر والكمية');
        V.cart.push({
          id: null,
          n,
          p: pr,
          q,
          c: o.c !== '' && +o.c > 0 ? +o.c : 0,
          ...(o.c !== '' && +o.c > 0 ? {} : { nc: 1 }),
          cu: 1
        });
        V.sel = V.cart.length - 1;
        render(true);
      }
    ),
  disc: () => {
    if (!can('disc')) return noPerm();
    if (!V.cart.length) return;
    ask(
      'خصم على الفاتورة',
      [
        [
          't',
          'نوع الخصم',
          'sel',
          V.disc ? V.disc.t : 'p',
          [
            ['p', 'نسبة مئوية %'],
            ['a', 'مبلغ ثابت (' + CUR + ')']
          ],
          null
        ],
        ['v', 'القيمة (اتركها فارغة لإلغاء الخصم)', 'number', V.disc ? V.disc.v : '']
      ],
      o => {
        const v = +o.v;
        if (!(v > 0)) {
          V.disc = null;
          return render(true);
        }
        if (o.t == 'p' && v > 100) return toast('النسبة لا تزيد عن 100');
        if (o.t == 'a' && v > gross()) return toast('الخصم أكبر من مجموع الفاتورة');
        V.disc = { t: o.t, v };
        render(true);
      }
    );
  },
  prt: () => {
    if (V.pe && D.invs[V.pe]) return printInv(D.invs[V.pe]);
    if (V.cart.length) return toast('احفظ الفاتورة أولاً (إتمام البيع) ثم اضغط طباعة');
    const L =
      V.last && D.invs[V.last] ? D.invs[V.last] : Object.values(D.invs).sort((x, y) => (y.ts || 0) - (x.ts || 0))[0];
    if (L) return printInv(L);
    toast('لا توجد فاتورة محفوظة للطباعة');
  },
  prt2: d => printInv(D.invs[d.id]),
  tagall: () => {
    const L = Object.entries(D.items)
      .filter(([, i]) => !i.tag)
      .sort((a, b) => {
        const ca = String((D.cats[a[1].cat] || {}).code || '~'),
          cb = String((D.cats[b[1].cat] || {}).code || '~');
        return ca.localeCompare(cb) || String(a[1].name).localeCompare(String(b[1].name), 'ar');
      });
    if (!L.length) return toast('كل المواد لها رمز بطاقة');
    ask(
      'ترقيم المواد',
      [
        [
          'n',
          'سيتم إعطاء رمز بطاقة تلقائي لـ ' +
            L.length +
            ' مادة بدون رمز، مرتبة حسب الصنف ثم الاسم، ابتداءً من ' +
            nextTag() +
            '. تأكيد؟',
          'ro',
          'نعم'
        ]
      ],
      () => {
        let T = tagMax() + 1;
        V.quiet = true;
        try {
          for (const [id, i] of L) put('items', id, { ...i, tag: T++ });
        } finally {
          V.quiet = false;
        }
        toast('تم ترقيم ' + L.length + ' مادة');
        render(true);
      }
    );
  },
  arvy: d => {
    V.ay = d.y;
    V.ad = null;
    V.ai = null;
    V.aerr = '';
    V.aq = '';
    V.af = d.y + '-01-01';
    V.at = d.y + '-12-31';
    render(true);
    fetch('/api/archive-data?year=' + d.y)
      .then(r => {
        if (!r.ok) throw 0;
        return r.json();
      })
      .then(j => {
        V.ad = j.invs || {};
      })
      .catch(() => {
        V.aerr = 'تعذر قراءة ملف الأرشيف';
        V.ad = {};
      })
      .finally(() => render(true));
  },
  arvo: d => {
    V.ai = d.id;
    render(true);
  },
  arvb: () => {
    V.ai = null;
    render(true);
  },
  arvp: () => {
    if (V.ad && V.ad[V.ai]) printInv(V.ad[V.ai]);
  },
  file: () => {
    const o = cur();
    o ? saveInv(o) : toast('لا توجد فاتورة');
  },
  file2: d => saveInv(D.invs[d.id]),
  save: () => {
    if (!curShift()) return toast('افتح الصندوق أولاً');
    if (!V.cart.length) return toast('الفاتورة فارغة');
    A.ptype(o => (V.cpre ? A.commit({ ...o, ...V.cpre }) : A.cinfo(o, A.commit)), tot());
  },
  ptype: (cb, tt) => {
    const m = $('#m');
    V.pcb = cb;
    V.ptot = tt;
    V.pt = true;
    const PI = {
      cash:
        '<svg viewBox="0 0 48 48" width="52" height="52" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
        '<rect x="4" y="12" width="40" height="24" rx="4" fill="#16a34a22" stroke="#16a34a" stroke-width="2.4"/>' +
        '<circle cx="24" cy="24" r="6" stroke="#16a34a" stroke-width="2.4"/><path d="M10 18v.01M38 30v.01" stroke="#16a34a" stroke-width="3.4"/>' +
        '</svg>',
      visa:
        '<svg viewBox="0 0 48 48" width="52" height="52" fill="none"><rect x="3" y="9" width="42" height="30" rx="5" fill="#1a1f71"/>' +
        '<rect x="3" y="15" width="42" height="5" fill="#f7b600" opacity=".9"/><text x="24" y="34" text-anchor="middle" ' +
        'font-family="Arial,sans-serif" font-style="italic" font-weight="900" font-size="12" fill="#fff">VISA</text>' +
        '</svg>',
      click:
        '<svg viewBox="0 0 48 48" width="52" height="52"><defs><linearGradient id="cq" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#7c3aed"/><stop offset="1" stop-color="#ec4899"/></linearGradient>' +
        '</defs><rect x="2" y="8" width="44" height="32" rx="9" fill="url(#cq)"/><text x="24" y="30" ' +
        'text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="14" fill="#fff">Cli<tspan fill="#fde047" font-size="17">Q</tspan>' +
        '</text><path d="M33 33l4 4" stroke="#fde047" stroke-width="2.4" stroke-linecap="round"/></svg>',
      split:
        '<svg viewBox="0 0 48 48" width="52" height="52" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
        '<rect x="4" y="12" width="40" height="24" rx="4" stroke="#0f766e" stroke-width="2.4" fill="#0f766e18"/>' +
        '<path d="M24 12v24" stroke="#0f766e" stroke-width="2.4" stroke-dasharray="3 3"/><circle cx="14" cy="24" r="3.5" stroke="#16a34a" stroke-width="2.2"/>' +
        '<path d="M30 20h9M30 28h6" stroke="#1a1f71" stroke-width="2.4"/></svg>',
      debt:
        '<svg viewBox="0 0 48 48" width="52" height="52" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
        '<rect x="9" y="5" width="30" height="38" rx="4" fill="#ea580c18" stroke="#ea580c" stroke-width="2.4"/>' +
        '<path d="M15 15h18M15 22h18M15 29h10" stroke="#ea580c" stroke-width="2.4"/><circle cx="33" cy="33" r="6" fill="#fff" stroke="#ea580c" stroke-width="2.2"/>' +
        '<path d="M33 30v3.5l2 1.5" stroke="#ea580c" stroke-width="2"/></svg>'
    };
    const isRet = V.tab == 'inv' && V.ec ? V.ec.ret : V.ret,
      OP = isRet ? ['cash', 'visa'] : ['cash', 'visa', 'click', 'split'],
      LB = { cash: 'Cash', visa: 'Visa', click: 'CliQ', split: 'Split', debt: 'Debt' };
    m.innerHTML =
      `<div class="box ptb"><h3>${isRet ? 'Return — Refund Type' : 'Payment Type'} — Total ${M(tt)} ${CUR}</h3>` +
      `<div class="ptg${isRet ? ' two' : ''}">${OP.map((k, n) => [k, LB[k], String(n + 1)])
        .map(([k, l, n]) => `<button data-pt=${k} class=ptc><span class=ptn>${n}</span>${PI[k]}<b>${l}</b></button>`)
        .join('')}</div>` +
      `<div class=row><button class=pri id=pok>Confirm</button><button id=no>Cancel</button></div>` +
      `</div>`;
    m.style.display = 'flex';
    const sel = k => {
      V.psel = k;
      m.querySelectorAll('[data-pt]').forEach(x => x.classList.toggle('sel', x.dataset.pt == k));
    };
    V.psel = null;
    sel('cash');
    m.querySelectorAll('[data-pt]').forEach(
      b =>
        (b.onclick = () => {
          sel(b.dataset.pt);
          b.focus();
        })
    );
    $('#pok').onclick = () => A.ptsel(V.psel || 'cash');
    $('#no').onclick = () => {
      V.pt = false;
      m.style.display = 'none';
      const f = $('#q');
      if (f) f.focus();
    };
    const f1 = m.querySelector('[data-pt=cash]');
    if (f1) f1.focus();
  },
  ptsel: k => {
    const m = $('#m'),
      t = V.ptot,
      cb = V.pcb;
    V.pt = false;
    m.style.display = 'none';
    if (k == 'split') return A.psplit();
    if (k == 'debt')
      return ask('اسم الزبون (للدين)', [['cust', 'اسم الزبون', 'text', '']], o => {
        if (!o.cust) return toast('اكتب اسم الزبون');
        cb({ debt: t, cust: o.cust });
      });
    cb({ [k]: t });
  },
  psplit: () => {
    const t = V.ptot,
      m = $('#m');
    m.innerHTML =
      `<div class=box><h3>فاتورة مقسمة — الإجمالي ${M(t)} ${CUR}</h3><label>كاش<input id=sc type=number step=any inputmode=decimal>` +
      `</label><label>فيزا<input id=sv type=number step=any inputmode=decimal></label><label>CliQ<input id=sk type=number step=any inputmode=decimal>` +
      `</label><p id=sr class=mut>المتبقي: ${M(t)}</p><div class=row><button class=pri id=ok>حفظ</button>` +
      `<button id=no>إلغاء</button></div></div>`;
    m.style.display = 'flex';
    const ins = ['sc', 'sv', 'sk'].map(i => $('#' + i)),
      upd = () => {
        const r = Math.round((t - ins.reduce((a, x) => a + (parseFloat(x.value) || 0), 0)) * CP) / CP;
        $('#sr').textContent = 'المتبقي: ' + M(r);
        $('#sr').className = Math.abs(r) < 0.0005 ? 'ok' : 'mut';
      };
    ins.forEach(x => {
      x.oninput = upd;
      x.onkeydown = ev => {
        if (ev.key == 'Enter') {
          ev.preventDefault();
          $('#ok').click();
        }
        if (ev.key == 'Escape') $('#no').click();
      };
    });
    ins[0].focus();
    $('#no').onclick = () => {
      m.style.display = 'none';
      const f = $('#q');
      if (f) f.focus();
    };
    $('#ok').onclick = () => {
      const o = {
        cash: parseFloat(ins[0].value) || 0,
        visa: parseFloat(ins[1].value) || 0,
        click: parseFloat(ins[2].value) || 0
      };
      if (Object.values(o).some(x => x < 0)) return toast('المبالغ لا تكون سالبة');
      const sm = o.cash + o.visa + o.click;
      if (Math.abs(sm - t) > 0.0005) return toast('المجموع ' + M(sm) + ' — المتبقي ' + M(t - sm));
      m.style.display = 'none';
      V.pcb(o);
    };
  },
  addcust: () =>
    A.cinfo(
      V.cpre || {},
      x => {
        V.cpre = x.cp ? { cp: x.cp, cn: x.cn || '' } : null;
        render(true);
      },
      'تأكيد'
    ),
  cinfo: (o, next, lab) => {
    const m = $('#m'),
      cs = Object.values(D.clients).sort((a, b) => (b.ts || 0) - (a.ts || 0));
    m.innerHTML =
      `<div class=box><h3>بيانات العميل (اختياري)</h3><label>رقم الهاتف<input id=cph type=tel inputmode=tel list=cphl autocomplete=off placeholder="07xxxxxxxx">` +
      `</label><datalist id=cphl>${cs.map(c => `<option value="${e(c.phone)}">${e(c.name)}</option>`).join('')}</datalist>` +
      `<label>اسم العميل<input id=cnm value="${e(o.cust || '')}" autocomplete=off></label><p id=chn class=mut>` +
      `</p><div class=row><button class=pri id=ok>${lab || 'حفظ الفاتورة'}</button><button id=sk>${lab ? 'بدون عميل' : 'تخطي'}</button>` +
      `</div></div>`;
    m.style.display = 'flex';
    const ph = $('#cph'),
      nm = $('#cnm'),
      nt = $('#chn'),
      nrm = v => v.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '');
    ph.oninput = () => {
      const k = nrm(ph.value),
        c = D.clients[k];
      if (c) {
        nm.value = c.name || nm.value;
        const n = Object.values(D.invs).filter(i => i.cp == k).length;
        nt.textContent = 'عميل سابق — ' + n + ' فاتورة';
      } else nt.textContent = '';
    };
    const go = x => {
      m.style.display = 'none';
      next(x);
    };
    $('#ok').onclick = () => {
      const k = nrm(ph.value);
      if (ph.value.trim() && k.length < 5) return toast('رقم الهاتف غير صحيح');
      go(k ? { ...o, cp: k, cn: nm.value.trim(), cust: o.cust || '' } : o);
    };
    $('#sk').onclick = () => go(o);
    m.onkeydown = ev => {
      if (ev.key == 'Enter') {
        ev.preventDefault();
        $('#ok').click();
      }
    };
    ph.focus();
  },
  scan: async () => {
    const m = $('#m');
    V.sc = { on: true, last: '', lt: 0 };
    m.innerHTML =
      `<div class="box wide"><h3>مسح الباركود بالكاميرا</h3><div class=scv><video id=scv playsinline muted autoplay>` +
      `</video><div class=scl></div></div><p class=mut id=scm style="text-align:center;min-height:22px">وجّه الكاميرا نحو الباركود (Code 128)</p>` +
      `<div class=row><button id=scr style="display:none" onclick="V.sc.on=false;A.scan()">إعادة المحاولة</button>` +
      `<button id=scf>📷 التقاط صورة</button><button class=pri id=no>إغلاق</button></div><input id=scfi type=file accept="image/*" capture=environment hidden>` +
      `</div>`;
    m.style.display = 'flex';
    const vid = $('#scv'),
      msg = t => {
        const e = $('#scm');
        if (e) e.textContent = t;
      };
    let st = null,
      tm = null;
    const stop = () => {
      V.sc.on = false;
      clearTimeout(tm);
      if (st) st.getTracks().forEach(t => t.stop());
      m.style.display = 'none';
      const f = $('#q');
      if (f && FINE()) f.focus();
    };
    $('#no').onclick = stop;
    const hit = c => {
      c = String(c).trim();
      const n = Date.now();
      if (!c || (c == V.sc.last && n - V.sc.lt < 2200)) return;
      V.sc.last = c;
      V.sc.lt = n;
      const f =
        Object.entries(D.items).find(
          ([, i]) =>
            String(i.code || '')
              .trim()
              .toLowerCase() == c.toLowerCase()
        ) || Object.entries(D.items).find(([, i]) => String(i.tag || '').trim() == c);
      try {
        window.scBeep && scBeep(!!f);
      } catch (x) {}
      try {
        navigator.vibrate && navigator.vibrate(f ? 60 : [80, 60, 80]);
      } catch (x) {}
      if (f) {
        A.add({ id: f[0] });
        msg('✓ ' + f[1].name + ' — أُضيفت للفاتورة');
      } else msg('الكود غير موجود بالمواد: ' + c);
    };
    $('#scf').onclick = () => $('#scfi').click();
    $('#scfi').onchange = async ev => {
      const fl = ev.target.files[0];
      if (!fl) return;
      msg('جاري قراءة الصورة…');
      if (!window.BarcodeDetector && !window.ZXing) {
        try {
          await scLoadZX();
        } catch (x) {
          return msg('تعذّر تحميل قارئ الباركود (يحتاج إنترنت)');
        }
      }
      try {
        const bm = await createImageBitmap(fl),
          k = Math.min(1, 1800 / Math.max(bm.width, bm.height)),
          cv = document.createElement('canvas');
        cv.width = Math.round(bm.width * k);
        cv.height = Math.round(bm.height * k);
        cv.getContext('2d').drawImage(bm, 0, 0, cv.width, cv.height);
        const c = await scDecode(cv);
        if (c) {
          V.sc.last = '';
          hit(c);
        } else msg('لم أستطع قراءة الكود — قرّب الكاميرا وتأكد من الإضاءة وأعد المحاولة');
      } catch (x) {
        msg('تعذّر قراءة الصورة');
      }
      ev.target.value = '';
    };
    if (!window.BarcodeDetector) {
      try {
        await scLoadZX();
      } catch (x) {
        msg('تعذّر تحميل قارئ الباركود (يحتاج إنترنت) — جرّب زر التقاط صورة');
      }
    }
    const cv = document.createElement('canvas'),
      cx = cv.getContext('2d', { willReadFrequently: true });
    const tick = async () => {
      if (!V.sc.on) return;
      if (vid.videoWidth) {
        cv.width = vid.videoWidth;
        cv.height = vid.videoHeight;
        cx.drawImage(vid, 0, 0);
        const c = await scDecode(cv);
        if (c) hit(c);
      }
      tm = setTimeout(tick, 160);
    };
    let er = '';
    const why = () => {
      let pl = '';
      try {
        if (document.featurePolicy && !document.featurePolicy.allowsFeature('camera'))
          pl = ' — الإطار الذي يعرض البرنامج لا يسمح بالكاميرا';
      } catch (x) {}
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia)
        return 'المتصفح لا يوفّر الكاميرا لهذه الصفحة (يتطلب اتصالاً آمناً HTTPS)' + pl;
      if (er == 'NotAllowedError' || er == 'SecurityError')
        return (
          'الكاميرا مرفوضة (' + er + ')' + pl + '. اسمح للكاميرا من إعدادات المتصفح للموقع ثم اضغط «إعادة المحاولة»'
        );
      if (er == 'NotFoundError' || er == 'OverconstrainedError') return 'لم أجد كاميرا على الجهاز (' + er + ')';
      if (er == 'NotReadableError') return 'الكاميرا مستخدمة من تطبيق آخر — أغلقه وأعد المحاولة';
      return 'تعذّر فتح الكاميرا' + (er ? ' (' + er + ')' : '') + pl;
    };
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      for (const c of [
        { video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } },
        { video: { facingMode: 'environment' } },
        { video: true }
      ]) {
        try {
          st = await navigator.mediaDevices.getUserMedia({ ...c, audio: false });
          break;
        } catch (x) {
          er = (x && x.name) || String(x);
          if (er == 'NotAllowedError' || er == 'SecurityError' || er == 'NotFoundError') break;
        }
      }
    }
    if (st) {
      if (!V.sc.on) {
        st.getTracks().forEach(t => t.stop());
        return;
      }
      try {
        vid.srcObject = st;
        await vid.play();
        tick();
      } catch (x) {
        er = (x && x.name) || 'PlayError';
        st.getTracks().forEach(t => t.stop());
        st = null;
      }
    }
    if (!st) {
      const v = $('.scv');
      if (v) v.style.display = 'none';
      msg(why());
      const r = $('#scr');
      if (r) r.style.display = '';
    }
  },
  clq: () => {},
  acct: d => {
    V.ac = d.id;
    render(true);
  },
  accp: d => {
    const n = new Date(),
      p = x => dkey(x.getTime());
    let f,
      t = new Date(n);
    if (d.id == 'today') f = n;
    else if (d.id == 'month') f = new Date(n.getFullYear(), n.getMonth(), 1);
    else if (d.id == 'pmonth') {
      f = new Date(n.getFullYear(), n.getMonth() - 1, 1);
      t = new Date(n.getFullYear(), n.getMonth(), 0);
    } else f = new Date(n.getFullYear(), 0, 1);
    V.af = p(f);
    V.at = p(t);
    render(true);
  },
  expadd: () =>
    ask(
      'مصروف جديد',
      [
        ['d', 'التاريخ', 'date', tdy()],
        ['c', 'البند (إيجار، رواتب، كهرباء…)', 'text', ''],
        ['a', 'المبلغ', 'number', ''],
        ['n', 'ملاحظة (اختياري)', 'text', '']
      ],
      o => {
        const ts = new Date(o.d + 'T12:00:00').getTime();
        if (!o.c || !(o.a > 0) || isNaN(ts)) return toast('اكتب البند ومبلغاً صحيحاً وتاريخاً');
        put('expenses', uid(), { ts, cat: o.c.trim(), amt: +o.a, note: (o.n || '').trim() });
        toast('تم حفظ المصروف');
      }
    ),
  expdel: d => ask('حذف المصروف؟', [], () => del('expenses', d.id)),
  accx: async () => {
    if (typeof XLSX == 'undefined') return toast('تعذر تحميل مكتبة Excel');
    const rg = accRange();
    if (!rg) return toast('اختر فترة صحيحة');
    const R = accCalc(rg[0], rg[1]),
      wb = XLSX.utils.book_new(),
      add = (n, a, w) => {
        const x = XLSX.utils.aoa_to_sheet(a);
        x['!cols'] = (w || []).map(c => ({ wch: c }));
        XLSX.utils.book_append_sheet(wb, x, n);
      },
      r3 = v => Math.round(v * CP) / CP;
    add(
      'الأرباح والخسائر',
      [
        ['البند', 'المبلغ (' + CUR + ')'],
        ['من', V.af],
        ['إلى', V.at],
        ['المبيعات الإجمالية', r3(R.gross)],
        ['المرتجعات', r3(R.ret)],
        ['صافي المبيعات', r3(R.net)],
        ['تكلفة البضاعة المباعة', r3(R.cogsN)],
        ['مجمل الربح', r3(R.gp)],
        ['المصاريف', r3(R.expT)],
        ['صافي الربح / (الخسارة)', r3(R.np)],
        [''],
        ['مشتريات الفترة', r3(R.purT)],
        ['مقبوضات كاش', r3(R.pay.cash)],
        ['مقبوضات فيزا', r3(R.pay.visa)],
        ['مقبوضات CliQ', r3(R.pay.click)],
        ['مبيعات دين', r3(R.pay.debt)]
      ],
      [34, 16]
    );
    add(
      'المبيعات يومي',
      [
        ['التاريخ', 'فواتير', 'مبيعات', 'مرتجعات', 'الصافي', 'التكلفة', 'الربح'],
        ...Object.keys(R.days)
          .sort()
          .map(d => {
            const x = R.days[d];
            return [d, x.n, r3(x.s), r3(x.r), r3(x.s - x.r), r3(x.c), r3(x.s - x.r - x.c)];
          })
      ],
      [14, 10, 12, 12, 12, 12, 12]
    );
    add(
      'فواتير المبيعات',
      [
        ['رقم', 'التاريخ', 'الدفع', 'الإجمالي', 'الربح'],
        ...R.sInv
          .sort((a, b) => a.ts - b.ts)
          .map(i => [
            i.no,
            fd(i.ts),
            pl(i),
            r3(i.total),
            r3(i.total - i.lines.reduce((s, l) => s + (l.c || 0) * l.q, 0))
          ])
      ],
      [10, 22, 24, 12, 12]
    );
    add(
      'المردودات',
      [
        ['رقم', 'التاريخ', 'الدفع', 'القيمة', 'التكلفة'],
        ...R.rInv.map(i => [i.no, fd(i.ts), pl(i), r3(i.total), r3(i.lines.reduce((s, l) => s + (l.c || 0) * l.q, 0))])
      ],
      [10, 22, 24, 12, 12]
    );
    add(
      'المشتريات',
      [
        ['رقم', 'التاريخ', 'المورد', 'الإجمالي'],
        ...R.pur.sort((a, b) => a.ts - b.ts).map(p => [p.no, dt(p.ts), p.sup || '', r3(p.total)])
      ],
      [10, 14, 24, 12]
    );
    add(
      'المصاريف',
      [
        ['التاريخ', 'البند', 'ملاحظة', 'المبلغ'],
        ...R.exp.sort((a, b) => a.ts - b.ts).map(x => [dt(x.ts), x.cat || '', x.note || '', r3(x.amt)])
      ],
      [14, 24, 24, 12]
    );
    add(
      'أرباح المواد',
      [
        ['رمز البطاقة', 'المادة', 'الكمية', 'المبيعات', 'التكلفة', 'الربح'],
        ...Object.values(R.items)
          .sort((a, b) => b.s - b.c - (a.s - a.c))
          .map(x => [x.tg || '', x.n, x.q, r3(x.s), r3(x.c), r3(x.s - x.c)])
      ],
      [12, 30, 10, 12, 12, 12]
    );
    const buf = XLSX.write(I18N.wb(wb), { bookType: 'xlsx', type: 'array' });
    try {
      const x = await claude.use('downloads');
      if (!x) return toast('الحفظ غير متاح هنا');
      await x.save({
        filename: 'accounting-' + V.af + '_' + V.at + '.xlsx',
        data: new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      });
    } catch (x) {
      toast('لم يتم الحفظ');
    }
  },

  impdl: async d => {
    if (d.k == 'itm') return A.xdl();
    if (typeof XLSX == 'undefined') return toast('تعذر تحميل مكتبة Excel');
    const t = IMP[d.k],
      wb = XLSX.utils.book_new(),
      w = XLSX.utils.aoa_to_sheet([t.h, ...t.ex]);
    w['!cols'] = t.h.map(() => ({ wch: 22 }));
    XLSX.utils.book_append_sheet(wb, w, t.sh);
    const w2 = XLSX.utils.aoa_to_sheet([
      ['تعليمات: ' + t.t],
      [t.d],
      ['التاريخ بصيغة YYYY-MM-DD. السطور الأولى في النموذج أمثلة — احذفها أو اكتب فوقها.'],
      ['المادة تُعرَّف بالباركود أو بالاسم، ويجب أن تكون موجودة بالبرنامج (استورد المواد أولاً).']
    ]);
    w2['!cols'] = [{ wch: 100 }];
    XLSX.utils.book_append_sheet(wb, w2, 'تعليمات');
    const buf = XLSX.write(I18N.wb(wb), { bookType: 'xlsx', type: 'array' });
    try {
      const x = await claude.use('downloads');
      if (!x) return toast('الحفظ غير متاح هنا');
      await x.save({
        filename: t.f,
        data: new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      });
    } catch (x) {
      toast('لم يتم الحفظ');
    }
  },
  xtra: () => {
    if (typeof XLSX == 'undefined') return toast('تعذر تحميل مكتبة Excel');
    const f = document.createElement('input');
    f.type = 'file';
    f.accept = '.xlsx,.xls';
    f.onchange = () => {
      if (!f.files[0]) return;
      const rd = new FileReader();
      rd.onload = async () => {
        let rows;
        try {
          const wb = await XLSX.read(rd.result, { type: 'array' });
          rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '' });
        } catch (x) {
          return toast('تعذر قراءة الملف');
        }
        xtDo(rows);
      };
      rd.readAsArrayBuffer(f.files[0]);
    };
    f.click();
  },
  impup: d => {
    if (d.k == 'itm') return A.xup();
    const f = document.createElement('input');
    f.type = 'file';
    f.accept = '.xlsx,.xls';
    f.onchange = () => {
      if (!f.files[0]) return;
      if (typeof XLSX == 'undefined') return toast('تعذر تحميل مكتبة Excel');
      const rd = new FileReader();
      rd.onload = async () => {
        let rows;
        try {
          const wb = await XLSX.read(rd.result, { type: 'array' });
          rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '' });
        } catch (x) {
          return toast('تعذر قراءة الملف');
        }
        impDo(d.k, rows);
      };
      rd.readAsArrayBuffer(f.files[0]);
    };
    f.click();
  },
  cledit: d => {
    const c = D.clients[d.id];
    ask('تعديل العميل', [['n', 'الاسم', 'text', c.name || '']], o => put('clients', d.id, { ...c, name: o.n.trim() }));
  },
  cldel: d =>
    cdel('حذف العميل (الفواتير تبقى)', () => {
      del('clients', d.id);
      V.cl = null;
      render(true);
    }),
  clv: d => {
    V.cl = d.id;
    render(true);
  },
  clback: () => {
    V.cl = null;
    render(true);
  },
  commit: o => {
    if (V.pe && V.cart.length) {
      const id = V.pe,
        old = D.invs[id];
      if (!old) {
        V.pe = null;
        return toast('الفاتورة غير موجودة');
      }
      const dd = new Date(old.ts),
        p = x => String(x).padStart(2, '0');
      V.ei = id;
      V.ec = {
        lines: dl().map(l => ({ ...l })),
        pay: { cash: o.cash || 0, visa: o.visa || 0, click: o.click || 0, debt: o.debt || 0 },
        cust: (o.debt > 0 ? o.cust : '') || '',
        ret: !!V.ret,
        d: dd.getFullYear() + '-' + p(dd.getMonth() + 1) + '-' + p(dd.getDate()),
        t: p(dd.getHours()) + ':' + p(dd.getMinutes())
      };
      A.esave();
      if (V.ei) {
        V.ei = null;
        V.ec = null;
        return;
      }
      V.pe = null;
      V.cart = [];
      V.disc = null;
      V.ret = false;
      V.sel = -1;
      render(true);
      return;
    }
    const sh = curShift();
    if (!sh || !V.cart.length) return;
    const t = tot(),
      g = V.ret ? -1 : 1,
      id = uid(),
      p = { cash: o.cash || 0, visa: o.visa || 0, click: o.click || 0, debt: o.debt || 0 };
    const no = V.ret ? retNo() : nextNo(),
      rt = V.ret;
    put('invs', id, {
      no,
      ...(V.ret ? { rs: 1 } : {}),
      g: nextG(),
      ts: Date.now(),
      lines: dl(),
      disc: Math.round((gross() - t) * CP) / CP,
      total: t,
      pay: p,
      cust: p.debt > 0 ? o.cust : '',
      ...(o.cp ? { cp: o.cp, cn: o.cn || '' } : {}),
      ret: V.ret,
      sh: sh[0],
      ...(V.staff ? { st: V.staff.id, sn: V.staff.name } : {})
    });
    if (o.cp) {
      const oc = D.clients[o.cp] || {};
      put('clients', o.cp, { name: o.cn || oc.name || '', phone: o.cp, ts: Date.now() });
    }
    V.cart.forEach(l => {
      const it = D.items[l.id];
      if (it) put('items', l.id, { ...it, qty: (it.qty || 0) - g * l.q });
    });
    if (p.debt > 0) {
      let cid = Object.keys(D.custs).find(k => D.custs[k].name == o.cust) || uid();
      const c = D.custs[cid] || { name: o.cust, bal: 0 };
      put('custs', cid, { ...c, name: o.cust, bal: (c.bal || 0) + g * p.debt });
    }
    V.last = id;
    V.cpre = null;
    V.cart = [];
    V.disc = null;
    V.ret = false;
    V.sel = -1;
    render(true);
    saleDone(no, t, rt);
    const f = $('#q');
    if (f) f.focus();
  },
  vi: d => {
    V.inv = d.id;
    render(true);
  },
  back: () => {
    V.inv = null;
    V.stm = null;
    render(true);
  },
  openForce: () => {
    const m = $('#m');
    V.fo = true;
    m.innerHTML =
      '<div class=box><h3>فتح الصندوق — إجباري</h3><p class=mut>لا يمكن البدء بالبيع قبل فتح الصندوق. أدخل المبلغ الافتتاحي (الكاش الموجود بالصندوق).</p>' +
      '<label style="display:block;font-size:13px;color:var(--mut)">المبلغ الافتتاحي (${CUR})<input id=foa type=number step=any inputmode=decimal value=0>' +
      '</label><div class=row><button class=pri id=ok>فتح الصندوق وبدء البيع</button><button id=no>رجوع للرئيسية</button>' +
      '</div></div>';
    m.style.display = 'flex';
    const i = $('#foa');
    i.focus();
    i.select();
    i.onkeydown = ev => {
      if (ev.key == 'Enter') $('#ok').click();
    };
    $('#no').onclick = () => {
      V.fo = false;
      m.style.display = 'none';
      V.tab = 'home';
      render(true);
    };
    $('#ok').onclick = () => {
      const v = parseFloat(i.value);
      if (isNaN(v) || v < 0) {
        toast('أدخل مبلغاً صحيحاً (يمكن أن يكون 0)');
        return;
      }
      V.fo = false;
      m.style.display = 'none';
      put('shifts', uid(), { open: Date.now(), oa: v });
      toast('تم فتح الصندوق');
    };
  },
  open: () =>
    ask('فتح صندوق', [['a', 'المبلغ الافتتاحي', 'number', 0]], o => {
      put('shifts', uid(), { open: Date.now(), oa: o.a });
      toast('تم فتح الصندوق');
    }),
  close: () => {
    const c = curShift();
    if (!c) return;
    const [id, s] = c,
      u = closeSum(id, {}),
      dd = shiftDet(id),
      m = $('#m'),
      kv = (l, v) => `<div class=kv><span>${l}</span><b>${v}</b></div>`;
    m.innerHTML =
      `<div class="box wide"><h3>ملخص حركة الصندوق</h3>${kv('وقت الفتح', fd(s.open))}${kv('وقت الإغلاق', fd(Date.now()))}${kv('المبلغ الافتتاحي', M(s.oa))}` +
      `<hr style="border:0;border-top:1px solid var(--bd)">${kv('مبيعات الكاش', M(u.cash))}${kv('مبيعات الفيزا', M(u.visa))}${kv('مبيعات CliQ', M(u.click))}` +
      `${u.debt ? kv('مبيعات الدين', M(u.debt)) : ''}<div class=tot><span>مجموع المبيعات</span><b>${M(u.total)} ${CUR}` +
      `</b></div>${bxE(id) ? kv('مصاريف من الصندوق', '-' + M(bxE(id))) : ''}${kv('الكاش المتوقع بالصندوق', M(s.oa + u.cash - bxE(id)))}<h4 style="margin:12px 0 4px">تفاصيل حركة البيع والمرتجع</h4>` +
      `<div class=kv><span>فواتير البيع (${dd.sn})</span><b>${M(dd.st)}</b></div><div class=kv><span>فواتير المرتجع (${dd.rn})</span>` +
      `<b class=bad>${dd.rn ? '-' : ''}${M(dd.rt)}</b></div><label style="display:block;margin-top:8px;font-size:13px;color:var(--mut)">الكاش الفعلي الموجود بالصندوق بعد العدّ (${CUR}) — إجباري<input id=cnt type=number step=any inputmode=decimal placeholder="0.000">` +
      `</label><div class=kv id=dif><span>الفرق عن المتوقع</span><b>—</b></div><div class=row><button class=pri id=ok>إغلاق الصندوق</button>` +
      `<button id=no>رجوع</button></div></div>`;
    m.style.display = 'flex';
    const ex = s.oa + u.cash - bxE(id),
      ci = $('#cnt');
    ci.focus();
    ci.oninput = () => {
      const v = parseFloat(ci.value),
        d = $('#dif b');
      if (isNaN(v)) {
        d.textContent = '—';
        d.className = '';
        return;
      }
      const df = Math.round((v - ex) * CP) / CP;
      d.textContent = (df > 0 ? '+' : '') + M(df);
      d.className = df < 0 ? 'bad' : df > 0 ? 'ok' : '';
    };
    ci.onkeydown = ev => {
      if (ev.key == 'Enter') $('#ok').click();
    };
    $('#no').onclick = () => (m.style.display = 'none');
    $('#ok').onclick = () => {
      const v = parseFloat(ci.value);
      if (isNaN(v) || v < 0) {
        toast('أدخل قيمة الكاش الفعلي بالصندوق');
        ci.focus();
        return;
      }
      V.cnt = v;
      m.style.display = 'none';
      A.doclose();
    };
  },
  arch: () => {
    const m = $('#m'),
      cy = new Date().getFullYear(),
      c = {};
    Object.values(D.invs).forEach(i => {
      const y = new Date(i.ts).getFullYear();
      if (y < cy) c[y] = (c[y] || 0) + 1;
    });
    const ys = Object.keys(c).sort();
    m.innerHTML =
      '<div class="box"><h3>أرشفة سنة قديمة</h3><p class=mut>تنقل فواتير ومشتريات السنة المختارة إلى ' +
      'ملف Excel منفصل داخل مجلد Data\\Archive وتحذفها من البرنامج لتخفيف الحجم. تؤخذ نسخة احتياطية ' +
      'كاملة قبل النقل.</p>' +
      (ys.length
        ? ys
            .map(
              y =>
                '<button class=pri style="display:block;width:100%;margin:6px 0" data-y="' +
                y +
                '">' +
                y +
                ' — ' +
                c[y] +
                ' فاتورة</button>'
            )
            .join('')
        : '<p class=mut>لا توجد سنوات قديمة للأرشفة</p>') +
      '<div class=row><button id=ano>إلغاء</button></div></div>';
    m.style.display = 'flex';
    $('#ano').onclick = () => {
      m.style.display = 'none';
    };
    m.querySelectorAll('[data-y]').forEach(
      b =>
        (b.onclick = () => {
          const y = b.dataset.y;
          m.style.display = 'none';
          cdel('أرشفة سنة ' + y, async () => {
            try {
              const r = await fetch('/api/archive?year=' + y, { method: 'POST' });
              if (!r.ok) throw 0;
              const t = (await r.text()).split('|');
              toast('تمت الأرشفة: ' + t[0] + ' فاتورة');
              setTimeout(() => location.reload(), 1800);
            } catch (x) {
              toast('تعذرت الأرشفة — أغلق ملف Excel وحاول مجدداً');
            }
          });
        })
    );
  },
  bkp: () => backupClose(null, null),
  bkdir: async () => {
    if (await BK.pick()) render(true);
  },
  bkon: async () => {
    if (await BK.perm(true)) {
      await BK.auto();
      toast('تم تفعيل النسخ التلقائي ✓');
      render(true);
    } else toast('ما انعطى الإذن');
  },
  clrsb: d => {
    const f = document.getElementById(d.for);
    if (!f) return;
    f.value = '';
    f.dispatchEvent(new Event('input', { bubbles: true }));
    f.focus();
  },
  diag: async () => {
    const m = $('#m'),
      rows = [],
      paint = () => {
        const t = m.querySelector('#dg');
        if (t) {
          t.value = rows.join('\n');
          t.scrollTop = t.scrollHeight;
        }
      },
      R = (ok, t, d) => {
        rows.push(
          (ok === true ? '[OK]   ' : ok === false ? '[FAIL] ' : '[i]    ') +
            t +
            (d != null && d !== '' ? ' : ' + d : '')
        );
        paint();
      },
      TO = (p, ms, n) =>
        Promise.race([
          p,
          new Promise((_, no) => setTimeout(() => no(new Error('timeout ' + ms / 1000 + 's ' + n)), ms))
        ]);
    m.innerHTML =
      '<div class="box wide"><h3>فحص النظام</h3><textarea id=dg readonly dir=ltr style="width:100%;height:320px;font:12px/1.55 ' +
      'Consolas,monospace;background:var(--card);color:var(--fg);border:1px solid var(--bd);border-radius:10px;padding:8px;box-sizing:border-box">' +
      '</textarea><div class=btns><button class=pri id=dgc>نسخ التقرير</button><button id=dgx>إغلاق</button>' +
      '</div></div>';
    m.style.display = 'flex';
    $('#dgx').onclick = () => {
      m.style.display = 'none';
    };
    $('#dgc').onclick = async () => {
      const t = m.querySelector('#dg');
      try {
        await navigator.clipboard.writeText(t.value);
        toast('تم نسخ التقرير');
      } catch (x) {
        t.select();
        document.execCommand('copy');
        toast('تم نسخ التقرير');
      }
    };
    R(null, 'Time', new Date().toString());
    R(
      null,
      'Page',
      location.protocol +
        '//' +
        location.host +
        '  secureContext=' +
        isSecureContext +
        '  inIframe=' +
        (top !== self) +
        '  LOCAL=' +
        !!window.LOCAL
    );
    R(null, 'Browser', navigator.userAgent);
    R(
      null,
      'Screen',
      innerWidth +
        'x' +
        innerHeight +
        ' dpr=' +
        devicePixelRatio +
        ' online=' +
        navigator.onLine +
        ' lang=' +
        navigator.language
    );
    R(
      null,
      'Data',
      Object.keys(D)
        .map(c => c + ':' + Object.keys(D[c] || {}).length)
        .join('  ')
    );
    try {
      localStorage.setItem('__t', '1');
      localStorage.removeItem('__t');
      R(true, 'localStorage');
    } catch (x) {
      R(false, 'localStorage', x.name);
    }
    if (window.LOCAL) {
      try {
        let t = performance.now(),
          r = await TO(fetch('/api/ping'), 4000, 'ping');
        R(r.ok, 'server /api/ping', Math.round(performance.now() - t) + 'ms');
        t = performance.now();
        r = await TO(fetch('/api/all'), 15000, 'all');
        const tx = await r.text();
        R(r.ok, 'server /api/all', Math.round(performance.now() - t) + 'ms ' + tx.length + ' bytes');
        const w = await fetch('/api/doc/meta/__diag', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: '{"t":1}'
        });
        const dl = await fetch('/api/doc/meta/__diag', { method: 'DELETE' });
        R(w.ok && dl.ok, 'server write/delete test', w.status + '/' + dl.status);
        const lg = await (await fetch('/api/log')).text();
        R(null, 'server.log (tail)', lg.trim().split(/\r?\n/).slice(-8).join(' || ') || '(empty)');
      } catch (x) {
        R(false, 'server', x.message || x);
      }
    }
    const md = navigator.mediaDevices;
    R(!!(md && md.getUserMedia), 'camera API (mediaDevices.getUserMedia)');
    try {
      const q = await navigator.permissions.query({ name: 'camera' });
      R(null, 'camera permission', q.state);
    } catch (x) {
      R(null, 'camera permission', 'query not supported');
    }
    try {
      const pf = document.featurePolicy || document.permissionsPolicy;
      if (pf) R(pf.allowsFeature('camera'), 'page policy allows camera');
    } catch (x) {}
    if (md) {
      try {
        const dv = await TO(md.enumerateDevices(), 5000, 'enumerate'),
          vs = dv.filter(d => d.kind == 'videoinput');
        window.__nocam = !vs.length;
        R(
          vs.length > 0 ? true : null,
          'video inputs',
          vs.length
            ? vs.length + ' ' + vs.map(d => d.label || '(no label)').join(' | ')
            : '0 — no camera on this device (barcode scanner works normally)'
        );
      } catch (x) {
        R(false, 'enumerateDevices', x.message);
      }
      if (window.__nocam) R(null, 'open camera', 'skipped (no camera)');
      else
        try {
          const st = await TO(md.getUserMedia({ video: true }), 15000, 'getUserMedia'),
            t = st.getVideoTracks()[0];
          R(
            true,
            'open camera',
            (t && t.label) + ' ' + JSON.stringify(t && t.getSettings ? t.getSettings() : {}).slice(0, 90)
          );
          st.getTracks().forEach(x => x.stop());
        } catch (x) {
          R(false, 'open camera', (x.name || '') + ': ' + (x.message || x));
        }
    }
    let bf = '';
    try {
      bf = window.BarcodeDetector ? (await BarcodeDetector.getSupportedFormats()).join(',') : '';
    } catch (x) {}
    R(
      window.BarcodeDetector ? true : null,
      'BarcodeDetector',
      window.BarcodeDetector ? bf : 'not supported — ZXing is used instead'
    );
    try {
      await TO(scLoadZX(), 12000, 'zxing');
      R(!!window.ZXing, 'ZXing library (cdn)');
    } catch (x) {
      R(false, 'ZXing library (cdn)', x.message || 'load failed');
    }
    try {
      const r = await TO(
        fetch('https://api.open-meteo.com/v1/forecast?latitude=31.9&longitude=35.9&current=temperature_2m'),
        8000,
        'weather'
      );
      R(r.ok, 'internet / weather API', r.status);
    } catch (x) {
      R(false, 'internet / weather API', x.message || 'blocked');
    }
    if (window.SBR || sbCfg()) {
      const S = window.SBR,
        cf = sbCfg();
      R(null, '--- Supabase ---', '');
      R(!!S && !!window.SBON, 'Supabase mode', cf ? cf.url : 'no config');
      if (S) {
        R(!!S.cl, 'client connected', S.cl ? 'yes' : 'offline (no client)');
        R(!window.SBOFF, 'online state', window.SBOFF ? 'OFFLINE' : 'ok');
        R(
          sbQ.q.length == 0,
          'pending queue',
          sbQ.q.length +
            ' op(s)' +
            (sbQ.q.length
              ? ' [' +
                sbQ.q
                  .slice(0, 5)
                  .map(x => x.t + ':' + (x.c || x.why))
                  .join(', ') +
                ']'
              : '')
        );
        let dead = 0;
        try {
          dead = JSON.parse(localStorage.getItem('sbdead') || '[]').length;
        } catch (x) {}
        R(dead == 0, 'failed ops (dead)', dead);
        if (S.cl) {
          try {
            let t = performance.now();
            const r = await TO(S.cl.from('kv').select('id').eq('coll', 'meta').limit(1), 10000, 'supabase');
            R(
              !r.error,
              'cloud round-trip',
              r.error ? r.error.message || r.error.code || 'error' : Math.round(performance.now() - t) + 'ms'
            );
            const bad = [];
            let tot = 0;
            for (const c of Object.keys(D)) {
              const h = await TO(
                S.cl.from('kv').select('id', { count: 'exact', head: true }).eq('coll', c),
                10000,
                'count ' + c
              );
              if (h.error) {
                bad.push(c + ':err');
                continue;
              }
              const loc = Object.keys(D[c] || {}).length;
              tot += h.count || 0;
              if ((h.count || 0) !== loc) bad.push(c + ' cloud=' + h.count + ' local=' + loc);
            }
            R(!bad.length, 'cloud vs local counts', bad.length ? bad.join('; ') : 'match (' + tot + ' rows)');
            const b = await TO(S.cl.from('kv').select('id').eq('coll', '_backup'), 10000, 'backups');
            if (!b.error) {
              const ids = (b.data || []).map(x => x.id).sort();
              R(
                ids.length > 0,
                'cloud backups',
                ids.length +
                  (ids.length ? ' - latest ' + new Date(+ids[ids.length - 1].slice(3)).toLocaleString('en-GB') : '')
              );
            }
            const u = await S.cl.auth.getSession();
            R(
              !!(u.data && u.data.session),
              'auth session',
              u.data && u.data.session && u.data.session.user ? u.data.session.user.email : 'signed in'
            );
          } catch (x) {
            R(false, 'cloud checks', x.message || x);
          }
        }
        try {
          const ic = await TO(
            new Promise((ok, no) => {
              const r = indexedDB.open('shopcache', 1);
              r.onupgradeneeded = () => {
                try {
                  r.result.createObjectStore('c');
                } catch (x) {}
              };
              r.onerror = () => no(r.error);
              r.onsuccess = () => {
                try {
                  const g = r.result.transaction('c').objectStore('c').get('sbcache');
                  g.onsuccess = () => ok(g.result || null);
                  g.onerror = () => no(g.error);
                } catch (x) {
                  no(x);
                }
              };
            }),
            8000,
            'indexedDB'
          );
          const ls = (localStorage.getItem('sbcache') || '').length,
            n = ic ? JSON.stringify(ic).length : ls;
          R(
            n > 0,
            'local cache size',
            Math.round(n / 1024) +
              ' KB' +
              (ic
                ? ' (IndexedDB, saved ' + (ic.__ts ? new Date(ic.__ts).toLocaleString('en-GB') : '?') + ')'
                : ls
                  ? ' (localStorage)'
                  : ' (none)')
          );
        } catch (x) {
          R(false, 'local cache', x.message || String(x));
        }
        try {
          const sg = navigator.storage;
          if (sg && sg.estimate) {
            const es = await sg.estimate(),
              p = sg.persisted ? await sg.persisted() : null;
            R(
              p === false ? false : true,
              'device storage',
              Math.round((es.usage || 0) / 1048576) +
                ' MB used of ' +
                Math.round((es.quota || 0) / 1073741824) +
                ' GB' +
                (p != null ? ' — persistent: ' + (p ? 'yes' : 'no') : '')
            );
          }
        } catch (x) {}
      }
    }
    if (window.fbDiag) {
      R(null, '--- Firebase ---', '');
      try {
        const f = await TO(window.fbDiag(), 40000, 'firebase');
        R(
          f.seed > 0,
          'Firebase full copy',
          f.seed > 0 ? new Date(f.seed).toLocaleString('en-GB') : f.seed == 0 ? 'not uploaded yet' : 'unreachable'
        );
        R(f.seed >= 0, 'Firebase round-trip', f.rt + 'ms');
        R(f.q == 0, 'Firebase pending', f.q + ' op(s)');
        if (f.bad)
          R(!f.bad.length, 'Firebase vs local counts', f.bad.length ? f.bad.join('; ') : 'match (' + f.tot + ' rows)');
        R(null, 'Firebase last sync', f.last ? new Date(f.last).toLocaleString('en-GB') : '—');
        if (f.err) R(false, 'Firebase last error', f.err);
      } catch (x) {
        R(false, 'Firebase', x.message || String(x));
      }
    }
    R(null, '--- done ---', '');
  },
  wgx: d => saveUI({ wg: wgOn().filter(k => k != d.k) }),
  wgedit: () => {
    const m = $('#m'),
      on = wgOn();
    m.innerHTML =
      `<div class=box><h3>ودجات الشاشة الرئيسية</h3>${WGL.map(([k, l]) => `<label class=wgl><input type=checkbox data-w=${k} ${on.includes(k) ? 'checked' : ''}><span>${l}</span></label>`).join('')}<div class=btns>` +
      `<button class=pri id=wgok>تم</button></div></div>`;
    m.style.display = 'flex';
    m.querySelectorAll('[data-w]').forEach(
      c =>
        (c.onchange = () =>
          saveUI({ wg: WGL.map(x => x[0]).filter(k => m.querySelector('[data-w="' + k + '"]').checked) }))
    );
    $('#wgok').onclick = () => {
      m.style.display = 'none';
      render(true);
    };
  },
  wxr: () => {
    V.wxe = false;
    V.wxl = 0;
    V.wx = null;
    wxPaint();
    wxLoad(true);
  },
  wxcity: () =>
    ask(
      'موقع الطقس',
      [['c', 'الموقع', 'sel', UI().wx | 0, WXC.map((c, i) => [i + 1, { name: c[0] }]), 'تلقائي (حسب موقعي)']],
      o => {
        const n = +o.c || 0;
        V.wx = null;
        V.wxl = 0;
        saveUI({ wx: n });
        wxPaint();
        wxLoad(true);
      }
    ),
  lang: () => saveUI({ lang: UI().lang == 'en' ? 'ar' : 'en' }),
  doclose: () => {
    const c = curShift();
    if (!c) return;
    const [id, s] = c,
      u = closeSum(id, {}),
      ns = {
        ...s,
        close: Date.now(),
        sum: u,
        exp: s.oa + u.cash - bxE(id),
        bxe: bxE(id),
        det: shiftDet(id),
        cnt: V.cnt == null ? null : V.cnt
      };
    V.cnt = null;
    V.tab = 'home';
    put('shifts', id, ns);
    toast('تم إغلاق الصندوق — إذا لم تظهر نافذة الطباعة استخدم زر "ملف" من الإغلاقات السابقة');
    printClosing(ns, id);
    backupClose(id, ns);
    cloudBackup('إغلاق صندوق');
  },
  cprt: d => {
    const x = D.shifts[d.id];
    if (x) printClosing(x, d.id);
  },
  cfile: d => {
    const x = D.shifts[d.id];
    if (x) saveClose(x, d.id);
  },
  addcat: (d, pre) => {
    const o0 = pre || {};
    ask(
      pre && pre.id ? 'تعديل الصنف' : 'صنف جديد',
      [
        ['name', 'اسم الصنف', 'text', o0.name || ''],
        ['code', 'كود الصنف (حرف واحد A–Z، إجباري)', 'text', o0.code || ''],
        ['grp', 'المجموعة', 'sel', o0.grp != null ? o0.grp : (d && d.id) || '', gOpts(), 'بدون مجموعة']
      ],
      o => {
        const c = nc(o.code),
          bad = !o.name
            ? 'اكتب اسم الصنف'
            : !/^[A-Z]$/.test(c)
              ? 'كود الصنف إجباري: حرف واحد من A إلى Z'
              : codeTaken(c, 'c', o0.id)
                ? 'الكود "' + c + '" مستخدم لصنف آخر'
                : '';
        if (bad) {
          toast(bad);
          return A.addcat(d, { ...o0, name: o.name, code: o.code, grp: o.grp });
        }
        put('cats', o0.id || uid(), { ...(o0.id ? D.cats[o0.id] : {}), name: o.name, code: c, grp: o.grp });
      }
    );
  },
  editcat: d => {
    const c = D.cats[d.id];
    if (c) A.addcat(d, { id: d.id, name: c.name, code: c.code || '', grp: c.grp || '' });
  },
  delcat: d => {
    const c = D.cats[d.id];
    if (!c) return;
    cdel('⚠️ حذف الصنف "' + c.name + '" نهائياً. المواد تبقى بدون صنف.', () => {
      V.quiet = true;
      Object.entries(D.items).forEach(([id, i]) => {
        if (i.cat == d.id) put('items', id, { ...i, cat: '' });
      });
      V.quiet = false;
      del('cats', d.id);
    });
  },
  mvsel: d => {
    V.mv = d.id;
    V.mq = '';
    render(true);
  },
  mvclr: () => {
    V.mv = null;
    render(true);
    focusMain();
  },
  mall: () => {
    V.mall = !V.mall;
    render(true);
  },
  mvpur: d => {
    V.pv = d.id;
    V.pn = false;
    V.tab = 'buy';
    render(true);
  },
  mvinv: d => {
    V.inv = d.id;
    V.rg = true;
    V.tab = 'inv';
    render(true);
  },
  refresh: () => {
    const go = () => {
      V.pe = null;
      V.disc = null;
      V.rg = false;
      V.cart = [];
      V.q = '';
      V.sa = false;
      V.si = 0;
      V.cat = '';
      V.sel = -1;
      V.ret = false;
      V.cust = '';
      V.cpre = null;
      V.pt = false;
      V.pcb = null;
      V.pv = null;
      V.inv = null;
      V.ei = null;
      V.ec = null;
      V.tab = 'pos';
      $('#m').style.display = 'none';
      render(true);
      const f = $('#q');
      if (f) f.focus();
      toast('تمت إعادة الضبط — جاهز لفاتورة جديدة');
    };
    go();
  },
  pinv: () => {
    if (!can('edit')) return noPerm();
    if (V.cart.length && !V.pe) return toast('السلة فيها بنود — أتمم البيع أو ضعها بالانتظار أولاً');
    const L = Object.entries(D.invs).sort((a, b) => gk(b[1]) - gk(a[1]));
    if (!L.length) return toast('لا توجد فواتير سابقة');
    const [id, inv] = L[0];
    if (!canEd(inv)) return edOld();
    V.pe = id;
    V.cart = inv.lines.map(l => ({ ...l }));
    V.ret = !!inv.ret;
    V.disc = null;
    V.sel = -1;
    V.tab = 'pos';
    toast('فاتورة سابقة رقم ' + inv.no + ' — عدّل ثم ادفع للحفظ');
    render(true);
  },
  iprev: () => {
    const L = invNav(),
      i = L.indexOf(V.inv);
    if (i > 0) {
      V.inv = L[i - 1];
      render(true);
      window.scrollTo(0, 0);
    }
  },
  inext: () => {
    const L = invNav(),
      i = L.indexOf(V.inv);
    if (i >= 0 && i < L.length - 1) {
      V.inv = L[i + 1];
      render(true);
      window.scrollTo(0, 0);
    }
  },
  rv: d => {
    V.rv = d.id;
    render(true);
    focusMain();
  },
  rvback: () => {
    V.rv = null;
    render(true);
  },
  dayx: d => {
    V.dx = V.dx == d.id ? null : d.id;
    render(true);
  },
  jrun: async () => {
    if (V.jb) return;
    const rows = jParse(V.jt);
    if (!rows.length) return toast('اكتب نص الجرد أولاً');
    V.jb = true;
    render(true);
    let ai = null;
    try {
      ai = await jAi(rows);
    } catch (x) {}
    if (ai) {
      ai.forEach(a => {
        const r = rows[+a.i];
        if (!r) return;
        if (a.id && D.items[a.id]) {
          r.ch = a.id;
          if (!r.c.includes(a.id)) r.c.unshift(a.id);
          r.ai = true;
        } else if (a.id === null && r.ai !== true) {
          r.ch = null;
        }
        if (a.q != null && isFinite(+a.q)) r.q = +a.q;
      });
    }
    V.jb = false;
    V.jr = rows;
    render(true);
    if (!ai) toast('تمت المطابقة بدون الذكاء (غير متاح هنا)');
  },
  jclr: () => {
    V.jr = null;
    V.jt = '';
    render(true);
  },
  jsave: () => {
    const R = (V.jr || []).filter(r => r.ch && r.q != null && D.items[r.ch]);
    if (!R.length) return toast('لا يوجد شي للحفظ');
    const m = {};
    R.forEach(r => (m[r.ch] = r.q));
    V.quiet = true;
    try {
      for (const [id, q] of Object.entries(m)) put('items', id, { ...D.items[id], qty: q });
    } finally {
      V.quiet = false;
    }
    toast('تم حفظ جرد ' + Object.keys(m).length + ' مادة');
    V.jr = null;
    V.jt = '';
    render(true);
  },
  setupwiz: () => {
    V.swm = true;
    V.swc = undefined;
    swDraw();
  },
  swlang: d => saveUI({ lang: d.id }),
  swdone: () => {
    const co = String(V.swc === undefined ? UI().co || '' : V.swc).trim();
    saveUI({ co, setup: true });
    V.swc = undefined;
    if (V.swm) {
      V.swm = false;
      const m = $('#m');
      m.style.display = 'none';
      m.innerHTML = '';
    } else {
      V.lgm = '';
      lgUpdate();
    }
    render(true);
  },
  sbnow: async () => {
    if (await cloudBackup('يدوي')) sbList();
  },
  sbrest: d =>
    ask(
      'استرجاع نسخة سحابية',
      [
        [
          'x',
          'سيتم استبدال كل بيانات البرنامج الحالية ببيانات هذه النسخة (مع أخذ نسخة أمان قبل ذلك). تأكيد؟',
          'ro',
          'نعم'
        ]
      ],
      () => sbRestore(d.id)
    ),
  updpg: () => updModal(),
  updgo: () => {
    const m = $('#m');
    m.style.display = 'none';
    m.innerHTML = '';
    updApply();
  },
  zerosales: () =>
    ask(
      'تصفير المبيعات',
      [
        [
          'x',
          'سيتم حذف كل فواتير المبيعات والمرتجعات وإغلاقات الصندوق نهائياً (' +
            Object.keys(D.invs).length +
            ' فاتورة، ' +
            Object.keys(D.shifts).length +
            ' إغلاق). المواد والزبائن والمصاريف والمشتريات ما بتتأثر. تُحفظ نسخة احتياطية قبل الحذف. تأكيد؟',
          'ro',
          'نعم'
        ]
      ],
      async () => {
        try {
          localStorage.setItem('prezero', JSON.stringify({ ts: Date.now(), invs: D.invs, shifts: D.shifts }));
        } catch (x) {}
        try {
          await cloudBackup('قبل تصفير المبيعات');
        } catch (x) {}
        V.quiet = true;
        try {
          for (const c of ['invs', 'shifts']) for (const id of Object.keys(D[c])) del(c, id);
        } finally {
          V.quiet = false;
        }
        render(true);
        toast('تم تصفير المبيعات');
      }
    ),
  updrb: () =>
    ask(
      'الرجوع للنسخة السابقة',
      [['x', 'سيتم استرجاع الإصدار السابق من البرنامج (بياناتك ما بتتأثر). تأكيد؟', 'ro', 'نعم']],
      async () => {
        try {
          const j = await updApi('rollback', 1);
          if (!j.ok) throw new Error(j.error || 'فشل');
          toast('تم الرجوع — جاري إعادة التحميل');
          setTimeout(() => location.reload(), 1200);
        } catch (x) {
          toast('تعذر الرجوع: ' + (x.message || x));
        }
      }
    ),
  sbpg: () => sbModal(),
  mclose: () => {
    const m = $('#m');
    m.style.display = 'none';
    m.innerHTML = '';
  },
  sboff: () => {
    try {
      localStorage.removeItem('sbcfg');
    } catch (x) {}
    location.reload();
  },
  sbsave: async () => {
    const g = i => ($('#' + i).value || '').trim(),
      msg = t => {
        const x = $('#sbm');
        if (x) x.textContent = t;
      },
      c = { url: g('sbu'), key: g('sbk'), email: g('sbe'), pw: $('#sbp').value };
    if (!/^https:\/\/.+/.test(c.url) || !c.key || !c.email || !c.pw)
      return msg('عبّئ كل الحقول (الرابط يبدأ بـ https://)');
    msg('جاري الاتصال…');
    try {
      const local = JSON.parse(JSON.stringify(D)),
        has = Object.values(local).some(o => o && Object.keys(o).length > 0 && !(Object.keys(o).length == 0)),
        cl = await sbClient(c),
        h = await cl.from('kv').select('id', { count: 'exact', head: true });
      if (h.error) throw new Error(h.error.message + ' — هل شغّلت ملف supabase-setup.sql؟');
      let up = 0;
      if (!SBON_CLOUD(h.count) && has) {
        up = await sbUpload(cl, window.SBON ? {} : local);
      }
      localStorage.setItem('sbcfg', JSON.stringify(c));
      msg(up ? 'تم رفع ' + up + ' سجل — جاري إعادة التشغيل…' : 'تم الربط — جاري إعادة التشغيل…');
      setTimeout(() => location.reload(), 900);
    } catch (x) {
      msg('فشل: ' + (x.message || x));
    }
  },
  pgset: () => {
    V.sv = 'page';
    render(true);
  },
  kpipg: () => {
    V.sv = 'kpi';
    V.kf = undefined;
    V.kg = null;
    render(true);
  },
  kpp: d => {
    const n = new Date(),
      p = x => dkey(x.getTime());
    let f = new Date(n),
      t = new Date(n);
    const id = d.id;
    if (id == '7') f.setDate(f.getDate() - 6);
    else if (id == '30') f.setDate(f.getDate() - 29);
    else if (id == '90') f.setDate(f.getDate() - 89);
    else if (id == 'month') f = new Date(n.getFullYear(), n.getMonth(), 1);
    else if (id == 'pmonth') {
      f = new Date(n.getFullYear(), n.getMonth() - 1, 1);
      t = new Date(n.getFullYear(), n.getMonth(), 0);
    } else if (id == 'pyear') {
      f = new Date(n.getFullYear() - 1, 0, 1);
      t = new Date(n.getFullYear() - 1, 11, 31);
    } else if (id == 'all') {
      let m = Infinity,
        x = 0;
      for (const i of Object.values(D.invs)) {
        const v = +i.ts;
        if (v > 0) {
          if (v < m) m = v;
          if (v > x) x = v;
        }
      }
      f = isFinite(m) ? new Date(m) : new Date(n);
      if (x > n.getTime()) t = new Date(x);
    } else f = new Date(n.getFullYear(), 0, 1);
    V.kf = p(f);
    V.kt = p(t);
    V.kg = null;
    V.kpr = id;
    render(true);
  },
  kpg: d => {
    V.kg = d.id == 'a' ? null : d.id;
    render(true);
  },
  kpl: () => {
    V.kp = V.kp === 0 ? 1 : 0;
    render(true);
  },
  skin: d => saveUI({ skin: d.id, pri: '' }),
  pcol: d => saveUI({ pri: d.id, skin: '' }),
  pth: d => saveUI({ theme: d.id }),
  pres: () => saveUI({ pri: '', skin: '', theme: 'auto', is: 1, fs: 1 }),
  pfs: d => saveUI({ fs: +d.id }),
  pis: d => saveUI({ is: +d.id }),
  addgrp: (d, pre) => {
    const o0 = pre || {},
      m = $('#m'),
      G = grpOf(),
      cs = Object.entries(D.cats).sort((a, b) => String(a[1].code || '~').localeCompare(String(b[1].code || '~'))),
      have = id => o0.id && D.cats[id].grp == o0.id;
    m.innerHTML =
      `<div class="box wide"><h3>${o0.id ? 'تعديل المجموعة' : 'مجموعة جديدة'}</h3><label>اسم المجموعة<input id=gnm value="${e(o0.name || '')}">` +
      `</label><p class=mut style="margin:8px 0 4px">اختر الأصناف (بحروف الكود) التي تنتمي لهذه المجموعة:</p>` +
      `<div class=gpick>${
        cs
          .map(([id, c]) => {
            const og = c.grp && c.grp != o0.id && G[c.grp] != null ? gN(G[c.grp]) : '';
            return (
              `<label class=gpk><input type=checkbox value="${id}" ${have(id) ? 'checked' : ''}><b>${e((c.code || '?').toUpperCase())}</b>` +
              `<span>${e(c.name)}${og ? `<small> — الآن في: ${e(og)}</small>` : ''}</span></label>`
            );
          })
          .join('') || '<p class=mut>لا توجد أصناف بعد</p>'
      }</div>` +
      `<div class=row><button class=pri id=gok>موافق</button><button id=gno>إلغاء</button></div></div>`;
    m.style.display = 'flex';
    const nm = $('#gnm');
    nm.focus();
    $('#gno').onclick = () => {
      m.style.display = 'none';
    };
    $('#gok').onclick = () => {
      const name = nm.value.trim();
      if (!name) return toast('اكتب اسم المجموعة');
      const gid = o0.id || uid(),
        sel = new Set([...m.querySelectorAll('.gpick input:checked')].map(x => x.value));
      m.style.display = 'none';
      V.quiet = true;
      for (const [id, c] of Object.entries(D.cats)) {
        if (sel.has(id) && c.grp != gid) put('cats', id, { ...c, grp: gid });
        else if (!sel.has(id) && c.grp == gid) put('cats', id, { ...c, grp: '' });
      }
      V.quiet = false;
      put('meta', 'grp', { ...grpOf(), [gid]: { name } });
    };
  },
  editgrp: d => {
    const v = grpOf()[d.id];
    if (v != null) A.addgrp(d, { id: d.id, name: gN(v), code: gC(v) });
  },
  delgrp: d => {
    const n = grpOf()[d.id];
    if (n == null) return;
    cdel('⚠️ حذف المجموعة "' + gN(n) + '" نهائياً. الأصناف تبقى بدون مجموعة.', () => {
      V.quiet = true;
      Object.entries(D.cats).forEach(([id, c]) => {
        if (c.grp == d.id) put('cats', id, { ...c, grp: '' });
      });
      V.quiet = false;
      const g = { ...grpOf() };
      delete g[d.id];
      put('meta', 'grp', g);
    });
  },
  additem: d => itemForm(null, d && d.id),
  edit: d => itemForm(d.id),
  delitem: d => {
    const i = D.items[d.id];
    if (i) cdel('⚠️ حذف المادة "' + i.name + '" نهائياً. لا يمكن التراجع.', () => del('items', d.id));
  },
  cnt: d => {
    const i = D.items[d.id];
    ask('جرد — ' + i.name + ' (المسجل ' + N(i.qty) + ')', [['q', 'الكمية الفعلية', 'number', i.qty || 0]], o =>
      put('items', d.id, { ...i, qty: o.q })
    );
  },
  stm: d => {
    V.stm = d.id;
    render(true);
  },
  pay2: d => {
    const c = D.custs[d.id];
    ask('تسديد من ' + c.name + ' (الرصيد ' + M(c.bal) + ')', [['a', 'المبلغ', 'number', c.bal]], o => {
      if (o.a > 0) put('custs', d.id, { ...c, bal: c.bal - o.a, hist: [...(c.hist || []), { t: Date.now(), a: o.a }] });
    });
  }
};

/* ════════════════════════════════════════════════════════════
   ٣٧. أحداث الصفحة (كبس، كتابة، لوحة المفاتيح) وأول رسم
   ════════════════════════════════════════════════════════════ */
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]');
  if (b && A[b.dataset.a]) A[b.dataset.a](b.dataset);
});
document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.id == 'q') {
    V.q = t.value;
    const qq = t.value.trim().toLowerCase();
    V.si = (R => {
      let k = R.findIndex(x => String(x[1].code || '').toLowerCase() == qq);
      if (k < 0) k = R.findIndex(x => String(x[1].tag || '') == qq);
      return Math.max(0, k);
    })(spRes(qq));
    sp();
  } else if (t.id == 'cu') V.cust = t.value.trim();
  else if (t.id == 'rq') {
    V.rq = t.value;
    $('#rl').innerHTML = invList();
  } else if (t.id == 'sq') {
    V.sqq = t.value;
    $('#sl').innerHTML = sRows();
  } else if (t.id == 'pd') V.pd = t.value;
  else if (t.id == 'ps') V.ps = t.value;
  else if (t.id == 'pq') {
    V.pq = t.value;
    $('#pg').innerHTML = pGrid();
  } else if (t.id == 'plq') {
    V.plq = t.value;
    $('#pll').innerHTML = pList();
  } else if (t.id == 'mq') {
    V.mq = t.value;
    $('#ml').innerHTML = mvList();
  } else if (t.id == 'iq') {
    V.iq = t.value;
    $('#il').innerHTML = itemsList();
  } else if (t.id == 'af' || t.id == 'at') {
    V[t.id] = t.value;
    $('#acr').innerHTML = accBody();
  } else if (t.id == 'cq') {
    V.cq = t.value;
    $('#cll').innerHTML = clList();
  } else if (t.id == 'dq') {
    V.dq = t.value;
    $('#dl').innerHTML = debtList();
  } else if (t.id == 'idt' || t.id == 'idt2') {
    V[t.id] = t.value;
    $('#rl').innerHTML = invList();
  } else if (t.id == 'ed') V.ec.d = t.value;
  else if (t.id == 'et') V.ec.t = t.value;
  else if (t.id == 'eq') {
    V.eq = t.value;
    $('#er').innerHTML = eRes();
  } else if (t.id == 'rf' || t.id == 'rt') {
    V[t.id] = t.value;
    [
      ['#rr', repRes],
      ['#mr', mvRes],
      ['#dr', dayRes]
    ].forEach(([q, fn]) => {
      const x = $(q);
      if (x) x.innerHTML = fn();
    });
  }
});
document.addEventListener('keydown', ev => {
  if ((ev.target.id == 'lp' || ev.target.id == 'lp2') && ev.key == 'Enter') {
    ev.preventDefault();
    A.login();
    return;
  }
  if (window.__kp) {
    window.__kp(ev);
    return;
  }
  if (!V.li) return;
  if (V.pt) {
    const b = [...document.querySelectorAll('#m [data-pt]')];
    if (ev.key >= '1' && ev.key <= '5') {
      ev.preventDefault();
      const x = b[+ev.key - 1];
      if (x) x.click();
      return;
    }
    if (ev.key == 'Enter') {
      ev.preventDefault();
      const p = $('#pok');
      if (p) p.click();
      return;
    }
    if (ev.key == 'Escape') {
      ev.preventDefault();
      $('#no').click();
      return;
    }
    if (ev.key == 'ArrowDown' || ev.key == 'ArrowUp') {
      ev.preventDefault();
      const i = b.indexOf(document.activeElement),
        n = ev.key == 'ArrowDown' ? (i + 1) % b.length : (i - 1 + b.length) % b.length;
      b[n].click();
    }
    return;
  }
  const mo0 = $('#m').style.display == 'flex';
  if (ev.key == 'Escape' && mo0) {
    const n = $('#no');
    if (n) n.click();
    else $('#m').style.display = 'none';
    return;
  }
  if (mo0) return;
  if (ev.key == 'F1') {
    ev.preventDefault();
    A.keys();
    return;
  }
  if (ev.altKey && ev.key == 'ArrowLeft' && !document.querySelector('#pp.show,#pp[style*=flex]')) {
    ev.preventDefault();
    goBack();
    return;
  }
  if (ev.altKey && /^Digit[1-4]$/.test(ev.code)) {
    ev.preventDefault();
    A.tab({ id: NAV[+ev.code.slice(5) - 1] });
    return;
  }
  if (V.tab == 'pos' && (ev.key == 'F2' || ev.key == 'F3')) {
    ev.preventDefault();
    if (ev.key == 'F2') A.save();
    else A.wait();
    return;
  }
  if (ev.key == 'F4') {
    ev.preventDefault();
    V.tab = 'pos';
    V.pv = null;
    V.inv = null;
    V.stm = null;
    V.sa = true;
    V.si = 0;
    render(true);
    const f = $('#q');
    if (f) {
      f.focus();
      f.select();
    }
    return;
  }
  const nv = ev.target.dataset && ev.target.dataset.nav;
  if (nv) {
    const rows = [...document.querySelectorAll('[data-nr="' + nv + '"]')],
      kk = ev.key;
    let i = rows.findIndex(r => r.classList.contains('act'));
    if (kk == 'ArrowDown' || kk == 'ArrowUp') {
      if (!rows.length) return;
      ev.preventDefault();
      i = kk == 'ArrowDown' ? Math.min(i + 1, rows.length - 1) : Math.max(i - 1, 0);
      rows.forEach((r, j) => r.classList.toggle('act', j == i));
      rows[i].scrollIntoView({ block: 'nearest' });
      return;
    }
    if (kk == 'Enter') {
      ev.preventDefault();
      if (rows[i]) rows[i].click();
      return;
    }
    if (kk == 'Escape') {
      ev.target.value = '';
      ev.target.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    return;
  }
  const k = ev.key,
    inq = ev.target.id == 'q',
    on = () => V.q.trim() || V.sa,
    mo = $('#m').style.display == 'flex',
    fld = /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName);
  if (mo || V.tab != 'pos' || (fld && !inq)) return;
  if (inq && k == 'Escape') {
    V.q = '';
    V.sa = false;
    ev.target.value = '';
    sp();
    return;
  }
  if (inq && on()) {
    if (k == 'ArrowDown' || k == 'ArrowUp') {
      const n = spRes(V.q.trim()).length;
      if (!n) return;
      ev.preventDefault();
      V.si = k == 'ArrowDown' ? Math.min((V.si || 0) + 1, n - 1) : Math.max((V.si || 0) - 1, 0);
      sp();
      return;
    }
    if (k == 'Enter') {
      ev.preventDefault();
      const r = spRes(V.q.trim());
      if (!r.length) return toast('لا توجد مادة مطابقة');
      const x = r[Math.min(V.si || 0, r.length - 1)];
      V.q = '';
      V.sa = false;
      V.si = 0;
      A.add({ id: x[0] });
      const f = $('#q');
      if (f) f.focus();
    }
    return;
  }
  if (k == 'ArrowDown' || k == 'ArrowUp') {
    if (!V.cart.length) return;
    ev.preventDefault();
    V.sel = k == 'ArrowDown' ? Math.min(V.sel + 1, V.cart.length - 1) : Math.max(V.sel - 1, 0);
    document.querySelectorAll('#main tr[data-a=pr]').forEach((r, i) => r.classList.toggle('sel', i == V.sel));
    const r = document.querySelector('#main tr.sel');
    if (r) r.scrollIntoView({ block: 'nearest' });
    return;
  }
  if (k == 'Tab' && !ev.shiftKey && V.cart[V.sel]) {
    ev.preventDefault();
    A.chg();
  }
});
document.addEventListener('mousemove', ev => {
  if (ev.clientX === V.mx && ev.clientY === V.my) return;
  V.mx = ev.clientX;
  V.my = ev.clientY;
  const nr = ev.target.closest && ev.target.closest('[data-nr]');
  if (nr && !nr.classList.contains('act')) {
    document.querySelectorAll('[data-nr="' + nr.dataset.nr + '"].act').forEach(x => x.classList.remove('act'));
    nr.classList.add('act');
  }
  const r = ev.target.closest && ev.target.closest('#pt .irow[data-n]');
  if (!r) return;
  const n = +r.dataset.n;
  if (V.si === n) return;
  V.si = n;
  document.querySelectorAll('#pt .irow[data-n]').forEach(x => x.classList.toggle('act', x === r));
});
document.addEventListener('input', ev => {
  if (ev.target.id == 'isz') document.documentElement.style.setProperty('--is', ev.target.value);
});
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.id == 'isz') saveUI({ is: +t.value });
  if (t.id == 'co') saveUI({ co: t.value.trim() });
  else if (t.id == 'cc') saveUI({ pri: t.value });
});
document.addEventListener(
  'toggle',
  ev => {
    const d = ev.target;
    if (d.dataset && d.dataset.k && !(V.iq || '').trim()) {
      (V.op = V.op || {})[d.dataset.k] = d.open;
    }
  },
  true
);
document.addEventListener('focusout', () => setTimeout(() => render(), 80));
new MutationObserver(navSync).observe(document.body, { childList: true, subtree: true });
render(true);

/* ════════════════════════════════════════════════════════════
   ٣٨. السحابة Supabase: المزامنة، الطابور، النسخ والاسترجاع
   ════════════════════════════════════════════════════════════ */
const SBL = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
const sbCfg = () => {
  try {
    const c = JSON.parse(localStorage.getItem('sbcfg') || 'null');
    return c && c.url && c.key ? c : null;
  } catch (x) {
    return null;
  }
};
const sbLib = () =>
  window.supabase && window.supabase.createClient
    ? Promise.resolve()
    : new Promise((ok, no) => {
        const x = document.createElement('script');
        x.src = SBL;
        x.integrity = 'sha384-GFr3yTh5lJznCbZfpTtXnwboFsxqtTQoeTZCRHhE0579KrRmlCzen5AA8ohaB5ug';
        x.crossOrigin = 'anonymous';
        x.onload = () => (window.supabase ? ok() : no(new Error('lib')));
        x.onerror = () => no(new Error('تعذر تحميل مكتبة Supabase (تحقق من الإنترنت)'));
        document.head.appendChild(x);
      });
async function sbClient(c) {
  await sbLib();
  const cl = window.supabase.createClient(c.url.replace(/\/+$/, ''), c.key, {
    auth: { persistSession: true, autoRefreshToken: true, storage: window.localStorage }
  });
  const g = await cl.auth.getSession();
  if (!(g.data && g.data.session)) {
    const pw = c.pw || window.__sbpw || (await (window.sbAskPw ? sbAskPw(c.email) : Promise.resolve('')));
    if (!pw) throw new Error('لازم كلمة مرور حساب Supabase');
    const r = await cl.auth.signInWithPassword({ email: c.email, password: pw });
    if (!r.error) window.__sbpw = pw;
    if (r.error) throw new Error(r.error.message || 'فشل تسجيل الدخول');
  }
  return cl;
}
const SBQK = 'sbq',
  SBCK = 'sbcache',
  SBKEEP = 14,
  sbQ = { q: [], run: false, t: null, had: false };
try {
  sbQ.q = JSON.parse(localStorage.getItem(SBQK) || '[]');
} catch (x) {}
function sbStatus() {
  const R = window.SBR;
  if (!R) return;
  let el = document.getElementById('sbs');
  const n = sbQ.q.length,
    off = !!window.SBOFF;
  if (!n && !off) {
    if (el) el.style.display = 'none';
    return;
  }
  if (!el) {
    el = document.createElement('div');
    el.id = 'sbs';
    el.style.cssText =
      'position:fixed;left:12px;bottom:12px;z-index:60;color:#fff;padding:6px 12px;border-radius:999px;font-size:12px;box-shadow:0 ' +
      '2px 8px #0005;pointer-events:none';
    document.body.appendChild(el);
  }
  el.style.background = off ? '#b45309' : '#0369a1';
  el.style.bottom = innerWidth <= 820 ? '70px' : '12px';
  el.textContent = off
    ? '⚠ غير متصل — البيانات من آخر مزامنة: ' +
      (window.__lastSync
        ? new Date(window.__lastSync).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })
        : 'غير معروفة') +
      (n ? ' — ' + n + ' عملية بالانتظار' : '')
    : '↻ جاري المزامنة — ' + n;
  el.style.display = 'block';
}
const sbQsave = () => {
  try {
    localStorage.setItem(SBQK, JSON.stringify(sbQ.q));
  } catch (x) {}
  sbStatus();
};
const sbFlat = q => {
  const o = [];
  for (const x of q || []) {
    if (x && x.t == 'batch') o.push(...x.ops);
    else o.push(x);
  }
  return o;
};
window.sbFlat = sbFlat;
const sbPend = (c, id) =>
  sbFlat(sbQ.q)
    .concat(window.__sbBB || [])
    .some(x => x.c == c && x.id == id);
const sbNet = er => !!er && !er.code && !/jwt|invalid login|credentials|not authorized/i.test(er.message || '');
async function doBackup(why, late) {
  const cl = window.SBR && window.SBR.cl;
  if (!cl) throw new Error('غير متصل');
  const n = {};
  Object.keys(D).forEach(k => (n[k] = Object.keys(D[k] || {}).length));
  const id = 'bk-' + Date.now();
  const r = await cl.from('kv').upsert({
    coll: '_backup',
    id,
    data: { ts: Date.now(), why: (why || '') + (late ? ' (رُفعت متأخرة)' : ''), n, d: JSON.parse(JSON.stringify(D)) },
    updated_at: new Date().toISOString()
  });
  if (r.error) throw r.error;
  try {
    const l = await cl.from('kv').select('id').eq('coll', '_backup');
    if (!l.error && l.data) {
      const all = l.data
          .map(x => x.id)
          .sort()
          .reverse(),
        keep = new Set(all.slice(0, SBKEEP)),
        days = new Set(),
        lim = Date.now() - 30 * 864e5;
      for (const i of all) {
        const t = +String(i).slice(3) || 0,
          d = new Date(t).toDateString();
        if (t >= lim && !days.has(d)) {
          days.add(d);
          keep.add(i);
        }
      }
      const ids = all.filter(i => !keep.has(i));
      if (ids.length) await cl.from('kv').delete().eq('coll', '_backup').in('id', ids);
    }
  } catch (x) {}
  return true;
}
async function sbRunOp(op) {
  const R = window.SBR,
    cl = R.cl;
  if (!cl) return { message: 'offline' };
  if (op.t == 'set' && op.c == 'items' && op.dq != null && op.k && !window.__noRpc) {
    const r = await cl.rpc('kv_item_apply', { p_id: op.id, p_o: op.o, p_dq: op.dq, p_op: op.k });
    if (r.error && !sbNet(r.error)) {
      window.__noRpc = true;
      console.warn('rpc off', r.error);
    } else {
      if (r.error) return r.error;
      try {
        R.applyServer && R.applyServer('items', op.id, r.data);
      } catch (x) {}
      return null;
    }
  }
  if (op.t == 'set' && op.c == 'invs' && !window.__noRpc) {
    if (op.ts) {
      const g = await cl.from('kv').select('updated_at').eq('coll', op.c).eq('id', op.id).maybeSingle();
      if (g.error) return g.error;
      if (g.data && Date.parse(g.data.updated_at) > op.ts) return null;
    }
    const r = await cl.rpc('kv_inv_put', { p_id: op.id, p_o: op.o });
    if (r.error && !sbNet(r.error)) {
      window.__noRpc = true;
      console.warn('rpc off', r.error);
    } else {
      if (r.error) return r.error;
      const d = r.data;
      if (d && op.o && String(d.no) !== String(op.o.no)) {
        try {
          R.applyServer && R.applyServer('invs', op.id, d);
        } catch (x) {}
        try {
          toast('⚠ رقم الفاتورة ' + op.o.no + ' كان مستخدم من جهاز ثاني — صار رقمها ' + d.no);
        } catch (x) {}
      }
      return null;
    }
  }
  if (op.t == 'set') {
    if (op.ts) {
      const g = await cl.from('kv').select('updated_at').eq('coll', op.c).eq('id', op.id).maybeSingle();
      if (g.error) return g.error;
      if (g.data && Date.parse(g.data.updated_at) > op.ts) return null;
    }
    const r = await cl
      .from('kv')
      .upsert({ coll: op.c, id: op.id, data: op.o, updated_at: new Date(op.ts || Date.now()).toISOString() });
    return r.error || null;
  }
  if (op.t == 'del') {
    if (op.ts) {
      const g = await cl.from('kv').select('updated_at').eq('coll', op.c).eq('id', op.id).maybeSingle();
      if (g.error) return g.error;
      if (g.data && Date.parse(g.data.updated_at) > op.ts) return null;
    }
    const r = await cl.from('kv').delete().eq('coll', op.c).eq('id', op.id);
    if (r.error) return r.error;
    if (op.ts && op.c[0] != '_') {
      const k = await cl.from('kv').upsert({
        coll: '_del',
        id: op.c + '|' + op.id,
        data: { c: op.c, id: op.id, ts: op.ts },
        updated_at: new Date(op.ts).toISOString()
      });
      if (k.error) return k.error;
    }
    return null;
  }
  if (op.t == 'bk') {
    try {
      await doBackup(op.why, op.late);
      return null;
    } catch (x) {
      return x;
    }
  }
  if (op.t == 'batch') {
    if (!window.__noBatch && !op.done) {
      const r = await cl.rpc('kv_batch', {
        p_ops: op.ops.map(x => ({
          t: x.t,
          c: x.c,
          id: x.id,
          o: x.o === undefined ? null : x.o,
          dq: x.dq == null ? null : x.dq,
          k: x.k || null,
          ts: x.ts || Date.now()
        })),
        p_op: op.k
      });
      if (r.error && !sbNet(r.error)) {
        window.__noBatch = true;
        console.warn('batch off', r.error);
      } else {
        if (r.error) return r.error;
        const d = r.data;
        if (Array.isArray(d))
          for (const y of d) {
            try {
              R.applyServer && R.applyServer(y.c, y.id, y.data);
            } catch (x) {}
            const src = op.ops.find(z => z.c == y.c && z.id == y.id);
            if (y.c == 'invs' && src && src.o && y.data && String(y.data.no) !== String(src.o.no)) {
              try {
                toast('⚠ رقم الفاتورة ' + src.o.no + ' كان مستخدم من جهاز ثاني — صار رقمها ' + y.data.no);
              } catch (x) {}
            }
          }
        return null;
      }
    }
    for (let i = op.done || 0; i < op.ops.length; i++) {
      const er = await sbRunOp(op.ops[i]);
      if (er) return er;
      op.done = i + 1;
      sbQsave();
    }
    return null;
  }
  return null;
}
async function sbFlush() {
  const R = window.SBR;
  if (!R || sbQ.run) return;
  sbQ.run = true;
  try {
    if (!R.cl) {
      try {
        R.cl = await sbClient(R.cfg);
        R.attach && R.attach();
      } catch (x) {
        window.SBOFF = true;
        return;
      }
    }
    while (sbQ.q.length) {
      const op = sbQ.q[0];
      let er = null;
      try {
        er = await sbRunOp(op);
      } catch (x) {
        er = x;
      }
      if (!er) {
        sbQ.q.shift();
        sbQsave();
        continue;
      }
      if (sbNet(er) || er.message == 'offline') {
        window.SBOFF = true;
        sbQ.had = true;
        break;
      }
      op.a = (op.a || 0) + 1;
      op.err = String(er.message || er.code || er).slice(0, 200);
      if (/jwt|token|auth|session/i.test(op.err)) {
        try {
          await R.cl.auth.refreshSession();
        } catch (y) {}
      }
      if (op.a == 5 || op.a % 40 == 0) toast('تعذر حفظ عملية على Supabase — البرنامج رح يضل يحاول لحاله: ' + op.err);
      window.SBOFF = true;
      sbQ.had = true;
      sbQsave();
      break;
    }
    if (!sbQ.q.length && window.SBOFF !== false) {
      if (window.SBOFF || sbQ.had) {
        toast('عاد الاتصال — تم رفع كل العمليات المعلّقة');
        sbQ.had = false;
      }
      window.SBOFF = false;
    }
    if (R.stale && R.cl) {
      R.stale = false;
      R.reload && R.reload();
    }
  } finally {
    sbQ.run = false;
    sbStatus();
  }
}
function sbDb(R) {
  const cache = {},
    cbs = {};
  let saveT = null;
  const saveCache = () => {
    clearTimeout(saveT);
    saveT = setTimeout(() => {
      const o = {};
      for (const c in cache) if (c[0] != '_') o[c] = Object.fromEntries(cache[c]);
      o.__ts = Date.now();
      if (window.__idbOK && window.__idbPut) {
        window.__idbPut(o);
        try {
          localStorage.removeItem(SBCK);
        } catch (x) {}
      } else {
        try {
          localStorage.setItem(SBCK, JSON.stringify(o));
        } catch (x) {
          try {
            localStorage.removeItem(SBCK);
          } catch (y) {}
        }
      }
    }, 400);
  };
  let lc = null;
  try {
    lc = JSON.parse(localStorage.getItem(SBCK) || 'null');
  } catch (x) {}
  {
    const ic = window.__idbC;
    if (ic && (!lc || (ic.__ts || 0) >= (lc.__ts || 0))) lc = ic;
  }
  if (lc && lc.__ts) window.__lastSync = lc.__ts;
  const fromCache = c => new Map(Object.entries((lc && lc[c]) || {})),
    overlay = c => {
      const m = cache[c] || (cache[c] = new Map());
      for (const x of sbFlat(sbQ.q)) {
        if (x.c != c) continue;
        if (x.t == 'set') m.set(x.id, x.o);
        else if (x.t == 'del') m.delete(x.id);
      }
    },
    emit = c => {
      const f = cbs[c];
      if (!f) return;
      const m = cache[c] || new Map();
      f[0]({ docs: [...m].map(([id, d]) => ({ id, data: () => d })) });
    },
    load = async c => {
      try {
        if (!R.cl) throw { message: 'offline' };
        const m = new Map();
        for (let a = 0; ; a += 1000) {
          const r = await R.cl
            .from('kv')
            .select('id,data')
            .eq('coll', c)
            .range(a, a + 999);
          if (r.error) throw r.error;
          r.data.forEach(x => m.set(x.id, x.data));
          if (r.data.length < 1000) break;
        }
        cache[c] = m;
        overlay(c);
        saveCache();
        window.__lastSync = Date.now();
        emit(c);
        return true;
      } catch (x) {
        if (window.fbLoad)
          window
            .fbLoad(c)
            .then(fm => {
              if (fm && R.stale) {
                cache[c] = fm;
                overlay(c);
                saveCache();
                emit(c);
                if (c != 'meta') render();
              }
            })
            .catch(() => {});
        try {
          const ic = await window.__idbP;
          if (ic && (!lc || (ic.__ts || 0) >= (lc.__ts || 0))) {
            lc = ic;
            if (ic.__ts) window.__lastSync = ic.__ts;
          }
        } catch (y) {}
        R.stale = true;
        window.SBOFF = true;
        sbStatus();
        if (!lc) {
          window.SBNOCACHE = true;
          if (!window.__nct) {
            window.__nct = 1;
            toast('لا يوجد اتصال بالإنترنت ولا نسخة محلية بعد — سيعمل البرنامج عند عودة الاتصال');
          }
          return false;
        }
        cache[c] = fromCache(c);
        overlay(c);
        emit(c);
        return false;
      }
    };
  R.reload = () => Object.keys(cbs).forEach(c => load(c));
  let dl = Date.now();
  R.delta = async () => {
    if (!R.cl) return 0;
    const t0 = Date.now(),
      since = new Date(dl - 180e3).toISOString();
    const r = await R.cl
      .from('kv')
      .select('coll,id,data,updated_at')
      .gt('updated_at', since)
      .neq('coll', '_backup')
      .order('updated_at')
      .limit(2000);
    if (r.error) throw r.error;
    const ch = new Set();
    for (const x of r.data || []) {
      let c = x.coll,
        id = String(x.id),
        del = false;
      if (c == '_del') {
        const d = x.data || {};
        c = d.c;
        id = String(d.id);
        del = true;
      }
      if (!c || !cbs[c] || !cache[c] || sbPend(c, id)) continue;
      if (del) {
        if (!cache[c].has(id)) continue;
        cache[c].delete(id);
      } else {
        const o = cache[c].get(id);
        if (o && JSON.stringify(o) === JSON.stringify(x.data)) continue;
        cache[c].set(id, x.data);
      }
      ch.add(c);
    }
    dl = t0;
    if (ch.size) {
      saveCache();
      window.__lastSync = Date.now();
      ch.forEach(c => emit(c));
      if ([...ch].some(c => c != 'meta')) render();
    }
    return ch.size;
  };
  let rt = false;
  R.attach = () => {
    if (rt || !R.cl) return;
    rt = true;
    R.cl
      .channel('kv-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'kv' }, p => {
        const n = p.new && p.new.coll ? p.new : null,
          o = p.old && p.old.coll ? p.old : null,
          c = (n || o || {}).coll;
        if (!c || !cache[c]) return;
        const id = (n || o).id;
        if (sbPend(c, id)) return;
        if (p.eventType == 'DELETE') {
          if (!o) return;
          cache[c].delete(o.id);
        } else cache[c].set(n.id, n.data);
        saveCache();
        emit(c);
        if (c != 'meta') render();
      })
      .subscribe();
  };
  R.attach();
  let BB = null;
  const enq = op => {
    if (op.t != 'bk' && !op.ts) op.ts = Date.now();
    try {
      window.fbMirror && window.fbMirror(op);
    } catch (y) {}
    if (op.t == 'bk') return enq1(op);
    if (!BB) {
      BB = [];
      window.__sbBB = BB;
      queueMicrotask(() => {
        const ops = BB;
        BB = null;
        window.__sbBB = null;
        if (!ops.length) return;
        enq1(
          ops.length == 1
            ? ops[0]
            : { t: 'batch', ops, k: Date.now().toString(36) + Math.random().toString(36).slice(2, 9), ts: Date.now() }
        );
      });
    }
    const j = BB.findIndex(x => x.c == op.c && x.id == op.id);
    if (j >= 0) {
      const old = BB[j];
      if (op.dq != null) {
        if (old.dq != null) op.dq = Math.round((op.dq + old.dq) * 1000) / 1000;
        else if (old.t == 'set') {
          delete op.dq;
          delete op.k;
        }
      }
      BB.splice(j, 1);
    }
    BB.push(op);
  };
  const enq1 = op => {
    if (op.t == 'batch') {
      sbQ.q.push(op);
      sbQsave();
      sbFlush();
      return;
    }
    const i = sbQ.q.findIndex((x, j) => x.t != 'bk' && x.c == op.c && x.id == op.id && !(sbQ.run && j == 0));
    if (i >= 0) {
      const old = sbQ.q[i];
      if (op.dq != null) {
        if (old.dq != null) op.dq = Math.round((op.dq + old.dq) * 1000) / 1000;
        else if (old.t == 'set') {
          delete op.dq;
          delete op.k;
        }
      }
      sbQ.q.splice(i, 1);
    }
    sbQ.q.push(op);
    sbQsave();
    sbFlush();
  };
  const col = c => ({
    doc: id => ({
      set: async o => {
        id = String(id);
        const pv = (cache[c] || new Map()).get(id);
        (cache[c] = cache[c] || new Map()).set(id, JSON.parse(JSON.stringify(o)));
        saveCache();
        const op = { t: 'set', c, id, o: JSON.parse(JSON.stringify(o)) };
        if (c == 'items' && pv && o && typeof o == 'object') {
          op.dq = Math.round(((+o.qty || 0) - (+pv.qty || 0)) * 1000) / 1000;
          op.k = Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
        }
        enq(op);
      },
      delete: async () => {
        id = String(id);
        (cache[c] = cache[c] || new Map()).delete(id);
        saveCache();
        enq({ t: 'del', c, id });
      }
    }),
    onSnapshot: (ok, er) => {
      cbs[c] = [ok, er];
      if (lc && lc[c] && !cache[c]) {
        cache[c] = fromCache(c);
        overlay(c);
        emit(c);
      }
      load(c);
    }
  });
  R.applyServer = (c, id, d) => {
    if (!d || typeof d != 'object' || !cache[c]) return;
    id = String(id);
    if (
      sbFlat(sbQ.q.slice(1))
        .concat(BB || [])
        .some(x => x.c == c && x.id == id)
    )
      return;
    const cn = v =>
      v && typeof v == 'object'
        ? Array.isArray(v)
          ? '[' + v.map(cn).join(',') + ']'
          : '{' +
            Object.keys(v)
              .sort()
              .map(k => JSON.stringify(k) + ':' + cn(v[k]))
              .join(',') +
            '}'
        : JSON.stringify(v);
    const o = cache[c].get(id);
    if (o && cn(o) === cn(d)) return;
    cache[c].set(id, d);
    saveCache();
    emit(c);
    try {
      render();
    } catch (x) {}
  };
  setInterval(() => {
    sbFlush();
  }, 15000);
  window.addEventListener('online', () => sbFlush());
  window.addEventListener('offline', () => {
    window.SBOFF = true;
    sbStatus();
  });
  return { collection: col };
}
async function sbUpload(cl, data) {
  const rows = [];
  for (const c of Object.keys(data))
    for (const [id, o] of Object.entries(data[c] || {}))
      rows.push({ coll: c, id: String(id), data: o, updated_at: new Date().toISOString() });
  for (let i = 0; i < rows.length; i += 500) {
    const r = await cl.from('kv').upsert(rows.slice(i, i + 500));
    if (r.error) throw r.error;
  }
  return rows.length;
}

async function cloudBackup(why, quiet) {
  const R = window.SBR;
  if (!R) return false;
  if (!sbQ.q.some(x => x.t == 'bk' && x.why == why)) sbQ.q.push({ t: 'bk', why: why || '', late: false });
  sbQsave();
  await sbFlush();
  for (let i = 0; i < 60 && sbQ.q.some(x => x.t == 'bk' && x.why == why) && navigator.onLine && !window.SBOFF; i++) {
    await new Promise(r => setTimeout(r, 500));
    if (!sbQ.run) await sbFlush();
  }
  const left = sbQ.q.some(x => x.t == 'bk' && x.why == why);
  if (left) {
    sbQ.q.forEach(x => {
      if (x.t == 'bk') x.late = true;
    });
    sbQsave();
    if (!quiet) toast('لا يوجد إنترنت — ستُحفظ النسخة السحابية تلقائياً عند عودته');
    return false;
  }
  if (!quiet) toast('تم حفظ نسخة احتياطية على السحابة');
  return true;
}
async function sbList() {
  const box = document.getElementById('sbl'),
    cl = window.SBR && window.SBR.cl;
  if (!box) return;
  if (!cl) {
    box.innerHTML = '<p class=bad>غير متصل بالإنترنت حالياً</p>';
    return;
  }
  box.innerHTML = '<p class=mut>جاري تحميل النسخ…</p>';
  try {
    const r = await cl.from('kv').select('id,ts:data->>ts,why:data->>why,n:data->n').eq('coll', '_backup');
    if (r.error) throw r.error;
    const L = (r.data || [])
      .map(x => ({
        id: x.id,
        ts: +(x.ts || (x.data && x.data.ts)) || 0,
        why: x.why || (x.data && x.data.why) || '',
        n: x.n || (x.data && x.data.n) || {}
      }))
      .sort((a, b) => (b.id < a.id ? -1 : 1));
    box.innerHTML = L.length
      ? `<div style="overflow:auto"><table><tr><th>التاريخ</th><th>السبب</th><th>المواد</th><th>الفواتير</th>` +
        `<th></th></tr>${L.map(
          x =>
            `<tr><td>${e(new Date(x.ts).toLocaleString('en-GB'))}</td><td>${e(x.why)}</td><td>${x.n.items || 0}</td>` +
            `<td>${x.n.invs || 0}</td><td><button data-a=sbrest data-id="${e(x.id)}">استرجاع</button></td>` +
            `</tr>`
        ).join('')}</table>` +
        `</div><p class=mut>بينحفظ آخر ${SBKEEP} نسخة، ونسخة لكل يوم لآخر 30 يوم.</p>`
      : '<p class=mut>لا توجد نسخ سحابية بعد. تُنشأ تلقائياً عند كل إغلاق صندوق.</p>';
  } catch (x) {
    box.innerHTML = '<p class=bad>تعذر تحميل النسخ: ' + e(x.message || x) + '</p>';
  }
}
async function sbRestore(id) {
  const cl = window.SBR && window.SBR.cl;
  try {
    if (!cl) throw new Error('لازم يكون في اتصال بالإنترنت');
    if (sbQ.q.length) throw new Error('في عمليات بالانتظار، انتظر رفعها أولاً');
    toast('جاري الاسترجاع…');
    const g = await cl.from('kv').select('data').eq('coll', '_backup').eq('id', id).limit(1);
    if (g.error || !g.data || !g.data.length) throw new Error(g.error ? g.error.message : 'النسخة غير موجودة');
    const snap = (g.data[0].data || {}).d;
    if (!snap) throw new Error('النسخة تالفة');
    try {
      await doBackup('قبل الاسترجاع');
    } catch (x) {
      throw new Error('تعذر أخذ نسخة أمان قبل الاسترجاع، تم الإلغاء');
    }
    for (const c of Object.keys(D)) {
      const want = snap[c] || {},
        have = [];
      for (let a = 0; ; a += 1000) {
        const r = await cl
          .from('kv')
          .select('id')
          .eq('coll', c)
          .range(a, a + 999);
        if (r.error) throw r.error;
        r.data.forEach(x => have.push(x.id));
        if (r.data.length < 1000) break;
      }
      const del = have.filter(i => !(i in want));
      for (let i = 0; i < del.length; i += 100) {
        const part = del.slice(i, i + 100);
        const d = await cl.from('kv').delete().eq('coll', c).in('id', part);
        if (d.error) throw d.error;
        if (c[0] != '_') {
          const ts = Date.now(),
            iso = new Date(ts).toISOString();
          const k = await cl
            .from('kv')
            .upsert(part.map(x => ({ coll: '_del', id: c + '|' + x, data: { c, id: x, ts }, updated_at: iso })));
          if (k.error) throw k.error;
        }
      }
      const rows = Object.entries(want).map(([i, o]) => ({
        coll: c,
        id: String(i),
        data: o,
        updated_at: new Date().toISOString()
      }));
      for (let i = 0; i < rows.length; i += 500) {
        const u = await cl.from('kv').upsert(rows.slice(i, i + 500));
        if (u.error) throw u.error;
      }
    }
    try {
      localStorage.removeItem(SBCK);
    } catch (x) {}
    toast('تم الاسترجاع — جاري إعادة التشغيل');
    setTimeout(() => location.reload(), 900);
  } catch (x) {
    toast('فشل الاسترجاع: ' + (x.message || x));
  }
}
const SBON_CLOUD = n => (n || 0) > 0;
function sbModal() {
  const c = sbCfg() || {},
    m = $('#m');
  m.innerHTML =
    `<div class="box wide" style="width:min(560px,96vw);max-height:92vh;overflow:auto;text-align:start">` +
    `<h3>الربط مع Supabase (قاعدة بيانات سحابية)</h3><p class=mut>الحالة: <b class="${window.SBON ? 'ok' : ''}">${window.SBON ? 'متصل — البيانات محفوظة بالسحابة' : 'غير مفعّل — البيانات محلية'}` +
    `</b></p><p class=mut>أنشئ مشروع Supabase، شغّل ملف supabase-setup.sql، وأضف مستخدماً (Authentication ← Users)، ثم عبّئ البيانات التالية (على كل جهاز مرة واحدة).</p>
<label class=mut>Project URL</label>` +
    `<input id=sbu value="${e(c.url || '')}" placeholder="https://xxxx.supabase.co" autocomplete=off dir=ltr>
<label class=mut style="display:block;margin-top:8px">anon public key</label>` +
    `<input id=sbk value="${e(c.key || '')}" placeholder="eyJ..." autocomplete=off dir=ltr>
<label class=mut style="display:block;margin-top:8px">البريد الإلكتروني للمستخدم</label>` +
    `<input id=sbe value="${e(c.email || '')}" autocomplete=off dir=ltr>
<label class=mut style="display:block;margin-top:8px">كلمة المرور</label>` +
    `<input id=sbp type=password value="${e(c.pw || '')}" autocomplete=off dir=ltr>
<p id=sbm class=bad>` +
    `</p>${
      window.SBON
        ? '<h4>النسخ الاحتياطية السحابية</h4><div class=btns><button data-a=sbnow>نسخة احتياطية الآن</button>' +
          '</div><div id=sbl></div>'
        : ''
    }<div class=btns>` +
    `<button class=pri data-a=sbsave>حفظ وربط ونقل البيانات الحالية</button>${c.url ? '<button data-a=sboff>فصل الربط</button>' : ''}<button data-a=mclose>إغلاق</button>` +
    `</div></div>`;
  m.style.display = 'flex';
  if (window.SBON) sbList();
}
(async () => {
  let sbE = '';
  try {
    if (sbCfg()) {
      const lc0 = JSON.parse(localStorage.getItem(SBCK) || 'null');
      if (lc0 && lc0.invs) {
        for (const k in D) if (lc0[k]) D[k] = lc0[k];
        if (lc0.meta) V.mr = true;
        render();
      }
    }
  } catch (x) {}
  try {
    const c = sbCfg();
    if (c) {
      let cl = null,
        er = null;
      try {
        cl = await sbClient(c);
      } catch (x) {
        er = x;
      }
      if (er && /invalid login|credentials/i.test(String(er.message || er))) throw er;
      window.SBR = { cl, cfg: c };
      db = sbDb(window.SBR);
      window.SBON = true;
      if (!cl) {
        window.SBOFF = true;
        sbStatus();
        setTimeout(
          () => toast('لا يوجد اتصال بالإنترنت — يعمل البرنامج من النسخة المحلية وسيرفع العمليات عند عودته'),
          800
        );
      }
    }
  } catch (x) {
    sbE = String((x && x.message) || x);
    db = null;
    window.SBR = null;
  }
  if (!db)
    try {
      db = window.claude && (await claude.use('db'));
    } catch (x) {
      db = null;
    }
  if (sbE) setTimeout(() => toast('تعذر الاتصال بـ Supabase — يعمل البرنامج محلياً: ' + sbE), 800);
  updAuto();
  if (db) {
    Object.keys(D).forEach(c =>
      db.collection(c).onSnapshot(
        s => {
          D[c] = {};
          s.docs.forEach(d => (D[c][d.id] = d.data()));
          if (c == 'meta') V.mr = true;
          render();
        },
        () => {
          if (c == 'meta') V.mr = true;
        }
      )
    );
  } else {
    loadLS();
    V.mr = true;
    render(true);
  }
})();
