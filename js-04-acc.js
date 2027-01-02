/* ════════════════════════════════════════════════════════════
   js-04-acc.js — المحاسبة
   حسابات الأرباح والخسائر والمصاريف والمخزون والذمم (accCalc)، وفترات التقارير.
   ════════════════════════════════════════════════════════════ */


/* ── المحاسبة ── */
const ACC = [
  ['sum', 'الأرباح والخسائر'],
  ['sal', 'المبيعات'],
  ['pur', 'المشتريات'],
  ['ret', 'المرتجعات'],
  ['exp', 'المصاريف'],
  ['itm', 'أرباح المواد'],
  ['pos', 'المخزون والذمم']
];
/* v319: شاشات التقارير بتفتح فاضية — الفترة (من/إلى) بتنختار أول، وبعدين التقرير (أو «عرض») */
const PICKR = '<p class=mut>اختر الفترة (من تاريخ وإلى تاريخ)، ثم اختر التقرير</p>',
  PICKS = '<p class=mut>اختر الفترة (من تاريخ وإلى تاريخ)، ثم اضغط «عرض»</p>',
  PICKT = 'اختر الفترة (من تاريخ وإلى تاريخ) أولاً';
/* v355: وقت للتصدير بصيغة ثابتة «2026-12-16 14:30» (توقيت الجهاز = عمّان) — بيترتّب صح وأي برنامج بيفهمه */
const xTs = ts => {
  if (!ts) return '';
  const d = new Date(+ts),
    z = n => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + ' ' + z(d.getHours()) + ':' + z(d.getMinutes());
};
/* v370: سنة لسا عم تنكتب (0002) أو زايدة خانة (20266) مش تاريخ — كانت تعمل ملايين الأيام وتوقّف المؤشر */
const yrOk = d => d.getFullYear() >= 2000 && d.getFullYear() <= 2100;
function accRange() {
  if (!V.af || !V.at) return null;
  const f = new Date(V.af + 'T00:00:00'),
    t = new Date(V.at + 'T00:00:00');
  if (!yrOk(f) || !yrOk(t) || t < f) return null;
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
    pay: { cash: 0, visa: 0, click: 0, debt: 0, vch: 0 },
    /* v324: الدفع للمبيعات والمرتجعات كل وحدة لحالها (جدول «ملخص المبيعات حسب طريقة الدفع») */
    payS: { cash: 0, visa: 0, click: 0, vch: 0 },
    payR: { cash: 0, visa: 0, click: 0, vch: 0 },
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
    /* v355: الفاتورة الملغاة ما بتنعدّ (مبلغها أصلاً صفر، بس كانت بتزيد عدد الفواتير وبتطلع بصفر بالتصدير) */
    if (i.ts < f || i.ts >= t || i.void) continue;
    const g = i.ret ? -1 : 1,
      tt = +i.total || 0,
      cost = invCost(i),
      f1 = invF(i),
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
    const P = i.ret ? R.payR : R.payS;
    for (const k in p) if (k in P) P[k] += p[k];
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
      x.s += g * l.p * l.q * f1;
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
  R.gv = vGR(f, t);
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
  const k = V.ac;
  if (!k) return PICKR;
  if (k == 'pos') {
    const its = Object.values(D.items),
      ic = its.reduce((s, i) => s + Math.max(0, i.qty || 0) * (i.cost || 0), 0),
      ir = its.reduce((s, i) => s + Math.max(0, i.qty || 0) * (i.price || 0), 0),
      neg = its.filter(i => (i.qty || 0) < 0).length,
      deb = Object.values(D.custs).reduce((s, c) => s + (c.bal || 0), 0);
    return (
      `<p class=mut>الحالة الحالية (لا تتأثر بالفترة)</p>${aRow('قيمة المخزون بالتكلفة', ic)}${aRow('قيمة المخزون بسعر البيع', ir)}${aRow('الربح المتوقع من المخزون', ir - ic, 'ok')}` +
      `${neg ? `<p class=bad>⚠ ${neg} مادة كميتها بالسالب — راجع المشتريات أو الجرد.</p>` : ''}${aRow('ذمم العملاء (الديون المستحقة لك)', deb, deb > 0 ? 'bad' : '')}${aRow('أرصدة وقسائم مستحقة للزبائن (عليك)', vDue())}<p class=mut>عدد المواد: ${its.length}` +
      `</p>`
    );
  }
  const rg = accRange();
  if (!rg) return V.af && V.at ? '<p class=bad>اختر فترة صحيحة (تاريخ "إلى" بعد "من")</p>' : PICKR;
  const R = accCalc(rg[0], rg[1]),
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
        `${aRow('دين (آجل)', R.pay.debt)}${R.pay.vch ? aRow('رصيد / قسيمة', R.pay.vch) : ''}
${vGAny(R.gv) ? `<h4>قسائم هدايا مباعة (ليست مبيعات حتى تُستخدم)</h4>${aRow('كاش', R.gv.cash)}${aRow('فيزا', R.gv.visa)}${aRow('CliQ', R.gv.click)}` : ''}
<h4>المشتريات والسيولة</h4>${aRow('مشتريات الفترة (' + R.pur.length + ' فاتورة)', R.purT)}${aRow('سيولة تقديرية: (كاش+فيزا+CliQ) − المشتريات − المصاريف', R.pay.cash + R.pay.visa + R.pay.click + R.gv.cash + R.gv.visa + R.gv.click - R.purT - R.expT, aSg(R.pay.cash + R.pay.visa + R.pay.click + R.gv.cash + R.gv.visa + R.gv.click - R.purT - R.expT))}` +
        `<p class=mut>الربح محسوب على تكلفة المادة وقت البيع. المشتريات لا تُخصم من الربح مباشرة لأنها تتحوّل لمخزون، وتظهر كتكلفة عند بيعها.</p>`)
    );
  if (k == 'stf') {
    const G = {},
      g = n => (G[n] = G[n] || { n, c: 0, s: 0, rc: 0, r: 0, d: 0, pf: 0, cash: 0, visa: 0, click: 0, debt: 0 });
    R.sInv.forEach(i => {
      const x = g(i.sn || 'بدون موظف');
      x.c++;
      x.s += i.total;
      x.d += invDisc(i);
      x.pf += invProfit(i);
      const p = pm(i);
      for (const q of ['cash', 'visa', 'click', 'debt']) x[q] += p[q] || 0;
    });
    R.rInv.forEach(i => {
      const x = g(i.sn || 'بدون موظف');
      x.rc++;
      x.r += i.total;
      x.pf -= invProfit(i);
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
    const ds = Object.keys(R.days).sort(),
      /* v374: عمود الرصيد بيطلع بس إذا في حركة رصيد أو قسائم بالفترة */
      vx = x => (R.payS.vch || R.payR.vch ? [x] : []);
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
            const pf = invProfit(i);
            return [i.no, fd(i.ts), pl(i), M(i.total), `<span class="${aSg(pf)}">${M(pf)}</span>`];
          })
      ) +
      /* v324: ملخص بنفس شكل تقرير البرنامج القديم (بدون عمود الآجل): المبيعات والمردودات والمجموع حسب طريقة الدفع */
      `<h4>ملخص المبيعات حسب طريقة الدفع</h4>` +
      aTbl(
        ['البند', 'الإجمالي', 'كاش', 'فيزا', 'CliQ', ...vx('رصيد / قسيمة'), 'عدد الفواتير'],
        [
          ['المبيعات', M(R.gross), M(R.payS.cash), M(R.payS.visa), M(R.payS.click), ...vx(M(R.payS.vch)), N(R.n)],
          ['مردودات المبيعات', M(R.ret), M(R.payR.cash), M(R.payR.visa), M(R.payR.click), ...vx(M(R.payR.vch)), N(R.nr)]
        ],
        [
          'المجموع',
          M(R.net),
          M(R.payS.cash - R.payR.cash),
          M(R.payS.visa - R.payR.visa),
          M(R.payS.click - R.payR.click),
          ...vx(M(R.payS.vch - R.payR.vch)),
          N(R.n + R.nr)
        ]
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
        .map(i => [i.no, fd(i.ts), pl(i), M(i.total), M(invCost(i))]),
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
  return '';
}
function acc() {
  return (
    `<div class=card><div class=btns style="margin:0 0 8px"><button data-a=accx>تصدير Excel</button>` +
    `<button data-a=fullx>تصدير كل البيانات (للنقل)</button>` +
    `</div><h3>المحاسبة</h3><div class=drg><label>من تاريخ<input id=af type=date value="${e(V.af || '')}">` +
    `</label><label>إلى تاريخ<input id=at type=date value="${e(V.at || '')}"></label></div><div class=btns>${[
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
      .map(([k, l]) => `<button class="${V.ac == k ? 'pri' : ''}" data-a=acct data-id=${k}>${l}</button>`)
      .join('')}</div>` +
    `<div id=acr>${accBody()}</div></div>`
  );
}

