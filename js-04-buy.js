/* ════════════════════════════════════════════════════════════
   js-04-buy.js — المشتريات
   فاتورة المشتريات، الفواتير المكررة، إعادة حساب التكلفة، الطباعة والـPDF.
   ════════════════════════════════════════════════════════════ */

/* ── المشتريات ── */
const pTot = () => V.pc.reduce((t, l) => t + l.p * l.q, 0);
const pNo = () => Math.max(0, ...Object.values(D.purchases).map(p => p.no)) + 1;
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
/* v257: تعديل/حذف فاتورة مشتريات → متوسط التكلفة بينحسب من جديد: بنشيل قيمة الأسطر القديمة ومنضيف الجديدة.
   (القيمة الحالية = الكمية × التكلفة). إذا الحساب ما بيزبط (كمية أو قيمة صفر) بنرجع null والمتصل بيستعمل آخر سعر شراء. */
function purAvg(it, qo, vo, qn, vn) {
  const Q = +it.qty || 0,
    C = +it.cost || 0,
    q = Q - qo + qn,
    v = Q * C - vo + vn;
  return C > 0 && q > 1e-9 && v > 1e-9 ? Math.round((v / q) * 1000) / 1000 : null;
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
const pPend = () => {
  const x = pIds();
  return Object.entries(D.items)
    .filter(([id, i]) => !x.has(id) && ((i.qty || 0) <= 0 || !(i.cost > 0)))
    .sort((a, b) => (a[1].tag || 0) - (b[1].tag || 0));
};
const pGrid = () => {
  /* v300: بتعديل فاتورة قديمة بتظهر موادها هي بس (V.pids = موادها الأصلية + اللي انضاف)؛ مادة ثانية بتنضاف بالبحث */
  const q = V.pq.trim().toLowerCase(),
    ed = !!V.pedit,
    pe = ed ? new Set() : new Set(pPend().map(x => x[0])),
    LN = {};
  V.pc.forEach(l => (LN[l.id] = l));
  const r = Object.entries(D.items)
    .filter(([id, i]) => (q ? (i.name + ' ' + (i.code || '') + ' ' + (i.tag || '')).toLowerCase().includes(q) : !ed || LN[id] || (V.pids && V.pids.has(id))))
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
          `</td><td><input class=pqi data-f=p inputmode=decimal autocomplete=off placeholder="${i.cost > 0 ? Mn(i.cost) : '0.000'}" value="${l ? l.p : V.pp[id] != null ? e(V.pp[id]) : ''}">` +
          `</td><td class=tt>${l ? M(l.q * l.p) : ''}</td><td class=st>${pStat(id, !!l, pe.has(id))}</td></tr>`
        );
      })
      .join('')}</tbody>` +
    `</table></div>${r.length > 400 ? '<p class=mut>يظهر أول 400 — استخدم البحث</p>' : ''}`
  );
};
/* v302: نسخ الفاتورة قبل كل تعديل (محفوظة بسجل pdlog) — زر استرجاع لكل نسخة */
const pHist = id => {
  const L = ((D.meta.pdlog || {}).list || []).filter(x => x.id == id && x.edit && x.before);
  if (!L.length) return '';
  return (
    `<div class=card style="margin-top:12px"><h3>↩️ نسخ الفاتورة قبل التعديل</h3>` +
    L.map(
      x =>
        `<div class=kv><span>قبل تعديل ${fd(x.at)} — ${N((x.before.lines || []).length)} مادة بقيمة ${M(x.before.total)} بتاريخ ${dkey(x.before.ts)}</span>` +
        `<button data-a=prestore data-id=${id} data-at=${x.at}>استرجاع هذه النسخة</button></div>`
    ).join('') +
    `</div>`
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
  if (a) a.textContent = M(pTot());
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
  if (!R.length) return '<p class=mut>لا توجد أي مادة اشتُريت في أكثر من فاتورة.</p>';
  return (
    `<p class=mut style="margin:6px 0">كل مادة موجودة في أكثر من فاتورة مشتريات، ومعها الفواتير. اضغط رقم الفاتورة لفتحها. السطر الأحمر يعني الكمية نفسها والسعر نفسه في أكثر من فاتورة — راجعه.</p>` +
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
  if (!V.pc.length) return toast('الفاتورة فارغة — إذا أردت إلغاءها استخدم حذف الفاتورة');
  const ts = new Date(V.pd + 'T12:00:00').getTime();
  if (!V.pd || isNaN(ts)) return toast('اختر تاريخ الفاتورة');
  const extra = (old.lines || []).filter(l => !l.id || !D.items[l.id]),
    L = V.pc.map(l => ({ id: l.id, tg: l.tg, n: l.n, q: +l.q, p: +l.p })),
    oq = {},
    nq = {},
    ov = {},
    nv = {};
  (old.lines || []).forEach(l => {
    if (l.id) {
      oq[l.id] = (oq[l.id] || 0) + (+l.q || 0);
      ov[l.id] = (ov[l.id] || 0) + (+l.q || 0) * (+l.p || 0);
    }
  });
  L.forEach(l => {
    nq[l.id] = (nq[l.id] || 0) + l.q;
    nv[l.id] = (nv[l.id] || 0) + l.q * (+l.p || 0);
  });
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
      let cost = purAvg(it, oq[iid] || 0, ov[iid] || 0, nq[iid] || 0, nv[iid] || 0);
      if (cost == null) {
        cost = it.cost;
        if (last) {
          const y = last[1].lines.filter(y => y.id == iid).pop();
          if (y && y.p > 0) cost = y.p;
        }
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
          `<tr class="${DU[pSig(p)] > 1 ? 'pw' : ''}"><td>#${p.no}${DU[pSig(p)] > 1 ? ' <small class=bad title="توجد فاتورة أخرى بالمواد والكميات والمبلغ نفسه">⚠ مكررة؟</small>' : ''}</td>` +
          `<td>${dt(p.ts)}</td><td class=nm>${e(p.sup || '—')}</td><td>${(p.lines || []).length}</td><td>` +
          `<b>${M(p.total)}</b></td><td style="white-space:nowrap"><button data-a=pvi data-id=${id}>عرض</button> <button data-a=puredit data-id=${id}>✏️ تعديل</button> <button data-a=ppr data-id=${id}>طباعة</button>` +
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
    /* v293: اسم الشركة بس إذا انكتب بالإعدادات (بدون اسم افتراضي) */
    `<div style="${c}">${UI().co ? `<div style="text-align:center;font-size:28px;font-weight:bold">${e(UI().co)}</div>` : ''}` +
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
    `<div style="text-align:right;font-size:17px;margin-top:12px"><b>Total: ${M(p.total)}</b>` +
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
      `</div><h3>فاتورة مشتريات #${p.no}</h3><p>${dt(p.ts)}${p.sup ? ' · ' + e(p.sup) : ''}</p>${pDups()[pSig(p)] > 1 ? '<p class=bad><b>⚠ توجد فاتورة مشتريات أخرى بالمواد والكميات والمبلغ نفسه — غالباً مكررة.</b></p>' : ''}<div class=ptw>` +
      `<table class=ptb><thead><tr><th>رمز البطاقة</th><th>المادة</th><th>الكمية</th><th>التكلفة</th>` +
      `<th>الإجمالي</th><th></th></tr></thead><tbody>${(p.lines || [])
        .map(
          (l, li) =>
            `<tr><td>${tgOf(l) ? '#' + e(tgOf(l)) : ''}</td><td class=nm>${e(l.n)}</td><td>${N(l.q)}</td><td>${M(l.p)}</td>` +
            `<td>${M(l.q * l.p)}</td><td><button class=bad data-a=purldel data-id=${V.pv} data-i=${li}>حذف المادة</button>` +
            `</td></tr>`
        )
        .join('')}</tbody>` +
      `</table></div><div class=tot><span>المجموع</span><b>${M(p.total)}</b></div><div class=btns>` +
      `<button class=pri data-a=puredit data-id=${V.pv}>✏️ تعديل الفاتورة</button><button class=bad data-a=purdel data-id=${V.pv}>🗑 حذف فاتورة المشتريات</button>` +
      `</div>${pHist(V.pv)}</div>`
    );
  }
  /* v295: شريط أوامر مرتب (أزرار متساوية جنب بعض)، والمشتريات السابقة بتنفتح من زرها (V.pold) — اقتراح إعادة الطلب انشال */
  const PB = [
    ['pnewi', 'إنشاء فاتورة جديدة', 'M12 5v14M5 12h14', 'pri'],
    ['pold', 'مشتريات سابقة', 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01', V.pold ? 'on' : ''],
    ['ptpl', 'نموذج Excel', 'M6 3h9l3 3v15H6zM9 13l3 3 3-3M12 9v7'],
    ['pimp', 'استيراد من Excel', 'M12 15V4M7 9l5-5 5 5M5 20h14'],
    ['pexp', 'تصدير Excel', 'M12 4v11M7 10l5 5 5-5M5 20h14'],
    ['pfix', 'تحديث تكاليف المبيعات', 'M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4']
  ];
  /* v301: وضع التعديل موجود بس والمحرّر مفتوح — أي رجوع لصفحة المشتريات بيلغيه، فما بتنحفظ فاتورة جديدة فوق قديمة */
  if (!V.pn) V.pedit = null;
  if (!V.pn)
    return (
      `<div class=pbar>${PB.map(
        ([a, l, d, c]) =>
          `<button class="${c || ''}" data-a=${a}><svg viewBox="0 0 24 24" width=20 height=20 fill=none stroke=currentColor stroke-width=1.8 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="${d}"/></svg><span>${l}</span></button>`
      ).join('')}</div>${pWarn('إنشاء فاتورة بهذه المواد')}` +
      (V.pold
        ?       `<div class="card pold"><h3>المشتريات السابقة (${Object.keys(D.purchases).length})</h3>${(() => {
        const DU = pDups(),
          n = Object.values(D.purchases).filter(p => DU[pSig(p)] > 1).length,
          m = pMulti().length;
        return (
          `<div class=btns>${n ? `<button class="${V.pdup ? 'on' : 'bad'}" data-a=pdupt>${V.pdup ? '✓ عرض الكل' : '⚠ في ' + n + ' فواتير يُشتبه في تكرارها — اعرضها'}</button>` : ''}<button class="${V.pmul ? 'on' : ''}" data-a=pmult>${V.pmul ? '✓ إخفاء قائمة المواد المكررة' : 'مواد اشتُريت أكثر من مرة (' + m + ')'}` +
          `</button>${V.pmul && m ? '<button data-a=pmulx>Excel</button>' : ''}</div>`
        );
      })()}${V.pmul ? pMultiHtml() : ''}` +
      `<div class=sb><span class=sbi><svg viewBox="0 0 24 24" width="22" height="22" fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>` +
      `<circle cx=11 cy=11 r=7 /><path d="M20 20l-3.6-3.6"/></svg></span><input id=plq placeholder="ابحث برقم الفاتورة أو المورد أو التاريخ أو مادة" value="${e(V.plq || '')}">` +
      `</div><div class=ptw><table class=ptb><thead><tr><th>رقم</th><th>التاريخ</th><th>المورد</th>` +
      `<th>عدد المواد</th><th>الإجمالي</th><th></th></tr></thead><tbody id=pll>${pList()}</tbody>` +
      `</table></div></div>`
        : '')
    );
  return (
    `${V.pedit && D.purchases[V.pedit] ? '<div class="card pwn" style="border-color:var(--pri)"><b>✏️ تعديل فاتورة مشتريات #' + D.purchases[V.pedit].no + '</b> — عدّل الكميات والأسعار أو أضف مواد، ثم احفظ. تُعدَّل الكميات في المخزون بمقدار الفرق فقط.</div>' : ''}<div class="card top">` +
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
    `<div class=tot><span>المجموع الكامل (<b id=pcn>${V.pc.length}</b> بند)</span><b id=ptt>${M(pTot())}` +
    `</b></div><div class=btns><button class=pri data-a=psave>${V.pedit ? 'حفظ التعديل' : 'حفظ الفاتورة'}</button>` +
    `<button data-a=pcancel>${V.pedit ? 'إلغاء التعديل' : 'إلغاء'}</button></div></div>`
  );
}

