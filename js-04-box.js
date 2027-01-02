/* ════════════════════════════════════════════════════════════
   js-04-box.js — شاشة الصندوق
   فتح وإغلاق الصندوق، ملخص الإغلاق وطباعته، وأزرار النسخ الاحتياطي اللي على الشاشة.
   ════════════════════════════════════════════════════════════ */

/* ── شاشة الصندوق ── */
function box() {
  const cur = curShift();
  let h = '';
  if (cur) {
    const [id, s] = cur,
      t = shiftTot(id);
    h +=
      `<div class=card><h3>الصندوق مفتوح منذ ${fd(s.open)}</h3><div class=kv><span>الافتتاحي</span>` +
      `<b>${M(s.oa)}</b></div>${Object.entries(PAY)
        .map(([k, v]) => (k == 'vch' && !t.vch ? '' : `<div class=kv><span>${v}</span><b>${M(t[k])}</b></div>`))
        .join(
          ''
        )}${vGRows(vG(id))}${bxE(id) ? `<div class=kv><span>مصاريف من الصندوق</span><b class=bad>-${M(bxE(id))}</b></div>` : ''}` +
      `<div class=kv><span>المتوقع كاش بالصندوق</span><b>${M(boxExp(id, s.oa, t.cash))}</b></div><button data-a=bxexp style="margin:8px 0 10px">＋ مصروف من الصندوق</button>` +
      `<br><button class=pri data-a=close>إغلاق الصندوق</button></div>`;
  } else h += '<div class=card><p>الصندوق مغلق</p><button class=pri data-a=open>فتح صندوق</button></div>';
  if (window.LOCAL)
    h +=
      '<div class=card><h3>النسخ الاحتياطي</h3><p class=mut>عند كل إغلاق صندوق تُحفظ نسخة تلقائياً بملفات Excel داخل مجلد البرنامج (Data\\Backup\\Closings).</p>' +
      '<button data-a=bkp>نسخة احتياطية الآن</button></div>';
  else
    h +=
      '<div class=card><h3>النسخ الاحتياطي على الكمبيوتر</h3><p class=mut>بعد أي عملية (بيع، مرتجع، ' +
      'مشتريات، أي تعديل) تُحفظ نسخة كاملة تلقائياً في مجلد Auto، ومع كل إغلاق صندوق تُحفظ نسخة الإغلاق وتقرير Excel. هذه إضافة إلى النسخة السحابية.</p>' +
      '<p>المجلد: <b>' +
      (window.BK && BK.name ? e(BK.name) : 'لم يتم اختياره بعد') +
      '</b>' +
      (window.BK && BK.last ? ' — آخر نسخة تلقائية: ' + fd(BK.last) : '') +
      (window.BK && BK.need ? ' <b class=bad>(النسخ التلقائي بحاجة إلى تفعيل)</b>' : '') +
      '</p><div class=btns><button data-a=bkdir>اختيار المجلد</button>' +
      (window.BK && BK.need && BK.name ? '<button class=pri data-a=bkon>تفعيل النسخ التلقائي</button>' : '') +
      '<button data-a=bkp>نسخة احتياطية الآن</button></div></div>';
  return (
    h +
    `<div class=card><h3>الإغلاقات السابقة</h3>${
      Object.entries(D.shifts)
        .filter(([, s]) => s.close)
        .sort((a, b) => b[1].close - a[1].close)
        .slice(0, 30)
        .map(
          ([id, s], i) =>
            `<div class=kv><span>${fd(s.open)} ← ${fd(s.close)}<br><small>المبيعات ${M(closeSum(id, s).total)}</small>` +
            `</span><span>${!i && !cur ? `<button data-a=reopen data-id=${id}>إعادة فتح</button> ` : ''}<button data-a=cprt data-id=${id}>طباعة</button> <button data-a=cfile data-id=${id}>ملف</button>` +
            `</span></div>`
        )
        .join('') || '<p class=mut>لا يوجد</p>'
    }</div>`
  );
}

/* ── إغلاق الصندوق ── */
const peName = i => {
  const p = pm(i),
    k = Object.keys(p).filter(x => p[x] > 0),
    N0 = { cash: 'Cash', visa: 'Visa', click: 'CliQ', debt: 'Debt', vch: 'Credit' };
  return k.length > 1 ? 'Split' : k.length == 1 ? N0[k[0]] : 'Cash';
};
function shiftDet(id) {
  const L = Object.values(D.invs)
      .filter(i => i.sh == id)
      .sort((a, b) => a.ts - b.ts),
    S = { n: 0, t: 0 },
    R = { n: 0, t: 0 };
  const list = L.map(i => {
    const o = i.ret ? R : S;
    /* v355: الملغاة بتضل بالقائمة بس ما بتنعدّ فاتورة بيع */
    if (!i.void) o.n++;
    o.t += i.total;
    return { no: i.no, ts: i.ts, ret: !!i.ret, pay: i.void ? 'Void' : peName(i), total: i.total };
  });
  return { sn: S.n, st: S.t, rn: R.n, rt: R.t, list };
}

