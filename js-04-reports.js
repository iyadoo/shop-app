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
    `<div class=kv><span>${l}</span><b class="${c || ''}">${q ? N(v) : M(v)}</b></div>`;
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
/* v272: فترة الحركة [من، إلى) — أو كل التواريخ */
function mvRange() {
  if (V.mall) return [-Infinity, Infinity];
  const f = new Date(V.rf + 'T00:00:00'),
    t = new Date(V.rt + 'T00:00:00');
  if (isNaN(f) || isNaN(t)) return null;
  t.setDate(t.getDate() + 1);
  return [f.getTime(), t.getTime()];
}
/* v272: حركة مجموعة مواد بمرور واحد على الفواتير والمشتريات (للمادة الوحدة أو لمواد مجموعة كاملة) */
function mvCalc(ids, F, T) {
  const S = {},
    byN = {};
  for (const id of ids) {
    S[id] = { E: [] };
    const n = D.items[id].name;
    if (!(n in byN)) byN[n] = id;
  }
  const own = l => (l.id != null ? (l.id in S ? l.id : null) : byN[l.n]);
  for (const [id, i] of Object.entries(D.invs))
    for (const l of i.lines || []) {
      const k = own(l);
      if (k != null) S[k].E.push({ k: i.ret ? 'ret' : 'sal', id, no: i.no, ts: i.ts, q: l.q, p: l.p, sg: i.ret ? 1 : -1 });
    }
  for (const [id, p] of Object.entries(D.purchases))
    for (const l of p.lines || []) {
      const k = own(l);
      if (k != null) S[k].E.push({ k: 'pur', id, no: p.no, ts: p.ts, q: l.q, p: l.p, sg: 1 });
    }
  const net = a => a.reduce((x, y) => x + y.sg * y.q, 0);
  for (const id in S) {
    const s = S[id],
      E = s.E.sort((a, b) => a.ts - b.ts),
      R = E.filter(x => x.ts >= F && x.ts < T),
      sum = k => R.filter(x => x.k == k).reduce((x, y) => x + y.q, 0);
    s.cur = D.items[id].qty || 0;
    s.open = s.cur - net(E.filter(x => x.ts >= F));
    s.R = R;
    s.later = E.filter(x => x.ts >= T);
    s.pu = sum('pur');
    s.sa = sum('sal');
    s.rt = sum('ret');
    s.close = s.open + s.pu - s.sa + s.rt;
  }
  return S;
}
const mvBox = (l, v, c) => `<div class=mvb style="${c ? 'color:' + c : ''}"><small>${l}</small><b>${v}</b></div>`;
const mvBoxes = s =>
  `<div class=mvg>${mvBox('رصيد البداية', N(s.open))}${mvBox('+ مشتريات', N(s.pu), '#16a34a')}${mvBox('− مبيعات', N(s.sa), 'var(--bad)')}${mvBox('+ مرتجعات', N(s.rt), '#d97706')}` +
  `${mvBox('= الصافي بالمخزون', N(s.close))}${mvBox('المخزون الحالي', N(s.cur))}</div>`;
