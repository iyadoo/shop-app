/* ════════════════════════════════════════════════════════════
   js-04-pos.js — شاشة البيع
   الشاشة، السلة، الفواتير المعلّقة، الدفع وإتمام البيع، وأوامر أزرارها.
   ════════════════════════════════════════════════════════════ */

/* ── تنبيهات المخزون ومنع البيع تحت الصفر ── */
let lastW = '';
function stockWarn(id) {
  const it = D.items[id];
  if (!it || V.ret) return;
  const inC = V.cart.filter(l => l.id == id).reduce((a, l) => a + (+l.q || 0), 0),
    left = (+it.qty || 0) - inC;
  let m = '';
  if (left < 0) m = '⚠ ' + it.name + ': الكمية بالمخزون ' + N(+it.qty || 0) + ' بس';
  else if (!(+it.cost > 0)) m = '⚠ ' + it.name + ': ما إلها تكلفة — الربح رح يطلع غلط';
  if (m && m != lastW) {
    lastW = m;
    toast(m);
    setTimeout(() => {
      if (lastW == m) lastW = '';
    }, 4000);
  }
}
const negShort = id => {
  const it = D.items[id];
  if (!it || V.ret) return false;
  const inC = V.cart.filter(l => l.id == id).reduce((a, l) => a + (+l.q || 0), 0);
  return (+it.qty || 0) - inC - 1 < 0;
};
function negGate(id, go) {
  if (!window.auditLog || !(D.meta.neg && D.meta.neg.on)) return go();
  if (!id || !negShort(id)) return go();
  const it = D.items[id];
  if (!(D.meta.pw && D.meta.pw.h)) {
    toast('⚠ ' + it.name + ': الكمية ما بتكفي');
    return;
  }
  pinVerify('الكمية ما بتكفي (' + it.name + ': ' + N(+it.qty || 0) + ') — رمز المدير للموافقة', D.meta.pw).then(ok => {
    if (ok) {
      auditLog('neg_sale', { ref: id, name: it.name, qty: +it.qty || 0 });
      go();
    }
  });
}

/* ── شاشة البيع (pos) ── */
const lt = i =>
  String(i.code || (D.cats[i.cat] || {}).code || (i.name || '?').trim())
    .trim()
    .charAt(0)
    .toUpperCase();
