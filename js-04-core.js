/* ════════════════════════════════════════════════════════════
   js-04-core.js — قلب البرنامج. الأقسام بالترتيب:
   ١. الأساسيات: أدوات صغيرة، البيانات D، الحالة V، التخزين المحلي، الرسائل
   ٢. الصندوق المسكّر ومتوسط التكلفة المرجّح
   ٣. حسابات الصندوق والفواتير (الوردية، الترقيم، المجاميع)
   ٤. المحاسبة
   ٥. استيراد البيانات من Excel والحركة اليومية
   ٦. العملاء والديون
   ٧. الوضع (pos/admin)، المظهر والأيقونات
   ٨. الصفحة الرئيسية: الطقس والساعة
   ٩. الإعدادات
   ١٠. لوحة المؤشرات
   ١١. الجرد بالأمر (ذكاء اصطناعي)
   ١٢. العملة
   ١٣. الإعداد الأول والتحديثات
   ١٤. فتح الصندوق الإجباري، أيقونات التنقل، زر الرجوع
   ١٥. الرسم: render
   ١٦. الطباعة والباركود
   ١٧. طرق الدفع والفاتورة الحالية (pm، pl، cur)
   ١٨. التواريخ (tdy، dt)
   ١٩. قارئ الباركود بالكاميرا
   ٢٠. التركيز على خانة البحث
   ٢١. الموظفين والصلاحيات
   ٢٢. تسجيل الدخول ولوحة الأرقام والرموز
   ٢٣. نافذة تأكيد الحذف (cdel)
   ٢٤. قفل التعديل على الفواتير القديمة
   ٢٥. تشفير الرموز وقفل الشاشات
   ٢٦. الأوامر A (كل زر data-a=... إله أمر هون)
   (انتقل منه لملفات لحالها: js-04-save، pos، invoices، box، items، buy، reports، start، sync — الترتيب بـ modules.txt)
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
   ٤. المحاسبة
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
      R.disc += invDisc(i);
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
    `<div class=kv><span>${b ? '<b>' + l + '</b>' : l}</span><b class="${c || ''}">${M(v)}</b></div>`;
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
        `<div class=tot><span>${R.np < 0 ? 'صافي الخسارة' : 'صافي الربح'}</span><b class="${aSg(R.np)}">${M(R.np)}` +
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
      x.d += invDisc(i);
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
    `<div class=card><div class=btns style="margin:0 0 8px"><button data-a=accx>تصدير Excel</button>` +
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
   ٥. استيراد البيانات من Excel والحركة اليومية
   ════════════════════════════════════════════════════════════ */
