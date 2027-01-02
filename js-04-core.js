/* ════════════════════════════════════════════════════════════
   js-04-core.js — قلب البرنامج. الأقسام بالترتيب:
   ١. الأساسيات: أدوات صغيرة، البيانات D، الحالة V، التخزين المحلي، الرسائل
   ٢. الصندوق المسكّر ومتوسط التكلفة المرجّح
   ٣. حسابات الصندوق والفواتير (الوردية، الترقيم، المجاميع)
   ٤. الوضع (pos/admin)، المظهر والأيقونات
   ٥. الإعدادات
   ٦. الجرد بالأمر (ذكاء اصطناعي)
   ٧. العملة
   ٨. الإعداد الأول والتحديثات
   ٩. فتح الصندوق الإجباري، أيقونات التنقل، زر الرجوع
   ١٠. الرسم: render
   ١١. طرق الدفع والفاتورة الحالية (pm، pl، cur)
   ١٢. التواريخ (tdy، dt)
   ١٣. التركيز على خانة البحث
   ١٤. قفل التعديل على الفواتير القديمة
   ١٥. الأوامر A (كل زر data-a=... إله أمر هون)
   (انتقل منه لملفات لحالها: js-04-acc.js، js-04-import.js، js-04-clients.js، js-04-home.js، js-04-users.js، js-04-print.js)
   (ترتيب الأسماء مهم: const/let ما بينستعملوا قبل ما ينعرّفوا)
   ════════════════════════════════════════════════════════════ */

/* ════════════════════════════════════════════════════════════
   ١. الأساسيات: أدوات صغيرة، البيانات D، الحالة V، التخزين المحلي، الرسائل
   ════════════════════════════════════════════════════════════ */
const $ = s => document.querySelector(s),
  e = s =>
    String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]),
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
    expenses: {},
    vch: {} /* v374: قسائم الهدايا (Gift Voucher) */
  },
  PAY = { cash: 'كاش', visa: 'فيزا', click: 'CliQ', debt: 'دين', vch: 'رصيد / قسيمة' };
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
/* v313: البيانات للنسخ الاحتياطية (ملف الكمبيوتر، السحابة، Firebase) بدون مفتاح Gemini (D.meta.ai.k).
   المفتاح بضل بالإعدادات المتزامنة (kv) بس، فما بيطلع مع أي نسخة ولا بيرجع ينكتب فوقه عند الاسترجاع */
const aiNoKey = a => (a && a.k ? (({ k, ...r }) => r)(a) : a);
const bkData = () => (D.meta && D.meta.ai && D.meta.ai.k ? { ...D, meta: { ...D.meta, ai: aiNoKey(D.meta.ai) } } : D);
function saveLS() {
  try {
    localStorage.setItem('shopdata', JSON.stringify(D));
  } catch (x) {}
}
/* v248: تحميل مكتبة خارجية: من مجلد lib/ جوّا البرنامج أول، وإذا ما زبط من الرابط اللي بعده (jsdelivr).
   نفس البصمة (integrity) بكل الروابط، فما بينحمّل إلا الملف الأصلي بالضبط */
function libLoad(srcs, sri, ready) {
  return new Promise((ok, no) => {
    const go = i => {
      if (i >= srcs.length) return no(new Error('lib'));
      const x = document.createElement('script');
      x.src = srcs[i];
      if (sri) {
        x.integrity = sri;
        x.crossOrigin = 'anonymous';
      }
      x.onload = () => (ready() ? ok() : go(i + 1));
      x.onerror = () => {
        x.remove();
        go(i + 1);
      };
      document.head.appendChild(x);
    };
    go(0);
  });
}
function toast(t) {
  const x = $('#t');
  x.textContent = t;
  x.style.opacity = 1;
  clearTimeout(toast.h);
  toast.h = setTimeout(() => (x.style.opacity = 0), 2200);
}

/* ════════════════════════════════════════════════════════════
   ٢. الصندوق المسكّر ومتوسط التكلفة المرجّح
   ════════════════════════════════════════════════════════════ */
/* v221: صندوق مسكّر، تنبيهات البيع، متوسط التكلفة المرجّح */
const isClosed = i => !!(i && i.sh && D.shifts[i.sh] && D.shifts[i.sh].close);
let pSnap = null;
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

/* ════════════════════════════════════════════════════════════
   ٣. حسابات الصندوق والفواتير (الوردية، الترقيم، المجاميع)
   ════════════════════════════════════════════════════════════ */
const curShift = () => Object.entries(D.shifts).find(([, s]) => !s.close),
  gk = i => {
    const n = +(i.g || i.no);
    return isFinite(n) ? n : -1e9 + (+i.ts || 0) / 1e6;
  },
  /* v313: أكبر رقم بلفّة وحدة (كان Math.max(...كل الفواتير) — بيوقف تماماً بعد حوالي 120 ألف فاتورة) */
  maxOf = (L, f, m = 0) => {
    for (const x of L) {
      const v = f(x);
      if (v > m) m = v;
    }
    return m;
  },
  nextG = () => maxOf(Object.values(D.invs), gk) + 1,
  /* v372: الرقم = أكبر رقم بالفواتير + 1 (انلغى حجز الأرقام لكل جهاز). لو جهازين حفظوا نفس الرقم، السيرفر (kv_inv_put2) بيعطي الثانية الرقم الجاي */
  /* رقم الفاتورة بكل سلسلة: المبيعات والمرتجعات (rs) إلهم ترقيم لحالهم */
  invNoF = s => (s == 'ret' ? i => (i.rs ? +i.no || 0 : 0) : i => (i.rs ? 0 : +i.no || 0)),
  nextNo = () => maxOf(Object.values(D.invs), invNoF('sale')) + 1,
  retNo = () => {
    const L = Object.values(D.invs);
    return maxOf(L, invNoF('ret'), L.filter(i => i.ret && !i.rs).length) + 1;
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
    const f = (g - a) / g,
      L = V.cart.map(l => ({ ...l, p0: l.p, p: Math.round(l.p * f * CP) / CP }));
    /* v269: تقريب سعر القطعة بعد الخصم كان يخلّي المجموع يطلع 7.002 بدل 7 (3 قطع بـ 2.334).
       الفرق (فلس أو فلسين) بينحط على سطر كميته 1، وإذا ما في، بتنفصل قطعة وحدة بسطر لحالها بسعر معدّل */
    const want = Math.round((g - a) * CP),
      diff = want - Math.round(L.reduce((s, l) => s + l.p * l.q, 0) * CP);
    if (diff) {
      const one = L.filter(l => l.q == 1).sort((x, y) => y.p - x.p)[0];
      if (one) one.p = Math.round(one.p * CP + diff) / CP;
      else {
        const big = L.filter(l => Number.isInteger(+l.q) && l.q > 1).sort((x, y) => y.q - x.q)[0];
        if (big) {
          big.q -= 1;
          L.splice(L.indexOf(big) + 1, 0, { ...big, q: 1, p: Math.round(big.p * CP + diff) / CP });
        }
      }
    }
    return L;
  },
  tot = () => Math.round(dl().reduce((s, l) => s + l.p * l.q, 0) * CP) / CP;
/* v373: قارئ الباركود بيكتب أسرع من الإيد بكثير (أقل من 60ms بين الحرف والثاني) وبيختم بـ Enter.
   KB.n = عدد الحروف السريعة ورا بعض، KB.scan = الـ Enter الحالي جاي من القارئ، KB.v = نص الخانة قبل المسحة، KB.p = طريقة الدفع قبلها */
const KB = { n: 0, t: 0, scan: false, v: '', p: null },
  KBM = 'أكمل الفاتورة أو ألغِ النافذة أولاً، ثم امسح المادة';