const closeSum = (id, s) =>
  s.sum ||
  (t => ({
    cash: t.cash,
    visa: t.visa,
    click: t.click,
    debt: t.debt,
    ...(t.vch ? { vch: t.vch } : {}),
    total: t.cash + t.visa + t.click + t.debt + t.vch,
    n: t.n
  }))(shiftTot(id));
const closeHtml = (s, id) => {
  const u = closeSum(id, s),
    c = 'font-family:Arial,Tahoma,sans-serif;direction:ltr;text-align:left;font-size:13px;color:#000;padding:4px',
    ln = '<div style="border-top:1px solid #000;margin:8px 0"></div>',
    th = '<div style="border-top:2px solid #000;margin:8px 0"></div>',
    R = 'text-align:right;white-space:nowrap',
    tb = '<table style="width:100%;border-collapse:collapse;font-size:14px">',
    row = (l, v) => `<tr><td style="padding:3px 0">${l}</td><td style="${R}">${v}</td></tr>`,
    /* v374: الرصيد والقسائم المستعملة جزء من المبيعات (والمرتجع برصيد بينطرح منها)، وقسائم الهدايا المباعة لحالها */
    G = s.gv || { cash: 0, visa: 0, click: 0 },
    tot = (u.cash || 0) + (u.visa || 0) + (u.click || 0) + (u.vch || 0);
  return (
    /* v293: اسم الشركة من الإعدادات (كان مكتوب GRAND ثابت) — وإذا مش مكتوب ما بيطلع */
    `<div style="${c}">${UI().co ? `<div style="text-align:center;font-size:34px;font-weight:bold;line-height:1.1">${e(UI().co)}</div>` : ''}` +
    `<div style="text-align:center;font-size:15px;font-weight:bold;margin-top:2px">SHIFT CLOSING</div>${ln}
${tb}` +
    `${row('Opened', rcDate(s.open))}${row('Closed', rcDate(s.close))}</table>${ln}
${tb}<tr style="font-weight:bold">` +
    `<td>Payment</td><td style="${R}">Sales</td></tr></table>${ln}
${tb}${row('Cash', Mn(u.cash))}</table>${ln}` +
    `${tb}${row('Visa', Mn(u.visa))}</table>${ln}${tb}${row('CliQ', Mn(u.click))}</table>${u.vch ? `${ln}${tb}${row('Store credit / voucher', Mn(u.vch))}</table>` : ''}${th}
${tb}<tr style="font-weight:bold;font-size:16px">` +
    `<td>Total</td><td style="${R}">${M(tot)}</td></tr></table>${ln}${G.cash || G.visa || G.click ? `${tb}${[['Cash', G.cash], ['Visa', G.visa], ['CliQ', G.click]].map(([l, v]) => (v ? row('Gift vouchers - ' + l, Mn(v)) : '')).join('')}</table>${ln}` : ''}${s.bxe || G.cash ? `${tb}${s.bxe ? row('Cash expenses', '-' + Mn(s.bxe)) : ''}${row('Expected cash', Mn(s.exp))}</table>${ln}` : ''}` +
    /* v313: الكاش المعدود والفرق على الورقة المطبوعة (كانوا بينحفظوا بس ما بينطبعوا) */
    (s.cnt != null && s.exp != null
      ? `${tb}${s.bxe || G.cash ? '' : row('Expected cash', Mn(s.exp))}${row('Counted cash', Mn(s.cnt))}` +
        `${row('Difference', (s.cnt - s.exp > 0.0005 ? '+' : '') + Mn(Math.round((s.cnt - s.exp) * 1000) / 1000))}</table>${ln}`
      : '') +
    `</div>`
  );
};
function printClosing(s, id) {
  if (window.LOCAL) return saveClose(s, id);
  $('#rc').innerHTML = closeHtml(s, id);
  I18N.now();
  try {
    winPrint();
  } catch (x) {
    saveClose(s, id);
  }
}
async function saveClose(s, id) {
  try {
    await dlSave({
      filename: 'closing-' + s.close + '.html',
      data: new Blob(
        [
          '<!DOCTYPE html><html dir=rtl lang=ar><meta charset=utf-8><title>SHIFT CLOSING</title><body ' +
            'style="max-width:80mm;margin:auto" onload="print()">' +
            I18N.html(closeHtml(s, id)) +
            '</body></html>'
        ],
        { type: 'text/html' }
      )
    });
  } catch (x) {
    toast('لم يتم الحفظ');
  }
}