const IMP = {
  itm: {
    t: 'المواد',
    d: 'الاسم، الباركود، كود الصنف (من أكوادك المعرّفة)، سعر البيع، حد التنبيه. تُحدَّث المادة الموجودة بدلاً من تكرارها.'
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
    `<div class=box><h3>استيراد ${e(IMP[k].t)}</h3><p>${r.groups.length} فاتورة — الإجمالي ${M(tl)}` +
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
    `<div class=box><h3>استيراد الحركة اليومية الشامل</h3><div class=kv><span>مبيعات</span><b>${cn(r.S)} فاتورة — ${M(tl(r.S))}` +
    `</b></div><div class=kv><span>مردودات</span><b>${cn(r.R)} فاتورة — ${M(tl(r.R))}</b>` +
    `</div><div class=kv><span>مشتريات</span><b>${cn(r.P)} فاتورة — ${M(tl(r.P))}</b></div>` +
    `<div class=kv><span>مواد</span><b>${nw.length} جديدة، ${r.items.length - nw.length} موجودة</b>` +
    `</div>${need.length ? `<p class=mut>سيتم إنشاء أصناف ناقصة تلقائياً: ${need.join('، ')} (باسم «صنف X» ويمكنك تعديل الاسم لاحقاً).</p>` : ''}${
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
    `<div class=card><h3>استيراد البيانات</h3><p class=mut>نزّل النموذج، واملأه في Excel، ثم ارفعه. استورد المواد أولاً لأن الفواتير تعتمد عليها. استيراد المواد يتطلب تعريف الأصناف وأكوادها في شاشة المواد أولاً.</p>` +
    `</div><div class=card><h3>استيراد الحركة اليومية الشامل (من النظام القديم)</h3><p class=mut>ارفع تقرير «الحركة اليومية» كما هو من النظام القديم (يتضمن المبيعات والمردودات والمشتريات). يُدخل المواد والفواتير بخطوة واحدة.</p>` +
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
   ٦. العملاء والديون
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
          `<div class=kv data-nr=cst data-a=clv data-id="${e(c.phone)}"><span>${e(c.name || 'بدون اسم')}<br>` +
          `<b dir=ltr>${e(c.phone)}</b></span><span>${r.n} فاتورة · ${M(r.t)}<span class=clx><button class=clw data-a=wasend data-id="${e(c.phone)}" title="إرسال ترحيب واتساب">💬</button>` +
          `<button class=cldb data-a=cldel data-id="${e(c.phone)}" title="حذف العميل">🗑</button></span></span>` +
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
      `</span></h3><div class=btns><button data-a=cledit data-id="${e(c.phone)}">تعديل الاسم</button><button data-a=cldel data-id="${e(c.phone)}">حذف العميل</button>` +
      `</div><div class=tot><span>${L.length} فاتورة — إجمالي المشتريات</span><b>${M(T)}</b>` +
      `</div>${
        L.map(
          ([id, i]) =>
            `<details class=sub><summary>#${i.no} · ${fd(i.ts)} · ${M(i.total)}${i.ret ? ' (مرتجع)' : ''}</summary>` +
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
   ٧. الوضع (pos/admin)، المظهر والأيقونات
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
document.title = MODE == 'pos' ? 'POS — شاشة البيع' : 'POS'; /* v271: اسم البرنامج POS */
const NAV = MODE == 'pos' ? ['pos', 'inv'] : ['home', 'pos', 'inv', 'set'];
/* v287: تصميمين بس (data-look على <html>): '' = نهاري، dk = ليلي — ستايلهم بـ js-13 (القسم ٩) */
const LOOKS = ['', 'dk'];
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
  /* v287: مرة وحدة: لون الثيم الجديد (ليموني) والزجاج السائل القديم صار نهاري — اللون بيتغيّر من الإعدادات */
  /* V.th3: applyUI بيتنادى كذا مرة قبل ما الحفظ يخلص — الترحيل بينحفظ مرة وحدة بس */
  if (V.mr && !u.th3 && !V.th3) {
    V.th3 = 1;
    setTimeout(() => saveUI({ th3: 1, pri: '#c8e65a', look: u.look == 'dk' ? 'dk' : '', skin: '', theme: 'light' }), 0);
  }
  /* قبل ما الإعدادات تتحمّل (V.mr) بنضل على التصميم المحفوظ بالجهاز من آخر مرة (js-01-boot) */
  const lk = V.mr ? (LOOKS.includes(u.look) ? u.look : '') : r.dataset.look || '';
  if (V.mr)
    try {
      localStorage.setItem('look', lk);
    } catch (x) {}
  if (lk) r.dataset.look = lk;
  else delete r.dataset.look;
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
   ٨. الصفحة الرئيسية: الطقس والساعة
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
   ٩. الإعدادات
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
   ١٠. لوحة المؤشرات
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
      `<title>${lbl(a.k)} — صافي المبيعات: ${M(a.net)} — ${a.n} فاتورة${showP ? ' — الربح: ' + M(a.pf) : ''}</title>` +
      `</rect>`
  ).join('');
  if (showP)
    g +=
      `<polyline fill=none stroke="#f59e0b" stroke-width=2.5 stroke-linejoin=round points="${A.map((a, i) => X(i) + ',' + Y(a.pf)).join(' ')}"/>` +
      (A.length <= 60
        ? A.map(
            (a, i) =>
              `<circle cx=${X(i)} cy=${Y(a.pf)} r=3 fill="#f59e0b"><title>${lbl(a.k)} — الربح: ${M(a.pf)}` +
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
    `<div class=kgrid>${tile('صافي المبيعات', M(R.net), cs(cn))}${tile('عدد الفواتير', R.n, '<small>مرتجعات: ' + R.nr + '</small>')}${tile('متوسط الفاتورة', M(R.n ? R.gross / R.n : 0))}` +
    `${tile('مجمل الربح', M(R.gp), cs(cp))}${tile('هامش الربح', (R.net ? Math.round((R.gp / R.net) * 1000) / 10 : 0) + '%')}${tile('المرتجعات', M(R.ret), '<small>' + R.nr + ' فاتورة</small>')}` +
    `${tile('الخصومات', M(R.disc))}${tile('المصاريف', M(R.expT))}${tile('صافي الربح (بعد المصاريف)', M(R.np))}${tile('المشتريات', M(R.purT), '<small>' + R.pur.length + ' فاتورة</small>')}` +
    `${tile('أفضل ' + (gr == 'd' ? 'يوم' : gr == 'w' ? 'أسبوع' : gr == 'y' ? 'سنة' : 'شهر'), M(best.net), '<small>' + lbl(best.k) + '</small>')}${tile('متوسط المبيعات اليومي', M(R.net / nd), '<small>' + nd + ' يوم</small>')}` +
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
      ['30', 'آخر 30 يوماً'],
      ['month', 'هذا الشهر'],
      ['pmonth', 'الشهر الماضي'],
      ['90', 'آخر 3 أشهر'],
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
   ١١. الجرد بالأمر (ذكاء اصطناعي)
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
   ١٢. العملة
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
   ١٣. الإعداد الأول والتحديثات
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
    m.innerHTML =
      '<div class=box><h3>التحديثات</h3><p class=mut>التحديث التلقائي متوفر في نسخة الويندوز فقط. النسخة المنشورة بالرابط تتحدّث تلقائياً عند فتح الصفحة (Ctrl+F5).</p>' +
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
   ١٤. فتح الصندوق الإجباري، أيقونات التنقل، زر الرجوع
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
  pos: 'M6 7h12l-1 13H7L6 7zM9 7a3 3 0 0 1 6 0',
  today: 'M6 3h12v18l-3-2-3 2-3-2-3 2V3zM9 8h6M9 12h6',
  ret: 'M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3',
  sal: 'M6 3h9l3 3v15H6zM9 11h6M9 15h6M9 7h3',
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
  key: 'M14.5 9.5a4 4 0 1 0-5 3.9V21h3v-2h2v-2h-2v-3.6a4 4 0 0 0 2-3.9z',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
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
  out: 'M9 21H5V3h4M16 17l5-5-5-5M21 12H9',
  find: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  menu: 'M4 7h16M4 12h16M4 17h16',
  shut: 'M9 6l6 6-6 6',
  wifi: 'M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19h.01'
};
const snIc = (k, w = 20) =>
  `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${SNI[k]}"/></svg>`;
const SN = [
  ['المبيعات', [['home', 'الرئيسية', 'home', 1], ['pos', 'شاشة البيع', 'pos', 1], ['inv', 'فواتير اليوم', 'today', 1], ['=ret', 'المرتجعات', 'ret', 'lo'], ['=sal', 'فواتير المبيعات', 'sal'], ['@invr', 'سجل الفواتير', 'log'], ['arv', 'الأرشيف', 'arch']]],
  ['المخزون', [['items', 'المجموعات والأصناف', 'items', 1], ['buy', 'المشتريات', 'buy', 1], ['=pur', 'فواتير المشتريات', 'pur'], ['stock', 'جرد المواد', 'count'], ['stk', 'التصفية الجردية', 'stk', 1], ['@rbnw', 'المواد الجديدة والباركود', 'bar'], ['lbl', 'تنسيق الملصق', 'lbl'], ['imp', 'استيراد البيانات', 'imp']]],
  ['الحسابات', [['rep', 'التقارير', 'rep', 1], ['acc', 'المحاسبة', 'acc'], ['@kpipg', 'مؤشر المبيعات', 'kpi'], ['box', 'إغلاق الصندوق', 'box', 1], ['cl', 'الزبائن', 'cl', 1]]],
  ['النظام', [['set', 'الإعدادات', 'set', 1], ['@pgset', 'المظهر والثيمات', 'theme', 'lo'], ['@staffpg', 'المستخدمون وكلمات السر', 'users', 'lo'], ['@chlp', 'رمز دخول البرنامج', 'key'], ['@chpw', 'رمز الأقسام والإعدادات', 'lock'], ['@admchg', 'حساب الإعدادات', 'acct'], ['@rbbk', 'النسخ الاحتياطي', 'bkp', 'lo'], ['@bkp', 'تنزيل نسخة احتياطية', 'dl'], ['!lang', 'اللغة', 'lang', 'lo'], ['!keys', 'اختصارات لوحة المفاتيح', 'keys'], ['!lock', 'قفل الأقسام', 'lock']]],
  ['الصيانة', [['@sbpg', 'الربط مع Supabase', 'db'], ['#fb', 'نسخة Firebase', 'fire'], ['#xs', 'المطابقة بين الخادمين', 'sync'], ['@updpg', 'التحديثات', 'upd'], ['@diag', 'فحص النظام', 'diag'], ['@setupwiz', 'شاشة التثبيت', 'setup'], ['@rbarch', 'أرشفة سنة', 'arch'], ['@zerosales', 'تصفير المبيعات', 'zero']]]
];
/* مين بيشوف شو: شاشة POS للموظفين = البيع وفواتير اليوم بس؛ والموظفين حسب صلاحياتهم (TABP) */
const snOk = k => {
  if (MODE == 'pos') return ['pos', 'inv', '!lang', '!keys'].includes(k);
  if (k == '!lock') return !!V.unlocked;
  if (k[0] == '!') return true;
  if ('@=#'.includes(k[0])) return !staffOn() || can('set');
  const nd = TABP[k];
  return !nd || can(nd);
};
/* v287: قبل دخول الإعدادات بتبين الأساسيات بس؛ بعد الدخول (اسم المستخدم وكلمة السر) بتبين كل الأزرار */
const SNB = [['القائمة', [['pos', 'شاشة البيع', 'pos', 1], ['inv', 'الفواتير', 'today', 1], ['set', 'الإعدادات', 'set', 1]]]];
const snAct = () => (V.tab == 'ivf' && V.F ? '=' + V.F.k : V.rbon || (V.tab == 'set' && V.sv) ? V.rbk || V.tab : V.tab);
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
  L.querySelectorAll('.snv-i').forEach(b => (b.hidden = !!t && !b.textContent.toLowerCase().includes(t)));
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
  V.snPend = null;
  if (k[0] == '!') return A[k.slice(1)]();
  if ('@=#'.includes(k[0])) {
    /* أوامر الإعدادات بتحتاج دخول الإعدادات: بنفتح شاشة الدخول، وبعد الدخول بيكمّل (js-08) */
    if (!V.admOk) {
      A.tab({ id: 'set' });
      V.snPend = k;
      return;
    }
    return A.rbx({ x: k[0] == '@' ? k.slice(1) : k[0] == '=' ? 'ivbar' : 'rbgo', k, id: k[0] == '@' ? '' : k.slice(1) });
  }
  if (V.tab == k && !V.rbon) return render(true);
  A.tab({ id: k });
}
let snH = '';
function snDraw() {
  const el = $('#snv');
  if (!el) return;
  const act = snAct(),
    today = dkey(Date.now()),
    nInv = Object.values(D.invs).filter(i => !i.ret && !i.void && dkey(+i.ts) == today).length,
    S = (MODE != 'pos' && !V.admOk ? SNB : SN).map(([t, L]) => [t, L.filter(([k]) => snOk(k))]).filter(([, L]) => L.length),
    /* حالة الاتصال من js-04-sync (بيتحمّل بعد هالملف — أول رسم بيصير قبله) */
    [cc, ct] = typeof window.connInfo == 'function' ? window.connInfo() : ['mut', 'محلي'],
    nm = V.staff ? V.staff.name : D.meta.adm && D.meta.adm.u,
    me = [nm || 'المدير', V.staff ? (ROLES[V.staff.role] || {}).n || '' : 'مدير'],
    /* أول حرف من اسم المستخدم (بيانات، ما بتترجم)؛ بدون اسم = أيقونة */
    av = nm ? `<b data-noi18n>${e(String(nm).trim().charAt(0))}</b>` : snIc('acct', 18),
    co = e(UI().co || 'GRAND'),
    dark = UI().look == 'dk',
    badge = k => (k == 'inv' && nInv ? nInv : 0),
    lab = (k, l) => (k == '!lang' ? l + ' — ' + (UI().lang == 'en' ? 'العربية' : 'English') : l);
  const rail =
    `<nav class=snv-rail aria-label="القائمة الرئيسية"><button class=snv-logo data-a=snt aria-label="فتح القائمة" aria-expanded=false>${snIc('logo', 22)}</button>` +
    S.map(([, L]) => L.filter(x => x[3]))
      .filter(L => L.length)
      .map(
        L =>
          '<i class=snv-sep></i>' +
          L.map(
            ([k, l, ic, r]) =>
              `<button class="snv-ri${r == 'lo' ? ' lo' : ''}" data-a=sngo data-id="${e(k)}" aria-label="${e(lab(k, l))}">${snIc(ic)}` +
              `${badge(k) ? '<i class=snv-dot></i>' : ''}</button>`
          ).join('')
      )
      .join('') +
    `<span class=snv-gap></span><span class=snv-av title="${e(me[0])}">${av}<i class="snv-st ${cc}"></i></span></nav>`;
  const panel =
    `<div class=snv-scrim data-a=snc></div><aside class=snv-panel aria-label="القائمة الكاملة"><div class=snv-hd><span class=snv-mark>${snIc('logo', 22)}</span>` +
    `<div class=snv-co><b>${co}</b><small>نظام نقاط البيع</small></div><button class=snv-x data-a=snc aria-label="إغلاق القائمة">${snIc('shut', 14)}</button></div>` +
    `<label class=snv-q>${snIc('find', 16)}<input id=snq placeholder="ابحث في القائمة" autocomplete=off value="${e(V.snq || '')}"></label><div class=snv-list>` +
    S.map(
      ([t, L]) =>
        `<div class=snv-h>${e(t)}</div>` +
        L.map(
          ([k, l, ic]) =>
            `<button class=snv-i data-a=sngo data-id="${e(k)}">${snIc(ic, 18)}<span>${e(lab(k, l))}</span>` +
            `${badge(k) ? `<b class=snv-n>${badge(k)}</b>` : ''}</button>`
        ).join('')
    ).join('') +
    `</div><div class=snv-ft><button class=snv-nt data-a=snnight role=switch aria-checked=${dark}>${snIc('moon', 18)}<span>الوضع الليلي</span><i class=snv-sw></i></button>` +
    `<div class=snv-me><span class=snv-av>${av}</span><div><b>${e(me[0])}</b><small>${e(me[1])}${me[1] ? ' · ' : ''}${e(ct)}</small></div><i class="snv-st ${cc}"></i></div>` +
    `<button class=snv-i data-a=logout>${snIc('out', 18)}<span>تسجيل الخروج</span></button></div></aside>` +
    `<button class=snv-mb data-a=snt aria-label="فتح القائمة" aria-expanded=false>${snIc('menu', 22)}</button>`;
  const h = rail + panel;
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
  el.querySelectorAll('[data-a=sngo]').forEach(b => b.classList.toggle('cur', b.dataset.id == act));
  snSet(snOpen(), V.snHov);
}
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
  } else if (t == 'rep' && (V.mv || V.mvg || V.rv)) {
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
    (t == 'rep' && (V.mv || V.mvg || V.rv)) ||
    (t == 'box' && V.stm) ||
    (t == 'cl' && V.cl) ||
    (t == 'arv' && V.ai) ||
    (t == 'set' && V.sv) ||
    (t == 'stock' && V.sm)
  );
};

/* ════════════════════════════════════════════════════════════
   ١٥. الرسم: render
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
        if (m) m.classList.toggle('wide', V.tab == 'pos' || V.tab == 'ivf' || V.rbon);
      } catch (x) {}
  }
  {
    /* v195 الإعدادات عريضة */ try {
      const m = document.getElementById('main');
      /* v252: كل شاشات شريط الإعدادات بنفس العرض */ if (m && ((V.tab == 'set' && V.admOk) || V.rbon))
        m.classList.add('wide');
    } catch (x) {}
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
  snDraw();
  $('#main').classList.toggle('wide', V.tab == 'pos' || V.rbon);
  needShift();
  /* v251: شاشة انفتحت من شريط الإعدادات: الشريط بيضل فوقها */
  $('#main').innerHTML = T.find(t => t[0] == V.tab)[2]();
  sp();
  lgUpdate();
  if (V.tab == 'pos' && FINE()) setTimeout(keepQ, 0);
}