const TC = ['#ef4444', '#22c55e', '#3b82f6', '#eab308', '#a855f7', '#14b8a6', '#ec4899', '#64748b'];
function posTiles() {
  const ck = Object.keys(D.cats),
    col = id => TC[Math.max(0, ck.indexOf(id)) % TC.length] || TC[7];
  if (!V.cat) {
    const cnt = {},
      pv = {};
    for (const i of Object.values(D.items)) {
      const k = i.cat || '';
      cnt[k] = (cnt[k] || 0) + 1;
      (pv[k] = pv[k] || []).push(i);
    }
    const FSV = cd =>
      '<svg class=fsv viewBox="40 80 440 340" width="64" height="50" stroke-linejoin="round" stroke-linecap="round">' +
      '<path class=fb d="M68 372V128Q68 104 92 104H206Q222 104 230 116L256 160H372Q402 160 402 190V214"/>' +
      '<path class=ff d="M92 392Q70 392 76 372L114 240Q122 210 150 210H436Q452 210 448 228L408 368Q400 ' +
      '392 372 392Z"/>' +
      (cd ? '<text x="265" y="350" text-anchor="middle" class=ft>' + cd + '</text>' : '') +
      '</svg>';
    const fold = (k, nm) => {
      const kk = k == '_' ? '' : k,
        ix = ck.indexOf(k);
      return (
        `<button class=frow data-a=pcat data-id=${k}>${FSV(e(((D.cats[k] || {}).code || '').charAt(0).toUpperCase()))}<span class=ftx>` +
        `<b>${e(nm)}</b><small>${cnt[kk] || 0} مادة</small></span><span class=chev>‹</span></button>`
      );
    };
    let h = ck.map(k => fold(k, D.cats[k].name)).join('');
    if (cnt['']) h += fold('_', 'بدون صنف');
    return (
      h +
      (`<button class="frow ghost" data-a=pcat data-id=*><svg class=fsv viewBox="0 0 64 56" width="56" height="50" fill=none stroke=currentColor stroke-width=3.5 stroke-linejoin=round>` +
        `<rect x=8 y=22 width=48 height=26 rx=4 /><rect x=14 y=13 width=36 height=26 rx=4 opacity=.6 />` +
        `<rect x=20 y=5 width=24 height=26 rx=4 opacity=.35 /></svg><span class=ftx><b>كل المواد</b>` +
        `<small>${Object.keys(D.items).length} مادة</small></span><span class=chev>‹</span></button>`)
    );
  }
  const L = Object.entries(D.items)
    .filter(([, i]) => V.cat == '*' || (V.cat == '_' ? !i.cat : i.cat == V.cat))
    .sort((a, b) => a[1].name.localeCompare(b[1].name, 'ar'))
    .slice(0, 80);
  return (
    `<button class="frow ghost" data-a=pcat data-id=""><svg class=fsv viewBox="0 0 64 56" width="40" height="36" fill=none stroke=currentColor stroke-width=5 stroke-linecap=round stroke-linejoin=round>` +
      `<path d="M18 10l22 18-22 18"/></svg><span class=ftx><b>رجوع للأصناف</b><small>${V.cat == '*' ? 'كل المواد' : e((D.cats[V.cat] || {}).name || 'بدون صنف')}</small>` +
      `</span></button>` +
      L.map(
        ([id, i]) =>
          `<button class="frow irow" data-a=add data-id=${id}><span class=lt>${e(lt(i))}</span><span class=ftx>` +
          `<b>${e(i.name)}</b><small>${i.tag ? '#' + e(i.tag) + ' · ' : ''}${i.code ? e(i.code) + ' · ' : ''}الكمية: <u class="${(i.qty || 0) <= (i.min || 0) ? 'bad' : ''}">${N(i.qty)}` +
          `</u></small></span><b class=ip>${M(i.price)}</b></button>`
      ).join('') || '<p class=mut style="text-align:center">لا توجد مواد</p>'
  );
}
const IS = p =>
    `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}` +
    `</svg>`,
  AI = {
    plus: IS('<path d="M12 5v14M5 12h14"/>'),
    refresh: IS(
      '<path d="M20 11a8 8 0 0 0-14.5-4.2L4 9"/><path d="M4 4v5h5"/><path d="M4 13a8 8 0 0 0 14.5 4.2L20 15"/>' +
        '<path d="M20 20v-5h-5"/>'
    ),
    cash: IS(
      '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 ' +
        '9.5v.01M17.5 14.5v.01"/>'
    ),
    cart: IS(
      '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.4a1 ' +
        '1 0 0 0 1 .8h8.6a1 1 0 0 0 1-.8L20 8H6"/>'
    ),
    trash: IS(
      '<path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12"/>' +
        '<path d="M9 7V4h6v3"/>'
    ),
    prev: IS(
      '<path d="M5 4h11a1 1 0 0 1 1 1v6"/><path d="M5 4v16l2.5-1.6L10 20l2.5-1.6"/><path d="M8 9h5M8 13h3"/>' +
        '<path d="M21 14a5 5 0 1 0-1.7 3.8"/><path d="M21 10v4h-4"/>'
    ),
    ret: IS('<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
    prt: IS(
      '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><rect x="7" y="14" width="10" height="7" rx="1"/>' +
        '<circle cx="17.5" cy="12" r=".6"/>'
    ),
    file: IS(
      '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>' +
        '<path d="M12 11v6M9.5 14.5L12 17l2.5-2.5"/>'
    )
  };
function pos() {
  const sh = curShift(),
    n = V.cart.reduce((s, l) => s + l.q, 0);
  return (
    `${UI().co ? `<div class=brand>${e(UI().co)}</div>` : ''}<div class=pos><div class=pl><div class=sbr>` +
    `<div class=sb><span class=sbi><svg viewBox="0 0 24 24" width="22" height="22" fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round>` +
    `<circle cx=11 cy=11 r=7 /><path d="M20 20l-3.6-3.6"/></svg></span><input id=q placeholder="ابحث باسم المادة أو الباركود" value="${e(V.q)}" autocomplete=off>` +
    `<button class=sbx data-a=closesp title="مسح البحث" tabindex=-1>×</button><span class=sbk>F4</span>` +
    `<button class=scn data-a=scan title="مسح الباركود بالكاميرا" aria-label="مسح الباركود بالكاميرا" tabindex=-1>` +
    `<svg viewBox="0 0 24 24" width="24" height="24" fill=none stroke=currentColor stroke-width=1.8 stroke-linecap=round stroke-linejoin=round>` +
    `<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/>` +
    `<path d="M8 8v8M11 8v8M14 8v8M17 8v8"/></svg></button></div><span class="cst ${db ? 'ok' : ''}" title="${db ? 'متصل' : 'محلي'}">${NI.wifi}` +
    `</span></div><div class=qa>${[
      ['custom', AI.plus, 'بند حر', 'fr'],
      ['pinv', AI.prev, 'فاتورة سابقة', ''],
      ['ret', AI.ret, 'مرتجع', 'rg' + (V.ret ? ' on' : '')],
      ['prt', AI.prt, 'طباعة', ''],
      ['close', AI.cash, 'إغلاق الصندوق', 'cls'],
      ['refresh', AI.refresh, 'تحديث الشاشة', '']
    ]
      .map(([a, i, l, c]) => `<button data-a=${a} class="${c}">${i}<span>${l}</span></button>`)
      .join('')}</div>` +
    `<div class="tiles flist" id=pt>${posList()}</div></div>
<div class=pr><div class=ph2><h3 class="${V.ret ? 'ret' : ''}">` +
    `<span class=cbg>${ICO.cart}${n ? `<i>${n}</i>` : ''}</span>${V.pe && D.invs[V.pe] ? 'فاتورة سابقة #' + D.invs[V.pe].no : 'فاتورة #<span id=ino>' + (V.ret ? retNo() : nextNo()) + '</span>'}${V.ret ? ' — مرتجع' : ''}` +
    `</h3><button data-a=wait title="تعليق الفاتورة (F3)"><svg viewBox="0 0 24 24" fill=none stroke=currentColor stroke-width=2 stroke-linecap=round>` +
    `<rect x=6 y=5 width=4 height=14 rx=1 /><rect x=14 y=5 width=4 height=14 rx=1 /></svg></button>` +
    `<button class=dg data-a=new title="مسح الفاتورة">${AI.trash}</button></div>
<button class=acu data-a=addcust>${V.cpre ? '👤 ' + e(V.cpre.cn || '') + ' <small dir=ltr>' + e(V.cpre.cp) + '</small>' : '+ إضافة عميل'}` +
    `</button><div class=cinfo style="padding-top:0"><small>${fd(Date.now())}</small></div>${holdsHtml()}
<div class=lines>` +
    `<div class=lh><span>المادة</span><span>الكمية</span><span>إفرادي</span><span>إجمالي</span>` +
    `<span></span></div>${
      V.cart
        .map(
          (l, i) =>
            `<div class="ln lg ${V.sel == i ? 'sel' : ''}" data-a=pr data-i=${i}><span class=nm>${tgb(l)}${e(l.n)}</span>` +
            `<span class=qc><button data-a=dec data-i=${i}>−</button><b>${l.q}</b><button data-a=inc data-i=${i}>+</button>` +
            `</span><span class=up><button class=pbt data-a=pr data-i=${i} title="تغيير السعر"><span>${M(l.p)}</span>` +
            `</button></span><b class=lt2>${M(l.p * l.q)}</b><span class=ct><button class=rmb data-a=rm data-i=${i} title="حذف من السلة">${AI.trash}` +
            `</button></span></div>`
        )
        .join('') || '<p class=mut style="text-align:center;margin-top:30px">الفاتورة فارغة</p>'
    }</div>
<div class=ft>` +
    `<div class=sbt><span>المجموع الفرعي · ${n} ${n == 1 ? 'قطعة' : 'قطع'}</span><span>${M(gross())} ${CUR}</span>` +
    `</div>${
      V.cart.length
        ? `<div class=sbt><span><button class=dsb data-a=disc>${dAmt() > 0 ? '✎ تعديل الخصم' : '＋ إضافة خصم'}</button>` +
          `</span><span class=bad>${dAmt() > 0 ? '− ' + M(gross() - tot()) + ' ' + CUR : ''}</span></div>`
        : ''
    }
<button class="pri co ${V.ret ? 'rt' : 'sl'}" data-a=save>` +
    `<span>Checkout <small>F2</small></span><b>${M(tot())} ${CUR}</b></button></div></div></div>
<div class=stat>` +
    `<span>${sh ? '<span class=ok>● الصندوق مفتوح</span>' : '<button class=pri data-a=open>فتح صندوق</button>'}</span>` +
    `<span class=mut>${V.staff ? '👤 ' + e(V.staff.name) + ' · ' : ''}${fd(Date.now())}</span><span>${db ? '<span class=ok>● متصل</span>' : '<span class=mut>● محلي</span>'}</span>` +
    `</div>`
  );
}

/* ── إتمام البيع وحفظ الفاتورة ── */
let AC = null;
function coinSound() {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const c = AC,
      t = c.currentTime;
    if (c.state == 'suspended') c.resume();
    const tone = (f, st, du, vol) => {
      [
        [1, 'square', vol],
        [2.76, 'sine', vol * 0.5],
        [5.4, 'sine', vol * 0.25]
      ].forEach(([m, ty, v]) => {
        const o = c.createOscillator(),
          g = c.createGain();
        o.type = ty;
        o.frequency.value = f * m;
        g.gain.setValueAtTime(0.0001, t + st);
        g.gain.exponentialRampToValueAtTime(v, t + st + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + st + du);
        o.connect(g);
        g.connect(c.destination);
        o.start(t + st);
        o.stop(t + st + du + 0.02);
      });
    };
    tone(987.8, 0, 0.09, 0.07);
    tone(1318.5, 0.085, 0.55, 0.08);
    tone(2637, 0.09, 0.18, 0.02);
  } catch (x) {}
}
function saleDone(no, total, ret) {
  coinSound();
  let n = $('#sdn');
  if (!n) {
    n = document.createElement('div');
    n.id = 'sdn';
    n.onclick = () => n.classList.remove('on');
    document.body.appendChild(n);
  }
  n.className = ret ? 'ret' : '';
  n.innerHTML =
    '<span class=sdi><svg viewBox="0 0 24 24" width=26 height=26 fill=none stroke=currentColor stroke-width=3 stroke-linecap=round stroke-linejoin=round>' +
    '<path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span><b>تم حفظ الفاتورة #' +
    no +
    (ret ? ' (مرتجع)' : '') +
    '</b><small>' +
    M(total) +
    ' JD</small></span>';
  void n.offsetWidth;
  n.classList.add('on');
  clearTimeout(saleDone.h);
  saleDone.h = setTimeout(() => n.classList.remove('on'), 2600);
}
async function saveInv(o) {
  try {
    const d = await claude.use('downloads');
    if (!d) return toast('الحفظ غير متاح هنا');
    await d.save({
      filename: 'invoice-' + o.no + '.html',
      data: new Blob(
        [
          '<!DOCTYPE html><html dir=rtl lang=ar><meta charset=utf-8><title>فاتورة ' +
            o.no +
            '</title><body style="font-family:Tahoma,Arial;max-width:80mm;margin:auto" onload="print()">' +
            I18N.html(rcHtml(o)) +
            '</body></html>'
        ],
        { type: 'text/html' }
      )
    });
  } catch (x) {
    toast('لم يتم الحفظ');
  }
}