/* ── الأوامر (أزرار data-a=…) ── */
Object.assign(A, {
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
      ['كيف تملأ نموذج المشتريات'],
      ['1. كل المواد الموجودة بالنظام مكتوبة مسبقاً (المواد الجديدة أولاً) برمز البطاقة واسم المادة.'],
      ['2. اكتب الكمية وسعر التكلفة فقط للمواد التي اشتريتها. يتم تجاهل السطور التي كميتها فارغة.'],
      ['3. رقم الفاتورة: كل السطور بنفس الرقم = فاتورة واحدة. لفاتورة أخرى غيّر الرقم (2، 3 …) وكرّر المادة إن لزم.'],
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
  pnewi: () => {
    V.pedit = null; /* v301: فاتورة جديدة = مش تعديل */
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
    V.pedit = null;
    V.pn = true;
    V.pv = null;
    V.pq = '';
    render(true);
    const f = document.querySelector('#pg tbody tr [data-f=q]');
    if (f) f.focus();
    toast('المواد الجديدة في أول الجدول — اكتب الكمية والتكلفة');
  },
  ppr: d => printPur(D.purchases[d.id]),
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
  /* v302: استرجاع فاتورة مشتريات كما كانت قبل تعديل — بنفس طريق التعديل (المخزون والتكلفة بيتعدّلوا بالفرق، والنسخة الحالية بتنحفظ بالسجل)،
     وبعدين عرض حفظ المواد اللي كانت مكتوبة فوقها كفاتورة جديدة (مثل اللي صار مع #27 بـ 9/12) */
  prestore: d => {
    const cur = D.purchases[d.id],
      x = ((D.meta.pdlog || {}).list || []).find(y => y.id == d.id && y.edit && String(y.at) == String(d.at));
    if (!cur || !x || !x.before) return toast('لم يتم العثور على هذه النسخة');
    const b = x.before,
      was = (cur.lines || []).filter(l => l.id && D.items[l.id]);
    sure(
      'استرجاع فاتورة المشتريات #' + cur.no,
      'ستعود الفاتورة كما كانت: ' + (b.lines || []).length + ' مادة بقيمة ' + M(b.total) + ' (حالياً ' + (cur.lines || []).length + ' مادة بقيمة ' + M(cur.total) + '). ستُعدَّل كميات المخزون والتكاليف بمقدار الفرق.',
      'نعم، استرجع',
      () => {
        V.pedit = d.id;
        V.pc = [];
        (b.lines || []).forEach(l => {
          if (!l.id || !D.items[l.id]) return;
          const y = V.pc.find(z => z.id == l.id);
          if (y) {
            y.p = (y.p * y.q + l.p * l.q) / (y.q + l.q || 1);
            y.q += l.q;
          } else V.pc.push({ id: l.id, tg: l.tg, n: l.n, q: +l.q, p: +l.p });
        });
        V.ps = b.sup || '';
        V.pd = dkey(b.ts);
        pEditSave();
        const keep = was.filter(l => !(b.lines || []).some(o => o.id == l.id && o.q == l.q && o.p == l.p));
        if (keep.length)
          setTimeout(
            () =>
              sure(
                'المواد اللي كانت مكتوبة فوقها',
                'هل تريد حفظ ' + keep.length + ' مادة (' + keep.map(l => l.n + ' × ' + l.q).join('، ') + ') كفاتورة مشتريات جديدة؟ ستُفتح لمراجعتها قبل الحفظ.',
                'نعم، افتح فاتورة جديدة',
                () => {
                  A.tab({ id: 'buy' });
                  A.pnewi();
                  V.pc = keep.map(l => ({ id: l.id, tg: l.tg, n: l.n, q: +l.q, p: +l.p }));
                  V.pp = {};
                  V.pc.forEach(l => (V.pp[l.id] = String(l.p)));
                  render(true);
                }
              ),
            50
          );
      }
    );
  },
  pold: () => {
    V.pold = !V.pold;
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
    V.pids = new Set(V.pc.map(l => l.id));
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
        '؟ ستنقص الكمية ' +
        N(l.q) +
        (it ? ' (المخزون الحالي ' + N(it.qty || 0) + ' يصبح ' + N((it.qty || 0) - l.q) + ')' : '') +
        (neg ? ' — ⚠ سيصبح المخزون سالباً' : '') +
        '.',
      () => {
        V.quiet = true;
        try {
          const L = p.lines.filter((x, i) => i != li),
            tot = Math.round(L.reduce((t, x) => t + (+x.q || 0) * (+x.p || 0), 0) * 1000) / 1000;
          if (L.length) put('purchases', d.id, { ...p, lines: L, total: tot, edited: Date.now() });
          else del('purchases', d.id);
          if (it) {
            let cost = purAvg(D.items[l.id], +l.q || 0, (+l.q || 0) * (+l.p || 0), 0, 0);
            if (cost == null) {
              cost = it.cost;
              const prev = Object.entries(D.purchases)
                .filter(([k, x]) => (x.lines || []).some((y, j) => y.id == l.id && !(k == d.id && j == li)))
                .sort((a, b) => b[1].ts - a[1].ts || b[1].no - a[1].no)[0];
              if (prev) {
                const y = prev[1].lines.filter((y, j) => y.id == l.id && !(prev[0] == d.id && j == li)).pop();
                if (y && y.p > 0) cost = y.p;
              }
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
        ') نهائياً؟ ستنقص الكميات: ' +
        L.map(l => l.n + ' −' + N(l.q)).join('، ') +
        (neg.length ? ' — ⚠ سيصبح المخزون سالباً لـ: ' + neg.map(l => l.n).join('، ') : ''),
      () => {
        V.quiet = true;
        try {
          for (const l of L) {
            const it = D.items[l.id];
            let cost = purAvg(it, +l.q || 0, (+l.q || 0) * (+l.p || 0), 0, 0);
            if (cost == null) {
              cost = it.cost;
              const prev = Object.entries(D.purchases)
                .filter(([k, x]) => k != d.id && (x.lines || []).some(y => y.id == l.id))
                .sort((a, b) => b[1].ts - a[1].ts || b[1].no - a[1].no)[0];
              if (prev) {
                const y = prev[1].lines.find(y => y.id == l.id);
                if (y && y.p > 0) cost = y.p;
              }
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
      /* v295: تأكيد قبل إتمام تعديل فاتورة مشتريات (بيغيّر المخزون والتكلفة) */
      if (V.pedit)
        return sure(
          'إتمام التعديلات',
          'هل تريد حقاً إتمام التعديلات على فاتورة المشتريات #' + ((D.purchases[V.pedit] || {}).no || '') + '؟ سيتم تحديث كميات المخزون والتكاليف.',
          'نعم، احفظ التعديلات',
          pEditSave
        );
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
  }
});