/* ════════════════════════════════════════════════════════════
   ١٦. الطباعة والباركود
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
/* v264: كل مبلغ بينعرض مع رمز العملة (JD). Mn = الرقم بس — لخانات الإدخال والطباعة الضيقة
   v266: المبلغ معزول باتجاه ثابت (⁦…⁩) ومسافة ما بتنكسر، فبيطلع دايماً «90.000 JD» بنفس الترتيب وبسطر واحد */
const Mn = x => (+x || 0).toLocaleString('en', { minimumFractionDigits: CD, maximumFractionDigits: CD }),
  M = x => '\u2066' + Mn(x) + '\u00a0' + CUR + '\u2069',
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
    cell = 'padding:4px 0;vertical-align:top',
    /* v269: الأسطر بتنطبع بسعرها قبل الخصم (p0)، فالخصم = مجموعها − الإجمالي (كان ما يطلع لأنه الخصم داخل أسعار الأسطر) */
    sub = Math.round(o.lines.reduce((s, l) => s + (l.p0 || l.p) * l.q, 0) * CP) / CP,
    dsc = Math.round((sub - o.total) * CP) / CP;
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
          `</td><td style="${cell};${R}">${Mn(l.p0 || l.p)}</td><td style="${cell};${R}">${Mn((l.p0 || l.p) * l.q)}</td>` +
          `</tr>`
      )
      .join('')}</table>${ln}
