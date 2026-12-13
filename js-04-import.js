/* ════════════════════════════════════════════════════════════
   js-04-import.js — استيراد البيانات والحركة اليومية
   استيراد الفواتير والمشتريات والمردودات من Excel (IMP، impDo)، والحركة اليومية.
   ════════════════════════════════════════════════════════════ */


/* ── استيراد البيانات من Excel والحركة اليومية ── */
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

/* ── الأوامر (أزرار data-a=…) ── */
Object.assign(A, {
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
      await dlSave({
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
});
