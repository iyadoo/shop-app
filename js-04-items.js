/* ════════════════════════════════════════════════════════════
   js-04-items.js — شاشة المواد والمخزون
   المواد والأصناف والمجموعات، الجرد، نموذج المادة (الأكواد والبطاقات)، واستيراد المواد من Excel.
   ════════════════════════════════════════════════════════════ */

/* ── شاشة المواد والمخزون ── */
const grpOf = () => D.meta.grp || {},
  gN = v => (v == null ? '' : typeof v == 'string' ? v : v.name),
  gC = v => (v && typeof v == 'object' ? v.code || '' : ''),
  nc = x =>
    String(x || '')
      .trim()
      .toUpperCase()
      .replace(/\s+/g, '')
      .slice(0, 10);
const gOpts = () => Object.entries(grpOf()).map(([id, v]) => [id, { name: gN(v) + (gC(v) ? ' [' + gC(v) + ']' : '') }]);
const codeTaken = (c, kind, self) =>
  Object.entries(kind == 'g' ? grpOf() : D.cats).some(([id, v]) => id != self && gC(v).toUpperCase() == c);
const itemsList = () => {
  const q = (V.iq || '').trim().toLowerCase(),
    G = grpOf(),
    op = k => (q || (V.op || {})[k] ? ' open' : ''),
    by = {};
  for (const [id, i] of Object.entries(D.items)) {
    const c = D.cats[i.cat] || {},
      h = (
        String(i.tag || '') +
        ' ' +
        String(i.code || '') +
        ' ' +
        i.name +
        ' ' +
        (c.name || '') +
        ' ' +
        gN(G[c.grp]) +
        ' ' +
        (c.code || '') +
        ' ' +
        gC(G[c.grp])
      ).toLowerCase();
    if (!q || h.includes(q)) (by[D.cats[i.cat] ? i.cat : ''] = by[D.cats[i.cat] ? i.cat : ''] || []).push([id, i]);
  }
  const itm = L =>
    L.length
      ? `<div class=ptw><table class=ptb><thead><tr><th>رمز البطاقة</th><th>المادة</th><th>الباركود</th>` +
        `<th>سعر البيع</th><th>التكلفة</th><th>الكمية</th><th></th></tr></thead><tbody>${L.sort(cmpCode)
          .map(
            ([id, i]) =>
              `<tr data-nr=itm data-a=edit data-id=${id}><td>${i.tag ? '#' + e(i.tag) : ''}</td><td class=nm>${e(i.name)}</td>` +
              `<td dir=ltr>${e(i.code || '')}</td><td>${M(i.price || 0)}</td><td>${i.cost > 0 ? M(i.cost) : '—'}</td>` +
              `<td class="${(i.qty || 0) <= 0 ? 'bad' : ''}">${N(i.qty || 0)}</td><td><button data-a=edit data-id=${id}>تعديل</button> <button data-a=delitem data-id=${id}>حذف</button>` +
              `</td></tr>`
          )
          .join('')}</tbody>` +
        `</table></div>`
      : '';
  const cat = k => {
    const L = by[k] || [];
    if (q && !L.length) return '';
    return (
      `<details class=sub data-k=c${k}${op('c' + k)}><summary>${e(D.cats[k].name)}${D.cats[k].code ? ' <span class=cd>' + e(D.cats[k].code) + '</span>' : ''} (${L.length})</summary>` +
      `<div class=btns><button class=pri data-a=additem data-id=${k}>+ مادة جديدة في هذا الصنف</button>` +
      `<button data-a=editcat data-id=${k}>تعديل الصنف</button>${(() => {
        const r = lastCode(k);
        return r.last
          ? '<span class=mut style="align-self:center">آخر كود: <b dir=ltr>' +
              e(r.last) +
              '</b> ← القادم: <b dir=ltr>' +
              e(r.next) +
              '</b></span>'
          : '';
      })()}<button data-a=delcat data-id=${k}>حذف الصنف</button>` +
      `</div>${itm(L) || '<p class=mut>لا توجد مواد</p>'}</details>`
    );
  };
  const grp = gid => {
    const ck = Object.keys(D.cats).filter(k => (gid ? D.cats[k].grp == gid : !G[D.cats[k].grp])),
      inner = ck.map(cat).join('');
    if (q && !inner) return '';
    if (!gid && !inner) return '';
    return (
      `<details class=card data-k=g${gid || '_'}${op('g' + (gid || '_'))}><summary>🗂 ${gid ? e(gN(G[gid])) + (gC(G[gid]) ? ' <span class=cd>' + e(gC(G[gid])) + '</span>' : '') : 'بدون مجموعة'} (${ck.length} صنف)</summary>${
        gid
          ? `<div class=btns><button data-a=addcat data-id=${gid}>+ صنف في المجموعة</button><button data-a=editgrp data-id=${gid}>تعديل المجموعة</button>` +
            `<button data-a=delgrp data-id=${gid}>حذف المجموعة</button></div>`
          : ''
      }` + `${inner || '<p class=mut>لا توجد أصناف</p>'}</details>`
    );
  };
  const un = by[''],
    h =
      [...Object.keys(G), ''].map(grp).join('') +
      (un
        ? `<details class=card data-k=u${op('u')}><summary>مواد بدون صنف (${un.length})</summary>${itm(un)}</details>`
        : '');
  return h || '<p class=mut>لا توجد نتائج</p>';
};
function items() {
  return (
    `<div class=btns><button class=pri data-a=addgrp>+ مجموعة جديدة</button><button class=pri data-a=addcat>+ صنف جديد</button>` +
    `<button class=pri data-a=additem>+ مادة جديدة</button><button data-a=tagall>ترقيم المواد (رمز البطاقة)</button>` +
    `<button data-a=chpw>تغيير كلمة المرور</button></div><div class=btns><button data-a=xdl>تنزيل نموذج Excel</button>` +
    `<button class=pri data-a=xup>رفع من Excel</button><button data-a=xpaste>لصق من Excel</button>` +
    `</div><div class=card><div class=sb><span class=sbi><svg viewBox="0 0 24 24" width="22" height="22" fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>` +
    `<circle cx=11 cy=11 r=7 /><path d="M20 20l-3.6-3.6"/></svg></span><input id=iq data-nav=itm placeholder="ابحث عن مادة (الاسم أو الباركود)" value="${e(V.iq || '')}" autocomplete=off>` +
    `<button class=sbx data-a=clrsb data-for=iq title="مسح البحث" tabindex=-1>×</button></div></div>` +
    `<div id=il>${itemsList()}</div>`
  );
}
const sRows = () => {
  const q = (V.sqq || '').trim();
  return (
    Object.entries(D.items)
      .filter(
        ([, i]) => !q || (i.name + ' ' + (i.code || '') + ' ' + (i.tag || '')).toLowerCase().includes(q.toLowerCase())
      )
      .sort(cmpCode)
      .map(
        ([id, i]) =>
          `<tr data-nr=stk data-a=cnt data-id=${id}><td>${e(i.name)}<br><small>${i.tag ? '#' + e(i.tag) + ' · ' : ''}${e((D.cats[i.cat] || {}).name || 'بدون صنف')}` +
          `${i.code ? ' · ' + e(i.code) : ''}</small></td><td class="${(i.qty || 0) <= (i.min || 0) ? 'bad' : ''}">${N(i.qty)}</td>` +
          `<td>${M((i.qty || 0) * (i.cost || 0))}</td><td><button class=pri data-a=cnt data-id=${id}>جرد</button>` +
          `</td></tr>`
      )
      .join('') || '<tr><td class=mut>لا توجد مواد</td></tr>'
  );
};
function stock() {
  return (
    /* v304: زرّين جنب بعض بنفس شريط المشتريات (زر التصفية كان ينضاف من js-06 فوق الشاشة) */
    `<div class=pbar><button class=pri data-a=tab data-id=stk>تصفية جردية — جرد فعلي لكل المحل${D.meta.stk && D.meta.stk.lines ? ' (يوجد جرد مفتوح)' : ''}</button>` +
    `<button class="${V.rcon ? 'on' : ''}" data-a=rcon>${V.rcon ? '✓ إخفاء مطابقة المخزون' : 'مطابقة المخزون مع الفواتير'}</button></div>` +
    (V.rcon && window.reconHtml ? reconHtml() : '') +
    (window.astCard ? astCard() : jrCard()) +
    stock0()
  );
}
function stock0() {
  let c = 0,
    s = 0;
  const g = {};
  for (const [id, i] of Object.entries(D.items)) {
    (g[i.cat || ''] = g[i.cat || ''] || []).push([id, i]);
    c += (i.qty || 0) * (i.cost || 0);
    s += (i.qty || 0) * (i.price || 0);
  }
  const ks = [...Object.keys(D.cats), ''].filter(k => g[k]),
    nm = k => (k ? D.cats[k].name : 'بدون صنف'),
    st = L => ({
      n: L.length,
      q: L.reduce((t, [, i]) => t + (i.qty || 0), 0),
      c: L.reduce((t, [, i]) => t + (i.qty || 0) * (i.cost || 0), 0)
    });
  if (!V.sm)
    return '<div class=card><p>اختر طريقة الجرد للبدء</p><button class=pri data-a=pickm>اختيار طريقة الجرد</button></div>';
  if (!ks.length) return '<div class=card><p class=mut>لا توجد مواد — أضفها من تبويب المواد</p></div>';
  const top =
    `<div class=card><div class=top><b>طريقة الجرد: ${V.sm == 'item' ? 'جرد المادة' : 'جرد الصنف'}</b>` +
    `<button data-a=pickm>تغيير الطريقة</button></div><div class=kv><span>تكلفة المخزون</span><b>${M(c)}` +
    `</b></div><div class=kv><span>قيمته بسعر البيع</span><b>${M(s)}</b></div></div>`;
  if (V.sm == 'item')
    return (
      top +
      (`<div class=card><div class=sb><span class=sbi><svg viewBox="0 0 24 24" width="22" height="22" fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>` +
        `<circle cx=11 cy=11 r=7 /><path d="M20 20l-3.6-3.6"/></svg></span><input id=sq data-nav=stk placeholder="بحث باسم المادة أو الكود" value="${e(V.sqq || '')}">` +
        `<button class=sbx data-a=clrsb data-for=sq title="مسح البحث" tabindex=-1>×</button></div><table>` +
        `<tr><th>المادة</th><th>الكمية</th><th>التكلفة</th><th></th></tr><tbody id=sl>${sRows()}</tbody>` +
        `</table></div>`)
    );
  const sum = ks
    .map(k => {
      const r = st(g[k]);
      return (
        `<tr><td>${e(nm(k))}</td><td>${r.n}</td><td>${N(r.q)}</td><td>${M(r.c)}</td><td><button class=pri data-a=cntcat data-id="${k}">جرد</button>` +
        `</td></tr>`
      );
    })
    .join('');
  return (
    top +
    (`<div class=card><h3>الأصناف</h3><table><tr><th>الصنف</th><th>المواد</th><th>الكمية</th><th>التكلفة</th>` +
      `<th></th></tr>${sum}<tr><td><b>الإجمالي</b></td><td><b>${Object.keys(D.items).length}</b></td>` +
      `<td><b>${N(Object.values(D.items).reduce((t, i) => t + (i.qty || 0), 0))}</b></td><td><b>${M(c)}</b>` +
      `</td><td></td></tr></table></div>`)
  );
}

