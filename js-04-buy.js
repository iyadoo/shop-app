/* ════════════════════════════════════════════════════════════
   js-04-buy.js — المشتريات
   فاتورة المشتريات، الفواتير المكررة، إعادة حساب التكلفة، الطباعة والـPDF.
   ════════════════════════════════════════════════════════════ */

/* ── المشتريات ── */
const pNo = () => maxOf(Object.values(D.purchases), p => +p.no || 0) + 1;
V.pc = [];
V.pd = tdy();
V.ps = '';
V.ph = {};
V.pdt = false;
V.pv = null;
V.pn = false;
V.plq = '';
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
/* v368 (طلب إياد 28/12/2026): شاشة فاتورة المشتريات بنفس ترتيب برنامجه القديم: التنقّل والبيانات فوق، جدول بيعبّي الصفحة، والمجاميع والأزرار تحت.
   V.pc = السطور (p = السعر الإفرادي اللي انكتب، tx = نسبة الضريبة، w = سطر مقترح من «مواد بدون فاتورة» وبينترك لو ضل فاضي)، V.ph = باقي بيانات الفاتورة.
   عند الحفظ (pNet): p بالسطر = تكلفة القطعة الفعلية بعد الخصم والضريبة، والسعر المكتوب بـ p0 — فالمخزون والتقارير بيضلوا يقرأوا p زي قبل. */
const P3 = x => Math.round((+x || 0) * 1000) / 1000;
const PSEC = ['منخفضة', 'متوسطة', 'عالية'];
const PPAY = { cash: 'نقداً', visa: 'فيزا', click: 'CliQ', debt: 'دين (آجل)', split: 'مقسّم (أكثر من طريقة)' };
const pOrd = () => Object.entries(D.purchases).sort((a, b) => (+a[1].no || 0) - (+b[1].no || 0) || a[1].ts - b[1].ts);
const pNow = () => {
  const d = new Date();
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
};
const pTs = () => new Date(V.pd + 'T' + (V.ph.t || '12:00') + ':00').getTime();
/* سطور لمواد انحذفت من النظام: بتضل بالفاتورة زي ما هي وبتنحسب بالمجموع */
const pExtra = p => ((p && p.lines) || []).filter(l => !l.id || !D.items[l.id]);
function pReset() {
  V.pedit = null;
  V.pn = false;
  V.pv = null;
  V.pc = [];
  V.ps = '';
  V.pd = tdy();
  V.ph = {};
  V.pdt = false;
}
const pHdr = p => {
  const d = new Date(p.ts);
  return {
    t: String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'),
    pay: p.pay,
    pmx: p.pmx,
    nt: p.nt,
    sec: p.sec,
    acc: p.acc,
    dp: p.dp,
    dv: p.dp ? 0 : p.dv,
    img: p.img
  };
};
/* سطور فاتورة محفوظة ← سطور للمحرّر (المادة المكررة بتنجمع بسطر واحد بمتوسط السعر) */
const pLoad = L => {
  const R = [];
  (L || []).forEach(l => {
    if (!l.id || !D.items[l.id]) return;
    const p = l.p0 != null ? +l.p0 : +l.p,
      x = R.find(y => y.id == l.id);
    if (x) {
      x.p = (x.p * x.q + p * l.q) / (x.q + l.q || 1);
      x.q += l.q;
    } else R.push({ id: l.id, tg: l.tg, n: l.n, q: +l.q, p, ...(l.tx ? { tx: l.tx } : {}) });
  });
  return R;
};
/* المجاميع: الخصم على كل الفاتورة بيتوزّع على السطور بنسبة قيمتها، والضريبة بتنحسب بعد الخصم */
function pCalc() {
  const T = V.pc.map(l => (+l.q || 0) * (+l.p || 0)),
    g = T.reduce((a, b) => a + b, 0),
    H = V.ph,
    dv = Math.min(P3(g), H.dp > 0 ? P3((g * H.dp) / 100) : P3(H.dv)),
    f = g > 0 ? 1 - dv / g : 1,
    x = pExtra(V.pedit && D.purchases[V.pedit]),
    R = V.pc.map((l, i) => {
      const b = T[i] * f,
        tv = (b * (+l.tx || 0)) / 100;
      return { t: T[i], tv, n: b + tv };
    }),
    xt = x.reduce((a, l) => a + (+l.q || 0) * (+l.p || 0), 0);
  return {
    g: P3(g),
    dv,
    dp: H.dp > 0 ? +H.dp : g > 0 && dv ? Math.round((dv / g) * 1e4) / 100 : 0,
    tx: P3(R.reduce((a, r) => a + r.tv, 0)),
    net: P3(R.reduce((a, r) => a + r.n, 0) + xt),
    q: V.pc.reduce((a, l) => a + (+l.q || 0), 0) + x.reduce((a, l) => a + (+l.q || 0), 0),
    R
  };
}
const pNet = C =>
  V.pc.map((l, i) => {
    const o = { id: l.id, tg: l.tg, n: l.n, q: +l.q, p: +l.p };
    if (+l.tx) o.tx = +l.tx;
    if (C.dv || +l.tx) {
      o.p0 = +l.p;
      o.p = C.R[i].n / +l.q;
    }
    return o;
  });