document.addEventListener(
  'keydown',
  ev => {
    if (ev.repeat) return;
    const q = ev.timeStamp - KB.t < 60;
    KB.scan = ev.key == 'Enter' && q && KB.n >= 3;
    if (ev.key == 'Enter') KB.n = 0;
    else if (ev.key && ev.key.length == 1) {
      KB.n = q ? KB.n + 1 : 1;
      KB.t = ev.timeStamp;
      if (KB.n == 1) KB.v = ev.target.value || '';
    }
  },
  true
);
/* v295: نافذة تأكيد مرتبة (عنوان + سؤال + زرين) — بدل confirm تبع المتصفح */
function sure(t, msg, ok, cb) {
  const m = $('#m');
  m.innerHTML =
    `<div class="box sure"><i class=sri><svg viewBox="0 0 24 24" width=26 height=26 fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M5 12l5 5 9-10"/></svg></i>` +
    `<h3>${e(t)}</h3><p>${e(msg)}</p><div class=row><button class=pri id=ok>${e(ok)}</button><button id=no>رجوع</button></div></div>`;
  m.style.display = 'flex';
  const close = () => ((m.style.display = 'none'), (m.innerHTML = ''));
  $('#no').onclick = close;
  $('#ok').onclick = () => {
    close();
    cb();
  };
  /* v373: كانت بترجّع false لأي زر غير Esc فالمتصفح يلغيه، و Enter ما كان يكبس «موافق». الكبسة المطوّلة ومسحة الباركود ما بيأكدوا */
  m.querySelector('.sure').onkeydown = ev => {
    if (ev.key == 'Escape') close();
    else if (ev.key == 'Enter' && (ev.repeat || KB.scan)) ev.preventDefault();
  };
  $('#ok').focus();
}
/* v312: chk (اختياري) = فحص قبل الموافقة: بياخد القيم (o) والنص الأصلي لكل خانة (r، عشان الخانة الفاضية ما تختلط بالصفر).
   إذا رجّع رسالة بتطلع والنافذة بتضل مفتوحة بنفس اللي انكتب */
function ask(t, fs, cb, chk) {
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
        if (ev.key == 'Enter') {
          ev.preventDefault(); /* v373: نفس الكبسة ما بتوصل لزر النافذة اللي بعدها */
          $('#ok').click();
        }
        if (ev.key == 'Escape') $('#no').click();
      })
  );
  $('#no').onclick = () => (m.style.display = 'none');
  $('#ok').onclick = () => {
    const o = {},
      r = {};
    m.querySelectorAll('[data-k]').forEach(i => {
      r[i.dataset.k] = i.value.trim();
      o[i.dataset.k] = i.type == 'number' ? parseFloat(i.value) || 0 : i.value.trim();
    });
    const bad = chk && chk(o, r);
    if (bad) return toast(bad);
    m.style.display = 'none';
    cb(o);
  };
}
function shiftTot(id) {
  const r = { cash: 0, visa: 0, click: 0, debt: 0, vch: 0, n: 0 };
  for (const i of Object.values(D.invs))
    if (i.sh == id && !i.void) {
      const g = i.ret ? -1 : 1,
        p = pm(i);
      for (const k in p) r[k] += g * p[k];
      r.n++;
    }
  return r;
}
/* v314: الربح بينحسب هون بس، وكل الشاشات (التقارير، المحاسبة، المؤشرات، الموظفين، المساعد، Excel) بتاخد منه.
   الربح = اللي انقبض فعلاً (إجمالي الفاتورة بعد كل الخصومات) − التكلفة. الفواتير القديمة خصمها بالحقل disc
   والأسطر بسعرها قبل الخصم، فـ invF (الإجمالي ÷ مجموع الأسطر) بيوزّع الخصم على الأسطر عشان ربح كل مادة يجمع لنفس الرقم */
function invCost(i) {
  return (i.lines || []).reduce((s, l) => s + (l.c || 0) * l.q, 0);
}
function invProfit(i) {
  return (+i.total || 0) - invCost(i);
}
function invF(i) {
  const s = (i.lines || []).reduce((a, l) => a + l.p * l.q, 0);
  return s ? (+i.total || 0) / s : 1;
}
function agg(f, t) {
  const r = { n: 0, sales: 0, profit: 0, cash: 0, visa: 0, click: 0, debt: 0, vch: 0, ret: 0 };
  for (const i of Object.values(D.invs)) {
    if (i.ts < f || i.ts >= t || i.void) continue;
    const g = i.ret ? -1 : 1;
    r.n++;
    r.sales += g * i.total;
    const p = pm(i);
    for (const k in p) r[k] += g * p[k];
    if (i.ret) r.ret += i.total;
    r.profit += g * invProfit(i);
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
   ٤. الوضع (pos/admin)، المظهر والأيقونات
   ════════════════════════════════════════════════════════════ */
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
/* v271: اسم البرنامج POS */
document.title = MODE == 'pos' ? 'POS — شاشة البيع' : 'POS';
const NAV = MODE == 'pos' ? ['pos', 'inv'] : ['home', 'pos', 'inv', 'set'];
/* v287: data-look على <html>: '' = نهاري، dk = ليلي، v352: sf = ناعم (Soft UI)، v363: cl = ملوّن — ستايلهم بـ js-13 (القسم ٩) */
const LOOKS = ['', 'dk', 'sf', 'cl'];
/* v363: «ملوّن» إله لونه (بنفسجي). لونك القديم بينحفظ (pri0) وبيرجع لما تطلع منه، ولون «ملوّن» لو غيّرته بينحفظ (pc) */
const lookPri = (u, nx) =>
  nx == 'cl' && u.look != 'cl'
    ? { pri: u.pc || '#6a5cf5', pri0: u.pri || '#c8e65a' }
    : u.look == 'cl' && nx != 'cl'
      ? { pc: u.pri, pri: u.pri0 || '#c8e65a' }
      : {};
window.CUR = 'JD';
window.CD = 3;
window.CP = 1000;
const UI = () => D.meta.ui || {},
  saveUI = o => put('meta', 'ui', { ...UI(), ...o });
/* v366: خط البرنامج كامل (ui.fa العربي، ui.fe الإنجليزي والأرقام). الملفات بـ lib/fonts (جوّا البرنامج، بتشتغل بدون نت)
   والمتصفح بينزّل الخط المختار بس. [المفتاح = اسم الملف، الاسم، الأوزان (فاضي = ملف واحد لكل الأوزان)]
   الثيم (js-13) بيحط ‎--fu قبل الخط الأصلي؛ الطباعة بتضل على خطها. */
const FNA = [
    ['cairo', 'Cairo'],
    ['tajawal', 'Tajawal', [400, 500, 700]],
    ['almarai', 'Almarai', [400, 700]],
    ['ibm-plex-sans-arabic', 'IBM Plex Arabic', [400, 600, 700]],
    ['readex-pro', 'Readex Pro'],
    ['alexandria', 'Alexandria'],
    ['noto-kufi-arabic', 'Noto Kufi'],
    ['changa', 'Changa'],
    ['el-messiri', 'El Messiri'],
    ['noto-naskh-arabic', 'Noto Naskh']
  ],
  FNE = [
    ['inter', 'Inter'],
    ['roboto', 'Roboto'],
    ['open-sans', 'Open Sans'],
    ['poppins', 'Poppins', [400, 500, 600, 700]],
    ['montserrat', 'Montserrat'],
    ['lato', 'Lato', [400, 700]],
    ['nunito', 'Nunito'],
    ['dm-sans', 'DM Sans'],
    ['manrope', 'Manrope'],
    ['outfit', 'Outfit']
  ],
  fntOk = (L, k) => (L.some(x => x[0] == k) ? k : ''),
  fntFam = (a, b) => [b, a].filter(Boolean).map(k => `'pf-${k}',`).join('');
(function () {
  const AR = 'U+600-6FF,U+750-77F,U+8A0-8FF,U+200C-200F,U+FB50-FDFF,U+FE70-FEFC',
    LA = 'U+0-FF,U+131,U+152-153,U+2BB-2BC,U+2C6,U+2DA,U+2DC,U+2010-2064,U+20AC,U+2122,U+2212,U+2215',
    face = ([k, , w], s, r) =>
      (w || ['']).map(x => `@font-face{font-family:'pf-${k}';font-weight:${x || '100 900'};font-display:swap;src:url(lib/fonts/${k}-${s}${x && '-' + x}.woff2) format('woff2');unicode-range:${r}}`).join(''),
    st = document.createElement('style');
  st.id = 'fntcss';
  st.textContent = FNA.map(f => face(f, 'arabic', AR) + face(f, 'latin', LA)).join('') + FNE.map(f => face(f, 'latin', LA)).join('');
  document.head.appendChild(st);
})();
function fontBox() {
  const u = UI(),
    a = fntOk(FNA, u.fa),
    row = (t, k, L, s, l0) =>
      `<label class=mut style="display:block;margin-top:14px">${t}</label><div class=fng>${[['', l0], ...L]
        .map(
          ([id, n]) =>
            `<button type=button class="fnb ${fntOk(L, u[k]) == id ? 'on' : ''}" data-a=fnt data-k=${k} data-id="${id}"><b data-noi18n style="font-family:${fntFam(id || (k == 'fe' ? a : ''))}var(--f0)">${s}</b><span>${n}</span></button>`
        )
        .join('')}</div>`;
  return (
    row('الخط العربي', 'fa', FNA, 'قميص رجالي', 'الأصلي') +
    row('الخط الإنجليزي والأرقام', 'fe', FNE, 'Shirt 25.50', 'مثل الخط العربي') +
    '<p class=mut style="margin:6px 2px 0;font-size:12.5px">الخط يتغيّر في جميع الشاشات. الفواتير المطبوعة تبقى على خطها.</p>'
  );
}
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
  } else if (V.mr) {
    /* قبل ما الإعدادات تتحمّل بنضل على اللون المحفوظ بالجهاز (js-01-boot) */
    r.style.removeProperty('--pri');
    r.style.removeProperty('--on');
  }
  if (V.mr && window.I18N) I18N.sync(u.lang);
  /* v287: مرة وحدة: لون الثيم الجديد (ليموني) والزجاج السائل القديم صار نهاري — اللون بيتغيّر من الإعدادات */
  /* V.th3: applyUI بيتنادى كذا مرة قبل ما الحفظ يخلص — الترحيل بينحفظ مرة وحدة بس */
  if (V.mr && !u.th3 && !V.th3) {
    V.th3 = 1;
    setTimeout(() => saveUI({ th3: 1, pri: '#c8e65a', look: u.look == 'dk' ? 'dk' : '' }), 0);
  }
  /* قبل ما الإعدادات تتحمّل (V.mr) بنضل على التصميم المحفوظ بالجهاز من آخر مرة (js-01-boot) */
  const lk = V.mr ? (LOOKS.includes(u.look) ? u.look : '') : r.dataset.look || '';
  if (V.mr)
    try {
      localStorage.setItem('look', lk);
      localStorage.setItem('pri', u.pri || '');
    } catch (x) {}
  if (lk) r.dataset.look = lk;
  else delete r.dataset.look;
  /* v366: زي look: قبل ما الإعدادات تتحمّل بناخد المحفوظ بالجهاز، فشاشة الدخول بتطلع بنفس الخط */
  let fa = u.fa,
    fe = u.fe;
  try {
    if (V.mr) {
      localStorage.setItem('fa', fa || '');
      localStorage.setItem('fe', fe || '');
    } else {
      fa = localStorage.getItem('fa');
      fe = localStorage.getItem('fe');
    }
  } catch (x) {}
  const fu = fntFam(fntOk(FNA, fa), fntOk(FNE, fe));
  if (fu) r.style.setProperty('--fu', fu);
  else r.style.removeProperty('--fu');
  r.style.setProperty('--is', String(Math.min(1.6, Math.max(0.6, +u.is || 1))));
}
/* v320: تغيير الثيم (نهاري/ليلي) زي Telegram: صورة للشاشة بالثيم القديم، والجديد بينكشف تحتها بدايرة بتكبر من الزر (sel).
   View Transitions: saveUI ← render ← applyUI بيغيّر data-look جوّا الـ callback. بدون دعم بالمتصفح أو مع تقليل الحركة = تبديل فوري. */