/* ── نموذج المادة: الأكواد والبطاقات ── */
function tgOf(l) {
  const t = (D.items[l.id] || {}).tag;
  return t || l.tg || '';
}
const tgb = l => (tgOf(l) ? `<b class=tgb>#${e(tgOf(l))}</b> ` : '');
let _at = 0;
function autoTag() {
  if (_at) return;
  const L = Object.entries(D.items).filter(([, i]) => i && i.name && !i.tag);
  if (!L.length) return;
  _at = 1;
  const q = V.quiet;
  V.quiet = true;
  try {
    let T = tagMax() + 1;
    L.sort((a, b) => String(a[1].name).localeCompare(String(b[1].name), 'ar')).forEach(([id, i]) =>
      put('items', id, { ...i, tag: T++ })
    );
  } finally {
    V.quiet = q;
    _at = 0;
  }
}
const tagMax = () =>
    Object.values(D.items).reduce((m, i) => {
      const t = parseInt(i.tag);
      return t > m ? t : m;
    }, 1000),
  nextTag = () => tagMax() + 1;
function cmpCode(a, b) {
  const x = String(a[1].code || '').trim(),
    y = String(b[1].code || '').trim();
  if (!x !== !y) return x ? -1 : 1;
  return x.localeCompare(y, 'en', { numeric: true, sensitivity: 'base' }) || (+a[1].tag || 0) - (+b[1].tag || 0);
}
function lastCode(cat) {
  let best = null,
    bn = -1,
    bl = 3,
    pf = '';
  for (const i of Object.values(D.items)) {
    if ((i.cat || '') != (cat || '')) continue;
    const m = /^([A-Za-z]+)(\d+)/.exec(String(i.code || '').trim());
    if (!m) continue;
    const n = +m[2];
    if (n > bn) {
      bn = n;
      best = String(i.code).trim();
      bl = m[2].length;
      pf = m[1].toUpperCase();
    }
  }
  if (!best) {
    const c = D.cats[cat];
    return { last: '', next: c && c.code ? c.code + '001' : '' };
  }
  return { last: best, next: pf + String(bn + 1).padStart(bl, '0') };
}
function codeHint(cat) {
  if (!cat) return '';
  const r = lastCode(cat);
  return r.last
    ? ' — آخر كود بالصنف: ' + r.last + ' ← الرقم التالي: ' + r.next
    : r.next
      ? ' — أول كود بالصنف: ' + r.next
      : '';
}
function itemForm(id, pc) {
  const i = id ? D.items[id] : pc && D.cats[pc] ? { cat: pc } : {};
  ask(
    id ? 'تعديل مادة' : 'مادة جديدة' + (pc && D.cats[pc] ? ' — ' + D.cats[pc].name : ''),
    [
      ['tag', 'رمز البطاقة (تلقائي)', 'ro', i.tag || nextTag()],
      ['name', 'الاسم', 'text', i.name],
      ['code', 'الباركود (اختياري)' + codeHint(i.cat), 'text', i.code],
      [
        'cat',
        'الصنف',
        'sel',
        i.cat || '',
        Object.entries(D.cats).map(([id, c]) => [id, { name: c.name + (c.code ? ' [' + c.code + ']' : '') }])
      ],
      ['price', 'سعر البيع (' + CUR + ')', 'number', i.price || 0],
      ['min', 'حد التنبيه', 'number', i.min == null ? 3 : i.min]
    ],
    o => {
      if (!o.name) return toast('اكتب الاسم');
      o.tag = i.tag || nextTag();
      put('items', id || uid(), { cost: 0, qty: 0, ...i, ...o });
    }
  );
}