function mvRes() {
  if (V.mvg) return grpRes();
  const it = D.items[V.mv];
  if (!V.mv || !it)
    return `<div class=mvempty>${ICO.box}<b>اختر مادة أو مجموعة</b><span>من اللوحة على اليمين لعرض حركتها</span></div>`;
  const all = V.mall,
    rg = mvRange();
  if (!rg) return '<p class=mut>اختر التاريخين</p>';
  const s = mvCalc([V.mv], rg[0], rg[1])[V.mv],
    { open, R, later, pu, sa, rt, close, cur } = s;
  const tm = ts => new Date(ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
    KN = { pur: 'مشتريات', sal: 'مبيعات', ret: 'مرتجع' };
  let bal = open;
  const txt =
    `<p class=mvs>${all ? 'منذ البداية' : 'في هذه الفترة'}: كان لدينا <b>${N(open)}</b> ${all ? '(كمية افتتاحية/تسويات خارج الفواتير)' : 'من هذه المادة في بداية الفترة'}، اشترينا <b>${N(pu)}` +
    `</b>، بعنا <b>${N(sa)}</b>، وأُعيد مرتجعاً <b>${N(rt)}</b> — فصار الصافي بالمخزون <b>${N(close)}</b>${later.length ? ' (ثم حدثت ' + later.length + ' حركة بعد الفترة، والمخزون الحالي ' + N(cur) + ')' : ''}.</p>`;
  const chk =
    !later.length && Math.abs(close - cur) > 1e-9
      ? `<p class=bad>⚠ الصافي المحسوب (${N(close)}) لا يطابق المخزون الحالي (${N(cur)})</p>`
      : '';
  return (
    `<h3 style="margin:0 0 4px">${e(it.name)}</h3>` +
    mvBoxes(s) +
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
/* v272: حركة مجموعة كاملة (g:…) أو صنف (c:…) — مجموع كل موادها، وجدول لكل مادة */
function grpRes() {
  const [w, k] = [V.mvg.slice(0, 1), V.mvg.slice(2)],
    g = w == 'g' ? grpOf()[k] : D.cats[k];
  if (g == null) return '';
  const rg = mvRange();
  if (!rg) return '<p class=mut>اختر التاريخين</p>';
  const ids = Object.keys(D.items).filter(x => {
    const c = D.cats[D.items[x].cat];
    return w == 'g' ? c && c.grp == k : D.items[x].cat == k;
  });
  const nm = (w == 'g' ? 'مجموعة ' : 'صنف ') + (gC(g) ? gC(g) + '-' : '') + gN(g);
  if (!ids.length) return `<h3 style="margin:0 0 4px">${e(nm)}</h3><p class=mut>لا توجد مواد هنا</p>`;
  const S = mvCalc(ids, rg[0], rg[1]),
    T0 = { open: 0, pu: 0, sa: 0, rt: 0, close: 0, cur: 0 };
  for (const id of ids) for (const c in T0) T0[c] += S[id][c];
  const L = ids
      .filter(id => ['open', 'pu', 'sa', 'rt', 'cur'].some(c => S[id][c]))
      .sort((a, b) => S[b].sa - S[a].sa || String(D.items[a].name).localeCompare(String(D.items[b].name), 'ar')),
    hid = ids.length - L.length,
    row = (l, s, x) =>
      `<tr ${x || ''}><td class=nm>${l}</td><td>${N(s.open)}</td><td style="color:#16a34a">${N(s.pu)}</td><td class=bad>${N(s.sa)}</td>` +
      `<td style="color:#d97706">${N(s.rt)}</td><td><b>${N(s.close)}</b></td><td>${N(s.cur)}</td></tr>`;
  return (
    `<h3 style="margin:0 0 4px">${e(nm)} <small class=mut>(${ids.length} مادة)</small></h3>` +
    mvBoxes(T0) +
    `<p class=mvs>${V.mall ? 'منذ البداية' : 'في هذه الفترة'}، لكل المواد: كان لدينا <b>${N(T0.open)}</b>، اشترينا <b>${N(T0.pu)}</b>، ` +
    `بعنا <b>${N(T0.sa)}</b>، وأُعيد مرتجعاً <b>${N(T0.rt)}</b> — فصار الصافي بالمخزون <b>${N(T0.close)}</b>.</p>` +
    `<div class=ptw><table class=ptb><thead><tr><th>المادة</th><th>البداية</th><th>مشتريات</th><th>مبيعات</th><th>مرتجعات</th><th>الصافي</th><th>المخزون الحالي</th></tr></thead><tbody>` +
    L.map(id => row(`${D.items[id].tag ? '<small class=mut>#' + e(D.items[id].tag) + '</small> ' : ''}${e(D.items[id].name)}`, S[id], `data-a=mvsel data-id=${id} style="cursor:pointer"`)).join('') +
    row('<b>الإجمالي</b>', T0, 'class=pw0 style="font-weight:700"') +
    `</tbody></table></div>` +
    (hid ? `<p class=mut>${hid} مادة بدون أي حركة أو مخزون لم تُعرض في الجدول (محسوبة بالإجمالي).</p>` : '') +
    `<p class=mut>اضغط على أي مادة لعرض حركتها بالتفصيل.</p>`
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
      r = (days[k] = days[k] || { n: 0, sales: 0, cash: 0, visa: 0, click: 0, debt: 0, vch: 0, ret: 0, profit: 0, L: [] });
    if (!i.void) r.n++;
    r.sales += g * i.total;
    const p = pm(i);
    for (const c in p) if (c in r) r[c] += g * p[c];
    if (i.ret) r.ret += i.total;
    r.profit += g * invProfit(i);
    r.L.push([id, i]);
  }
  const ks = Object.keys(days).sort();
  if (!ks.length) return '<p class=mut>لا توجد حركة في هذه الفترة</p>';
  const T0 = { n: 0, sales: 0, cash: 0, visa: 0, click: 0, debt: 0, vch: 0, ret: 0, profit: 0 };
  ks.forEach(k => {
    for (const c in T0) T0[c] += days[k][c];
  });
  const tm = ts => new Date(ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  /* v374: عمود الرصيد بيطلع بس إذا في حركة */
  const vx = ks.some(k => days[k].vch);
  const row = (l, r, x) =>
    `<tr ${x || ''}><td>${l}</td><td>${r.n}</td><td>${M(r.sales)}</td><td>${M(r.cash)}</td><td>${M(r.visa)}</td>` +
    `<td>${M(r.click)}</td><td>${M(r.debt)}</td>${vx ? `<td>${M(r.vch)}</td>` : ''}<td class=bad>${M(r.ret)}</td><td class=ok>${M(r.profit)}</td>` +
    `</tr>`;
  return (
    `<div style="overflow:auto"><table class=dtb><tr><th>اليوم</th><th>فواتير</th><th>المبيعات</th>` +
    `<th>كاش</th><th>فيزا</th><th>CliQ</th><th>دين</th>${vx ? '<th>رصيد / قسيمة</th>' : ''}<th>مرتجع</th><th>الربح</th></tr>${ks
      .map(
        k =>
          row(k, days[k], `data-a=dayx data-id=${k} style="cursor:pointer" class="${V.dx == k ? 'sel' : ''}"`) +
          (V.dx == k
            ? `<tr><td colspan=${vx ? 10 : 9}><div class=dsub>${days[k].L.sort((a, b) => a[1].ts - b[1].ts)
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
  const dg =
    `<div class=drg><label>من تاريخ<input id=rf type=date value="${e(V.rf || '')}"></label>` +
    `<label>إلى تاريخ<input id=rt type=date value="${e(V.rt || '')}"></label></div>`;
  /* v319: الصفحة بتفتح فاضية: الفترة أول، وبعدين التقرير (حركة المادة بتفتح بدونها لأنه فيها «كل التواريخ») */
  if (!V.rv)
    return (
      `<div class=card><h3>التقارير</h3>${dg}${PICKR}<div class=stg>${REPS.map(([k, l, i]) => `<button class=sti data-a=rv data-id=${k}>${ICO[i]}<span>${l}</span></button>`).join('')}</div>` +
      `</div>`
    );
  const cur = REPS.find(r => r[0] == V.rv),
    dc = `<div class=card>${dg}</div>`;
  return (
    `<div class=card><div class=btns style="margin:0"><button data-a=rvback>→ كل التقارير</button>` +
    `</div><h3 style="margin-bottom:0">${cur[1]}</h3></div>` +
    (V.rv == 'sum'
      ? dc + `<div class=card id=rr>${repRes()}</div>`
      : V.rv == 'day'
        ? dc + `<div class=card id=dr>${dayRes()}</div>`
        : (() => {
            /* v272: لوحة جانبية زي شاشة المواد: الفترة، بحث عن المادة، بحث عن المجموعة (v273: ترتيب وتصميم أنظف) */
            const Gs = grpOf(),
              cs = f =>
                Object.entries(D.cats)
                  .filter(([, c]) => f(c))
                  .sort((a, b) => String(a[1].code || '~').localeCompare(String(b[1].code || '~')))
                  .map(([k, c]) => `<option value="c:${e(k)}" ${'c:' + k == V.mvg ? 'selected' : ''}>${e((c.code ? c.code + ' - ' : '') + c.name)}</option>`)
                  .join('');
            return (
              `<div class=mvlay><div class="card mvside"><div class=mvsec><div class=mvh>الفترة</div><div class=mvd>` +
              `<label><span>من</span><input id=rf type=date value="${e(V.rf || '')}" ${V.mall ? 'disabled' : ''}></label>` +
              `<label><span>إلى</span><input id=rt type=date value="${e(V.rt || '')}" ${V.mall ? 'disabled' : ''}></label></div>` +
              `<label class=mvall><input type=checkbox data-a=mall ${V.mall ? 'checked' : ''}> كل التواريخ</label></div>` +
              `<div class=mvsec><div class=mvh>بحث عن المادة</div>${
                V.mv && D.items[V.mv]
                  ? `<div class=mvpick><b>${e(D.items[V.mv].name)}</b><button data-a=mvclr title="تغيير المادة">×</button></div>`
                  : `<div class=sb><span class=sbi><svg viewBox="0 0 24 24" width="18" height="18" fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>` +
                    `<circle cx=11 cy=11 r=7 /><path d="M20 20l-3.6-3.6"/></svg></span><input id=mq data-nav=mv placeholder="الاسم أو الباركود" value="${e(V.mq || '')}" autocomplete=off>` +
                    `<button class=sbx data-a=clrsb data-for=mq title="مسح البحث" tabindex=-1>×</button></div><div id=ml>${mvList()}</div>`
              }</div>` +
              `<div class=mvsec><div class=mvh>بحث عن المجموعة</div><select id=mvg><option value="">— اختر المجموعة أو الصنف —</option>${Object.keys(Gs)
                .sort((a, b) => String(gC(Gs[a]) || '~').localeCompare(String(gC(Gs[b]) || '~')) || String(gN(Gs[a])).localeCompare(String(gN(Gs[b])), 'ar'))
                .map(k => `<optgroup label="${e(gN(Gs[k]))}"><option value="g:${e(k)}" ${'g:' + k == V.mvg ? 'selected' : ''}>كل ${e(gN(Gs[k]))}</option>${cs(c => c.grp == k)}</optgroup>`)
                .join('')}${(x => (x ? `<optgroup label="بدون مجموعة">${x}</optgroup>` : ''))(cs(c => !Gs[c.grp]))}</select></div></div>` +
              `<div class=card id=mr>${mvRes()}</div></div>`
            );
          })())
  );
}

/* ── الأوامر (أزرار data-a=…) ── */
Object.assign(A, {
  mvsel: d => {
    V.mv = d.id;
    V.mvg = '';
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
    if (d.id != 'mat' && (!V.rf || !V.rt)) return toast(PICKT);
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
