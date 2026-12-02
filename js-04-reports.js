/* ════════════════════════════════════════════════════════════
   js-04-reports.js — التقارير
   تقارير الفترة، حركة المادة، وتقرير اليوم.
   ════════════════════════════════════════════════════════════ */

/* ── التقارير وحركة المادة ── */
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

/* ── الأوامر (أزرار data-a=…) ── */
Object.assign(A, {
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
  }
});