/* ── الأوامر (أزرار data-a=…) ── */
Object.assign(A, {
  openForce: () => {
    const m = $('#m');
    V.fo = true;
    m.innerHTML =
      '<div class=box><h3>فتح الصندوق — إجباري</h3><p class=mut>لا يمكن البدء بالبيع قبل فتح الصندوق. أدخل المبلغ الافتتاحي (الكاش الموجود بالصندوق).</p>' +
      '<label style="display:block;font-size:13px;color:var(--mut)">المبلغ الافتتاحي (' + CUR + ')<input id=foa type=number step=any inputmode=decimal value=0>' +
      '</label><div class=row><button class=pri id=ok>فتح الصندوق وبدء البيع</button><button id=no>رجوع للرئيسية</button>' +
      '</div></div>';
    m.style.display = 'flex';
    const i = $('#foa');
    i.focus();
    i.select();
    i.onkeydown = ev => {
      if (ev.key == 'Enter') {
        ev.preventDefault(); /* v373: نفس الكبسة ما بتوصل لزر النافذة اللي بعدها (تأكيد الإغلاق) */
        $('#ok').click();
      }
    };
    $('#no').onclick = () => {
      V.fo = false;
      m.style.display = 'none';
      V.tab = 'home';
      render(true);
    };
    $('#ok').onclick = () => {
      const v = parseFloat(i.value);
      if (isNaN(v) || v < 0) {
        toast('أدخل مبلغاً صحيحاً (يمكن أن يكون 0)');
        return;
      }
      V.fo = false;
      m.style.display = 'none';
      put('shifts', uid(), { open: Date.now(), oa: v });
      toast('تم فتح الصندوق');
    };
  },
  open: () =>
    ask('فتح صندوق', [['a', 'المبلغ الافتتاحي', 'number', 0]], o => {
      put('shifts', uid(), { open: Date.now(), oa: o.a });
      toast('تم فتح الصندوق');
    }),
  close: () => {
    const c = curShift();
    if (!c) return;
    const [id, s] = c,
      u = closeSum(id, {}),
      g = vG(id),
      dd = shiftDet(id),
      m = $('#m'),
      kv = (l, v) => `<div class=kv><span>${l}</span><b>${v}</b></div>`;
    m.innerHTML =
      `<div class="box wide"><h3>ملخص حركة الصندوق</h3>${kv('وقت الفتح', fd(s.open))}${kv('وقت الإغلاق', fd(Date.now()))}${kv('المبلغ الافتتاحي', M(s.oa))}` +
      `<hr style="border:0;border-top:1px solid var(--bd)">${kv('مبيعات الكاش', M(u.cash))}${kv('مبيعات الفيزا', M(u.visa))}${kv('مبيعات CliQ', M(u.click))}` +
      `${u.debt ? kv('مبيعات الدين', M(u.debt)) : ''}${u.vch ? kv('رصيد / قسيمة', M(u.vch)) : ''}<div class=tot><span>مجموع المبيعات</span><b>${M(u.total)}` +
      `</b></div>${vGRows(g)}${bxE(id) ? kv('مصاريف من الصندوق', '-' + M(bxE(id))) : ''}${kv('الكاش المتوقع بالصندوق', M(boxExp(id, s.oa, u.cash)))}<h4 style="margin:12px 0 4px">تفاصيل حركة البيع والمرتجع</h4>` +
      `<div class=kv><span>فواتير البيع (${dd.sn})</span><b>${M(dd.st)}</b></div><div class=kv><span>فواتير المرتجع (${dd.rn})</span>` +
      `<b class=bad>${dd.rn ? '-' : ''}${M(dd.rt)}</b></div><label style="display:block;margin-top:8px;font-size:13px;color:var(--mut)">الكاش الفعلي الموجود بالصندوق بعد العدّ (${CUR}) — إجباري<input id=cnt type=number step=any inputmode=decimal placeholder="0.000">` +
      `</label><div class=kv id=dif><span>الفرق عن المتوقع</span><b>—</b></div><div class=row><button class=pri id=ok>إغلاق الصندوق</button>` +
      `<button id=no>رجوع</button></div></div>`;
    m.style.display = 'flex';
    const ex = boxExp(id, s.oa, u.cash),
      ci = $('#cnt'),
      /* v299: ما في مبيعات كاش (كله فيزا/CliQ) ← الخانة بتتعبّى لحالها بالمتوقع (عادةً 0) وبتقدر تغلق مباشرة، وفاضية = المتوقع */
      nc = Math.abs(u.cash) < 1e-9 && Math.abs(g.cash) < 1e-9;
    if (nc) {
      ci.value = String(Math.max(0, Math.round(ex * CP) / CP));
      ci.insertAdjacentHTML('afterend', '<small class=mut style="display:block;margin-top:4px">لا توجد مبيعات كاش في هذه الوردية — يمكنك إغلاق الصندوق مباشرة</small>');
    }
    ci.focus();
    ci.select();
    ci.oninput = () => {
      const v = parseFloat(ci.value),
        d = $('#dif b');
      if (isNaN(v)) {
        d.textContent = '—';
        d.className = '';
        return;
      }
      const df = Math.round((v - ex) * CP) / CP;
      d.textContent = (df > 0 ? '+' : '') + M(df);
      d.className = df < 0 ? 'bad' : df > 0 ? 'ok' : '';
    };
    ci.onkeydown = ev => {
      if (ev.key == 'Enter') {
        ev.preventDefault(); /* v373: نفس الكبسة ما بتوصل لزر النافذة اللي بعدها (تأكيد الإغلاق) */
        $('#ok').click();
      }
    };
    if (nc) ci.oninput();
    $('#no').onclick = () => (m.style.display = 'none');
    $('#ok').onclick = () => {
      const em = !ci.value.trim(),
        v = nc && em ? Math.max(0, ex) : parseFloat(ci.value);
      if (isNaN(v) || v < 0) {
        toast('أدخل قيمة الكاش الفعلي بالصندوق');
        ci.focus();
        return;
      }
      /* v349: الكاش المعدود فاضي أو صفر ← تأكيد قبل الإغلاق (إياد سكّر الصندوق بالغلط وهو لسا شغّال) */
      if (em || !v)
        return sure(
          'تأكيد إغلاق الصندوق',
          (em ? 'لم تُدخل قيمة الكاش المعدود بالصندوق.' : 'قيمة الكاش المعدود بالصندوق صفر.') + ' هل تريد إغلاق الصندوق الآن؟',
          'نعم، إغلاق الصندوق',
          () => {
            V.cnt = v;
            A.doclose();
          }
        );
      V.cnt = v;
      m.style.display = 'none';
      A.doclose();
    };
  },
  bkp: () => backupClose(null, null),
  bkdir: async () => {
    if (await BK.pick()) render(true);
  },
  bkon: async () => {
    if (await BK.perm(true)) {
      await BK.auto();
      toast('تم تفعيل النسخ التلقائي ✓');
      render(true);
    } else toast('لم يُمنح الإذن');
  },
  doclose: () => {
    const c = curShift();
    if (!c) return;
    const [id, s] = c,
      u = closeSum(id, {}),
      ns = {
        ...s,
        close: Date.now(),
        sum: u,
        exp: boxExp(id, s.oa, u.cash),
        ...(vGAny(vG(id)) ? { gv: vG(id) } : {}),
        bxe: bxE(id),
        det: shiftDet(id),
        cnt: V.cnt == null ? null : V.cnt
      };
    V.cnt = null;
    V.tab = 'home';
    put('shifts', id, ns);
    toast('تم إغلاق الصندوق — إذا لم تظهر نافذة الطباعة استخدم زر "ملف" من الإغلاقات السابقة');
    /* v372: الإغلاق بيوصل قاعدة البيانات أول، وبعدها الطباعة (نافذتها بتوقّف البرنامج) والنسخ الاحتياطية */
    const go = ok => {
      if (ok != null) toast(ok ? 'تم إغلاق الصندوق ✓ ووصل إلى قاعدة البيانات' : 'تم إغلاق الصندوق على الجهاز — يُرفع تلقائياً عند عودة الاتصال');
      printClosing(ns, id);
      backupClose(id, ns);
      cloudBackup('إغلاق صندوق');
    };
    window.SBR ? sbSent(4000).then(go) : go(null);
  },
  /* v349: إعادة فتح آخر صندوق انسكّر بالغلط (بس إذا ما في صندوق مفتوح): بيرجع زي ما كان قبل الإغلاق، وفواتيره بتضل عليه */
  reopen: d => {
    const s = D.shifts[d.id];
    if (!s || !s.close || curShift()) return;
    mgrThen('إعادة فتح الصندوق', () =>
      sure('إعادة فتح الصندوق', `سيُعاد فتح الصندوق الذي أُغلق ${fd(s.close)} وتكمل البيع عليه.`, 'إعادة فتح الصندوق', () => {
        const ns = { ...s };
        ['close', 'sum', 'exp', 'bxe', 'gv', 'det', 'cnt'].forEach(k => delete ns[k]);
        put('shifts', d.id, ns);
        toast('تم إعادة فتح الصندوق');
      })
    );
  },
  cprt: d => {
    const x = D.shifts[d.id];
    if (x) printClosing(x, d.id);
  },
  cfile: d => {
    const x = D.shifts[d.id];
    if (x) saveClose(x, d.id);
  }
});