/* ── الفواتير المعلّقة والبحث بشاشة البيع ── */
const holdsHtml = () => {
  const h = Object.entries(D.holds).sort((a, b) => a[1].ts - b[1].ts);
  return h.length
    ? `<div class=chips>${h
        .map(
          ([id, x], i) =>
            `<span><button data-a=resume data-id=${id}>⏸ ${i + 1} · ${new Date(x.ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })} · ${M(x.cart.reduce((s, l) => s + l.p * l.q, 0))}` +
            `</button><button data-a=delhold data-id=${id}>×</button></span>`
        )
        .join('')}</div>`
    : '';
};
const spRes = q => {
  q = q.toLowerCase();
  return Object.entries(D.items)
    .map(([id, i]) => [
      id,
      i,
      String(i.tag || '') == q ||
      String(i.code || '')
        .toLowerCase()
        .includes(q) ||
      String(i.tag || '').includes(q)
        ? 0
        : String(i.name || '')
              .toLowerCase()
              .includes(q)
          ? 1
          : 2
    ])
    .filter(x => x[2] < 2)
    .sort(
      q
        ? (a, b) => a[2] - b[2] || String(a[1].code || '').localeCompare(String(b[1].code || ''))
        : (a, b) => String(a[1].name).localeCompare(String(b[1].name), 'ar')
    )
    .slice(0, 200);
};
function posList() {
  const q = V.q.trim();
  if (!q && !V.sa)
    return '<div class=hint0>ابحث باسم المادة أو اكتب جزءاً من الكود لتظهر المواد — أو اضغط F4 لعرض الكل</div>';
  const r = spRes(q);
  V.si = Math.max(0, Math.min(V.si || 0, r.length - 1));
  return (
    `<div class=shd><b>نتائج البحث (${r.length})</b><button data-a=closesp>إغلاق ×</button></div>` +
    (r
      .map(
        ([id, i], n) =>
          `<button class="frow irow${n == V.si ? ' act' : ''}" data-n=${n} data-a=addq data-id=${id}><span class=lt>${e(lt(i))}` +
          `</span><span class=ftx><b>${e(i.name)}</b><small>${i.tag ? '#' + e(i.tag) + ' · ' : ''}${i.code ? e(i.code) + ' · ' : ''}الكمية: <u class="${(i.qty || 0) <= (i.min || 0) ? 'bad' : ''}">${N(i.qty)}` +
          `</u></small></span><b class=ip>${M(i.price)}</b></button>`
      )
      .join('') || '<p class=mut style="text-align:center">لا توجد نتائج</p>')
  );
}
function sp() {
  $('#sp').style.display = 'none';
  const pt = $('#pt');
  if (!pt || V.tab != 'pos') return;
  pt.innerHTML = posList();
  const qa = $('.qa');
  if (qa) qa.style.display = V.q.trim() || V.sa ? 'none' : '';
  const ac = pt.querySelector('.act');
  if (ac) ac.scrollIntoView({ block: 'nearest' });
}

