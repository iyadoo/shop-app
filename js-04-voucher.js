/* ════════════════════════════════════════════════════════════
   js-04-voucher.js — Gift Voucher وفواتير الرصيد (v374)
   • Gift Voucher: سجل بالمجموعة D.vch {code, amt, cn, cp, from, nt, exp, pay, ts, sh}. بيعها بيدخل الكاش على الصندوق، بس مش مبيعات
     لحد ما تنصرف (boxExp وvG).
   • فاتورة الرصيد = فاتورة مرتجع عادية طريقة إرجاعها «رصيد» (pay.vch) ومعها رقم (vc) واسم الزبون وهاتفه: البضاعة بترجع والكاش ما بينقص.
   • الصرف: فاتورة بيع مدفوعة pay.vch، وvu = [{v: المعرّف, a: المبلغ}].
   المتبقي ما بينحفظ بأي مكان: دايماً = القيمة − مجموع vu بالفواتير (vList)، فإلغاء الفاتورة بيرجّع الرصيد لحاله، وجهازين ما بيكتبوا فوق بعض.
   ════════════════════════════════════════════════════════════ */

const vDig = s => String(s || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
/* كل القسائم والأرصدة: {id, k: 'gv' | 'crd', code, amt, used, bal, uses, cn, cp, ts, …} */
function vList() {
  const U = {},
    L = [],
    add = (id, o) => {
      const uses = U[id] || [],
        used = rnd3(uses.reduce((a, x) => a + x.a, 0));
      L.push({ ...o, id, uses, used, bal: o.void ? 0 : rnd3(o.amt - used) });
    };
  for (const i of Object.values(D.invs))
    if (i.vu && !i.void) for (const x of i.vu) (U[x.v] = U[x.v] || []).push({ no: i.no, ts: i.ts, a: +x.a || 0 });
  for (const [id, v] of Object.entries(D.vch)) add(id, { ...v, k: 'gv' });
  for (const [id, i] of Object.entries(D.invs))
    if (i.vc && !i.void) add(id, { k: 'crd', code: i.vc, no: i.no, amt: pm(i).vch || 0, cn: i.cn, cp: i.cp, ts: i.ts, sn: i.sn });
  return L.sort((a, b) => b.ts - a.ts);
}
const vGet = id => vList().find(v => v.id == id);
const vExp = v => !!v.exp && v.exp < tdy();
/* المستحق للزبائن: الكل، أو لرقم هاتف واحد */
function vDue(cp) {
  return rnd3(vList().reduce((a, v) => a + (v.bal > 0 && !vExp(v) && (cp === undefined || (cp && v.cp == cp)) ? v.bal : 0), 0));
}
/* رقم من 8 خانات، أرقام بس عشان قارئ الباركود يقراه بأي لغة كيبورد */
function vCode() {
  const S = new Set(vList().map(v => v.code));
  for (const i of Object.values(D.items)) S.add(String(i.code || ''));
  let c;
  do c = '7' + String(Math.floor(Math.random() * 1e7)).padStart(7, '0');
  while (S.has(c));
  return c;
}
/* مطابقة البحث: الاسم أو الهاتف أو رقم القسيمة أو رقم فاتورة المرتجع */
const vHit = (v, q) => {
  const t = vDig(q).trim().toLowerCase(),
    d = t.replace(/\D/g, '');
  return (v.cn || '').toLowerCase().includes(t) || (!!d && d == t.replace(/[\s+-]/g, '') && ((v.cp || '').includes(d) || v.code.includes(d))) || (!!d && String(v.no || '') == d);
};

/* ── الصندوق والتقارير ── */
/* كاش/فيزا/CliQ من بيع القسائم على صندوق، ناقص القسائم اللي انلغت ورجع مبلغها منه */
const vSum = (on, off) => {
  const r = { cash: 0, visa: 0, click: 0 };
  for (const v of Object.values(D.vch)) {
    const n = (on(v) ? 1 : 0) - (v.void && off(v) ? 1 : 0);
    if (n && v.pay in r) r[v.pay] = rnd3(r[v.pay] + n * v.amt);
  }
  return r;
};
function vG(id) {
  return vSum(
    v => v.sh == id,
    v => v.vsh == id
  );
}
function vGR(f, t) {
  return vSum(
    v => v.ts >= f && v.ts < t,
    v => v.vt >= f && v.vt < t
  );
}
function vGAny(g) {
  return !!(g.cash || g.visa || g.click);
}
function vGRows(g) {
  return Object.entries(g)
    .map(([k, v]) => (v ? `<div class=kv><span>Gift Voucher — ${PAY[k]}</span><b>${M(v)}</b></div>` : ''))
    .join('');
}
/* المتوقع كاش بالصندوق: المكان الوحيد للمعادلة (شاشة الصندوق، الإغلاق، وتعديل فاتورة على صندوق مغلق) */
function boxExp(id, oa, cash) {
  return rnd3(oa + cash - bxE(id) + vG(id).cash);
}

/* ── الشاشتين: gv = Gift Voucher، crd = رصيد ── */
const vDay = s => s.split('-').reverse().join('/');
function vRows(k) {
  const q = (V.vq || '').trim(),
    L = vList().filter(v => v.k == k && (q ? vHit(v, q) : v.bal > 0));
  return (
    L.slice(0, 200)
      .map(v => {
        const st = v.void ? 'ملغاة' : v.bal <= 0 ? 'مستخدم بالكامل' : vExp(v) ? 'منتهي الصلاحية' : '';
        return (
          `<div class="vrw${st ? ' off' : ''}"><div class=vin><b>${e(v.cn || '')}</b>${v.cp ? ` <span dir=ltr>${e(v.cp)}</span>` : ''}` +
          `<small>${fd(v.ts)} · <span dir=ltr>${e(v.code)}</span>${v.no ? ' · مرتجع #' + e(v.no) : ''}${v.exp ? ' · صالح حتى ' + vDay(v.exp) : ''}${v.nt ? ' · ' + e(v.nt) : ''}</small>` +
          v.uses.map(u => `<small>استُخدم ${M(u.a)} في فاتورة #${e(u.no)} · ${fd(u.ts)}</small>`).join('') +
          `</div><div class=vam><b class="${v.bal > 0 ? 'ok' : v.bal < 0 ? 'bad' : ''}">${M(v.bal)}</b><small>${st || 'من أصل ' + M(v.amt)}</small></div>` +
          `<div class=vbt><button data-a=vprt data-id="${e(v.id)}">طباعة</button>${k == 'gv' && !v.void && !v.used ? `<button class=bad data-a=vdel data-id="${e(v.id)}">إلغاء</button>` : ''}</div></div>`
        );
      })
      .join('') || `<p class=mut>${q ? 'لا توجد نتائج' : 'لا يوجد رصيد متاح'}</p>`
  );
}
function vPage(k) {
  const L = vList().filter(v => v.k == k && v.bal > 0 && !vExp(v));
  return (
    `<div class=card><div class=vhd><h3>${k == 'gv' ? 'Gift Voucher' : 'رصيد الزبائن'}</h3>` +
    `<button class=pri data-a=${k == 'gv' ? 'vnew' : 'crnew'}>${k == 'gv' ? '＋ إصدار Gift Voucher' : '＋ فاتورة رصيد'}</button></div>` +
    `<div class=sb><span class=sbi>${snIc('find', 22)}</span><input id=vq placeholder="ابحث باسم الزبون أو رقم هاتفه أو رقم القسيمة" value="${e(V.vq || '')}" autocomplete=off>` +
    `<button class=sbx data-a=clrsb data-for=vq title="مسح البحث" tabindex=-1>×</button></div>` +
    `<div class=tot><span>المتاح للزبائن (${L.length})</span><b>${M(L.reduce((a, v) => a + v.bal, 0))}</b></div><div id=vql>${vRows(k)}</div></div>`
  );
}
const gv = () => vPage('gv'),
  crd = () => vPage('crd');

/* ── النوافذ ── */
/* اسم الزبون ورقمه (إجباري) قبل إصدار فاتورة الرصيد */
function vCust(t, cb) {
  const c0 = V.cpre || {};
  ask(
    'فاتورة رصيد — ' + M(t),
    [
      ['cp', 'رقم الهاتف', 'tel', c0.cp || ''],
      ['cn', 'اسم الزبون', 'text', c0.cn || '']
    ],
    o => cb({ vch: t, cp: vDig(o.cp).replace(/\D/g, ''), cn: o.cn }),
    o => (vDig(o.cp).replace(/\D/g, '').length < 7 ? 'اكتب رقم هاتف الزبون' : !o.cn ? 'اكتب اسم الزبون' : '')
  );
  const p = $('#m [data-k=cp]'),
    n = $('#m [data-k=cn]');
  /* زبون معروف: الاسم بيتعبّى من رقمه */
  p.oninput = () => {
    const c = D.clients[vDig(p.value).replace(/\D/g, '')];
    if (c && c.name) n.value = c.name;
  };
}
/* الدفع من رصيد أو قسيمة: بحث، اختيار (ممكن أكثر من واحد)، والباقي كاش أو فيزا أو CliQ */
function vPick(t, cb) {
  const m = $('#m'),
    S = new Set();
  let rk = 'cash';
  m.innerHTML =
    `<div class="box vpk"><h3>الدفع من رصيد أو قسيمة — ${M(t)}</h3><input id=vpq autocomplete=off placeholder="ابحث باسم الزبون أو رقم هاتفه أو رقم القسيمة" value="${e((V.cpre || {}).cp || '')}">` +
    `<div id=vpl></div><div id=vps></div><div class=row><button class=pri id=ok>تأكيد الدفع</button><button id=no>إلغاء</button></div></div>`;
  m.style.display = 'flex';
  const q = $('#vpq'),
    OK = () => vList().filter(v => v.bal > 0 && !vExp(v)),
    /* توزيع الإجمالي على المختار بالترتيب */
    plan = () => {
      const A0 = OK(),
        vu = [];
      let r = t;
      for (const id of S) {
        const v = A0.find(x => x.id == id),
          a = v ? rnd3(Math.min(v.bal, r)) : 0;
        if (a > 0) vu.push({ v: id, a });
        r = rnd3(r - a);
      }
      return { vu, r, v0: A0.find(x => vu[0] && x.id == vu[0].v) };
    },
    draw = () => {
      const x = q.value.trim(),
        L = OK()
          .filter(v => S.has(v.id) || (x && vHit(v, x)))
          .slice(0, 30),
        p = plan();
      $('#vpl').innerHTML =
        L.map(
          v =>
            `<button class="vpi${S.has(v.id) ? ' on' : ''}" data-v="${e(v.id)}" aria-pressed=${S.has(v.id)}><span><b>${e(v.cn || '')}</b> <span dir=ltr>${e(v.cp || '')}</span><small>${v.k == 'gv' ? 'Gift Voucher' : 'فاتورة رصيد'} · <span dir=ltr>${e(v.code)}</span></small></span><b>${M(v.bal)}</b></button>`
        ).join('') || (x ? '<p class=mut>لا يوجد رصيد متاح بهذا الاسم أو الرقم</p>' : '');
      $('#vps').innerHTML = S.size
        ? `<div class=kv><span>من الرصيد</span><b>${M(rnd3(t - p.r))}</b></div>` +
          (p.r > 0
            ? `<div class=kv><span>الباقي على الزبون</span><b>${M(p.r)}</b></div><div class=vrk>${['cash', 'visa', 'click'].map(k => `<button data-rk=${k} class="${rk == k ? 'on' : ''}" aria-pressed=${rk == k}>${PAY[k]}</button>`).join('')}</div>`
            : '')
        : '';
    },
    close = () => {
      m.style.display = 'none';
      const f = $('#q');
      if (f) f.focus();
    };
  q.oninput = draw;
  m.querySelector('.box').onclick = ev => {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.dataset.v) S.has(b.dataset.v) ? S.delete(b.dataset.v) : S.add(b.dataset.v);
    else if (b.dataset.rk) rk = b.dataset.rk;
    else return;
    draw();
  };
  m.querySelector('.box').onkeydown = ev => {
    if (ev.key == 'Escape') return close();
    if (ev.key != 'Enter' || ev.target != q) return;
    ev.preventDefault();
    /* Enter أو مسحة باركود القسيمة: إذا النتيجة وحدة بتنختار */
    const x = vDig(q.value).trim(),
      L = OK().filter(v => x && vHit(v, x)),
      v = L.find(z => z.code == x) || (L.length == 1 && L[0]);
    if (!v) return toast(L.length ? 'اختر الزبون من القائمة' : 'لا يوجد رصيد متاح بهذا الاسم أو الرقم');
    S.add(v.id);
    draw();
  };
  $('#no').onclick = close;
  $('#ok').onclick = () => {
    const p = plan();
    if (!p.vu.length) return toast('اختر الرصيد أو القسيمة أولاً');
    m.style.display = 'none';
    const c = p.v0 && p.v0.k == 'crd' && p.v0.cp ? { cp: p.v0.cp, cn: p.v0.cn || '' } : {};
    cb({ vch: rnd3(t - p.r), vu: p.vu, ...(p.r > 0 ? { [rk]: p.r } : {}), ...c });
  };
  draw();
  q.focus();
}