/* بيانات الفاتورة فوق نسخة محفوظة (أو فاضية): الخانة الفاضية بتنشال */
const pPut = (o, C) => {
  const H = V.ph,
    v = { pay: H.pay || 'cash', pmx: H.pay == 'split' && H.pmx, nt: String(H.nt || '').trim(), sec: +H.sec, acc: String(H.acc || '').trim(), dp: H.dp > 0 && +H.dp, dv: C.dv, img: H.img };
  for (const k in v)
    if (v[k]) o[k] = v[k];
    else delete o[k];
  return o;
};
/* فحص قبل الحفظ: بيرجّع true إذا في إشي ناقص، وبيحط المؤشر عليه */
function pBad() {
  V.pc = V.pc.filter(l => !(l.w && !(+l.q > 0) && (l.p === '' || l.p == null)));
  const at = (i, k, m) => {
    pDraw();
    pFoc(i, k);
    toast(m);
    return true;
  };
  if (!V.pc.length) {
    pDraw();
    toast(V.pedit ? 'الفاتورة فارغة — إذا أردت إلغاءها استخدم حذف الفاتورة' : 'الفاتورة فارغة');
    return true;
  }
  let i = V.pc.findIndex(l => !(+l.q > 0));
  if (i >= 0) return at(i, 'q', 'حدّد كمية للمادة: ' + V.pc[i].n);
  i = V.pc.findIndex(l => l.p === '' || l.p == null || !(+l.p >= 0));
  if (i >= 0) return at(i, 'p', 'اكتب السعر الإفرادي للمادة: ' + V.pc[i].n);
  if (!V.pd || isNaN(pTs())) return toast('اختر تاريخ الفاتورة'), true;
  if (V.ph.pay == 'split') {
    const s = P3(Object.values(V.ph.pmx || {}).reduce((a, b) => a + (+b || 0), 0)),
      n = pCalc().net;
    if (Math.abs(s - n) > 0.0005) return toast('مجموع تفاصيل الدفع ' + M(s) + ' لا يساوي المجموع الصافي ' + M(n)), true;
  }
  return false;
}
/* ── الرسم ── */
const pNum = v => (v === '' || v == null ? '' : +v);
const pRow = (l, i, r) =>
  `<tr data-i=${i}><td class=pvm><button data-a=pxrm data-i=${i} tabindex=-1 title="حذف السطر">×</button></td>` +
  `<td class=pvt><div class=pvi><input data-pn=${i} autocomplete=off value="${e((l.tg ? '#' + l.tg + ' ' : '') + l.n)}"><button data-a=pxall data-i=${i} tabindex=-1 title="كل المواد">…</button></div></td>` +
  ['q', 'p'].map(k => `<td><input data-px=${k} data-i=${i} inputmode=decimal autocomplete=off placeholder="${k == 'p' ? Mn((D.items[l.id] || {}).cost) : 0}" value="${pNum(l[k])}"></td>`).join('') +
  `<td class=pvx data-c=t>${Mn(r.t)}</td><td><input data-px=tx data-i=${i} inputmode=decimal autocomplete=off placeholder=0 value="${pNum(l.tx)}"></td>` +
  `<td class=pvx data-c=tv>${Mn(r.tv)}</td><td class=pvx data-c=n><b>${Mn(r.n)}</b></td></tr>`;