function lookSet(lk, sel) {
  /* v352: زر الليلي/النهاري بيرجع للتصميم الفاتح اللي كان قبل الليلي (lk0) */
  const u = UI(),
    nx = LOOKS.includes(lk) ? lk : '',
    go = () => saveUI({ look: nx, ...(nx == 'dk' && u.look != 'dk' ? { lk0: u.look || '' } : {}), ...lookPri(u, nx) }),
    r = document.documentElement;
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return go();
  const b = sel && document.querySelector(sel),
    q = b && b.getBoundingClientRect(),
    pc = (v, w) => Math.round(Math.min(100, Math.max(0, (v / (w || 1)) * 100)) * 10) / 10,
    x = q && q.width ? pc(q.left + q.width / 2, innerWidth) : 50,
    y = q && q.height ? pc(q.top + q.height / 2, innerHeight) : 50;
  let t;
  r.classList.add('thx');
  try {
    t = document.startViewTransition(go);
  } catch (z) {
    r.classList.remove('thx');
    return go();
  }
  /* 150% = أكبر من قطر الشاشة، فالدايرة بتغطيها من أي زاوية */
  t.ready
    .then(() =>
      r.animate(
        { clipPath: [`circle(0% at ${x}% ${y}%)`, `circle(150% at ${x}% ${y}%)`] },
        { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
      )
    )
    .catch(() => {});
  t.finished.catch(() => {}).then(() => r.classList.remove('thx'));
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
  };

/* ════════════════════════════════════════════════════════════
   ٥. الإعدادات
   ════════════════════════════════════════════════════════════ */
function settings() {
  if (V.sv == 'page') return pageSet();
  if (V.sv == 'staff') return staffSet();
  if (V.sv == 'kpi') return kpiSet();
  /* v318: صفحة الإعدادات = أوامر القائمة الجانبية (SN) كأيقونات، بنفس الأسماء والأيقونات والترتيب، مفلترة بـ snOk.
     v359: صارت صفحة قسم (V.sg، على نمط ERPJo): أيقونات القسم بس؛ بدون قسم = «الإعدادات» (النظام والصيانة) وتحتها الحالة (accHome) للمدير. */
  const sg = V.sg || 'sys',
    S = secGroups(sg),
    sec = SEC.find(x => x[0] == sg) || SEC[SEC.length - 1];
  return (
    `<div class="card sng" data-sg="${e(sg)}"><h3>${e(sec[1])}</h3>` +
    S.map(
      ([t, L]) =>
        (S.length > 1 ? `<div class=sngh>${e(t)}</div>` : '') +
        `<div class=sngg>${L.map(
          ([k, l, ic]) => `<button data-a=sngo data-id="${e(k)}">${snIc(ic, 22)}<span>${e(snLab(k, l))}</span></button>`
        ).join('')}</div>`
    ).join('') +
    `</div>` +
    (sg == 'sys' && can('set') ? accHome() : '')
  );
}
/* v195: الحالة تحت أيقونات الإعدادات (كانت بـ js-12) */
function accHome() {
  const sh = curShift(),
    today = Object.values(D.invs).filter(i => dkey(i.ts) == dkey(Date.now()));
  const s = today.reduce((a, i) => a + (i.ret ? -1 : 1) * (+i.total || 0), 0);
  const sync = window.__lastSync
    ? new Date(window.__lastSync).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })
    : '—';
  return `<div class=rbp><div class=rbph><span>رسائل التذكير</span></div><div class=rbpb>
<a href="#" data-a=rbbk>إجراء نسخة احتياطية</a><a href="#" data-a=updpg>التحديثات الجديدة</a><a href="#" data-a=diag>فحص النظام</a>
<div class=rbst><span>الصندوق: <b>${sh ? 'مفتوح' : 'مغلق'}</b></span><span>فواتير اليوم: <b>${today.filter(i => !i.ret).length}</b></span><span>مرتجعات اليوم: <b>${today.filter(i => i.ret).length}</b></span><span>صافي اليوم: <b>${M(s)}</b></span><span>آخر مزامنة: <b dir=ltr>${sync}</b></span><span>الإصدار: <b dir=ltr>${e(window.__appName || '—')}</b></span></div></div></div>`;
}
function pageSet() {
  const u = UI();
  return (
    `<div class=card><h3>إعدادات الصفحة</h3>
<label class=mut>اسم الشركة (يظهر بشاشة المبيعات وعلى فواتير البيع)</label>` +
    `<input id=co value="${e(u.co || '')}" placeholder="مثال: GRAND" autocomplete=off>
<label class=mut style="display:block;margin-top:12px">العملة</label>${curBox('curs')}` +
    /* v291: التصميم (نهاري/ليلي) ولون البرنامج — lookBox بـ js-14 (بيتحمّل بعد هالملف — أول رسم ممكن يصير قبله) */
    `<!--th-->${window.lookBox ? window.lookBox() : ""}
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
${fontBox()}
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
   ٦. الجرد بالأمر (ذكاء اصطناعي)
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
  if (!R.length) return '<p class=bad>لم أجد شيئاً في النص</p>';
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
    `</div><div class=btns><button class=pri data-a=jsave>حفظ الجرد (${ok} مادة)</button></div>${ok < R.length ? '<p class=bad>لن تُحفظ السطور غير المحددة أو التي بلا كمية.</p>' : ''}`
  );
}
function jrPaint() {
  const x = document.getElementById('jrb');
  if (x) x.innerHTML = jrHtml();
}

/* ════════════════════════════════════════════════════════════
   ٧. العملة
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
    `<small class=mut>مثال: ${M(1250.5)}</small>`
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
   ٨. الإعداد الأول والتحديثات
   ════════════════════════════════════════════════════════════ */
function needSetup() {
  return !!V.mr && !UI().setup && !staffOn() && !Object.keys(D.items).length && !Object.keys(D.invs).length;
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
      a = p.indexOf('<!--th-->'),
      b = p.lastIndexOf('<div class=btns><button data-a=pres>');
    return p.slice(a, b);
  })().replace('<label class=mut style="display:block;margin-top:12px">العملة</label>', '');
  el.innerHTML =
    `<div class="box wide" id=sw style="width:min(680px,96vw);max-height:92%;overflow:auto;text-align:start">` +
    `<h2>مرحباً بك — شاشة التثبيت</h2><p class=mut>جهّز البرنامج حسب متجرك. يمكنك تغيير أي شيء لاحقاً من الإعدادات.</p>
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
    /* v345: على الموقع (كمان الآيفون): النسخة الشغّالة وآخر نسخة، وزر «تحديث الآن» بدل Ctrl+F5 */
    const run = window.__appVer,
      net = window.__appNet;
    m.innerHTML =
      '<div class=box><h3>التحديثات</h3><p class=mut id=updm>' +
      (run
        ? 'النسخة الحالية: ' + run + ' — أحدث نسخة: ' + (net || run) + (net > run ? ' — يوجد تحديث' : ' — أنت على آخر إصدار')
        : 'اضغط «تحديث الآن» لتنزيل آخر نسخة من البرنامج.') +
      '</p><div class=btns><button class=pri data-a=updweb>تحديث الآن</button><button data-a=mclose>إغلاق</button></div></div>';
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
   ٩. فتح الصندوق الإجباري، أيقونات التنقل، زر الرجوع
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
/* v286: القائمة الجانبية (#snv): شريط أيقونات رفيع (64px) بجانب الشاشة، والكبسة على الشعار بتكبّرها لقائمة كاملة (290px) فوق الشاشة.
   كل شاشات البرنامج وأوامره بمكان واحد. SN = المجموعات؛ كل عنصر [المفتاح، الاسم، الأيقونة، 1 = بالشريط، 'lo' = بالشريط بس إذا الشاشة طويلة].
   المفتاح: اسم شاشة (A.tab)، أو @ أمر / = شاشة فواتير / # قسم بالإعدادات (نفس مفاتيح شريط الإعدادات A.rbx، وبتحتاج دخول الإعدادات)، أو ! أمر مباشر. */
const SNI = {
  logo: 'M4 10l1.5-5h13L20 10M4 10v10h16V10M4 10h16M9 20v-5h6v5',
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  ai: 'M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z',
  pos: 'M6 7h12l-1 13H7L6 7zM9 7a3 3 0 0 1 6 0',
  today: 'M6 3h12v18l-3-2-3 2-3-2-3 2V3zM9 8h6M9 12h6',
  ret: 'M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3',
  sal: 'M6 3h9l3 3v15H6zM9 11h6M9 15h6M9 7h3',
  gift: 'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C10 3 6 3 6 5.2 6 7 9 7 12 7zM12 7c2-4 6-4 6-1.8C18 7 15 7 12 7z',
  crd: 'M3 7h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l11-4v4M20 12h-4a2 2 0 0 0 0 4h4',
  log: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  arch: 'M3 4h18v4H3zM5 8v12h14V8M10 12h4',
  items: 'M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5',
  buy: 'M3 7l9-4 9 4v10l-9 4-9-4V7zM3 7l9 4 9-4M12 11v10',
  pur: 'M6 3h12v18l-3-2-3 2-3-2-3 2V3zM12 7v6M9 10l3 3 3-3',
  count: 'M9 3h6v3H9zM7 4.5H5V21h14V4.5h-2M9 11h6M9 15h4',
  stk: 'M9 3h6v3H9zM7 4.5H5V21h14V4.5h-2M9 14l2 2 4-4',
  bar: 'M4 5v14M7 5v14M10 5v14M14 5v14M17 5v14M20 5v14',
  lbl: 'M3 12l9-9h7v7l-9 9zM15 8h.01',
  imp: 'M12 3v12M7 10l5 5 5-5M4 19h16',
  rep: 'M3 21h18M6 17v-6M11 17V6M16 17v-4',
  acc: 'M5 3h14v18H5zM8 7h8v3H8zM8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01M16 17h.01',
  kpi: 'M4 18a8 8 0 1 1 16 0M12 18l4-6',
  box: 'M3 7h18v12H3zM3 11h18M7 15h3',
  cl: 'M16 20v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM22 20v-1a4 4 0 0 0-3-3.9M16 5.1a3 3 0 0 1 0 5.8',
  set: 'M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4',
  theme: 'M12 3c.5 4.5 2 6 6.5 6.5-4.5.5-6 2-6.5 6.5-.5-4.5-2-6-6.5-6.5C10 9 11.5 7.5 12 3z',
  users: 'M12 3l8 3v6c0 4.5-3.5 8-8 9-4.5-1-8-4.5-8-9V6l8-3zM9 12l2 2 4-4',
  acct: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  bkp: 'M7 18a4 4 0 0 1-.5-8 6 6 0 0 1 11.5 1.5A3.5 3.5 0 0 1 17.5 18H7zM12 16v-5M9.5 13.5L12 11l2.5 2.5',
  dl: 'M12 4v11M7 10l5 5 5-5M5 20h14',
  lang: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z',
  keys: 'M3 6h18v12H3zM7 10h.01M11 10h.01M15 10h.01M7 14h10',
  db: 'M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  fire: 'M12 3c1 3 4 5 4 9a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 0-8z',
  sync: 'M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4',
  upd: 'M12 20V8M7 13l5-5 5 5M5 4h14',
  diag: 'M3 12h4l3-7 4 14 3-7h4',
  setup: 'M4 4h16v12H4zM8 20h8M12 16v4',
  zero: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z',
  full: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  unfull: 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  out: 'M9 21H5V3h4M16 17l5-5-5-5M21 12H9',
  find: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  menu: 'M4 7h16M4 12h16M4 17h16',
  shut: 'M9 6l6 6-6 6',
  wifi: 'M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19h.01'
};
/* اسم الأمر بالقائمة وبصفحة الإعدادات (اللغة بتبيّن اللغة الثانية) */
const snLab = (k, l) => (k == '!lang' ? l + ' — ' + (UI().lang == 'en' ? 'العربية' : 'English') : l);
const snIc = (k, w = 20) =>
  `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${SNI[k]}"/></svg>`;
/* v359 (طلب إياد، على نمط ERPJo): الشاشات مقسومة على أقسام SEC. كل مجموعة بـ SN إلها قسم (العنصر الثالث)؛
   القسم بالشريط زر واحد (^مفتاح القسم) بيفتح صفحة أيقونات القسم (settings() مع V.sg). «الرئيسية» بدون قسم. */
const SEC = [
  ['sales', 'المبيعات', 'sal', 'البيع والفواتير والصندوق والزبائن'],
  ['stock', 'المستودع', 'items', 'المواد والمشتريات والجرد والباركود'],
  ['rep', 'التقارير والحسابات', 'rep', 'التقارير والمحاسبة ومؤشر المبيعات'],
  ['sys', 'الإعدادات', 'set', 'المظهر والحسابات والنسخ الاحتياطي']
];
const SN = [
  ['', [['home', 'الرئيسية', 'home']], ''],
  ['المبيعات', [['pos', 'شاشة البيع', 'pos'], ['inv', 'فواتير اليوم', 'today'], ['gv', 'Gift Voucher', 'gift'], ['crd', 'رصيد', 'crd'], ['=ret', 'المرتجعات', 'ret'], ['=sal', 'فواتير المبيعات', 'sal'], ['@invr', 'سجل الفواتير', 'log'], ['box', 'إغلاق الصندوق', 'box'], ['cl', 'الزبائن', 'cl'], ['arv', 'الأرشيف', 'arch']], 'sales'],
  ['المستودع', [['items', 'المجموعات والأصناف', 'items'], ['buy', 'فواتير المشتريات', 'buy'], ['stock', 'جرد المواد', 'count'], ['stk', 'التصفية الجردية', 'stk'], ['@rbnw', 'المواد الجديدة والباركود', 'bar'], ['lbl', 'تنسيق الملصق', 'lbl'], ['imp', 'استيراد البيانات', 'imp']], 'stock'],
  ['التقارير والحسابات', [['rep', 'التقارير', 'rep'], ['acc', 'المحاسبة', 'acc'], ['@kpipg', 'مؤشر المبيعات', 'kpi'], ['ai', 'المساعد الذكي', 'ai']], 'rep'],
  ['النظام', [['set', 'الإعدادات', 'set'], ['@pgset', 'المظهر والثيمات', 'theme'], ['@staffpg', 'سجل الحسابات', 'users'], ['@rbbk', 'النسخ الاحتياطي', 'bkp'], ['@bkp', 'تنزيل نسخة احتياطية', 'dl'], ['!lang', 'اللغة', 'lang'], ['!keys', 'اختصارات لوحة المفاتيح', 'keys']], 'sys'],
  ['الصيانة', [['@sbpg', 'الربط مع Supabase', 'db'], ['#fb', 'نسخة Firebase', 'fire'], ['#xs', 'المطابقة بين الخادمين', 'sync'], ['@updpg', 'التحديثات', 'upd'], ['@diag', 'فحص النظام', 'diag'], ['@setupwiz', 'شاشة التثبيت', 'setup'], ['@rbarch', 'أرشفة سنة', 'arch'], ['@zerosales', 'تصفير المبيعات', 'zero']], 'sys']
];
/* مجموعات القسم بعد فلترة الصلاحيات (بدون زر «الإعدادات» نفسه)، والقسم اللي فيه أمر معيّن */
const secGroups = s => SN.filter(g => g[2] == s).map(([t, L]) => [t, L.filter(([k]) => k != 'set' && snOk(k))]).filter(([, L]) => L.length);
const secOf = k => (k[0] == '^' ? k.slice(1) : (SN.find(g => g[1].some(x => x[0] == k)) || [])[2] || '');
/* الشريط: الرئيسية والبيع وفواتير اليوم مباشرة، وبعدها زر لكل قسم (بشاشة POS: اللغة بدل الأقسام) */
const SNR = ['home', 'pos', 'inv', 'gv', 'crd'];
/* v343: شريط التنقل تحت على الجوال (عرض 820px أو أقل، بدل زر القائمة العايم): أول 4 شاشات مسموحة للمستخدم من هالقائمة، وبعدها «القائمة» */
const SNT = [['home', 'الرئيسية', 'home'], ['pos', 'البيع', 'pos'], ['inv', 'الفواتير', 'today'], ['items', 'المواد', 'items'], ['box', 'الصندوق', 'box'], ['rep', 'التقارير', 'rep'], ['cl', 'الزبائن', 'cl']];
/* مين بيشوف شو: شاشة POS = البيع وفواتير اليوم بس؛ وغير هيك حسب دور المستخدم (TABP)، وأوامر الإعدادات للمدير */
const snOk = k => {
  if (k[0] == '^') return MODE != 'pos' && secGroups(k.slice(1)).length > 0;
  if (MODE == 'pos') return ['pos', 'inv', '!lang', '!keys'].includes(k);
  if (k[0] == '!') return true;
  if ('@=#'.includes(k[0])) return can('set');
  const nd = TABP[k];
  return !nd || can(nd);
};
const snAct = () =>
  V.tab == 'ivf' && V.F ? '=' + V.F.k : V.rbon || (V.tab == 'set' && V.sv) ? V.rbk || V.tab : V.tab == 'set' ? '^' + (V.sg || 'sys') : V.tab;
/* مثبّتة (زر الشعار، بتنحفظ لكل جهاز) أو مفتوحة بمرور الماوس (V.snHov، ما بتنحفظ) */
const snPin = () => {
  try {
    return localStorage.getItem('snv') == '1';
  } catch (x) {
    return false;
  }
};
const snOpen = () => !!V.snHov || snPin();
function snSet(o, hov) {
  if (hov) V.snHov = o;
  else {
    V.snHov = false;
    try {
      localStorage.setItem('snv', o ? '1' : '');
    } catch (x) {}
  }
  const el = $('#snv');
  if (!el) return;
  const on = snOpen(),
    pin = snPin();
  el.classList.toggle('open', on);
  el.classList.toggle('hov', on && !pin);
  document.documentElement.classList.toggle('snpin', pin);
  const p = el.querySelector('.snv-panel');
  if (p) p.inert = !on;
  el.querySelectorAll('[data-a=snt]').forEach(b => b.setAttribute('aria-expanded', String(on)));
  if (!on && V.tab == 'pos') setTimeout(keepQ, 0);
}
function snFilter(q) {
  V.snq = q || '';
  const t = V.snq.trim().toLowerCase(),
    L = $('#snv .snv-list');
  if (!L) return;
  /* v359: البحث بيدوّر بكل الشاشات (حتى اللي جوّا الأقسام)، وبيخفي اللي ما بيطابق */
  L.classList.toggle('q', !!t);
  L.querySelectorAll('.snv-i[data-a=sngo]').forEach(b => (b.hidden = !!t && !b.textContent.toLowerCase().includes(t)));
  L.querySelectorAll('.snv-h').forEach(h => {
    let n = h.nextElementSibling,
      any = false;
    while (n && !n.classList.contains('snv-h')) {
      if (!n.hidden) any = true;
      n = n.nextElementSibling;
    }
    h.hidden = !any;
  });
}
function snGo(k) {
  snFilter('');
  /* القائمة بتضل مفتوحة والشاشة بتتغيّر تحتها؛ بتتسكّر بس لما تكون فوق الشاشة (جوال أو شاشة ضيقة) */
  if (!V.snHov && matchMedia('(max-width:1099px)').matches) snSet(false);
  if (k[0] == '!') return A[k.slice(1)]();
  /* v359: زر القسم بيفتح صفحة أيقوناته */
  if (k[0] == '^') return A.tab({ id: 'set', sg: k.slice(1) });
  if ('@=#'.includes(k[0])) {
    /* أوامر الإعدادات للمدير بس (v314: ما في دخول إعدادات منفصل) */
    if (!can('set')) return noPerm();
    return A.rbx({ x: k[0] == '@' ? k.slice(1) : k[0] == '=' ? 'ivbar' : 'rbgo', k, id: k[0] == '@' ? '' : k.slice(1) });
  }
  /* v318: الإعدادات من جوّا شاشة إعدادات (الحسابات، المظهر، المؤشر) بترجع لصفحة الأيقونات — كانت تضل بنفس الشاشة */
  if (V.tab == k && !V.rbon && !(k == 'set' && V.sv)) return render(true);
  A.tab({ id: k });
}
let snH = '';
function snDraw() {
  const el = $('#snv');
  if (!el) return;
  const act = snAct(),
    today = dkey(Date.now()),
    nInv = Object.values(D.invs).filter(i => !i.ret && !i.void && dkey(+i.ts) == today).length,
    S = SN.map(([t, L, sc]) => [t, L.filter(([k]) => snOk(k)), sc]).filter(([, L]) => L.length),
    /* v359: الظاهر بالقائمة = نفس الشريط (الرئيسية والبيع والفواتير + زر لكل قسم)؛ بشاشة POS: اللغة والاختصارات بدل الأقسام */
    top = SNR.filter(snOk).concat(MODE == 'pos' ? ['!lang', '!keys'].filter(snOk) : []),
    find = k => SN.flatMap(g => g[1]).find(x => x[0] == k),
    secs = MODE == 'pos' ? [] : SEC.filter(([k]) => snOk('^' + k)),
    /* حالة الاتصال من js-04-sync (بيتحمّل بعد هالملف — أول رسم بيصير قبله) */
    [cc, ct] = typeof window.connInfo == 'function' ? window.connInfo() : ['mut', 'محلي'],
    nm = V.staff ? V.staff.name : '',
    me = [nm || 'المدير', V.staff ? (ROLES[V.staff.role] || {}).n || '' : 'مدير'],
    /* أول حرف من اسم المستخدم (بيانات، ما بتترجم)؛ بدون اسم = أيقونة */
    av = nm ? `<b data-noi18n>${e(String(nm).trim().charAt(0))}</b>` : snIc('acct', 18),
    co = e(UI().co || ''),
    dark = UI().look == 'dk',
    fsOn = !!document.fullscreenElement,
    badge = k => (k == 'inv' && nInv ? nInv : 0),
    snItem = ([k, l, ic]) =>
      `<button class=snv-i data-a=sngo data-id="${e(k)}">${snIc(ic, 18)}<span>${e(snLab(k, l))}</span>` +
      `${badge(k) ? `<b class=snv-n>${badge(k)}</b>` : ''}</button>`;
  const rail =
    `<nav class=snv-rail aria-label="القائمة الرئيسية"><button class=snv-logo data-a=snt aria-label="فتح القائمة" aria-expanded=false>${snIc('logo', 22)}</button>` +
    '<i class=snv-sep></i>' +
    SNR.filter(snOk)
      .map(k => SN.flatMap(g => g[1]).find(x => x[0] == k))
      .map(
        ([k, l, ic]) =>
          `<button class=snv-ri data-a=sngo data-id="${e(k)}" aria-label="${e(l)}">${snIc(ic)}${badge(k) ? '<i class=snv-dot></i>' : ''}</button>`
      )
      .join('') +
    '<i class=snv-sep></i>' +
    (MODE == 'pos' ? [['!lang', snLab('!lang', 'اللغة'), 'lang']] : SEC.map(([k, l, ic]) => ['^' + k, l, ic]).filter(([k]) => snOk(k)))
      .map(([k, l, ic]) => `<button class=snv-ri data-a=sngo data-id="${e(k)}" aria-label="${e(l)}">${snIc(ic)}</button>`)
      .join('') +
    `<span class=snv-gap></span>` +
    /* v363: ملء الشاشة (الكمبيوتر بس؛ الشريط مخفي على الجوال) */
    (document.fullscreenEnabled
      ? `<button class="snv-ri snv-fs" data-a=fs title="${fsOn ? 'خروج من ملء الشاشة' : 'ملء الشاشة'}" aria-label="${fsOn ? 'خروج من ملء الشاشة' : 'ملء الشاشة'}">${snIc(fsOn ? 'unfull' : 'full')}</button>`
      : '') +
    `<span class=snv-av title="${e(me[0])}">${av}<i class="snv-st ${cc}"></i></span></nav>`;
  const panel =
    `<div class=snv-scrim data-a=snc></div><aside class=snv-panel aria-label="القائمة الكاملة"><div class=snv-hd><span class=snv-mark>${snIc('logo', 22)}</span>` +
    `<div class=snv-co>${co ? `<b>${co}</b>` : ''}<small>نظام نقاط البيع</small></div><button class=snv-x data-a=snc aria-label="إغلاق القائمة">${snIc('shut', 14)}</button></div>` +
    `<label class=snv-q>${snIc('find', 16)}<input id=snq placeholder="ابحث في القائمة" autocomplete=off value="${e(V.snq || '')}"></label><div class=snv-list>` +
    top.map(k => snItem(find(k))).join('') +
    secs
      .map(([k, l, ic]) => `<button class="snv-i snv-sh" data-a=sngo data-id="^${k}">${snIc(ic, 18)}<span>${e(l)}</span></button>`)
      .join('') +
    /* شاشات الأقسام مخفية، وبتطلع بس بالبحث (عشان تلاقي أي شاشة بالاسم) */
    `<div class=snv-sb>` +
    S.map(([t, L]) => [t, L.filter(([k]) => !top.includes(k))])
      .filter(([, L]) => L.length)
      .map(([t, L]) => (t ? `<div class=snv-h>${e(t)}</div>` : '') + L.map(snItem).join(''))
      .join('') +
    `</div>` +
    `</div><div class=snv-ft><button class=snv-nt data-a=snnight role=switch aria-checked=${dark}>${snIc('moon', 18)}<span>الوضع الليلي</span><i class=snv-sw></i></button>` +
    `<div class=snv-me><span class=snv-av>${av}</span><div><b>${e(me[0])}</b><small>${e(me[1])}${me[1] ? ' · ' : ''}${e(ct)}</small></div><i class="snv-st ${cc}"></i></div>` +
    `<button class=snv-i data-a=logout>${snIc('out', 18)}<span>تسجيل الخروج</span></button></div></aside>`;
  const tbar =
    `<nav class=snv-tb aria-label="التنقل السريع">` +
    SNT.filter(([k]) => snOk(k))
      .slice(0, 4)
      .map(
        ([k, l, ic]) =>
          `<button class=snv-ti data-a=sngo data-id="${e(k)}">${snIc(ic, 22)}<span>${e(l)}</span>` +
          `${badge(k) ? `<b class=snv-n>${badge(k)}</b>` : ''}</button>`
      )
      .join('') +
    `<button class=snv-ti data-a=snt aria-label="فتح القائمة" aria-expanded=false>${snIc('menu', 22)}<span>القائمة</span></button></nav>`;
  const h = rail + panel + tbar;
  if (h !== snH) {
    /* بنبني من جديد بس لما يتغيّر المحتوى، وبنرجّع مكان التمرير */
    const L = el.querySelector('.snv-list'),
      y = L ? L.scrollTop : 0;
    snH = h;
    el.innerHTML = h;
    if (V.snq) snFilter(V.snq);
    if (y) el.querySelector('.snv-list').scrollTop = y;
  }
  /* الزر الحالي بيتعلّم بمكانه — بدون إعادة بناء، فما في رمشة */
  /* v359: زر القسم (بالشريط والقائمة) بيتعلّم لما تكون بأي شاشة من شاشاته */
  const sa = secOf(act);
  el.querySelectorAll('[data-a=sngo]').forEach(b =>
    b.classList.toggle('cur', b.dataset.id == act || (!!sa && b.dataset.id == '^' + sa && !SNR.includes(act)))
  );
  snSet(snOpen(), V.snHov);
}
/* v362: مفتاح الشاشة بسجل الرجوع: صفحة القسم بتتسجّل بقسمها (^stock)، عشان الرجوع يرجّعك لنفس القسم مش للإعدادات */
const histKey = () => (V.tab == 'set' ? '^' + (V.sg || 'sys') : V.tab);
function leaveHook() {
  const cur = histKey(),
    pt = V._pt;
  V._pt = cur;
  /* v294: لما تتغيّر الشاشة، التمرير الناعم بيوقف بمكانه (ما بيكمّل حركة الشاشة اللي قبل) */
  if (window.LNS && pt !== cur) window.LNS.scrollTo(window.scrollY, { immediate: true, force: true });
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
  ['iq', 'dq', 'cq', 'sqq', 'mq', 'plq', 'rq', 'aq', 'eq'].forEach(k => (V[k] = ''));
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
      V.ion = false;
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
      /* v301: الخروج من المشتريات بيلغي أي تعديل مفتوح (كان V.pedit يضل، فالفاتورة الجديدة بعدين تنحفظ فوق القديمة) */
      pReset();
    },
    rep: () => {
      V.rv = null;
      V.mv = null;
      V.mvg = '';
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
      V.af = V.at = undefined;
      V.aerr = '';
    },
    debt: () => {},
    items: () => {},
    imp: () => {},
    set: () => {
      V.sv = null;
      V.kf = V.kt = undefined;
      V.kpr = null;
      V.kg = null;
    }
  };
  try {
    (R[pt[0] == '^' ? 'set' : pt] || (() => {}))();
  } catch (x) {}
}
function goBack() {
  const t = V.tab;
  let d = true;
  if (t == 'inv' && (V.inv || V.ei)) {
    V.inv = null;
    V.ei = null;
    V.ec = null;
  } else if (t == 'buy' && V.pn) return A.pcancel(); /* بيسأل إذا في إشي مش محفوظ */
  else if (t == 'buy' && V.pv) V.pv = null;
  else if (t == 'rep' && (V.mv || V.mvg || V.rv)) {
    if (V.mv || V.mvg) V.mv = V.mvg = null;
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
    if (p && p !== histKey()) break;
    p = null;
  }
  if (!p) return toast('لا توجد صفحة سابقة');
  V._bk = true;
  A.tab(p[0] == '^' ? { id: 'set', sg: p.slice(1) } : { id: p });
}
const canBack = () => {
  const t = V.tab;
  return !!(
    (V.hist || []).length ||
    (t == 'inv' && (V.inv || V.ei)) ||
    (t == 'buy' && (V.pv || V.pn)) ||
    (t == 'rep' && (V.mv || V.mvg || V.rv)) ||
    (t == 'box' && V.stm) ||
    (t == 'cl' && V.cl) ||
    (t == 'arv' && V.ai) ||
    (t == 'set' && V.sv) ||
    (t == 'stock' && V.sm)
  );
};