/* ── الأوامر (أزرار data-a=…) ── */
Object.assign(A, {
  wait: () => {
    if (V.pe) return toast('أنت تعدّل فاتورة سابقة — ادفع للحفظ أو الغِ التعديل');
    if (!V.cart.length) return toast('الفاتورة فارغة');
    put('holds', uid(), { ts: Date.now(), cart: V.cart, ret: V.ret });
    V.cart = [];
    V.ret = false;
    V.sel = -1;
    toast('تم تعليق الفاتورة — ابدأ فاتورة جديدة');
    render(true);
  },
  resume: d => {
    const h = D.holds[d.id];
    if (!h) return;
    if (V.cart.length) put('holds', uid(), { ts: Date.now(), cart: V.cart, ret: V.ret });
    V.cart = h.cart.map(l => ({ ...l }));
    V.ret = !!h.ret;
    V.sel = -1;
    del('holds', d.id);
  },
  delhold: d => ask('حذف الفاتورة المعلّقة؟', [], () => del('holds', d.id)),
  addq: d => {
    /* v228 */ return negGate(d.id, () => {
      const r = (() => {
        V.q = '';
        V.sa = false;
        A.add(d);
      })();
      /* v221 */ try {
        if (d.id) stockWarn(d.id);
      } catch (x) {}
      return r;
    });
  },
  closesp: () => {
    V.q = '';
    V.sa = false;
    render(true);
    const f = $('#q');
    if (f) f.focus();
  },
  pcat: d => {
    V.cat = d.id || '';
    render(true);
  },
  add: d => {
    /* v228 منع البيع تحت الصفر */ return negGate(d.id, () => {
      const r = (() => {
        const it = D.items[d.id];
        if (!it) return;
        let i = V.cart.findIndex(l => l.id == d.id);
        if (i < 0) {
          V.cart.push({ id: d.id, tg: it.tag, n: it.name, p: it.price, c: it.cost || 0, q: 1 });
          i = V.cart.length - 1;
        } else V.cart[i].q++;
        V.sel = i;
        render(true);
      })();
      /* v221 تنبيه البيع */ try {
        if (d.id) stockWarn(d.id);
      } catch (x) {}
      return r;
    });
  },
  inc: d => {
    /* v228 */ return negGate((V.cart[d.i] || {}).id, () => {
      const r = (() => {
        V.cart[d.i].q++;
        render(true);
      })();
      /* v221 */ try {
        const id = (V.cart[d.i] || {}).id;
        if (id) stockWarn(id);
      } catch (x) {}
      return r;
    });
  },
  dec: d => {
    if (V.cart[d.i].q > 1) V.cart[d.i].q--;
    render(true);
  },
  rm: d => {
    V.cart.splice(d.i, 1);
    V.sel = -1;
    if (!V.cart.length) V.pe = null;
    render(true);
  },
  pr: d => {
    V.sel = +d.i;
    A.chg();
  },
  chg: () => {
    const l = V.cart[V.sel];
    if (!l) return toast('اختر مادة من الفاتورة أولاً');
    ask('تغيير السعر — ' + l.n, [['p', 'السعر الجديد (' + CUR + ')', 'number', l.p]], o => {
      l.p = o.p;
      render(true);
      const f = $('#q');
      if (f) f.focus();
    });
  },
  ret: () => {
    if (!can('ret')) return noPerm();
    V.ret = !V.ret;
    render(true);
  },
  new: () => {
    V.pe = null;
    V.cart = [];
    V.ret = false;
    V.sel = -1;
    V.cust = '';
    V.cpre = null;
    render(true);
  },
  custom: () =>
    ask(
      'بند حر (غير مسجّل بالمواد)',
      [
        ['n', 'الوصف', 'text', ''],
        ['p', 'السعر (' + CUR + ')', 'number', ''],
        ['q', 'الكمية', 'number', 1],
        ['c', 'التكلفة (اختياري)', 'number', '']
      ],
      o => {
        const n = (o.n || '').trim(),
          pr = +o.p,
          q = +o.q;
        if (!n || !(pr >= 0) || o.p === '' || !(q > 0)) return toast('اكتب الوصف والسعر والكمية');
        V.cart.push({
          id: null,
          n,
          p: pr,
          q,
          c: o.c !== '' && +o.c > 0 ? +o.c : 0,
          ...(o.c !== '' && +o.c > 0 ? {} : { nc: 1 }),
          cu: 1
        });
        V.sel = V.cart.length - 1;
        render(true);
      }
    ),
  disc: () => {
    if (!can('disc')) return noPerm();
    if (!V.cart.length) return;
    ask(
      'خصم على الفاتورة',
      [
        [
          't',
          'نوع الخصم',
          'sel',
          V.disc ? V.disc.t : 'p',
          [
            ['p', 'نسبة مئوية %'],
            ['a', 'مبلغ ثابت (' + CUR + ')']
          ],
          null
        ],
        ['v', 'القيمة (اتركها فارغة لإلغاء الخصم)', 'number', V.disc ? V.disc.v : '']
      ],
      o => {
        const v = +o.v;
        if (!(v > 0)) {
          V.disc = null;
          return render(true);
        }
        if (o.t == 'p' && v > 100) return toast('النسبة لا تزيد عن 100');
        if (o.t == 'a' && v > gross()) return toast('الخصم أكبر من مجموع الفاتورة');
        V.disc = { t: o.t, v };
        render(true);
      }
    );
  },
  prt: () => {
    if (V.pe && D.invs[V.pe]) return printInv(D.invs[V.pe]);
    if (V.cart.length) return toast('احفظ الفاتورة أولاً (إتمام البيع) ثم اضغط طباعة');
    const L =
      V.last && D.invs[V.last] ? D.invs[V.last] : Object.values(D.invs).sort((x, y) => (y.ts || 0) - (x.ts || 0))[0];
    if (L) return printInv(L);
    toast('لا توجد فاتورة محفوظة للطباعة');
  },
  file: () => {
    const o = cur();
    o ? saveInv(o) : toast('لا توجد فاتورة');
  },
  save: () => {
    if (!curShift()) return toast('افتح الصندوق أولاً');
    if (!V.cart.length) return toast('الفاتورة فارغة');
    A.ptype(o => (V.cpre ? A.commit({ ...o, ...V.cpre }) : A.cinfo(o, A.commit)), tot());
  },
  ptype: (cb, tt) => {
    const m = $('#m');
    V.pcb = cb;
    V.ptot = tt;
    V.pt = true;
    const PI = {
      cash:
        '<svg viewBox="0 0 48 48" width="52" height="52" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
        '<rect x="4" y="12" width="40" height="24" rx="4" fill="#16a34a22" stroke="#16a34a" stroke-width="2.4"/>' +
        '<circle cx="24" cy="24" r="6" stroke="#16a34a" stroke-width="2.4"/><path d="M10 18v.01M38 30v.01" stroke="#16a34a" stroke-width="3.4"/>' +
        '</svg>',
      visa:
        '<svg viewBox="0 0 48 48" width="52" height="52" fill="none"><rect x="3" y="9" width="42" height="30" rx="5" fill="#1a1f71"/>' +
        '<rect x="3" y="15" width="42" height="5" fill="#f7b600" opacity=".9"/><text x="24" y="34" text-anchor="middle" ' +
        'font-family="Arial,sans-serif" font-style="italic" font-weight="900" font-size="12" fill="#fff">VISA</text>' +
        '</svg>',
      click:
        '<svg viewBox="0 0 48 48" width="52" height="52"><defs><linearGradient id="cq" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#7c3aed"/><stop offset="1" stop-color="#ec4899"/></linearGradient>' +
        '</defs><rect x="2" y="8" width="44" height="32" rx="9" fill="url(#cq)"/><text x="24" y="30" ' +
        'text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="14" fill="#fff">Cli<tspan fill="#fde047" font-size="17">Q</tspan>' +
        '</text><path d="M33 33l4 4" stroke="#fde047" stroke-width="2.4" stroke-linecap="round"/></svg>',
      split:
        '<svg viewBox="0 0 48 48" width="52" height="52" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
        '<rect x="4" y="12" width="40" height="24" rx="4" stroke="#0f766e" stroke-width="2.4" fill="#0f766e18"/>' +
        '<path d="M24 12v24" stroke="#0f766e" stroke-width="2.4" stroke-dasharray="3 3"/><circle cx="14" cy="24" r="3.5" stroke="#16a34a" stroke-width="2.2"/>' +
        '<path d="M30 20h9M30 28h6" stroke="#1a1f71" stroke-width="2.4"/></svg>',
      debt:
        '<svg viewBox="0 0 48 48" width="52" height="52" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
        '<rect x="9" y="5" width="30" height="38" rx="4" fill="#ea580c18" stroke="#ea580c" stroke-width="2.4"/>' +
        '<path d="M15 15h18M15 22h18M15 29h10" stroke="#ea580c" stroke-width="2.4"/><circle cx="33" cy="33" r="6" fill="#fff" stroke="#ea580c" stroke-width="2.2"/>' +
        '<path d="M33 30v3.5l2 1.5" stroke="#ea580c" stroke-width="2"/></svg>'
    };
    const isRet = V.tab == 'inv' && V.ec ? V.ec.ret : V.ret,
      OP = isRet ? ['cash', 'visa'] : ['cash', 'visa', 'click', 'split'],
      LB = { cash: 'Cash', visa: 'Visa', click: 'CliQ', split: 'Split', debt: 'Debt' };
    m.innerHTML =
      `<div class="box ptb"><h3>${isRet ? 'Return — Refund Type' : 'Payment Type'} — Total ${M(tt)} ${CUR}</h3>` +
      `<div class="ptg${isRet ? ' two' : ''}">${OP.map((k, n) => [k, LB[k], String(n + 1)])
        .map(([k, l, n]) => `<button data-pt=${k} class=ptc><span class=ptn>${n}</span>${PI[k]}<b>${l}</b></button>`)
        .join('')}</div>` +
      `<div class=row><button class=pri id=pok>Confirm</button><button id=no>Cancel</button></div>` +
      `</div>`;
    m.style.display = 'flex';
    const sel = k => {
      V.psel = k;
      m.querySelectorAll('[data-pt]').forEach(x => x.classList.toggle('sel', x.dataset.pt == k));
    };
    V.psel = null;
    sel('cash');
    m.querySelectorAll('[data-pt]').forEach(
      b =>
        (b.onclick = () => {
          sel(b.dataset.pt);
          b.focus();
        })
    );
    $('#pok').onclick = () => A.ptsel(V.psel || 'cash');
    $('#no').onclick = () => {
      V.pt = false;
      m.style.display = 'none';
      const f = $('#q');
      if (f) f.focus();
    };
    const f1 = m.querySelector('[data-pt=cash]');
    if (f1) f1.focus();
  },
  ptsel: k => {
    const m = $('#m'),
      t = V.ptot,
      cb = V.pcb;
    V.pt = false;
    m.style.display = 'none';
    if (k == 'split') return A.psplit();
    if (k == 'debt')
      return ask('اسم الزبون (للدين)', [['cust', 'اسم الزبون', 'text', '']], o => {
        if (!o.cust) return toast('اكتب اسم الزبون');
        cb({ debt: t, cust: o.cust });
      });
    cb({ [k]: t });
  },
  psplit: () => {
    const t = V.ptot,
      m = $('#m');
    m.innerHTML =
      `<div class=box><h3>فاتورة مقسمة — الإجمالي ${M(t)} ${CUR}</h3><label>كاش<input id=sc type=number step=any inputmode=decimal>` +
      `</label><label>فيزا<input id=sv type=number step=any inputmode=decimal></label><label>CliQ<input id=sk type=number step=any inputmode=decimal>` +
      `</label><p id=sr class=mut>المتبقي: ${M(t)}</p><div class=row><button class=pri id=ok>حفظ</button>` +
      `<button id=no>إلغاء</button></div></div>`;
    m.style.display = 'flex';
    const ins = ['sc', 'sv', 'sk'].map(i => $('#' + i)),
      upd = () => {
        const r = Math.round((t - ins.reduce((a, x) => a + (parseFloat(x.value) || 0), 0)) * CP) / CP;
        $('#sr').textContent = 'المتبقي: ' + M(r);
        $('#sr').className = Math.abs(r) < 0.0005 ? 'ok' : 'mut';
      };
    ins.forEach(x => {
      x.oninput = upd;
      x.onkeydown = ev => {
        if (ev.key == 'Enter') {
          ev.preventDefault();
          $('#ok').click();
        }
        if (ev.key == 'Escape') $('#no').click();
      };
    });
    ins[0].focus();
    $('#no').onclick = () => {
      m.style.display = 'none';
      const f = $('#q');
      if (f) f.focus();
    };
    $('#ok').onclick = () => {
      const o = {
        cash: parseFloat(ins[0].value) || 0,
        visa: parseFloat(ins[1].value) || 0,
        click: parseFloat(ins[2].value) || 0
      };
      if (Object.values(o).some(x => x < 0)) return toast('المبالغ لا تكون سالبة');
      const sm = o.cash + o.visa + o.click;
      if (Math.abs(sm - t) > 0.0005) return toast('المجموع ' + M(sm) + ' — المتبقي ' + M(t - sm));
      m.style.display = 'none';
      V.pcb(o);
    };
  },
  addcust: () =>
    A.cinfo(
      V.cpre || {},
      x => {
        V.cpre = x.cp ? { cp: x.cp, cn: x.cn || '' } : null;
        render(true);
      },
      'تأكيد'
    ),
  cinfo: (o, next, lab) => {
    const m = $('#m'),
      cs = Object.values(D.clients).sort((a, b) => (b.ts || 0) - (a.ts || 0));
    m.innerHTML =
      `<div class=box><h3>بيانات العميل (اختياري)</h3><label>رقم الهاتف<input id=cph type=tel inputmode=tel list=cphl autocomplete=off placeholder="07xxxxxxxx">` +
      `</label><datalist id=cphl>${cs.map(c => `<option value="${e(c.phone)}">${e(c.name)}</option>`).join('')}</datalist>` +
      `<label>اسم العميل<input id=cnm value="${e(o.cust || '')}" autocomplete=off></label><p id=chn class=mut>` +
      `</p><div class=row><button class=pri id=ok>${lab || 'حفظ الفاتورة'}</button><button id=sk>${lab ? 'بدون عميل' : 'تخطي'}</button>` +
      `</div></div>`;
    m.style.display = 'flex';
    const ph = $('#cph'),
      nm = $('#cnm'),
      nt = $('#chn'),
      nrm = v => v.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '');
    ph.oninput = () => {
      const k = nrm(ph.value),
        c = D.clients[k];
      if (c) {
        nm.value = c.name || nm.value;
        const n = Object.values(D.invs).filter(i => i.cp == k).length;
        nt.textContent = 'عميل سابق — ' + n + ' فاتورة';
      } else nt.textContent = '';
    };
    const go = x => {
      m.style.display = 'none';
      next(x);
    };
    $('#ok').onclick = () => {
      const k = nrm(ph.value);
      if (ph.value.trim() && k.length < 5) return toast('رقم الهاتف غير صحيح');
      go(k ? { ...o, cp: k, cn: nm.value.trim(), cust: o.cust || '' } : o);
    };
    $('#sk').onclick = () => go(o);
    m.onkeydown = ev => {
      if (ev.key == 'Enter') {
        ev.preventDefault();
        $('#ok').click();
      }
    };
    ph.focus();
  },
  scan: async () => {
    const m = $('#m');
    V.sc = { on: true, last: '', lt: 0 };
    m.innerHTML =
      `<div class="box wide"><h3>مسح الباركود بالكاميرا</h3><div class=scv><video id=scv playsinline muted autoplay>` +
      `</video><div class=scl></div></div><p class=mut id=scm style="text-align:center;min-height:22px">وجّه الكاميرا نحو الباركود (Code 128)</p>` +
      `<div class=row><button id=scr style="display:none" onclick="V.sc.on=false;A.scan()">إعادة المحاولة</button>` +
      `<button id=scf>📷 التقاط صورة</button><button class=pri id=no>إغلاق</button></div><input id=scfi type=file accept="image/*" capture=environment hidden>` +
      `</div>`;
    m.style.display = 'flex';
    const vid = $('#scv'),
      msg = t => {
        const e = $('#scm');
        if (e) e.textContent = t;
      };
    let st = null,
      tm = null;
    const stop = () => {
      V.sc.on = false;
      clearTimeout(tm);
      if (st) st.getTracks().forEach(t => t.stop());
      m.style.display = 'none';
      const f = $('#q');
      if (f && FINE()) f.focus();
    };
    $('#no').onclick = stop;
    const hit = c => {
      c = String(c).trim();
      const n = Date.now();
      if (!c || (c == V.sc.last && n - V.sc.lt < 2200)) return;
      V.sc.last = c;
      V.sc.lt = n;
      const f =
        Object.entries(D.items).find(
          ([, i]) =>
            String(i.code || '')
              .trim()
              .toLowerCase() == c.toLowerCase()
        ) || Object.entries(D.items).find(([, i]) => String(i.tag || '').trim() == c);
      try {
        window.scBeep && scBeep(!!f);
      } catch (x) {}
      try {
        navigator.vibrate && navigator.vibrate(f ? 60 : [80, 60, 80]);
      } catch (x) {}
      if (f) {
        A.add({ id: f[0] });
        msg('✓ ' + f[1].name + ' — أُضيفت للفاتورة');
      } else msg('الكود غير موجود بالمواد: ' + c);
    };
    $('#scf').onclick = () => $('#scfi').click();
    $('#scfi').onchange = async ev => {
      const fl = ev.target.files[0];
      if (!fl) return;
      msg('جاري قراءة الصورة…');
      if (!window.BarcodeDetector && !window.ZXing) {
        try {
          await scLoadZX();
        } catch (x) {
          return msg('تعذّر تحميل قارئ الباركود (يحتاج إنترنت)');
        }
      }
      try {
        const bm = await createImageBitmap(fl),
          k = Math.min(1, 1800 / Math.max(bm.width, bm.height)),
          cv = document.createElement('canvas');
        cv.width = Math.round(bm.width * k);
        cv.height = Math.round(bm.height * k);
        cv.getContext('2d').drawImage(bm, 0, 0, cv.width, cv.height);
        const c = await scDecode(cv);
        if (c) {
          V.sc.last = '';
          hit(c);
        } else msg('لم أستطع قراءة الكود — قرّب الكاميرا وتأكد من الإضاءة وأعد المحاولة');
      } catch (x) {
        msg('تعذّر قراءة الصورة');
      }
      ev.target.value = '';
    };
    if (!window.BarcodeDetector) {
      try {
        await scLoadZX();
      } catch (x) {
        msg('تعذّر تحميل قارئ الباركود (يحتاج إنترنت) — جرّب زر التقاط صورة');
      }
    }
    const cv = document.createElement('canvas'),
      cx = cv.getContext('2d', { willReadFrequently: true });
    const tick = async () => {
      if (!V.sc.on) return;
      if (vid.videoWidth) {
        cv.width = vid.videoWidth;
        cv.height = vid.videoHeight;
        cx.drawImage(vid, 0, 0);
        const c = await scDecode(cv);
        if (c) hit(c);
      }
      tm = setTimeout(tick, 160);
    };
    let er = '';
    const why = () => {
      let pl = '';
      try {
        if (document.featurePolicy && !document.featurePolicy.allowsFeature('camera'))
          pl = ' — الإطار الذي يعرض البرنامج لا يسمح بالكاميرا';
      } catch (x) {}
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia)
        return 'المتصفح لا يوفّر الكاميرا لهذه الصفحة (يتطلب اتصالاً آمناً HTTPS)' + pl;
      if (er == 'NotAllowedError' || er == 'SecurityError')
        return (
          'الكاميرا مرفوضة (' + er + ')' + pl + '. اسمح للكاميرا من إعدادات المتصفح للموقع ثم اضغط «إعادة المحاولة»'
        );
      if (er == 'NotFoundError' || er == 'OverconstrainedError') return 'لم أجد كاميرا على الجهاز (' + er + ')';
      if (er == 'NotReadableError') return 'الكاميرا مستخدمة من تطبيق آخر — أغلقه وأعد المحاولة';
      return 'تعذّر فتح الكاميرا' + (er ? ' (' + er + ')' : '') + pl;
    };
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      for (const c of [
        { video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } },
        { video: { facingMode: 'environment' } },
        { video: true }
      ]) {
        try {
          st = await navigator.mediaDevices.getUserMedia({ ...c, audio: false });
          break;
        } catch (x) {
          er = (x && x.name) || String(x);
          if (er == 'NotAllowedError' || er == 'SecurityError' || er == 'NotFoundError') break;
        }
      }
    }
    if (st) {
      if (!V.sc.on) {
        st.getTracks().forEach(t => t.stop());
        return;
      }
      try {
        vid.srcObject = st;
        await vid.play();
        tick();
      } catch (x) {
        er = (x && x.name) || 'PlayError';
        st.getTracks().forEach(t => t.stop());
        st = null;
      }
    }
    if (!st) {
      const v = $('.scv');
      if (v) v.style.display = 'none';
      msg(why());
      const r = $('#scr');
      if (r) r.style.display = '';
    }
  },
  commit: o => {
    if (V.pe && V.cart.length) {
      const id = V.pe,
        old = D.invs[id];
      if (!old) {
        V.pe = null;
        return toast('الفاتورة غير موجودة');
      }
      const dd = new Date(old.ts),
        p = x => String(x).padStart(2, '0');
      V.ei = id;
      V.ec = {
        lines: dl().map(l => ({ ...l })),
        pay: { cash: o.cash || 0, visa: o.visa || 0, click: o.click || 0, debt: o.debt || 0 },
        cust: (o.debt > 0 ? o.cust : '') || '',
        ret: !!V.ret,
        d: dd.getFullYear() + '-' + p(dd.getMonth() + 1) + '-' + p(dd.getDate()),
        t: p(dd.getHours()) + ':' + p(dd.getMinutes())
      };
      A.esave();
      if (V.ei) {
        V.ei = null;
        V.ec = null;
        return;
      }
      V.pe = null;
      V.cart = [];
      V.disc = null;
      V.ret = false;
      V.sel = -1;
      render(true);
      return;
    }
    const sh = curShift();
    if (!sh || !V.cart.length) return;
    const t = tot(),
      g = V.ret ? -1 : 1,
      id = uid(),
      p = { cash: o.cash || 0, visa: o.visa || 0, click: o.click || 0, debt: o.debt || 0 };
    const no = V.ret ? retNo() : nextNo(),
      rt = V.ret;
    put('invs', id, {
      no,
      ...(V.ret ? { rs: 1 } : {}),
      g: nextG(),
      ts: Date.now(),
      lines: dl(),
      disc: Math.round((gross() - t) * CP) / CP,
      total: t,
      pay: p,
      cust: p.debt > 0 ? o.cust : '',
      ...(o.cp ? { cp: o.cp, cn: o.cn || '' } : {}),
      ret: V.ret,
      sh: sh[0],
      ...(V.staff ? { st: V.staff.id, sn: V.staff.name } : {})
    });
    if (o.cp) {
      const oc = D.clients[o.cp] || {};
      put('clients', o.cp, { name: o.cn || oc.name || '', phone: o.cp, ts: Date.now() });
    }
    V.cart.forEach(l => {
      const it = D.items[l.id];
      if (it) put('items', l.id, { ...it, qty: (it.qty || 0) - g * l.q });
    });
    if (p.debt > 0) {
      let cid = Object.keys(D.custs).find(k => D.custs[k].name == o.cust) || uid();
      const c = D.custs[cid] || { name: o.cust, bal: 0 };
      put('custs', cid, { ...c, name: o.cust, bal: (c.bal || 0) + g * p.debt });
    }
    V.last = id;
    V.cpre = null;
    V.cart = [];
    V.disc = null;
    V.ret = false;
    V.sel = -1;
    render(true);
    saleDone(no, t, rt);
    const f = $('#q');
    if (f) f.focus();
  },
  refresh: () => {
    const go = () => {
      V.pe = null;
      V.disc = null;
      V.rg = false;
      V.cart = [];
      V.q = '';
      V.sa = false;
      V.si = 0;
      V.cat = '';
      V.sel = -1;
      V.ret = false;
      V.cust = '';
      V.cpre = null;
      V.pt = false;
      V.pcb = null;
      V.pv = null;
      V.inv = null;
      V.ei = null;
      V.ec = null;
      V.tab = 'pos';
      $('#m').style.display = 'none';
      render(true);
      const f = $('#q');
      if (f) f.focus();
      toast('تمت إعادة الضبط — جاهز لفاتورة جديدة');
    };
    go();
  },
  pinv: () => {
    if (!can('edit')) return noPerm();
    if (V.cart.length && !V.pe) return toast('السلة فيها بنود — أتمم البيع أو ضعها بالانتظار أولاً');
    const L = Object.entries(D.invs).sort((a, b) => gk(b[1]) - gk(a[1]));
    if (!L.length) return toast('لا توجد فواتير سابقة');
    const [id, inv] = L[0];
    if (!canEd(inv)) return edOld();
    V.pe = id;
    V.cart = inv.lines.map(l => ({ ...l }));
    V.ret = !!inv.ret;
    V.disc = null;
    V.sel = -1;
    V.tab = 'pos';
    toast('فاتورة سابقة رقم ' + inv.no + ' — عدّل ثم ادفع للحفظ');
    render(true);
  }
});