/* ── استيراد المواد من Excel ── */
const XH = {
  name: ['الاسم', 'اسم المادة', 'المادة', 'name'],
  code: ['الباركود', 'الكود', 'باركود', 'barcode', 'code'],
  ccode: ['كود الصنف (إجباري)', 'category code (required)', 'كود الصنف', 'رمز الصنف', 'category code', 'cat code'],
  cat: ['الصنف', 'اسم الصنف', 'القسم', 'category'],
  price: ['سعر البيع', 'sale price', 'السعر', 'price'],
  min: ['حد التنبيه', 'alert level', 'الحد الأدنى', 'min']
};
const catCodes = () =>
  Object.values(D.cats)
    .filter(c => String(c.code || '').trim())
    .sort((x, y) => (String(x.code).toUpperCase() < String(y.code).toUpperCase() ? -1 : 1));
const noCats = () => {
  if (catCodes().length) return false;
  toast('عرّف الأصناف وأكوادها في شاشة المواد أولاً، ثم استورد المواد');
  return true;
};
function xParse(rows) {
  rows = rows.filter(r => r.some(c => String(c).trim() !== ''));
  if (!rows.length) return { err: 'الملف فارغ' };
  const hd = rows[0].map(c => String(c).trim().toLowerCase()),
    ix = {};
  for (const k in XH) {
    const j = hd.findIndex(h => XH[k].some(n => n.toLowerCase() == h));
    if (j >= 0) ix[k] = j;
  }
  let body = rows;
  if (ix.name !== undefined) body = rows.slice(1);
  else {
    ix.name = 0;
    ix.code = 1;
    ix.ccode = 2;
    ix.price = 3;
    ix.min = 4;
  }
  const out = [],
    off = body === rows ? 1 : 2;
  body.forEach((r, n) => {
    const g = k => (ix[k] === undefined ? '' : String(r[ix[k]] == null ? '' : r[ix[k]]).trim()),
      name = g('name');
    if (!name) return;
    const pr = parseFloat(g('price').replace(/,/g, '')),
      mn = parseFloat(g('min'));
    out.push({
      row: n + off,
      name,
      code: g('code'),
      ccode: g('ccode') || g('cat'),
      price: isNaN(pr) ? null : pr,
      min: isNaN(mn) ? null : mn
    });
  });
  return { rows: out };
}
const xFind = r =>
  Object.entries(D.items).find(([, i]) => r.code && i.code && String(i.code) == r.code) ||
  Object.entries(D.items).find(([, i]) => i.name.trim() == r.name);