/* ── الطباعة ── */
const vcCust = (o, R) =>
  o.vc
    ? `<tr><td style="padding-top:3px">Customer: <b dir=auto>${e(o.cn || '')}</b></td><td style="${R};padding-top:3px">${e(o.cp || '')}</td></tr>`
    : '';
/* المتبقي من كل رصيد بعد الفاتورة */
const vcLeft = (o, R) =>
  (o.vu || [])
    .map(x => vGet(x.v))
    .filter(Boolean)
    .map(v => `<tr><td style="padding:3px 0">Remaining credit ${e(v.code)}</td><td style="${R}">${Mn(Math.max(0, v.bal))}</td></tr>`)
    .join('');
const vcBar = o =>
  o.vc ? `${bar128(o.vc)}<div style="text-align:center;font-size:13px;font-weight:bold;letter-spacing:2px;margin-top:-6px">${e(o.vc)}</div>` : '';
function gvHtml(v) {
  const co = UI().co || '',
    ln = '<div style="border-top:1.5px solid #000;margin:8px 0"></div>',
    row = (l, x) => (x ? `<tr><td style="padding:3px 0;width:34%">${l}</td><td dir=auto style="text-align:right;font-weight:bold">${x}</td></tr>` : '');
  return (
    `<div style="font-family:Arial,Tahoma,sans-serif;direction:ltr;text-align:left;font-size:13px;color:#000;padding:4px 2px">` +
    `${co ? `<div style="text-align:center;font-size:${co.length > 14 ? 22 : 32}px;font-weight:bold;letter-spacing:1px;line-height:1.15">${e(co)}</div>` : ''}` +
    `<div style="text-align:center;font-size:20px;font-weight:bold;letter-spacing:2px;margin-top:6px">GIFT VOUCHER</div>` +
    `<div style="border:2.5px solid #000;border-radius:10px;text-align:center;font-size:30px;font-weight:bold;padding:10px 4px;margin:10px 0">${M(v.amt)}</div>` +
    `<table style="width:100%;border-collapse:collapse;font-size:13px">${row('To', e(v.cn))}${row('Phone', e(v.cp))}${row('From', e(v.from))}${row('Date', rcDate(v.ts))}${row('Valid until', v.exp && vDay(v.exp))}${row('Note', e(v.nt))}` +
    `${v.used ? row('Remaining', M(Math.max(0, v.bal))) : ''}</table>${vcBar({ vc: v.code })}${ln}` +
    `<div style="text-align:center;margin-top:4px;font-size:15px;font-weight:bold;letter-spacing:1px">0775785896</div>` +
    `<div style="text-align:center;margin-top:4px;font-size:13px;font-weight:bold;letter-spacing:2px">Tabarbour</div></div>`
  );
}
async function printGv(id) {
  const v = vGet(id);
  if (!v) return;
  const h = gvHtml(v);
  if (window.LOCAL)
    try {
      return await dlSave({
        filename: 'gift-voucher-' + v.code + '.html',
        data: new Blob(
          ['<!DOCTYPE html><html dir=rtl lang=ar><meta charset=utf-8><title>GIFT VOUCHER</title><body style="max-width:80mm;margin:auto" onload="print()">' + h + '</body></html>'],
          { type: 'text/html' }
        )
      });
    } catch (x) {
      return toast('لم يتم الحفظ');
    }
  $('#rc').innerHTML = h;
  I18N.now();
  winPrint();
}

