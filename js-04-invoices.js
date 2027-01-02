/* ════════════════════════════════════════════════════════════
   js-04-invoices.js — شاشة الفواتير
   قائمة الفواتير، الفترة، تعديل فاتورة، الإلغاء، والأرشيف (الفواتير القديمة بالسنوات).
   ════════════════════════════════════════════════════════════ */

/* ── شاشة الفواتير: القائمة، التعديل، الأرشيف ── */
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
  const q = V.rq.trim();
  /* v319: الفواتير حسب التاريخ بتفتح فاضية لحد ما تختار الفترة وتضغط «عرض» (البحث بالرقم بيشتغل دايماً) */
  if (V.rg && !V.ion && !q) return PICKS;
  const [f, t] = invRange();
  if (isNaN(f) || isNaN(t)) return '<p class=mut>اختر التاريخ</p>';
  const inR = i => i.ts >= f.getTime() && i.ts < t.getTime();
  const L = Object.entries(D.invs)
      .filter(([, i]) => (q ? String(i.no) == q && (V.rg || inR(i)) : inR(i)))
      .sort((a, b) => gk(b[1]) - gk(a[1])),
    sum = L.reduce((s, [, i]) => s + (i.ret ? -1 : 1) * i.total, 0);
  return (
    `<div class=kv><span>${q ? 'نتيجة البحث' : V.rg ? 'الفواتير من ' + dt(f.getTime()) + ' إلى ' + dt(t.getTime() - 864e5) : 'فواتير اليوم ' + dt(f.getTime())}: ${L.length}` +
    `</span><b>${M(sum)}</b></div>` +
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
    `<span>الإجمالي</span><b>${M(tt)}</b></div><div class=kv><span>طريقة الدفع<br><b>${pl({ pay: o.pay, total: tt })}${o.cust ? ' · ' + e(o.cust) : ''}` +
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
    `<div class=kv><span>عدد الفواتير: <b>${n}</b></span><span>الصافي: <b>${M(sum)}</b></span></div>` +
    (rows || '<p class=mut>لا توجد فواتير</p>') +
    (n > 300 ? '<p class=mut>تُعرض أول 300 فاتورة — ضيّق التاريخ أو ابحث بالرقم</p>' : '')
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
      `<div class=tot><span>الإجمالي</span><b>${M(i.total)}</b></div><div class=btns><button class=pri data-a=arvp>طباعة</button>` +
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
      `<div class=tot><span>الإجمالي</span><b>${M(i.total)}</b></div><div class=btns><button class=pri data-a=prt2 data-id=${V.inv}>طباعة</button>${MODE != 'pos' && canEd(i) ? `<button data-a=iedit data-id=${V.inv}>تعديل</button>` : ''}` +
      `${MODE != 'pos' && isTdy(i) ? `<button class=bad data-a=invdel data-id=${V.inv}>حذف الفاتورة</button>` : ''}</div>` +
      `</div>`
    );
  }
  return (
    `<div class=card>${
      V.rg
        ? `<div class=btns style="margin:0 0 8px"><button data-a=tab data-id=set>← الإعدادات</button>` +
          `</div><div class=btns><label style="flex:1">من تاريخ<input id=idt type=date value="${e(V.idt || '')}">` +
          `</label><label style="flex:1">إلى تاريخ<input id=idt2 type=date value="${e(V.idt2 || V.idt)}">` +
          `</label></div><div class=btns><button class=pri data-a=igo>عرض</button><button data-a=itoday>اليوم</button></div>`
        : `<h3>فواتير اليوم</h3>`
    }<div class=sb>` +
    `<span class=sbi><svg viewBox="0 0 24 24" width="22" height="22" fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>` +
    `<circle cx=11 cy=11 r=7 /><path d="M20 20l-3.6-3.6"/></svg></span><input id=rq data-nav=inv placeholder="${V.rg ? 'بحث برقم الفاتورة (كل التواريخ)' : 'بحث برقم فاتورة اليوم'}" inputmode=numeric value="${e(V.rq)}">` +
    `<button class=sbx data-a=clrsb data-for=rq title="مسح البحث" tabindex=-1>×</button></div><div id=rl>${invList()}` +
    `</div></div>`
  );
}

/* ── حالة شاشة الفواتير (الفترة: من تاريخ لتاريخ) ── */
V.idt = tdy();
V.idt2 = tdy();
V.rg = false;

/* ── الأوامر (أزرار data-a=…) ── */
Object.assign(A, {
  invr: () => {
    V.rg = true;
    V.ion = false;
    V.idt = V.idt2 = '';
    V.rq = '';
    V.inv = null;
    V.ei = null;
    V.ec = null;
    V.sa = false;
    V.pv = null;
    V.tab = 'inv';
    render(true);
  },
  igo: () => {
    if (!V.idt || !V.idt2) return toast(PICKT);
    V.ion = true;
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
    if (i && i.void) return toast('هذه الفاتورة ملغاة');
    if (isClosed(i)) return toast('صندوق هذه الفاتورة مغلق — لا يمكن تعديلها، أنشئ فاتورة مرتجع بدلاً منها');
    return !can('edit')
      ? noPerm()
      : !canEd(D.invs[d.id])
        ? edOld(D.invs[d.id])
        : mgrThen('تعديل الفواتير', () => {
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
      return toast('الإلغاء من هنا مسموح لفواتير اليوم فقط — للفواتير القديمة استخدم شاشة فواتير المبيعات في الإعدادات');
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
    if (!canEd(old) || Date.now() - new Date(o.d + 'T' + o.t).getTime() > EDMAX) return edOld(old);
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
        /* v313: المتوقع كاش لازم يطرح مصاريف الصندوق زي الإغلاق نفسه (doclose)، قبل كان يرجّعها فيطلع عجز وهمي */
        put('shifts', old.sh, { ...sh, sum: u, exp: boxExp(old.sh, sh.oa, u.cash) });
      }
    } finally {
      V.quiet = false;
    }
    V.ei = null;
    V.ec = null;
    toast('تم حفظ التعديلات');
    render(true);
  },
  prt2: d => printInv(D.invs[d.id]),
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
  vi: d => {
    V.inv = d.id;
    render(true);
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
  }
});