function xDo(rows) {
  const r = xParse(rows);
  if (r.err || !r.rows.length) return toast(r.err || 'لا توجد مواد صالحة بالملف');
  const cid = {};
  Object.entries(D.cats).forEach(([id, c]) => {
    if (String(c.code || '').trim()) cid[String(c.code).trim().toUpperCase()] = id;
  });
  const R = [],
    bad = [];
  for (const x of r.rows) {
    const k = String(x.ccode || '').toUpperCase();
    const why = !x.ccode ? 'بدون كود صنف' : !cid[k] ? 'الكود ' + k + ' غير معرّف' : '';
    if (why) bad.push(x.row + ' (' + why + ')');
    else {
      x.cat = cid[k];
      R.push(x);
    }
  }
  if (!R.length)
    return toast(
      'لم يتم استيراد أي مادة — كود الصنف إجباري ويجب أن يكون من الأكواد المعرّفة في شاشة المواد (' +
        Object.keys(cid).join(' ، ') +
        '). ' +
        bad.slice(0, 4).join('، ')
    );
  let up = 0;
  R.forEach(x => {
    if (xFind(x)) up++;
  });
  ask(
    'استيراد المواد — ' +
      R.length +
      ' سطر: ' +
      (R.length - up) +
      ' جديد، ' +
      up +
      ' تحديث' +
      (bad.length
        ? ' | سيتم رفض ' +
          bad.length +
          ' سطر (كود الصنف إجباري): سطر ' +
          bad.slice(0, 12).join('، ') +
          (bad.length > 12 ? '…' : '')
        : ''),
    [],
    () => {
      V.quiet = true;
      try {
        let T = tagMax() + 1;
        for (const x of R) {
          const cat = x.cat,
            f = xFind(x);
          if (f) {
            const [id, i] = f;
            put('items', id, {
              ...i,
              tag: i.tag || T++,
              name: x.name,
              code: x.code || i.code || '',
              cat,
              price: x.price == null ? i.price : x.price,
              min: x.min == null ? i.min : x.min
            });
          } else
            put('items', uid(), {
              tag: T++,
              name: x.name,
              code: x.code,
              cat,
              price: x.price == null ? 0 : x.price,
              min: x.min == null ? 3 : x.min,
              cost: 0,
              qty: 0
            });
        }
      } finally {
        V.quiet = false;
      }
      toast('تم استيراد ' + R.length + ' مادة' + (bad.length ? ' — مرفوض: ' + bad.length : ''));
      render(true);
    }
  );
}
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.id != 'xf' || !t.files[0]) return;
  const f = t.files[0];
  if (typeof XLSX == 'undefined') {
    t.value = '';
    return toast('تعذر تحميل مكتبة Excel — تحقق من الإنترنت');
  }
  const rd = new FileReader();
  rd.onload = async () => {
    try {
      const wb = await XLSX.read(rd.result, { type: 'array' }),
        ws = wb.Sheets[wb.SheetNames[0]];
      xDo(XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' }));
    } catch (x) {
      toast('تعذر قراءة الملف');
    }
    t.value = '';
  };
  rd.readAsArrayBuffer(f);
});