/* ── الأوامر (أزرار data-a=…) ── */
Object.assign(A, {
acct: d => {
    if (d.id != 'pos' && !accRange()) return toast(V.af && V.at ? 'اختر فترة صحيحة' : PICKT);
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
  /* v355: «تصدير كل البيانات (للنقل)» — ملف واحد بكل الفواتير وسطورها والمشتريات والمواد والصناديق والعملاء،
     بأسماء أعمدة واضحة وورقة «شرح»، عشان لو انتقل المحل لبرنامج ثاني يقرأه بدون تخمين (طلب إياد 19/12/2026).
     المرتجع بالسالب بكل أعمدة المبالغ، والملغاة بصفر ونوعها «ملغاة»، والدفع المقسوم كل جزء بعموده. */
  fullx: async () => {
    if (typeof XLSX == 'undefined') return toast('تعذر تحميل مكتبة Excel');
    const wb = XLSX.utils.book_new(),
      r3 = v => Math.round((+v || 0) * CP) / CP,
      add = (n, a, w) => {
        const x = XLSX.utils.aoa_to_sheet(a);
        x['!cols'] = (w || []).map(c => ({ wch: c }));
        XLSX.utils.book_append_sheet(wb, x, n);
      },
      ty = i => (i.void ? 'ملغاة' : i.ret ? 'مرتجع' : 'بيع'),
      src = i => (i.imp == 'old24' ? 'مستوردة (2024)' : i.imp ? 'مستوردة' : ''),
      cat = c => D.cats[c] || {},
      grp = c => gN(grpOf()[cat(c).grp]),
      IV = Object.entries(D.invs).sort((a, b) => a[1].ts - b[1].ts || (+a[1].no || 0) - (+b[1].no || 0));
    add(
      'الفواتير',
      [
        ['النوع', 'الرقم', 'التاريخ والوقت', 'كاش', 'فيزا', 'CliQ', 'دين', 'الإجمالي', 'الخصم', 'التكلفة', 'الربح',
          'البائع', 'اسم العميل', 'هاتف العميل', 'الصندوق', 'المصدر', 'معرّف الفاتورة', 'رصيد / قسيمة'],
        ...IV.map(([id, i]) => {
          const g = i.void ? 0 : i.ret ? -1 : 1,
            p = pm(i);
          return [ty(i), String(i.no == null ? '' : i.no), xTs(i.ts), r3(g * (p.cash || 0)), r3(g * (p.visa || 0)),
            r3(g * (p.click || 0)), r3(g * (p.debt || 0)), r3(g * i.total), r3(g * invDisc(i)), r3(g * invCost(i)),
            r3(g * invProfit(i)), i.sn || '', i.cn || i.cust || '', i.cp || '', i.sh || '', src(i), id, r3(g * (p.vch || 0))];
        })
      ],
      [8, 10, 17, 10, 10, 10, 10, 11, 10, 10, 10, 12, 18, 13, 14, 14, 14, 12]
    );
    add(
      'سطور الفواتير',
      [
        ['النوع', 'رقم الفاتورة', 'التاريخ والوقت', 'رمز البطاقة', 'الباركود', 'المادة', 'الكمية', 'السعر قبل الخصم',
          'السعر بعد الخصم', 'المجموع', 'تكلفة القطعة', 'مجموع التكلفة', 'معرّف الفاتورة', 'معرّف المادة'],
        ...IV.flatMap(([id, i]) => {
          const g = i.ret ? -1 : 1,
            f = invF(i);
          return (i.lines || []).map(l => [ty(i), String(i.no == null ? '' : i.no), xTs(i.ts), String(tgOf(l) || ''),
            String((D.items[l.id] || {}).code || ''), l.n || '', g * (+l.q || 0), r3(l.p0 || l.p), r3(l.p * f),
            r3(g * l.p * f * l.q), r3(l.c), r3(g * (l.c || 0) * l.q), id, l.id || '']);
        })
      ],
      [8, 10, 17, 10, 14, 30, 8, 12, 12, 11, 11, 11, 14, 14]
    );
    add(
      'المشتريات',
      [
        ['رقم الفاتورة', 'التاريخ', 'المورد', 'رمز البطاقة', 'الباركود', 'المادة', 'الكمية', 'سعر الشراء', 'المجموع',
          'إجمالي الفاتورة', 'معرّف الفاتورة', 'معرّف المادة'],
        ...Object.entries(D.purchases)
          .sort((a, b) => a[1].ts - b[1].ts || a[1].no - b[1].no)
          .flatMap(([id, p]) =>
            (p.lines || []).map(l => [String(p.no == null ? '' : p.no), xTs(p.ts).slice(0, 10), p.sup || '',
              String(tgOf(l) || ''), String((D.items[l.id] || {}).code || ''), l.n || '', +l.q || 0, r3(l.p),
              r3(l.q * l.p), r3(p.total), id, l.id || ''])
          )
      ],
      [10, 12, 18, 10, 14, 30, 8, 11, 11, 12, 14, 14]
    );
    add(
      'المواد',
      [
        ['رمز البطاقة', 'الباركود', 'المادة', 'الصنف', 'كود الصنف', 'المجموعة', 'سعر البيع', 'التكلفة', 'الكمية',
          'حد التنبيه', 'معرّف المادة'],
        ...Object.entries(D.items)
          .sort((a, b) => (+a[1].tag || 0) - (+b[1].tag || 0))
          .map(([id, x]) => [String(x.tag || ''), String(x.code || ''), x.name || '', cat(x.cat).name || '',
            cat(x.cat).code || '', grp(x.cat) || '', r3(x.price), r3(x.cost), +x.qty || 0, +x.min || 0, id])
      ],
      [10, 14, 30, 18, 8, 14, 10, 10, 8, 8, 14]
    );
    add(
      'الصناديق',
      [
        ['معرّف الصندوق', 'وقت الفتح', 'وقت الإغلاق', 'المبلغ الافتتاحي', 'كاش', 'فيزا', 'CliQ', 'دين',
          'المتوقع كاش', 'المعدود', 'الفرق', 'عدد الفواتير'],
        ...Object.entries(D.shifts)
          .sort((a, b) => a[1].open - b[1].open)
          .map(([id, s]) => {
            const u = s.sum || shiftTot(id),
              cn = s.cnt != null ? s.cnt : s.ca,
              df = s.diff != null ? s.diff : cn != null && s.exp != null ? cn - s.exp : '';
            return [id, xTs(s.open), s.close ? xTs(s.close) : 'مفتوح', r3(s.oa), r3(u.cash), r3(u.visa), r3(u.click),
              r3(u.debt), s.exp == null ? '' : r3(s.exp), cn == null ? '' : r3(cn), df === '' ? '' : r3(df), +u.n || 0];
          })
      ],
      [14, 17, 17, 12, 10, 10, 10, 10, 11, 10, 10, 10]
    );
    const CN = {};
    for (const i of Object.values(D.invs))
      if (i.cp && !i.void) {
        const c = (CN[i.cp] = CN[i.cp] || { n: 0, t: 0 });
        c.n++;
        c.t += (i.ret ? -1 : 1) * i.total;
      }
    add(
      'العملاء',
      [
        ['الاسم', 'الهاتف', 'عدد الفواتير', 'صافي المشتريات'],
        ...Object.values(D.clients).map(c => [c.name || '', String(c.phone || ''), (CN[c.phone] || {}).n || 0, r3((CN[c.phone] || {}).t)])
      ],
      [22, 14, 10, 12]
    );
    add('ديون الزبائن', [['الزبون', 'الرصيد'], ...Object.values(D.custs).map(c => [c.name || '', r3(c.bal)])], [22, 12]);
    add(
      'المصاريف',
      [
        ['التاريخ', 'البند', 'ملاحظة', 'المبلغ'],
        ...Object.values(D.expenses)
          .sort((a, b) => a.ts - b.ts)
          .map(x => [xTs(x.ts).slice(0, 10), x.cat || '', x.note || '', r3(x.amt)])
      ],
      [12, 20, 24, 12]
    );
    add(
      'شرح',
      [
        ['البند', 'الشرح'],
        ['المبالغ', 'بالدينار الأردني (' + CUR + ')، 3 خانات عشرية (فلس)'],
        ['التاريخ والوقت', 'بتوقيت جهاز المحل (عمّان)، بالشكل سنة-شهر-يوم ساعة:دقيقة. الفواتير المستوردة من البرامج القديمة وقتها 12:00 لأنه البرنامج القديم ما كان يحفظ الساعة'],
        ['النوع', 'بيع / مرتجع / ملغاة. المرتجع بالسالب بكل أعمدة المبالغ والكمية، والملغاة بصفر'],
        ['الرقم', 'المبيعات والمرتجعات إلهم ترقيم منفصل، فنفس الرقم ممكن يكون بيع ومرتجع. الفاتورة بتتعرّف بالنوع + الرقم، أو بمعرّف الفاتورة'],
        ['كاش / فيزا / CliQ / دين', 'المبلغ اللي انقبض بكل طريقة. الفاتورة المقسومة (مثلاً كاش وفيزا) كل جزء بعموده، ومجموعهم = الإجمالي'],
        ['الخصم', 'الفرق بين أسعار السطور قبل الخصم والإجمالي. الإجمالي هو بعد الخصم'],
        ['الربح', 'الإجمالي ناقص تكلفة المواد'],
        ['السعر بعد الخصم', 'سعر القطعة بعد توزيع خصم الفاتورة على السطور. مجموع عمود «المجموع» لكل فاتورة = إجماليها'],
        ['رمز البطاقة', 'رقم المادة القصير المطبوع على البطاقة'],
        ['الصندوق', 'معرّف الصندوق (الوردية)، تفاصيله بورقة «الصناديق»'],
        ['المصدر', 'فاضي = من هذا البرنامج. «مستوردة» = من البرنامج القديم (Odoo)، «مستوردة (2024)» = من برنامج 2024'],
        ['المعرّفات', 'أرقام داخلية ثابتة بتربط الأوراق ببعض (الفاتورة بسطورها، السطر بمادته)'],
        ['المرتجع', 'المرتجع مش مربوط بفاتورة البيع الأصلية'],
        ['تاريخ التصدير', xTs(Date.now())]
      ],
      [22, 110]
    );
    const buf = XLSX.write(I18N.wb(wb), { bookType: 'xlsx', type: 'array' });
    try {
      await dlSave({
        filename: 'POS-all-data-' + xTs(Date.now()).slice(0, 10) + '.xlsx',
        data: new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      });
    } catch (x) {
      toast('لم يتم الحفظ');
    }
  },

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
        ['مبيعات دين', r3(R.pay.debt)],
        ...(R.pay.vch ? [['رصيد / قسيمة', r3(R.pay.vch)]] : []),
        ...(vGAny(R.gv) ? [['قسائم هدايا مباعة', r3(R.gv.cash + R.gv.visa + R.gv.click)]] : [])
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
        ['رقم', 'التاريخ', 'كاش', 'فيزا', 'CliQ', 'دين', 'الإجمالي', 'الربح'],
        ...R.sInv
          .sort((a, b) => a.ts - b.ts)
          .map(i => {
            const p = pm(i);
            return [i.no, xTs(i.ts), r3(p.cash || 0), r3(p.visa || 0), r3(p.click || 0), r3(p.debt || 0), r3(i.total), r3(invProfit(i))];
          })
      ],
      [10, 18, 12, 12, 12, 12, 12, 12]
    );
    add(
      'المردودات',
      [
        ['رقم', 'التاريخ', 'كاش', 'فيزا', 'CliQ', 'القيمة', 'التكلفة'],
        ...R.rInv
          .sort((a, b) => a.ts - b.ts)
          .map(i => {
            const p = pm(i);
            return [i.no, xTs(i.ts), r3(p.cash || 0), r3(p.visa || 0), r3(p.click || 0), r3(i.total), r3(invCost(i))];
          })
      ],
      [10, 18, 12, 12, 12, 12, 12]
    );
    add(
      'المشتريات',
      [
        ['رقم', 'التاريخ', 'المورد', 'الإجمالي'],
        ...R.pur.sort((a, b) => a.ts - b.ts).map(p => [p.no, xTs(p.ts).slice(0, 10), p.sup || '', r3(p.total)])
      ],
      [10, 14, 24, 12]
    );
    add(
      'المصاريف',
      [
        ['التاريخ', 'البند', 'ملاحظة', 'المبلغ'],
        ...R.exp.sort((a, b) => a.ts - b.ts).map(x => [xTs(x.ts).slice(0, 10), x.cat || '', x.note || '', r3(x.amt)])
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
      await dlSave({
        filename: 'accounting-' + V.af + '_' + V.at + '.xlsx',
        data: new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      });
    } catch (x) {
      toast('لم يتم الحفظ');
    }
  },
});