/* ════════════════════════════════════════════════════════════
   ١٠. الرسم: render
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
        if (i && (i.void || isClosed(i))) {
          V.F.lock = true;
          if (V.F.why != 'old' && V.F.why != 'imp') V.F.why = i.void ? 'void' : 'closed';
        }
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
                `<div class=vban>🚫 هذه الفاتورة ملغاة${i.vt ? ' بتاريخ ' + fd(i.vt) : ''}${i.vby ? ' — ' + e(i.vby) : ''} — المبلغ الأصلي ${M((i.vo || {}).total || 0)}` +
                  `</div>`
              );
            const b = m.querySelector('[data-a=ivdelf]');
            if (b) b.remove();
          } else if (isClosed(i) && card)
            card.insertAdjacentHTML(
              'afterbegin',
              '<div class=vban style="background:rgba(118,118,128,.1);color:#3a3a3c">🔒 صندوق هذه الفاتورة مغلق ' +
                '— للتصحيح أنشئ فاتورة مرتجع</div>'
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
        /* v304: كل الشاشات بعرض الشاشة (كانت 900px لغير البيع والمشتريات والإعدادات) */ if (m) m.classList.add('wide');
      } catch (x) {}
  }
  {
    /* v196 زر رجوع بأول الصفحة (نفس سجل زر الرجوع فوق) */ try {
      const m = document.getElementById('main');
      if (m && V.tab != 'home' && canBack() && !m.querySelector(':scope>.gbk, :scope>.x35h>.gbk')) {
        /* v252: إذا في عنوان فوق الصفحة، الزر بيدخل جوّاه (ما بيدفش الصفحة لتحت) */
        const h = m.querySelector(':scope>.x35h');
        if (h) h.insertAdjacentHTML('afterbegin', '<button class=gbk data-a=goback>→ رجوع</button>');
        else m.insertAdjacentHTML('afterbegin', '<button class=gbk data-a=goback>→ رجوع</button>');
      }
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
  }
  return r;
}
function renderBase(f) {
  /* v178 */ if (MODE == 'pos') {
    if (!POSOK.includes(V.tab)) V.tab = 'pos';
    V.rg = false;
  }
  if (V.lgm == 'setup' || V.swm) swDraw();
  if (!V.cart.length) V.disc = null;
  /* v342: وشاشة الدخول ظاهرة ما بنرسم الشاشة اللي وراها (مخفية) — كانت تنرسم مع كل بيانات بتوصل وتبطّئ الكتابة.
     lgFin بيرسم كل شي أول ما يدخل */
  if (!V.li && V.lgm != 'setup' && !V.swm) {
    applyUI();
    lgUpdate();
    return;
  }
  autoTag();
  autoCost();
  leaveHook();
  const a = document.activeElement;
  if (!f && a && a.closest && a.closest('#pvf')) return liteUpd();
  if (
    !f &&
    a &&
    /^(q|cu|rq|sq|plq|rf|rt|idt|idt2|ed|et|eq|iq|dq|cq|af|at|co|mq|avq|avf|avt|jsi|jsta|rcq|aiq|vq)$/.test(a.id)
  )
    return liteUpd();
  applyUI();
  snDraw();
  $('#main').classList.add('wide');
  needShift();
  /* v251: شاشة انفتحت من شريط الإعدادات: الشريط بيضل فوقها */
  const np = !$('#main .pos');
  $('#main').innerHTML = T.find(t => t[0] == V.tab)[2]();
  sp();
  lgUpdate();
  if (V.tab == 'pos') sbSpin(np);
  if (V.tab == 'pos' && FINE()) setTimeout(keepQ, 0);
}