<table style="width:100%;border-collapse:collapse;font-size:12px">${
      dsc > 0
        ? `<tr><td style="padding:2px 0">Sub Total</td><td style="${R}">${Mn(sub)}</td></tr>` +
          `<tr><td style="padding:2px 0">Discount</td><td style="${R}">-${Mn(dsc)}</td></tr>`
        : ''
    }` +
    `<tr><td style="padding:3px 0;font-size:15px;font-weight:bold">${o.ret ? 'Return Total' : 'Grand Total'}</td>` +
    `<td style="${R};font-size:15px;font-weight:bold">${M(o.total)}</td></tr><tr><td style="padding:3px 0">Payment</td>` +
    `<td style="text-align:right;white-space:nowrap">${pr.length ? (pr.length == 1 ? PEN[pr[0][0]] || pr[0][0] : pr.map(([k, v]) => (PEN[k] || k) + ' ' + Mn(v)).join(' + ')) : '—'}</td>` +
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
   ١٧. طرق الدفع والفاتورة الحالية (pm، pl، cur)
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
   ١٨. التواريخ (tdy، dt)
   ════════════════════════════════════════════════════════════ */
const tdy = () => {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};
const dt = t => new Date(t).toLocaleDateString('en-GB');

/* ════════════════════════════════════════════════════════════
   ١٩. قارئ الباركود بالكاميرا
   ════════════════════════════════════════════════════════════ */
const scLoadZX = () =>
  window.ZXing
    ? Promise.resolve()
    : window.LOCAL
      ? libLoad(['/zxing.js'], null, () => window.ZXing)
      : libLoad(
          ['lib/zxing.min.js', 'https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js'],
          'sha384-BzBxP10ZE72aitqj5UMmUsbKFliP/DZqA8Wq+BNNhlIJDGoEd1tpkMYXOg9+n6sB',
          () => window.ZXing
        );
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
   ٢٠. التركيز على خانة البحث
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

/* ════════════════════════════════════════════════════════════
   ٢١. الموظفين والصلاحيات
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
    `<div class=kb><div class=kl>POS</div><h3>من يستخدم البرنامج؟</h3><div class=stp>${L.map(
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
   ٢٢. تسجيل الدخول ولوحة الأرقام والرموز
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
    $('#snv').inert = false;
    $('#main').inert = false;
    return;
  }
  $('#snv').inert = true;
  $('#main').inert = true;
  const mode = !V.mr ? 'load' : needSetup() ? 'setup' : V.pend ? 'staff' : D.meta.lp ? 'in' : 'new';
  if (V.lgm == mode) return;
  V.lgm = mode;
  el.style.display = 'flex';
  if (mode == 'load') {
    el.className = '';
    el.innerHTML = '<div class=box><h2>POS</h2><p class=mut>جاري التحميل...</p></div>';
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
      `<div class=kb><div class=kl>POS</div>${V.kpPage ? '<div class=kpg>' + e(V.kpPage) + '</div>' : ''}<h3>${e(c.title)}` +
      `</h3><div class=kd>${'<i></i>'.repeat(L)}</div><div class=kmsg></div><div class=kg>${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(key).join('')}${c.len ? '<button class="k sp" tabindex=-1></button>' : `<button class="k ic" data-k=ok>${KOK}</button>`}` +
      `${key(0)}<button class="k ic" data-k=bs>${KBS}</button></div>${c.txt ? '<button class=kx data-k=txt>استخدم كلمة مرور نصية</button>' : ''}${c.cancel ? '<button class=kx data-k=cancel>إلغاء</button>' : ''}` +
      `</div>`;
    if (c.msg) msg(c.msg);
  }
  function paintTxt() {
    txt = true;
    el.innerHTML =
      `<div class=kb><div class=kl>POS</div>${V.kpPage ? '<div class=kpg>' + e(V.kpPage) + '</div>' : ''}<h3>${e(c.title)}` +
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
        if (pinLock()) return pinLock();
        if (!(await pinTry(p, lp.h))) return pinLock() || 'رمز المرور خاطئ';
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
          if (pinLock()) return pinLock();
          if (!(await pinTry(p, rec.h))) return pinLock() || 'رمز المرور خاطئ';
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
   ٢٣. نافذة تأكيد الحذف (cdel)
   ════════════════════════════════════════════════════════════ */
function cdel(t, cb) {
  const pw = D.meta.pw;
  if (!pw || !pw.h) return toast('أنشئ كلمة مرور الأقسام أولاً');
  pinVerify(t, pw).then(ok => {
    if (ok) cb();
  });
}

/* ════════════════════════════════════════════════════════════
   ٢٤. قفل التعديل على الفواتير القديمة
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
  canEd = i => !!i && !i.imp && Date.now() - i.ts <= EDMAX,
  posLock = () => {
    if (MODE != 'pos') return false;
    toast('تعديل الفواتير وحذفها غير متاحين في شاشة البيع (POS)');
    return true;
  },
  isTdy = i => !!i && dkey(i.ts) == dkey(Date.now()),
  edOld = i =>
    toast(
      i && i.imp
        ? 'لا يمكن تعديل فاتورة مستوردة من البرنامج القديم — أنشئ فاتورة مرتجع بدلاً منها'
        : 'لا يمكنك تعديل فاتورة مضى عليها أكثر من شهر — أنشئ فاتورة مرتجع بدلاً منها'
    );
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
   ٢٥. تشفير الرموز وقفل الشاشات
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
/* حد المحاولات الغلط لكل الرموز وكلمات المرور: كل 5 غلطات ورا بعض = قفل 30 ثانية، وبيتضاعف لحد 15 دقيقة.
   محفوظ بالجهاز، فبيضل حتى لو انعملت تحديث للصفحة. الدخول الصح بيصفّره. */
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
async function pinTry(p, h) {
  const ok = await pinOk(p, h),
    s = ok ? {} : pinLkGet();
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
   ٢٦. الأوامر A (كل زر data-a=... إله أمر هون)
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
    V.snPend = null; /* v286: أمر من القائمة كان مستني دخول الإعدادات بيلغى إذا رحت لشاشة ثانية */
    const nd = TABP[d.id];
    if (nd && !can(nd)) return noPerm();
    V.rg = false;
    V.sv = null;
    V.rv = null;
    V.rbon = false; /* v251: أي تنقل عادي بيسكّر وضع "الشاشة جوّا الإعدادات" (A.rbx بيرجّعه) */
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
    } else if (pinLock() || !(await pinTry(a, D.meta.lp.h))) {
      lgErr(pinLock() || 'كلمة المرور خاطئة');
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
  /* v286: القائمة الجانبية — فتح/سكّر، اختيار عنصر، والوضع الليلي (بيرجع للتصميم اللي كان قبل) */
  snt: () => snSet(!snPin()),
  snc: () => snSet(false),
  sngo: d => snGo(d.id),
  snnight: () => {
    saveUI({ look: UI().look == 'dk' ? '' : 'dk' });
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