/* ── الأوامر (أزرار data-a=…) ── */
Object.assign(A, {
  vnew: () => {
    if (!curShift()) return toast('افتح الصندوق أولاً');
    ask(
      'إصدار Gift Voucher',
      [
        ['amt', 'القيمة (' + CUR + ')', 'number', ''],
        ['cn', 'اسم المستفيد', 'text', ''],
        ['cp', 'رقم هاتف المستفيد', 'tel', ''],
        ['from', 'من (اسم صاحب الهدية — اختياري)', 'text', ''],
        ['pay', 'طريقة الدفع', 'sel', 'cash', ['cash', 'visa', 'click'].map(k => [k, PAY[k]]), null],
        ['exp', 'صالح حتى (اختياري)', 'date', ''],
        ['nt', 'ملاحظة (اختياري)', 'text', '']
      ],
      o => {
        const sh = curShift();
        if (!sh) return toast('افتح الصندوق أولاً');
        const id = uid(),
          cp = vDig(o.cp).replace(/\D/g, '');
        put('vch', id, {
          code: vCode(),
          amt: rnd3(o.amt),
          cn: o.cn,
          cp,
          ...(o.from ? { from: o.from } : {}),
          ...(o.nt ? { nt: o.nt } : {}),
          ...(o.exp ? { exp: o.exp } : {}),
          pay: o.pay,
          ts: Date.now(),
          sh: sh[0],
          ...(V.staff ? { st: V.staff.id, sn: V.staff.name } : {})
        });
        V.vq = '';
        render(true);
        toast('تم إصدار Gift Voucher بقيمة ' + M(o.amt));
        /* زي الفاتورة: بتوصل قاعدة البيانات أول وبعدها الطباعة */
        window.SBR ? sbSent(3000).then(() => printGv(id)) : printGv(id);
      },
      o =>
        !(o.amt > 0)
          ? 'اكتب قيمة القسيمة'
          : !o.cn
            ? 'اكتب اسم المستفيد'
            : vDig(o.cp).replace(/\D/g, '').length < 7
              ? 'اكتب رقم هاتف المستفيد'
              : o.exp && o.exp < tdy()
                ? 'تاريخ الصلاحية مضى'
                : ''
    );
  },
  vprt: d => {
    const i = D.invs[d.id];
    i ? printInv(i) : printGv(d.id);
  },
  vdel: d => {
    const v = vGet(d.id);
    if (!v || v.k != 'gv' || v.void || v.used) return;
    if (!curShift()) return toast('افتح الصندوق أولاً');
    mgrThen('إلغاء Gift Voucher', () =>
      sure('إلغاء Gift Voucher', `ستُلغى قسيمة ${v.cn} بقيمة ${M(v.amt)}، ويُرجع المبلغ (${PAY[v.pay]}) من الصندوق الحالي.`, 'نعم، إلغاء القسيمة', () => {
        const sh = curShift(),
          x = vGet(d.id);
        if (!sh || !x || x.used || x.void) return;
        put('vch', d.id, { ...D.vch[d.id], void: 1, vt: Date.now(), vsh: sh[0], vby: V.staff ? V.staff.name : '' });
        toast('تم إلغاء القسيمة');
        render(true);
      })
    );
  },
  /* فاتورة رصيد جديدة: شاشة البيع بوضع المرتجع، والدفع بيطلب اسم الزبون ورقمه وبيطبع فاتورة الرصيد */
  crnew: () => {
    if (!can('ret')) return noPerm();
    if (!curShift()) return toast('افتح الصندوق أولاً');
    if (V.cart.length && !(V.ret && V.cr)) return toast('السلة فيها بنود — أتمم البيع أو ضعها بالانتظار أولاً');
    V.pe = null;
    V.ret = V.cr = true;
    A.tab({ id: 'pos' });
    toast('أضف المواد المرتجعة ثم اضغط «إصدار فاتورة رصيد»');
  }
});