const pRows = () => {
  const C = pCalc();
  return (
    V.pc.map((l, i) => pRow(l, i, C.R[i])).join('') +
    pExtra(V.pedit && D.purchases[V.pedit])
      .map(l => `<tr class=pvo title="مادة محذوفة من النظام"><td></td><td class=pvt>${e(l.n)}</td><td>${N(l.q)}</td><td>${Mn(l.p)}</td><td>${Mn(l.q * l.p)}</td><td></td><td></td><td><b>${Mn(l.q * l.p)}</b></td></tr>`)
      .join('') +
    `<tr class=pvz><td class=pvm>*</td><td class=pvt><div class=pvi><input data-pn=${V.pc.length} autocomplete=off aria-label="المادة"><button data-a=pxall data-i=${V.pc.length} tabindex=-1 title="كل المواد">…</button></div></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>`
  );
};
/* المجاميع بدون إعادة رسم (وقت الكتابة) */
function pUpd() {
  const C = pCalc(),
    F = $('#pvf');
  if (!F) return;
  F.querySelectorAll('#pvb tr[data-i]').forEach(tr => {
    const r = C.R[+tr.dataset.i];
    if (r) for (const k of ['t', 'tv', 'n']) (tr.querySelector(`[data-c=${k}] b`) || tr.querySelector(`[data-c=${k}]`)).textContent = Mn(r[k]);
  });
  const a = document.activeElement,
    set = (s, v) => {
      const x = F.querySelector(s);
      if (x && x != a) x.value = v;
    };
  set('[data-ph=dp]', C.dp || '');
  set('[data-ph=dv]', C.dv || '');
  set('#pvtx', Mn(C.tx));
  set('#pvnet', M(C.net));
  set('#pvq', N(C.q));
}
function pDraw() {
  const b = $('#pvb');
  if (!b) return;
  b.innerHTML = pRows();
  pHide();
  pUpd();
}
function pFoc(i, k) {
  const x = document.querySelector(k == 'n' ? `#pvb [data-pn="${i}"]` : `#pvb [data-px=${k}][data-i="${i}"]`);
  if (!x) return;
  x.focus();
  x.select();
  x.scrollIntoView({ block: 'nearest' });
}
/* ── قائمة المواد تحت خانة المادة: رقم البطاقة أو الباركود المطابق أول واحد ومختار، فـ Enter بتنزّله فوراً ── */
const pFind = q => {
  q = iD(q).trim().toLowerCase().replace(/^#/, '');
  const W = q.split(/\s+/).filter(Boolean);
  return Object.entries(D.items)
    .map(([id, i]) => {
      const tg = String(i.tag || ''),
        cd = String(i.code || '').toLowerCase(),
        nm = String(i.name || '').toLowerCase();
      return [id, i, !q ? 3 : tg == q || cd == q ? 0 : tg.startsWith(q) || cd.startsWith(q) ? 1 : cd.includes(q) || tg.includes(q) ? 2 : W.every(w => nm.includes(w)) ? 3 : 9];
    })
    .filter(x => x[2] < 9)
    .sort((a, b) => a[2] - b[2] || String(a[1].name).localeCompare(String(b[1].name), 'ar'))
    .slice(0, 100);
};
function pHide() {
  const x = $('#pac');
  if (x) {
    x.innerHTML = '';
    x.style.display = 'none';
  }
}
function pDrop(t, q) {
  const x = $('#pac'),
    F = $('#pvf');
  if (!x || !F) return;
  const R = pFind(q);
  x.dataset.i = t.dataset.pn;
  x.innerHTML =
    R.map(
      ([id, i], k) =>
        `<button class="${k ? '' : 'on'}" data-a=pxpick data-id="${e(id)}" tabindex=-1><b dir=ltr>${i.tag ? '#' + e(i.tag) : ''}</b><span>${e(i.name)}</span><small>${N(i.qty)} · ${Mn(i.cost)}</small></button>`
    ).join('') || '<p class=mut>لا توجد مادة بهذا الرمز أو الاسم</p>';
  const a = t.closest('td').getBoundingClientRect(),
    b = F.getBoundingClientRect(),
    dn = innerHeight - a.bottom - 10,
    up = dn < 200 && a.top > dn;
  x.style.cssText = `display:block;left:${a.left - b.left - F.clientLeft}px;width:${a.width}px;max-height:${Math.max(120, Math.min(264, up ? a.top - 10 : dn))}px;` + (up ? `bottom:${b.bottom - a.top}px` : `top:${a.bottom - b.top}px`);
  x.scrollTop = 0;
}
function pPick(i, id) {
  const it = D.items[id];
  if (!it) return;
  const j = V.pc.findIndex(l => l.id == id);
  if (j >= 0 && j != i) {
    pDraw();
    pFoc(j, 'q');
    return toast('المادة موجودة بالفاتورة — عدّل كميتها');
  }
  const o = { id, tg: it.tag, n: it.name, q: '', p: '' };
  if (i < V.pc.length) {
    if (j != i) V.pc[i] = { ...o, q: V.pc[i].q };
  } else V.pc.push(o);
  V.pdt = true;
  pDraw();
  pFoc(i, 'q');
}
/* الخروج من فاتورة فيها إشي مش محفوظ بيسأل أول */
const pLeave = fn =>
  V.pdt || (!V.pedit && V.pc.some(l => !l.w))
    ? sure('الفاتورة غير محفوظة', 'ستضيع التغييرات التي لم تُحفظ على هذه الفاتورة. هل تريد المتابعة؟', 'نعم، تابع بدون حفظ', fn)
    : fn();
/* نسخ الفاتورة السابقة = «الارتباطات» */
const pVers = id => ((D.meta.pdlog || {}).list || []).filter(x => x.id == id && x.edit && x.before);
document.addEventListener('input', ev => {
  const t = ev.target;
  if (!t.closest || !t.closest('#pvf')) return;
  const s = t.dataset;
  if (s.pn != null) return pDrop(t, t.value);
  if (s.px) {
    const l = V.pc[+s.i],
      v = iNum(t.value);
    if (!l) return;
    l[s.px] = isNaN(v) ? '' : v;
  } else if (s.ph == 'd') V.pd = t.value;
  else if (s.ph == 'sup') V.ps = t.value;
  else if (s.ph == 'dp' || s.ph == 'dv') {
    const v = iNum(t.value);
    V.ph.dp = V.ph.dv = 0;
    V.ph[s.ph] = v > 0 ? (s.ph == 'dp' ? Math.min(v, 100) : v) : 0;
  } else if (s.ph == 'sec') {
    V.ph.sec = +t.value;
    t.closest('.pvs').dataset.s = t.value;
  } else if (s.ph == 'pay') {
    V.ph.pay = t.value;
    if (t.value == 'split') A.pxpay();
  } else if (s.ph) V.ph[s.ph] = t.value;
  else if (t.id == 'pvc') {
    V.pcp = t.value;
    return;
  } else return;
  V.pdt = true;
  pUpd();
});
document.addEventListener('change', async ev => {
  const t = ev.target;
  if (t.id != 'pvimg' || !t.files[0]) return;
  try {
    /* بتنصغّر قبل الحفظ (أقصى إشي حوالي 150KB) لأنها بتنحفظ مع الفاتورة */
    const b = await createImageBitmap(t.files[0]);
    let s = Math.min(1, 1200 / Math.max(b.width, b.height)),
      u;
    do {
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(b.width * s));
      c.height = Math.max(1, Math.round(b.height * s));
      const x = c.getContext('2d');
      x.fillStyle = '#fff';
      x.fillRect(0, 0, c.width, c.height);
      x.drawImage(b, 0, 0, c.width, c.height);
      u = c.toDataURL('image/jpeg', 0.6);
      s *= 0.8;
    } while (u.length > 2e5);
    V.ph.img = u;
    V.pdt = true;
    $('#m').style.display = 'none';
    render(true);
    toast('تم إرفاق الصورة — احفظ الفاتورة');
  } catch (x) {
    toast('تعذر فتح الصورة');
  }
});
document.addEventListener(
  'keydown',
  ev => {
    const t = ev.target,
      k = ev.key;
    if (t.id == 'pvat' && k == 'Enter') {
      const x = pOrd()[Math.round(iNum(t.value)) - 1];
      return x ? pLeave(() => A.puredit({ id: x[0] })) : toast('لا توجد فاتورة بهذا الترتيب');
    }
    if (!t.closest || !t.closest('#pvb') || t.tagName != 'INPUT' || ev.ctrlKey) return;
    const s = t.dataset,
      i = +(s.pn != null ? s.pn : s.i),
      box = $('#pac'),
      open = box && box.style.display == 'block',
      stop = () => {
        ev.preventDefault();
        ev.stopImmediatePropagation();
      };
    if (s.pn != null && open) {
      const B = [...box.querySelectorAll('button')],
        c = B.findIndex(b => b.classList.contains('on'));
      if (k == 'ArrowDown' || k == 'ArrowUp') {
        stop();
        const n = Math.max(0, Math.min(B.length - 1, c + (k == 'ArrowDown' ? 1 : -1)));
        B.forEach((b, j) => b.classList.toggle('on', j == n));
        if (B[n]) B[n].scrollIntoView({ block: 'nearest' });
        return;
      }
      if (k == 'Enter' || (k == 'Tab' && t.value.trim())) {
        stop();
        return B[c] ? pPick(i, B[c].dataset.id) : toast('لا توجد مادة بهذا الرمز أو الاسم');
      }
      if (k == 'Escape') {
        stop();
        return pHide();
      }
    }
    if (k == 'Enter') {
      stop();
      if (s.pn != null) return i < V.pc.length ? pFoc(i, 'q') : pDrop(t, t.value);
      return s.px == 'q' ? pFoc(i, 'p') : pFoc(s.px == 'p' && V.pc[i + 1] && V.pc[i + 1].q === '' ? i + 1 : V.pc.length, s.px == 'p' && V.pc[i + 1] && V.pc[i + 1].q === '' ? 'q' : 'n');
    }
    if (k == 'ArrowDown' || k == 'ArrowUp') {
      stop();
      const n = i + (k == 'ArrowDown' ? 1 : -1);
      if (n >= 0) pFoc(n, n >= V.pc.length ? 'n' : s.px || 'n');
    }
  },
  true
);
/* خروج من خانة المادة بدون اختيار ← بيرجع اسمها. القائمة ما بتاخد التركيز (mousedown) */
document.addEventListener('focusout', ev => {
  const t = ev.target;
  if (!t.dataset || t.dataset.pn == null || !t.closest('#pvb')) return;
  const l = V.pc[+t.dataset.pn];
  t.value = l ? (l.tg ? '#' + l.tg + ' ' : '') + l.n : '';
  pHide();
});
document.addEventListener('mousedown', ev => {
  if (ev.target.closest && ev.target.closest('#pac,[data-a=pxall]')) ev.preventDefault();
});
document.addEventListener('focusin', ev => {
  const t = ev.target,
    v = t.value;
  if (t.dataset && t.dataset.pn != null && t.closest('#pvb')) setTimeout(() => document.activeElement == t && t.value === v && t.select(), 0);
});
/* اختصارات الشاشة (من js-04-start قبل الاختصارات العامة): نفس مفاتيح البرنامج القديم */
function pKey(ev) {
  const id = V.pedit,
    k = ev.key,
    f = { F4: () => !id && A.psave(), F6: () => A.pxnew(), F8: () => id && A.psave(), Escape: () => A.pcancel(), Delete: () => id && A.purdel({ id }) }[k];
  if (!f || (k == 'Delete' && !ev.ctrlKey)) return false;
  ev.preventDefault();
  if (!ev.repeat) f();
  return true;
}
const pForm = () => {
  const id = V.pedit,
    P = id && D.purchases[id],
    H = V.ph,
    O = pOrd(),
    at = P ? O.findIndex(x => x[0] == id) : O.length,
    C = pCalc(),
    nv = pVers(id).length,
    sv = (d, w = 18) => `<svg viewBox="0 0 24 24" width=${w} height=${w} fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round aria-hidden=true>${d}</svg>`,
    nav = (to, t, d, on) => `<button data-a=pxnav data-to=${to} title="${t}" aria-label="${t}" ${on ? '' : 'disabled'}>${sv(d)}</button>`,
    fl = (c, l, h) => `<div class="pvl ${c}"><span>${l}</span><div>${h}</div></div>`,
    dots = (k, on) => `<button class=pvd data-a=pxlist data-k=${k} ${on ? 'title="اختيار من المحفوظ"' : 'disabled'}>…</button>`,
    ro = v => `<input value="${v}" disabled>${dots('', 0)}`,
    th = (k, l) => `<th><button data-a=pxsort data-k=${k} tabindex=-1><span>${l}</span>${sv('<path d="M6 9l6 6 6-6"/>', 12)}</button></th>`;
  return (
    `<div class="card pvf" id=pvf><div class=pvh>` +
    fl('no', 'رقم الفاتورة', `<input value="${P ? e(P.no) : pNo()}" disabled>`) +
    fl('sec', 'السرية', `<span class=pvs data-s=${+H.sec || 0}><i></i><select data-ph=sec>${PSEC.map((x, i) => `<option value=${i} ${i == (+H.sec || 0) ? 'selected' : ''}>${x}</option>`).join('')}</select></span>`) +
    fl('sup', 'العميل', `<input data-ph=sup autocomplete=off value="${e(V.ps)}">${dots('sup', 1)}`) +
    fl('cur', 'العملة', ro(CUR == 'JD' ? 'دينار أردني' : e(CUR))) +
    fl('dt', 'التاريخ', `<input data-ph=d type=date value="${e(V.pd)}"><input data-ph=t type=time aria-label="الوقت" value="${e(H.t || '12:00')}">`) +
    fl('acc', 'الحساب', `<input data-ph=acc autocomplete=off value="${e(H.acc || '')}">${dots('acc', 1)}`) +
    fl('pay', 'طريقة الدفع', `<select data-ph=pay>${Object.entries(PPAY).map(([k, l]) => `<option value=${k} ${k == (H.pay || 'cash') ? 'selected' : ''}>${l}</option>`).join('')}</select>`) +
    fl('wh', 'المستودع', ro('مستودع طبربور')) +
    fl('br', 'الفرع', ro('فرع طبربور')) +
    fl('nt', 'ملاحظات', `<input data-ph=nt autocomplete=off value="${e(H.nt || '')}">`) +
    /* التنقّل زي القديم: لليمين = الأقدم، لليسار = الأحدث، والرقم = ترتيب الفاتورة */
    `<div class=pvnav>${nav('first', 'أول فاتورة', '<path d="M5 5l7 7-7 7M13 5l7 7-7 7"/>', at > 0)}${nav('prev', 'السابقة', '<path d="M8 5l8 7-8 7z"/>', at > 0)}` +
    `<input id=pvat inputmode=numeric autocomplete=off aria-label="ترتيب الفاتورة" value="${at + 1}">` +
    `${nav('next', 'التالية', '<path d="M16 5l-8 7 8 7z"/>', P && at < O.length - 1)}${nav('last', 'آخر فاتورة', '<path d="M19 5l-7 7 7 7M11 5l-7 7 7 7"/>', P ? at < O.length - 1 : 0)}` +
    `${nav('find', 'بحث عن فاتورة', '<circle cx=11 cy=11 r=7 /><path d="M20 20l-3.6-3.6"/>', 1)}${nav('list', 'كل الفواتير', '<rect x=3 y=4 width=18 height=16 rx=3 /><path d="M7 9h10M7 12h10M7 15h6"/>', 1)}</div></div>` +
    `<div class=pvg data-lenis-prevent><table style="width:100%"><thead><tr>${th('', '')}${th('n', 'المادة')}${th('q', 'الكمية')}${th('p', 'الإفرادي')}${th('t', 'الإجمالي')}${th('tx', 'نسبة الضريبة')}${th('tv', 'قيمة الضريبة')}${th('net', 'المجموع الصافي')}</tr></thead><tbody id=pvb>${pRows()}</tbody></table></div>` +
    `<div id=pac data-lenis-prevent></div><div class=pvk><div class=pvs2>` +
    `<span class=a>الخصميات</span><span class=b>النسبة</span><span class=c>المجموع</span>` +
    `<input class=d data-ph=dp inputmode=decimal autocomplete=off aria-label="نسبة الخصم" value="${C.dp || ''}"><input class=f data-ph=dv inputmode=decimal autocomplete=off aria-label="قيمة الخصم" value="${C.dv || ''}"><span class=g>ضريبة</span><input class=h id=pvtx disabled value="${Mn(C.tx)}">` +
    `<b class=j>المجموع الصافي</b><input class=k id=pvnet disabled value="${M(C.net)}"><input class=l id=pvq disabled title="مجموع الكميات" aria-label="مجموع الكميات" value="${N(C.q)}"></div>` +
    `<div class=pvb><button class=b1 data-a=pxpay>تفاصيل الدفع</button><button class=b2 data-a=pxlink>${nv ? 'الارتباطات (' + nv + ')' : 'لا ارتباطات'} ${sv('<path d="M6 9l6 6 6-6"/>', 12)}</button>` +
    `<div class=b3><button data-a=pxprt ${P ? '' : 'disabled'}>${sv('<path d="M7 9V3h10v6M7 18H4v-8h16v8h-3M7 14h10v7H7z"/>', 16)} طباعة</button><button data-a=pxpset title="إعدادات الطباعة" aria-label="إعدادات الطباعة">⚙</button><input id=pvc inputmode=numeric autocomplete=off title="عدد النسخ" aria-label="عدد النسخ" value="${e(V.pcp || '')}"></div>` +
    `<button class="b4${H.img ? ' on' : ''}" data-a=pximg>${H.img ? '✓ صورة مرفقة' : 'إرفاق صورة'}</button><button class="b5 on" data-a=pxpost>مرحّل</button>` +
    `<button class="b6 pri" data-a=psave ${P ? 'disabled' : ''}>إضافة <kbd>F4</kbd></button><button class=b7 data-a=pxnew>جديد <kbd>F6</kbd></button>` +
    `<button class="b8${P ? ' pri' : ''}" data-a=psave ${P ? '' : 'disabled'}>تعديل <kbd>F8</kbd></button><button class="b9${P ? ' bad' : ''}" data-a=purdel data-id="${e(id || '')}" ${P ? '' : 'disabled'}>حذف <kbd>Ctrl+Del</kbd></button>` +
    `<button class=b0 data-a=pcancel>إغلاق <kbd>Esc</kbd></button></div></div></div>`
  );
};
function pEditSave() {
  const id = V.pedit,
    old = D.purchases[id];
  if (!old) {
    pReset();
    return render(true);
  }
  if (pBad()) return;
  const ts = dkey(old.ts) == V.pd && pHdr(old).t == V.ph.t ? old.ts : pTs(), /* نفس التاريخ والوقت ← الوقت المحفوظ بالضبط */
    extra = pExtra(old),
    C = pCalc(),
    L = pNet(C),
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
    np = pPut({ ...old, ts, sup: V.ps.trim(), lines: all, total: C.net, edited: Date.now() }, C),
    before = { ...old };
  delete before.img; /* الصورة ما بتتكرر بسجل النسخ */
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
      list: [{ at: Date.now(), by: V.staff ? V.staff.name : '', id, edit: true, before }, ...lg].slice(0, 30)
    });
  } finally {
    V.quiet = false;
  }
  pReset();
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
/* v307: نفس شكل فاتورة المبيعات (rcHtml): ورقة 80mm، خطوط سودا، Item/Qty/Cost/Total، والمجموع تحت */
const purHtml = p => {
  const R = 'text-align:right;direction:ltr;white-space:nowrap',
    ln = '<div style="border-top:1.5px solid #000;margin:7px 0"></div>',
    co = UI().co || '',
    L = p.lines || [],
    cell = 'padding:4px 0;vertical-align:top',
    hd = 'padding:0 0 4px;border-bottom:1px solid #000';
  return (
    `<div style="font-family:Arial,Tahoma,sans-serif;direction:ltr;text-align:left;font-size:12px;color:#000;padding:4px 2px">` +
    /* v293: اسم الشركة بس إذا انكتب بالإعدادات (بدون اسم افتراضي) */
    `${co ? `<div style="text-align:center;font-size:${co.length > 14 ? 22 : 32}px;font-weight:bold;letter-spacing:1px;line-height:1.15">${e(co)}</div>` : ''}` +
    `<div style="text-align:center;font-size:12px;font-weight:bold;margin-top:2px">PURCHASE INVOICE</div>` +
    `<table style="width:100%;border-collapse:collapse;margin-top:8px;font-size:11.5px"><tr><td style="text-align:left">Invoice No: <b>${p.no}</b></td>` +
    `<td style="${R}">${dt(p.ts)}</td></tr>${p.sup ? `<tr><td colspan=2 dir=auto style="text-align:left;padding-top:3px">Supplier: <b>${e(p.sup)}</b></td></tr>` : ''}</table>${ln}` +
    `<table style="width:100%;border-collapse:collapse;font-size:12px"><tr style="font-weight:bold;font-size:11.5px"><td style="${hd};width:46%">Item</td>` +
    `<td style="${hd};text-align:center">Qty</td><td style="${hd};${R}">Cost</td><td style="${hd};${R}">Total</td></tr>${L.map(
      l =>
        `<tr><td dir=auto style="${cell};text-align:left">${tgOf(l) ? '<span dir=ltr>#' + e(tgOf(l)) + '</span> ' : ''}${e(l.n)}</td><td style="${cell};text-align:center">${N(l.q)}</td>` +
        `<td style="${cell};${R}">${Mn(l.p)}</td><td style="${cell};${R}">${Mn(l.q * l.p)}</td></tr>`
    ).join('')}</table>${ln}` +
    `<table style="width:100%;border-collapse:collapse;font-size:12px"><tr><td style="padding:2px 0">Items</td><td style="${R}">${N(L.length)}</td></tr>` +
    `<tr><td style="padding:2px 0">Pieces</td><td style="${R}">${N(L.reduce((x, l) => x + (+l.q || 0), 0))}</td></tr>` +
    `<tr><td style="padding:3px 0;font-size:15px;font-weight:bold">Grand Total</td><td style="${R};font-size:15px;font-weight:bold">${M(p.total)}</td></tr></table>${ln}` +
    `<div style="text-align:center;margin-top:4px;font-size:13px;font-weight:bold;letter-spacing:2px">Tabarbour</div></div>`
  );
};
async function savePur(p) {
  if (!p) return;
  try {
    await dlSave({
      filename: 'purchase-' + p.no + '.html',
      data: new Blob(
        [
          '<!DOCTYPE html><html dir=rtl lang=ar><meta charset=utf-8><title>فاتورة مشتريات ' +
            p.no +
            '</title><body style="font-family:Tahoma,Arial;max-width:80mm;margin:auto" onload="print()">' +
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
    const b = await purPdfBytes(p);
    await dlSave({ filename: 'purchase-' + p.no + '.pdf', data: new Blob([b], { type: 'application/pdf' }) });
  } catch (x) {
    toast('تعذر إنشاء PDF');
  }
}
function printPur(p, n = 1) {
  if (!p) return;
  if (window.LOCAL) return savePur(p);
  $('#rc').innerHTML = Array(n).fill(purHtml(p)).join('<div style="break-after:page"></div>');
  I18N.now();
  try {
    winPrint();
  } catch (x) {
    toast('تعذرت الطباعة');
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
  /* v303: «المشتريات» و«فواتير المشتريات» صاروا قسم واحد: أزرار (جديدة + Excel)، جدول الفواتير السابقة بعرض الشاشة، وخانة صغيرة للمواد اللي ما إلها فواتير */
  const PB = [
    ['pnewi', 'إنشاء فاتورة جديدة', 'M12 5v14M5 12h14', 'pri'],
    ['ptpl', 'نموذج Excel', 'M6 3h9l3 3v15H6zM9 13l3 3 3-3M12 9v7'],
    ['pimp', 'استيراد من Excel', 'M12 15V4M7 9l5-5 5 5M5 20h14'],
    ['pexp', 'تصدير Excel', 'M12 4v11M7 10l5 5 5-5M5 20h14']
  ];
  /* v301: وضع التعديل موجود بس والمحرّر مفتوح — أي رجوع لصفحة المشتريات بيلغيه، فما بتنحفظ فاتورة جديدة فوق قديمة */
  if (!V.pn) V.pedit = null;
  if (!V.pn) {
    const DU = pDups(),
      n = Object.values(D.purchases).filter(p => DU[pSig(p)] > 1).length,
      PL = pPend();
    return (
      `<div class=pbar>${PB.map(
        ([a, l, d, c]) =>
          `<button class="${c || ''}" data-a=${a}><svg viewBox="0 0 24 24" width=20 height=20 fill=none stroke=currentColor stroke-width=1.8 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="${d}"/></svg><span>${l}</span></button>`
      ).join('')}</div><div class="phm${PL.length ? '' : ' one'}">` +
      `<div class="card pold"><div class=phh><h3>فواتير المشتريات السابقة <small class=mut>(${Object.keys(D.purchases).length})</small></h3>` +
      `${n ? `<button class="${V.pdup ? 'on' : 'bad'}" data-a=pdupt>${V.pdup ? '✓ عرض الكل' : '⚠ في ' + n + ' فواتير يُشتبه في تكرارها — اعرضها'}</button>` : ''}</div>` +
      `<div class=sb><span class=sbi><svg viewBox="0 0 24 24" width="22" height="22" fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>` +
      `<circle cx=11 cy=11 r=7 /><path d="M20 20l-3.6-3.6"/></svg></span><input id=plq placeholder="ابحث برقم الفاتورة أو المورد أو التاريخ أو مادة" value="${e(V.plq || '')}">` +
      `</div><div class=ptw><table class=ptb><thead><tr><th>رقم</th><th>التاريخ</th><th>المورد</th>` +
      `<th>عدد المواد</th><th>الإجمالي</th><th></th></tr></thead><tbody id=pll>${pList()}</tbody>` +
      `</table></div></div>` +
      (PL.length
        ? `<div class="card pnf"><h3>مواد بدون فاتورة مشتريات <small class=mut>(${PL.length})</small></h3><p class=mut>لا توجد لها كمية ولا تكلفة</p><ul>${PL.map(
            ([, i]) => `<li>${i.tag ? '<small>#' + e(i.tag) + '</small> ' : ''}${e(i.name)}</li>`
          ).join('')}</ul><button class=pri data-a=ppend>إنشاء فاتورة بهذه المواد</button></div>`
        : '') +
      `</div>`
    );
  }
  return pForm();
}

/* ── الأوامر (أزرار data-a=…) ── */
Object.assign(A, {
  ptpl: async () => {
    if (typeof XLSX == 'undefined') return toast('تعذر تحميل مكتبة Excel');
    /* v309: النموذج فاضي (العناوين بس) — إياد بيعبّي السطور بنفسه */
    const t = IMP.pur,
      wb = XLSX.utils.book_new(),
      w = XLSX.utils.aoa_to_sheet([t.h]);
    w['!cols'] = [
      { wch: 12 },
      { wch: 14 },
      { wch: 18 },
      { wch: 20 },
      { wch: 30 },
      { wch: 10 },
      { wch: 18 }
    ];
    XLSX.utils.book_append_sheet(wb, w, t.sh);
    const w2 = XLSX.utils.aoa_to_sheet([
      ['كيف تملأ نموذج المشتريات'],
      ['1. كل سطر = مادة واحدة. اكتب رمز البطاقة أو الباركود (أو اسم المادة كما في البرنامج)، ثم الكمية وسعر التكلفة للقطعة.'],
      ['2. يتم تجاهل السطور التي كميتها فارغة.'],
      ['3. رقم الفاتورة: كل السطور بنفس الرقم = فاتورة واحدة. لفاتورة أخرى غيّر الرقم (2، 3 …) وكرّر المادة إن لزم.'],
      ['4. التاريخ بصيغة YYYY-MM-DD ويمكن أن يكون سابقاً. المورد اختياري.'],
      ['5. لا تغيّر أسماء العناوين ولا ترتيب الأعمدة.'],
      ['6. بعد الحفظ ارجع لشاشة المشتريات واضغط "استيراد من Excel".']
    ]);
    w2['!cols'] = [{ wch: 100 }];
    XLSX.utils.book_append_sheet(wb, w2, 'تعليمات');
    const buf = XLSX.write(I18N.wb(wb), { bookType: 'xlsx', type: 'array' });
    try {
      await dlSave({
        filename: 'purchases-template.xlsx',
        data: new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      });
    } catch (x) {
      toast('لم يتم الحفظ');
    }
  },
  pimp: () => A.impup({ k: 'pur' }),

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
      await dlSave({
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
    pReset(); /* v301: فاتورة جديدة = مش تعديل */
    V.pn = true;
    V.ph.t = pNow();
    render(true);
    if (FINE()) pFoc(0, 'n');
  },
  ppend: () => {
    A.pnewi();
    V.pc = pPend().map(([id, i]) => ({ id, tg: i.tag, n: i.name, q: '', p: '', w: 1 }));
    pDraw();
    pFoc(0, 'q');
    toast('اكتب الكمية والسعر — المادة التي تبقى فارغة لا تُحفظ');
  },
  ppr: d => printPur(D.purchases[d.id]),
  ppdf: d => pdfPur(D.purchases[d.id]),
  pcancel: () =>
    pLeave(() => {
      const id = V.pedit;
      pReset();
      V.pv = id;
      render(true);
    }),
  pxnew: () => pLeave(A.pnewi),
  pxnav: d =>
    pLeave(() => {
      const O = pOrd(),
        i = V.pedit ? O.findIndex(x => x[0] == V.pedit) : O.length,
        x = O[{ first: 0, prev: i - 1, next: i + 1, last: O.length - 1 }[d.to]];
      if (x) return A.puredit({ id: x[0] });
      pReset();
      render(true);
      const q = d.to == 'find' && $('#plq');
      if (q) q.focus();
    }),
  pxall: d => {
    const t = document.querySelector(`#pvb [data-pn="${d.i}"]`);
    if (!t) return;
    t.focus();
    pDrop(t, '');
  },
  pxpick: d => pPick(+$('#pac').dataset.i, d.id),
  pxrm: d => {
    V.pc.splice(+d.i, 1);
    V.pdt = true;
    pDraw();
  },
  pxsort: d => {
    const C = pCalc(),
      k = d.k,
      v = V.pc.map((l, i) => [l, k == 'n' ? l.n : k ? { q: +l.q, p: +l.p, tx: +l.tx, t: C.R[i].t, tv: C.R[i].tv, net: C.R[i].n }[k] || 0 : +l.tg || 0]),
      up = V.pso != k;
    V.pso = up ? k : null;
    V.pc = v.sort((a, b) => (up ? 1 : -1) * (k == 'n' ? a[1].localeCompare(b[1], 'ar') : a[1] - b[1])).map(x => x[0]);
    pDraw();
  },
  pxlist: d => {
    const k = d.k,
      L = [...new Set(Object.values(D.purchases).map(p => String(p[k] || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ar'));
    if (!L.length) return toast('لا توجد أسماء محفوظة بعد — اكتب الاسم في الخانة');
    ask(k == 'sup' ? 'العميل' : 'الحساب', [['v', 'اختر من الأسماء المستعملة سابقاً', 'sel', '', L.map((x, i) => [i, x]), '—']], o => {
      if (o.v === '') return;
      if (k == 'sup') V.ps = L[+o.v];
      else V.ph.acc = L[+o.v];
      V.pdt = true;
      render(true);
    });
  },
  pxpay: () => {
    const H = V.ph,
      n = pCalc().net,
      x = H.pay == 'split' ? H.pmx || {} : { [H.pay || 'cash']: n },
      K = ['cash', 'visa', 'click', 'debt'];
    ask(
      'تفاصيل الدفع — المجموع الصافي ' + M(n),
      K.map(k => [k, PPAY[k], 'number', x[k] || '']),
      o => {
        const u = K.filter(k => o[k] > 0);
        H.pay = u.length > 1 ? 'split' : u[0] || 'cash';
        H.pmx = u.length > 1 ? Object.fromEntries(u.map(k => [k, P3(o[k])])) : null;
        V.pdt = true;
        render(true);
      },
      o => {
        const s = P3(K.reduce((a, k) => a + o[k], 0));
        return Math.abs(s - n) > 0.0005 ? 'مجموع تفاصيل الدفع ' + M(s) + ' لا يساوي المجموع الصافي ' + M(n) : '';
      }
    );
  },
  pxlink: () => {
    if (!V.pedit || !pVers(V.pedit).length) return toast('لا توجد ارتباطات لهذه الفاتورة');
    const m = $('#m');
    m.innerHTML = `<div class=box>${pHist(V.pedit)}<div class=row><button id=no>إغلاق</button></div></div>`;
    m.style.display = 'flex';
    $('#no').onclick = () => (m.style.display = 'none');
  },
  pxprt: () => {
    const p = D.purchases[V.pedit];
    if (!p) return;
    if (V.pdt) return toast('احفظ التعديلات أولاً');
    if (localStorage.getItem('ppm') == 'pdf') return pdfPur(p);
    printPur(p, Math.max(1, Math.min(20, Math.round(iNum(V.pcp || 1)) || 1)));
  },
  pxpset: () =>
    ask('إعدادات الطباعة', [['m', 'زر الطباعة في فاتورة المشتريات', 'sel', localStorage.getItem('ppm') || 'prn', [['prn', 'يطبع على الطابعة'], ['pdf', 'يحفظ ملف PDF']], null]], o => localStorage.setItem('ppm', o.m)),
  pximg: () => {
    const m = $('#m'),
      u = V.ph.img;
    m.innerHTML =
      `<div class=box><h3>صورة الفاتورة</h3>${/^data:image\//.test(u || '') ? `<img src="${e(u)}" alt="" style="max-width:100%;max-height:60vh;display:block;margin:0 auto 12px;border-radius:12px">` : ''}` +
      `<label>${u ? 'استبدال الصورة' : 'اختر صورة أو صوّر الفاتورة'}<input id=pvimg type=file accept="image/*"></label><div class=row>${u ? '<button class=bad id=pvrm>حذف الصورة</button>' : ''}<button id=no>إغلاق</button></div></div>`;
    m.style.display = 'flex';
    $('#no').onclick = () => (m.style.display = 'none');
    if (u)
      $('#pvrm').onclick = () => {
        m.style.display = 'none';
        V.ph.img = '';
        V.pdt = true;
        render(true);
      };
  },
  pxpost: () => toast('كل فاتورة تُحفظ تُرحَّل مباشرة: كمياتها تدخل المخزون وتكلفتها تُحدَّث'),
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
        V.pc = pLoad(b.lines);
        V.ph = { ...pHdr(b), img: cur.img };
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
                  render(true);
                }
              ),
            50
          );
      }
    );
  },

  pdupt: () => {
    V.pdup = !V.pdup;
    render(true);
  },

  puredit: d => {
    const p = D.purchases[d.id];
    if (!p) return;
    pReset();
    V.pedit = d.id;
    V.pn = true;
    V.ps = p.sup || '';
    V.pd = dkey(p.ts);
    V.ph = pHdr(p);
    V.pc = pLoad(p.lines);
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
          if (L.length) {
            const G = X => X.reduce((t, x) => t + (+x.q || 0) * (+(x.p0 != null ? x.p0 : x.p) || 0), 0),
              o = { ...p, lines: L, total: tot, edited: Date.now() };
            if (p.dv) o.dv = P3((p.dv * G(L)) / (G(p.lines) || 1)); /* حصة السطر من الخصم بتروح معه */
            put('purchases', d.id, o);
          }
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
            list: [{ at: Date.now(), by: V.staff ? V.staff.name : '', id: d.id, pur: { ...p, img: undefined } }, ...lg].slice(0, 30)
          });
          del('purchases', d.id);
        } finally {
          V.quiet = false;
        }
        pReset();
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
    if (pBad()) return;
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
      const ts = pTs();
      const had = pIds(),
        cand = V.pc.filter(l => D.items[l.id] && !had.has(l.id) && stockOpen(l.id) > 1e-9);
      const fin = o => {
        const cov = {};
        V.pc.forEach(l => {
          if (o && o['c_' + l.id] == 'yes') cov[l.id] = Math.min(stockOpen(l.id), +l.q);
        });
        const C = pCalc(),
          L = pNet(C),
          R = reconPur(L, cov);
        put('purchases', uid(), pPut({ no: pNo(), ts, created: Date.now(), sup: V.ps.trim(), lines: L, total: C.net }, C));
        pReset();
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