/* ── الأوامر (أزرار data-a=…) ── */
Object.assign(A, {
  cntcat: d => {
    const k = d.id,
      L = Object.entries(D.items)
        .filter(([, i]) => (i.cat || '') == k)
        .sort(cmpCode);
    if (!L.length) return toast('لا توجد مواد');
    ask(
      'جرد صنف: ' + (k ? D.cats[k].name : 'بدون صنف'),
      L.map(([id, i]) => [
        id,
        (i.code ? i.code + ' — ' : '') + i.name + ' (المسجل ' + N(i.qty) + ')',
        'number',
        i.qty || 0
      ]),
      o => {
        let n = 0;
        for (const [id, i] of L) {
          const q = o[id];
          if (q !== (i.qty || 0)) {
            n++;
            put('items', id, { ...i, qty: q });
          }
        }
        toast(n ? 'تم تعديل ' + n + ' مادة' : 'لا توجد فروقات');
      }
    );
  },
  pickm: () =>
    ask(
      'جرد المواد — اختر طريقة الجرد',
      [
        [
          'm',
          'طريقة الجرد',
          'sel',
          '',
          [
            ['item', { name: '1 - جرد المادة' }],
            ['cat', { name: '2 - جرد الصنف' }]
          ],
          '— اختر —'
        ]
      ],
      o => {
        if (!o.m) {
          toast('اختر طريقة الجرد');
          return A.pickm();
        }
        V.sm = o.m;
        V.sqq = '';
        render(true);
      }
    ),
  xup: () => {
    if (noCats()) return;
    $('#xf').click();
  },
  xpaste: () => {
    if (noCats()) return;
    const m = $('#m');
    m.innerHTML =
      '<div class=box><h3>لصق من Excel</h3><p class=mut>انسخ الأعمدة (الاسم، الباركود، كود الصنف [إجباري، ' +
      'من أكوادك المعرّفة]، سعر البيع، حد التنبيه) مع صف العناوين من Excel والصقها هنا. يمكن تضمين صف العناوين.</p>' +
      '<textarea id=xt rows=8 style="width:100%;box-sizing:border-box;font:inherit;background:var(--bg);color:var(--fg);border:1px solid var(--bd);border-radius:10px;padding:8px">' +
      '</textarea><div class=row><button class=pri id=ok>متابعة</button><button id=no>إلغاء</button></div></div>';
    m.style.display = 'flex';
    $('#no').onclick = () => (m.style.display = 'none');
    $('#ok').onclick = () => {
      const rows = $('#xt')
        .value.split(/\r?\n/)
        .map(l => l.split('\t'));
      m.style.display = 'none';
      xDo(rows);
    };
  },
  xdl: async () => {
    if (noCats()) return;
    if (typeof XLSX == 'undefined') return toast('تعذر تحميل مكتبة Excel — تحقق من الإنترنت');
    const wb = XLSX.utils.book_new(),
      CL = catCodes(),
      w1 = XLSX.utils.aoa_to_sheet([
        [
          'الاسم',
          'الباركود',
          'كود الصنف (إجباري)',
          'سعر البيع',
          'حد التنبيه',
          'الصنف (تلقائي)',
          '',
          'الأكواد المعتمدة',
          'اسم الصنف'
        ],
        ...CL.map(c => ['', '', '', '', '', '', '', c.code.toUpperCase(), c.name])
      ]),
      w3 = XLSX.utils.aoa_to_sheet([
        ['كود الصنف', 'اسم الصنف', 'كود المجموعة', 'اسم المجموعة'],
        ...Object.values(D.cats).map(c => [c.code || '', c.name, gC(grpOf()[c.grp]), gN(grpOf()[c.grp])])
      ]),
      w2 = XLSX.utils.aoa_to_sheet([
        ['تعليمات تعبئة النموذج'],
        ['1. املأ الورقة الأولى (المواد) تحت العناوين، كل مادة في سطر، ولا تغيّر أسماء العناوين.'],
        ['2. الاسم إجباري. الباركود والصنف وحد التنبيه اختيارية.'],
        [
          '3. كود الصنف إجباري، ويجب أن يكون من الأكواد التي عرّفتها أنت في شاشة المواد (انظر العمودين ' +
            'H وI في الورقة الأولى وورقة الأصناف). السطر بدون كود أو بكود غير معرّف يتم رفضه مع ذكر رقم السطر.'
        ],
        ['4. ليس للكمية والتكلفة أعمدة، لأنهما تُضافان من فاتورة المشتريات.'],
        ['5. تُحدَّث المادة الموجودة (بالباركود أو الاسم نفسه) بدلاً من تكرارها.'],
        [''],
        ['مثال على سطر: بدلة رسمية | 1001 | A | 45 | 3']
      ]);
    for (let r = 2; r <= 500; r++)
      w1['F' + r] = {
        t: 's',
        f: 'IF(C' + r + '="","",IFERROR(VLOOKUP(UPPER(C' + r + '),$H$2:$I$100,2,FALSE),"كود غير صحيح"))',
        v: ''
      };
    w1['!ref'] = 'A1:I500';
    w1['!cols'] = [
      { wch: 32 },
      { wch: 18 },
      { wch: 20 },
      { wch: 12 },
      { wch: 12 },
      { wch: 24 },
      { wch: 3 },
      { wch: 16 },
      { wch: 26 }
    ];
    w2['!cols'] = [{ wch: 80 }];
    w3['!cols'] = [{ wch: 14 }, { wch: 26 }, { wch: 14 }, { wch: 26 }];
    XLSX.utils.book_append_sheet(wb, w1, 'المواد');
    XLSX.utils.book_append_sheet(wb, w3, 'الأصناف');
    XLSX.utils.book_append_sheet(wb, w2, 'تعليمات');
    const buf = XLSX.write(I18N.wb(wb), { bookType: 'xlsx', type: 'array' });
    try {
      const d = await claude.use('downloads');
      if (!d) return toast('الحفظ غير متاح هنا');
      await d.save({
        filename: 'items-template.xlsx',
        data: new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      });
    } catch (x) {
      toast('لم يتم الحفظ');
    }
  },
  tagall: () => {
    const L = Object.entries(D.items)
      .filter(([, i]) => !i.tag)
      .sort((a, b) => {
        const ca = String((D.cats[a[1].cat] || {}).code || '~'),
          cb = String((D.cats[b[1].cat] || {}).code || '~');
        return ca.localeCompare(cb) || String(a[1].name).localeCompare(String(b[1].name), 'ar');
      });
    if (!L.length) return toast('كل المواد لها رمز بطاقة');
    ask(
      'ترقيم المواد',
      [
        [
          'n',
          'سيتم إعطاء رمز بطاقة تلقائي لـ ' +
            L.length +
            ' مادة بدون رمز، مرتبة حسب الصنف ثم الاسم، ابتداءً من ' +
            nextTag() +
            '. تأكيد؟',
          'ro',
          'نعم'
        ]
      ],
      () => {
        let T = tagMax() + 1;
        V.quiet = true;
        try {
          for (const [id, i] of L) put('items', id, { ...i, tag: T++ });
        } finally {
          V.quiet = false;
        }
        toast('تم ترقيم ' + L.length + ' مادة');
        render(true);
      }
    );
  },
  addcat: (d, pre) => {
    const o0 = pre || {};
    ask(
      pre && pre.id ? 'تعديل الصنف' : 'صنف جديد',
      [
        ['name', 'اسم الصنف', 'text', o0.name || ''],
        ['code', 'كود الصنف (حرف واحد A–Z، إجباري)', 'text', o0.code || ''],
        ['grp', 'المجموعة', 'sel', o0.grp != null ? o0.grp : (d && d.id) || '', gOpts(), 'بدون مجموعة']
      ],
      o => {
        const c = nc(o.code),
          bad = !o.name
            ? 'اكتب اسم الصنف'
            : !/^[A-Z]$/.test(c)
              ? 'كود الصنف إجباري: حرف واحد من A إلى Z'
              : codeTaken(c, 'c', o0.id)
                ? 'الكود "' + c + '" مستخدم لصنف آخر'
                : '';
        if (bad) {
          toast(bad);
          return A.addcat(d, { ...o0, name: o.name, code: o.code, grp: o.grp });
        }
        put('cats', o0.id || uid(), { ...(o0.id ? D.cats[o0.id] : {}), name: o.name, code: c, grp: o.grp });
      }
    );
  },
  editcat: d => {
    const c = D.cats[d.id];
    if (c) A.addcat(d, { id: d.id, name: c.name, code: c.code || '', grp: c.grp || '' });
  },
  delcat: d => {
    const c = D.cats[d.id];
    if (!c) return;
    cdel('⚠️ حذف الصنف "' + c.name + '" نهائياً. المواد تبقى بدون صنف.', () => {
      V.quiet = true;
      Object.entries(D.items).forEach(([id, i]) => {
        if (i.cat == d.id) put('items', id, { ...i, cat: '' });
      });
      V.quiet = false;
      del('cats', d.id);
    });
  },
  addgrp: (d, pre) => {
    const o0 = pre || {},
      m = $('#m'),
      G = grpOf(),
      cs = Object.entries(D.cats).sort((a, b) => String(a[1].code || '~').localeCompare(String(b[1].code || '~'))),
      have = id => o0.id && D.cats[id].grp == o0.id;
    m.innerHTML =
      `<div class="box wide"><h3>${o0.id ? 'تعديل المجموعة' : 'مجموعة جديدة'}</h3><label>اسم المجموعة<input id=gnm value="${e(o0.name || '')}">` +
      `</label><p class=mut style="margin:8px 0 4px">اختر الأصناف (بحروف الكود) التي تنتمي لهذه المجموعة:</p>` +
      `<div class=gpick>${
        cs
          .map(([id, c]) => {
            const og = c.grp && c.grp != o0.id && G[c.grp] != null ? gN(G[c.grp]) : '';
            return (
              `<label class=gpk><input type=checkbox value="${id}" ${have(id) ? 'checked' : ''}><b>${e((c.code || '?').toUpperCase())}</b>` +
              `<span>${e(c.name)}${og ? `<small> — الآن في: ${e(og)}</small>` : ''}</span></label>`
            );
          })
          .join('') || '<p class=mut>لا توجد أصناف بعد</p>'
      }</div>` +
      `<div class=row><button class=pri id=gok>موافق</button><button id=gno>إلغاء</button></div></div>`;
    m.style.display = 'flex';
    const nm = $('#gnm');
    nm.focus();
    $('#gno').onclick = () => {
      m.style.display = 'none';
    };
    $('#gok').onclick = () => {
      const name = nm.value.trim();
      if (!name) return toast('اكتب اسم المجموعة');
      const gid = o0.id || uid(),
        sel = new Set([...m.querySelectorAll('.gpick input:checked')].map(x => x.value));
      m.style.display = 'none';
      V.quiet = true;
      for (const [id, c] of Object.entries(D.cats)) {
        if (sel.has(id) && c.grp != gid) put('cats', id, { ...c, grp: gid });
        else if (!sel.has(id) && c.grp == gid) put('cats', id, { ...c, grp: '' });
      }
      V.quiet = false;
      put('meta', 'grp', { ...grpOf(), [gid]: { name } });
    };
  },
  editgrp: d => {
    const v = grpOf()[d.id];
    if (v != null) A.addgrp(d, { id: d.id, name: gN(v), code: gC(v) });
  },
  delgrp: d => {
    const n = grpOf()[d.id];
    if (n == null) return;
    cdel('⚠️ حذف المجموعة "' + gN(n) + '" نهائياً. الأصناف تبقى بدون مجموعة.', () => {
      V.quiet = true;
      Object.entries(D.cats).forEach(([id, c]) => {
        if (c.grp == d.id) put('cats', id, { ...c, grp: '' });
      });
      V.quiet = false;
      const g = { ...grpOf() };
      delete g[d.id];
      put('meta', 'grp', g);
    });
  },
  additem: d => itemForm(null, d && d.id),
  edit: d => itemForm(d.id),
  delitem: d => {
    const i = D.items[d.id];
    if (i) cdel('⚠️ حذف المادة "' + i.name + '" نهائياً. لا يمكن التراجع.', () => del('items', d.id));
  },
  cnt: d => {
    const i = D.items[d.id];
    ask('جرد — ' + i.name + ' (المسجل ' + N(i.qty) + ')', [['q', 'الكمية الفعلية', 'number', i.qty || 0]], o =>
      put('items', d.id, { ...i, qty: o.q })
    );
  }
});