/* v264: كل مبلغ بينعرض مع رمز العملة (JD). Mn = الرقم بس — لخانات الإدخال والطباعة الضيقة
   v266: المبلغ معزول باتجاه ثابت (⁦…⁩) ومسافة ما بتنكسر، فبيطلع دايماً «90.000 JD» بنفس الترتيب وبسطر واحد */

/* ════════════════════════════════════════════════════════════
   ١١. طرق الدفع والفاتورة الحالية (pm، pl، cur)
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

/* ════════════════════════════════════════════════════════════
   ١٢. التواريخ (tdy، dt)
   ════════════════════════════════════════════════════════════ */
const tdy = () => {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};
const dt = t => new Date(t).toLocaleDateString('en-GB');


/* ════════════════════════════════════════════════════════════
   ١٣. التركيز على خانة البحث
   ════════════════════════════════════════════════════════════ */
const FINE = () => matchMedia('(pointer:fine)').matches;
/* v279: والزر مكبوس (:active) ما بنرجّع التركيز ولا بنعيد الرسم — كانوا يلغوا حالة الضغط بعد ~0.1 ثانية والزر يرجع لحجمه وهو تحت الماوس.
   afterPress بيستنى لحد ما يفلت (والـ click يكون صار) وبعدين بينفّذ. */
