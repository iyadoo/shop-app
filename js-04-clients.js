/* ════════════════════════════════════════════════════════════
   js-04-clients.js — العملاء والديون
   شاشة العملاء، الديون وتسديدها.
   ════════════════════════════════════════════════════════════ */


/* ── العملاء والديون ── */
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
      `</div>${(v => (v ? `<div class=kv><span>رصيد متاح للزبون</span><b class=ok>${M(v)}</b></div>` : ''))(vDue(c.phone))}${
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

/* ── الأوامر (أزرار data-a=…) ── */
Object.assign(A, {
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
pay2: d => {
    const c = D.custs[d.id];
    ask('تسديد من ' + c.name + ' (الرصيد ' + M(c.bal) + ')', [['a', 'المبلغ', 'number', c.bal]], o => {
      if (o.a > 0) put('custs', d.id, { ...c, bal: c.bal - o.a, hist: [...(c.hist || []), { t: Date.now(), a: o.a }] });
    });
  },
});