const pressed = () => !!document.querySelector(':active');
const afterPress = (fn, ms) =>
  setTimeout(function t() {
    if (pressed()) setTimeout(t, 50);
    else fn();
  }, ms);
const keepQ = () => {
  if (V.tab != 'pos' || !V.li || !document.hasFocus() || pressed() || snOpen()) return;
  const m = $('#m');
  if ((m && m.style.display && m.style.display != 'none') || V.pt) return;
  const a = document.activeElement;
  if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.id != 'q') return;
  const f = $('#q');
  if (f && a !== f) f.focus({ preventScroll: true });
};
document.addEventListener('focusout', () => {
  if (FINE()) afterPress(keepQ, 60);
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

/* v314: المستخدمون = الطريقة الوحيدة للدخول (بدل رمز الدخول ورمز الأقسام وحساب الإعدادات).
   كل مستخدم: اسم + رمز واحد (h) + دور. h2 = كلمة سر الإعدادات القديمة (بديل للمدير اللي انرحّل) */
/* أول مرة بعد التحديث: رمز دخول البرنامج بيصير رمز المدير (نفس التشفير، فنفس الرمز بيضل يفتح)، وكلمة سر الإعدادات بديل.
   إذا نظام الموظفين كان شغّال، الموظفين بيضلوا زي ما هم. السجلات القديمة (lp/pw/adm) ما بتنمسح */

/* v316: شاشة الدخول ونوافذ كلمة المرور: اسم المستخدم (إذا c.user مش null) + كلمة المرور (+ تأكيدها إذا c.pw2).
   onDone(o = {u, p, p2}) بيرجّع رسالة خطأ (هزّة)، أو دالة = نجاح: الزر بيصير ✓ والبطاقة بتطلع، وبعدين الدالة بتنفّذ.
   c.big = شاشة الدخول الكاملة (اسم المحل، التحية، الدوائر المتحركة بالخلفية) */


/* ════════════════════════════════════════════════════════════
   ١٤. قفل التعديل على الفواتير القديمة
   ════════════════════════════════════════════════════════════ */
const EDMAX = 30 * 864e5,
  /* v270: خصم الفاتورة — من v2xx الخصم بيتوزّع على أسعار الأسطر (p0 = السعر قبل الخصم) والحقل disc بيتحفظ 0،
     فالخصم الحقيقي = مجموع الأسطر قبل الخصم − الإجمالي. التقارير كانت تقرأ disc بس فتطلع الخصومات أقل */
  invDisc = i => {
    if (!i) return 0;
    if (+i.disc > 0) return +i.disc;
    const s = (i.lines || []).reduce((a, l) => a + (+(l.p0 || l.p) || 0) * (+l.q || 0), 0),
      x = Math.round((s - (+i.total || 0)) * CP) / CP;
    return x > 0 ? x : 0;
  },
  /* v269: فواتير البرنامج القديم المستوردة (imp) للعرض بس، حتى لو عمرها أقل من شهر */
  canEd = i => !!i && !i.imp && !pm(i).vch && Date.now() - i.ts <= EDMAX,
  posLock = () => {
    if (MODE != 'pos') return false;
    toast('تعديل الفواتير وحذفها غير متاحين في شاشة البيع (POS)');
    return true;
  },
  isTdy = i => !!i && dkey(i.ts) == dkey(Date.now()),
  edOld = i =>
    toast(
      i && pm(i).vch
        ? 'فاتورة مرتبطة برصيد أو قسيمة — لا يمكن تعديلها، ألغِها وأنشئ فاتورة جديدة'
        : i && i.imp
        ? 'لا يمكن تعديل فاتورة مستوردة من البرنامج القديم — أنشئ فاتورة مرتجع بدلاً منها'
        : 'لا يمكنك تعديل فاتورة مضى عليها أكثر من شهر — أنشئ فاتورة مرتجع بدلاً منها'
    );
/* موافقة المدير (تعديل فاتورة قديمة، البيع تحت الصفر): المدير الداخل ما بينسأل، غيره بيحتاج كلمة مرور مدير */
function mgrThen(t, cb) {
  if (can('set')) return cb();
  pinVerify(t + ' — كلمة مرور المدير', mgrs()).then(ok => {
    if (ok) cb();
  });
}

/* حد المحاولات الغلط لكل الرموز وكلمات المرور: كل 5 غلطات ورا بعض = قفل 30 ثانية، وبيتضاعف لحد 15 دقيقة.
   محفوظ بالجهاز، فبيضل حتى لو انعملت تحديث للصفحة. الدخول الصح بيصفّره. */

/* ════════════════════════════════════════════════════════════
   ١٥. الأوامر A (كل زر data-a=... إله أمر هون)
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
    /* v359: صفحة القسم مفتوحة لكل دور، وأيقوناتها مفلترة بـ snOk (الحالة وكروت الإعدادات للمدير بس) */
    const nd = d.id == 'set' && d.sg ? null : TABP[d.id];
    if (nd && !can(nd)) return noPerm();
    V.rg = false;
    V.sv = null;
    V.sg = d.sg || null; /* v359: قسم صفحة الأيقونات (settings) */
    V.rv = null;
    V.rbon = false; /* v251: أي تنقل عادي بيسكّر وضع "الشاشة جوّا الإعدادات" (A.rbx بيرجّعه) */
    V.sa = false;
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
  /* تعديل المستخدم: الاسم والدور وكلمة مرور جديدة (فاضية = بتضل القديمة). كلمة المرور الجديدة بتلغي كلمة سر الإعدادات القديمة (h2) */

  goback: () => goBack(),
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
        ['Delete', 'حذف المادة المحددة من الفاتورة (بعد الكبس على الفاتورة)'],
        ['F4 F6 F8', 'إضافة، جديد، تعديل (فاتورة المشتريات)'],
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
  cat: d => {
    V.cat = d.id;
    render(true);
  },

  back: () => {
    V.inv = null;
    V.stm = null;
    render(true);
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
  lang: () => saveUI({ lang: UI().lang == 'en' ? 'ar' : 'en' }),
  /* v286: القائمة الجانبية — فتح/سكّر، اختيار عنصر، والوضع الليلي (بيرجع للتصميم اللي كان قبل) */
  snt: () => snSet(!snPin()),
  snc: () => snSet(false),
  sngo: d => snGo(d.id),
  /* v363: ملء الشاشة. Esc إله شغل بالبرنامج (السلة والنوافذ)، فبنحجزه للبرنامج وين المتصفح بيسمح (كبسة طويلة بتطلع) */
  fs: async () => {
    try {
      if (document.fullscreenElement) return await document.exitFullscreen();
      await document.documentElement.requestFullscreen();
      if (navigator.keyboard && navigator.keyboard.lock) await navigator.keyboard.lock(['Escape']);
    } catch (x) {
      if (!document.fullscreenElement) toast('المتصفح لم يسمح بملء الشاشة');
    }
  },
  snnight: () => lookSet(UI().look == 'dk' ? UI().lk0 || '' : 'dk', '[data-a=snnight]'),
  thsw: () => lookSet(UI().look == 'dk' ? UI().lk0 || '' : 'dk', '[data-a=thsw]'),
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
    if (!R.length) return toast('لا يوجد شيء للحفظ');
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
  updweb: () => window.updNow(),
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
            ' إغلاق). لن تتأثر المواد والزبائن والمصاريف والمشتريات. تُحفظ نسخة احتياطية قبل الحذف. تأكيد؟',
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
      [['x', 'سيتم استرجاع الإصدار السابق من البرنامج (لن تتأثر بياناتك). تأكيد؟', 'ro', 'نعم']],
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
  /* v340: تحويل هالجهاز لحسابات الموظفين — العمليات المعلّقة لازم تنرفع أول بالحساب القديم */
  sbusers: () =>
    sure(
      'تفعيل حسابات الموظفين على هالجهاز؟',
      'بعد التفعيل البرنامج بيفتح على شاشة دخول، وكل واحد بيدخل باسمه وكلمة مروره.',
      'تفعيل',
      async () => {
        const c = sbCfg();
        if (!c || !c.url) return toast('الجهاز مش مربوط بـ Supabase');
        if (!navigator.onLine || window.SBOFF) return toast('لازم إنترنت عشان تفعّل الحسابات');
        toast('جاري رفع العمليات المعلّقة…');
        for (let i = 0; i < 30 && sbQ.q.length; i++) {
          await sbFlush();
          if (sbQ.q.length) await new Promise(r => setTimeout(r, 500));
        }
        if (sbQ.q.length) return toast('في ' + sbQ.q.length + ' عمليات لسا ما انرفعت — استنى شوي وجرّب كمان مرة');
        try {
          localStorage.setItem('sbcfg', JSON.stringify({ url: c.url, key: c.key, email: c.email, users: 1 }));
        } catch (x) {}
        window.__sbpw = '';
        toast('تم — جاري إعادة التشغيل');
        setTimeout(() => location.reload(), 700);
      }
    ),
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
  pres: () => saveUI({ pri: '#c8e65a', is: 1, fs: 1 }),
  pfs: d => saveUI({ fs: +d.id }),
  fnt: d => saveUI({ [d.k == 'fe' ? 'fe' : 'fa']: d.id || '' }),
  pis: d => saveUI({ is: +d.id }),
  stm: d => {
    V.stm = d.id;
    render(true);
  },
};
