/* ===== كتلة 19 ===== */
/* v191: شريط الفواتير + شاشة الفاتورة (عرض وتعديل وإنشاء) للمبيعات والمرتجعات والمشتريات */
(function () {
  const KN = { sal: 'فاتورة مبيعات', ret: 'مرتجع مبيعات', pur: 'فاتورة مشتريات' };
  const PAYN = { cash: 'نقداً', visa: 'فيزا', click: 'CliQ', debt: 'دين (آجل)', vch: 'رصيد / قسيمة', split: 'مقسّم (أكثر من طريقة)' };
  const p2 = x => String(x).padStart(2, '0'),
    dk = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()),
    tk = d => p2(d.getHours()) + ':' + p2(d.getMinutes());
  const r3 = x => Math.round((+x || 0) * 1000) / 1000;
  function list(k) {
    if (k == 'pur')
      return Object.entries(D.purchases).sort((a, b) => a[1].ts - b[1].ts || (+a[1].no || 0) - (+b[1].no || 0));
    return Object.entries(D.invs)
      .filter(([, i]) => (k == 'ret' ? !!i.ret : !i.ret))
      .sort((a, b) => gk(a[1]) - gk(b[1]));
  }
  function load(k, id) {
    const F = { k, id: id || null, nt: '', dirty: false, q: '', disc: 0, extra: 0, lock: false };
    const now = new Date();
    const r = id ? (k == 'pur' ? D.purchases[id] : D.invs[id]) : null;
    if (r) {
      const d = new Date(r.ts);
      F.d = dk(d);
      F.t = tk(d);
      F.nt = r.nt || '';
      F.no = r.no;
      F.ono = r.ono;
      F.disc = +r.disc || 0;
      if (k == 'pur') {
        F.cust = r.sup || '';
        F.pay = 'cash';
        const L = [];
        (r.lines || []).forEach(l => {
          if (!l.id || !D.items[l.id]) {
            F.extra++;
            return;
          }
          const x = L.find(y => y.id == l.id);
          if (x) {
            x.p = (x.p * x.q + l.p * l.q) / (x.q + l.q || 1);
            x.q += l.q;
          } else L.push({ id: l.id, tg: l.tg, n: l.n, q: +l.q, p: +l.p });
        });
        F.lines = L;
      } else {
        F.lines = (r.lines || []).map(l => ({ ...l }));
        const pp = pm(r),
          ks = Object.keys(pp).filter(x => pp[x]);
        F.pay = ks.length == 1 ? ks[0] : ks.length ? 'split' : 'cash';
        F.sp = { cash: +pp.cash || 0, visa: +pp.visa || 0, click: +pp.click || 0, debt: +pp.debt || 0, ...(pp.vch ? { vch: +pp.vch } : {}) };
        F.cust = r.cust || r.cn || '';
        F.lock = !canEd(r);
        F.why = F.lock ? (pp.vch ? 'vch' : r.imp ? 'imp' : 'old') : ''; /* سبب القفل بينكتب صح بالشريط */
      }
    } else {
      F.id = null;
      F.d = dk(now);
      F.t = tk(now);
      F.lines = [];
      F.pay = 'cash';
      F.sp = { cash: 0, visa: 0, click: 0, debt: 0 };
      F.cust = '';
      F.no = k == 'pur' ? pNo() : k == 'ret' ? retNo() : nextNo();
    }
    V.F = F;
  }
  const sum = F => r3(F.lines.reduce((s, l) => s + (+l.q || 0) * (+l.p || 0), 0));
  const okLeave = () => !(V.F && V.F.dirty) || confirm(I18N.tr('توجد تعديلات غير محفوظة على الفاتورة — هل تريد تركها؟'));
  function openF(k, id) {
    if (V.tab == 'ivf' && !okLeave()) return;
    if (id === undefined) {
      const L = list(k);
      id = L.length ? L[L.length - 1][0] : null;
    }
    load(k, id);
    if (V.tab == 'ivf') render(true);
    else A.tab({ id: 'ivf' });
  }
  window.ivOpen = openF;
  const st = document.createElement('style');
  st.textContent = `




#ivf .ivh{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-bottom:10px}
#ivf .ivh h3{margin:0}#ivf .ivn{display:flex;gap:4px;align-items:center;direction:ltr}
#ivf .ivn button{min-width:38px}#ivf .ivn input{width:90px;text-align:center}
#ivf .ivg{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px 12px;margin-bottom:10px}
#ivf .ivg label{display:flex;flex-direction:column;gap:3px;font-size:12.5px;color:var(--mut)}
#ivf .ivg input,#ivf .ivg select{font-size:14px}
#ivf table{width:100%;border-collapse:collapse}#ivf th,#ivf td{padding:6px;border-bottom:1px solid var(--bd);text-align:right}
#ivf th{background:rgba(127,127,127,.12);font-size:13px}#ivf td input{width:90px}
#ivf .ivt{display:flex;flex-wrap:wrap;gap:10px 24px;justify-content:flex-end;margin-top:10px;font-size:14px}
#ivf .ivt b{font-size:16px}#ivf .ivs{position:relative}#ivf #ivr{position:absolute;z-index:20;inset-inline:0;background:var(--card);border:1px solid var(--bd);border-radius:8px;max-height:260px;overflow:auto}
#ivf #ivr:empty{display:none}#ivf #ivr button{display:flex;width:100%;justify-content:space-between;gap:8px;border:0;border-bottom:1px solid var(--bd);border-radius:0;text-align:right}
#ivf .ivk{display:flex;gap:6px;flex-wrap:wrap}#ivf .ivk button.on{background:var(--pri);color:#fff}
#ivf .ivsp{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:flex-end;padding:10px;margin-bottom:10px;border:1px dashed var(--bd);border-radius:10px;background:rgba(127,127,127,.06)}#ivf .ivsp label{display:flex;flex-direction:column;gap:3px;font-size:12.5px;color:var(--mut)}#ivf .ivsp input{width:110px}#ivf .ivsp #ivrem{font-weight:bold;padding-bottom:8px}
#ivf .ivflag{display:inline-block;padding:2px 10px;border-radius:999px;font-size:12px;background:#fef3c7;color:#92400e;margin-inline-start:8px}`;
  document.head.appendChild(st);
  function rowsHtml(F) {
    const dis = F.lock ? 'disabled' : '';
    return (
      F.lines
        .map(
          (l, i) =>
            `<tr><td>${i + 1}</td><td>${e(l.n || '')}${l.tg ? ` <small class=mut>#${e(l.tg)}</small>` : ''}</td><td><input type=number step=any inputmode=decimal data-ff=q data-fi=${i} value="${+l.q || 0}" ${dis}></td><td><input type=number step=any inputmode=decimal data-ff=p data-fi=${i} value="${r3(l.p)}" ${dis}></td><td id=ivt_${i}>${M((+l.q || 0) * (+l.p || 0))}</td><td>${F.lock ? '' : `<button data-a=ivrm data-i=${i} title="حذف السطر">✕</button>`}</td></tr>`
        )
        .join('') ||
      `<tr><td colspan=6 class=mut style="text-align:center;padding:14px">لا توجد مواد — ابحث عن مادة من الخانة في الأعلى وأضفها</td></tr>`
    );
  }
  function view() {
    const F = V.F;
    if (!F) return `<div class=card id=ivf><h3>الفواتير</h3><p class=mut>اختر نوع الفاتورة من الشريط في الأعلى.</p></div>`;
    const L = list(F.k),
      n = L.length,
      dis = F.lock ? 'disabled' : '',
      pur = F.k == 'pur',
      isNew = !F.id;
    const names = pur
      ? [
          ...new Set(
            Object.values(D.purchases)
              .map(p => p.sup)
              .filter(Boolean)
          )
        ]
      : [
          ...new Set(
            [...Object.values(D.custs).map(c => c.name), ...Object.values(D.clients || {}).map(c => c.name)].filter(
              Boolean
            )
          )
        ];
    const s = sum(F);
    return `<div class=card id=ivf>
<div class=ivh><div class=ivk>${['sal', 'ret', 'pur'].map(k => `<button data-a=ivk data-id=${k} class="${F.k == k ? 'on' : ''}">${KN[k]}</button>`).join('')}</div>
<div class=ivn><button data-a=ivnav data-id=first title="أول فاتورة" ${n ? '' : 'disabled'}>⏮</button><button data-a=ivnav data-id=prev title="السابقة" ${n ? '' : 'disabled'}>◀</button><input id=ivno value="${e(F.no)}" title="اكتب رقم الفاتورة واضغط Enter"><button data-a=ivnav data-id=next title="التالية" ${n ? '' : 'disabled'}>▶</button><button data-a=ivnav data-id=last title="آخر فاتورة" ${n ? '' : 'disabled'}>⏭</button></div></div>
<h3 style="margin:0 0 8px">${KN[F.k]} ${isNew ? '<span class=ivflag>جديدة</span>' : `#${e(F.no)}`}${F.dirty ? '<span class=ivflag>تعديلات غير محفوظة</span>' : ''}${F.lock ? '<span class=ivflag style="background:#fee2e2;color:#991b1b">' + (F.why == 'void' ? 'ملغاة — للعرض فقط' : F.why == 'closed' ? 'الصندوق مغلق — للعرض فقط' : F.why == 'vch' ? 'مرتبطة برصيد أو قسيمة — للعرض فقط' : F.why == 'imp' ? 'مستوردة من البرنامج القديم — للعرض فقط' : 'مضى عليها أكثر من شهر — للعرض فقط') + '</span>' : ''}</h3>
<div class=ivg>
<label>رقم الفاتورة<input value="${e(F.no)}" disabled></label>
<label>التاريخ<input type=date data-fh=d value="${F.d}" ${dis} ${isNew && !pur ? 'disabled title="تُحفظ الفاتورة الجديدة بتاريخ اليوم"' : ''}></label>
${pur ? '' : `<label>الوقت<input type=time data-fh=t value="${F.t}" ${dis} ${isNew ? 'disabled' : ''}></label>`}
${pur ? '' : `<label>طريقة الدفع<select data-fh=pay ${dis}>${['cash', 'visa', 'click', ...(F.pay == 'debt' || F.pay == 'vch' ? [F.pay] : []), 'split'].map(k => `<option value=${k} ${F.pay == k ? 'selected' : ''}>${PAYN[k]}</option>`).join('')}</select></label>`}
<label>${pur ? 'المورد' : 'العميل'}<input data-fh=cust list=ivcl value="${e(F.cust)}" ${dis} placeholder="${pur ? 'اسم المورد' : 'اسم العميل (إجباري للدين)'}"></label>
<label style="grid-column:1/-1">ملاحظات<input data-fh=nt value="${e(F.nt)}" ${dis}></label>
</div>${!pur && F.pay == 'split' ? splitHtml(F, dis) : ''}<datalist id=ivcl>${names.map(x => `<option value="${e(x)}">`).join('')}</datalist>
${F.lock ? '' : `<div class=ivs style="margin-bottom:8px"><input id=ivq placeholder="🔍 ابحث عن مادة بالاسم أو الكود أو رمز البطاقة، أو اقرأ الباركود" value="${e(F.q || '')}" autocomplete=off><div id=ivr></div></div>`}
<div style="overflow:auto"><table><thead><tr><th>#</th><th>المادة</th><th>الكمية</th><th>الإفرادي</th><th>الإجمالي</th><th></th></tr></thead><tbody>${rowsHtml(F)}</tbody></table></div>
${F.extra ? `<p class=mut>فيه ${F.extra} سطر لمواد محذوفة من النظام، وتبقى محفوظة في الفاتورة كما هي.</p>` : ''}
<div class=ivt>${pur ? '' : `<span>الدفع: <b id=ivpay>${e(payTxt(F))}</b></span>`}${F.disc ? `<span>الخصم: <b>${M(F.disc)}</b></span>` : ''}<span>عدد القطع: <b id=ivcnt>${N(F.lines.reduce((a, l) => a + (+l.q || 0), 0))}</b></span><span>المجموع الصافي: <b id=ivsum>${M(s)}</b></span></div>
<div class=btns style="margin-top:12px"><button class=pri data-a=ivsave ${F.lock ? 'disabled' : ''}>💾 ${isNew ? 'حفظ الفاتورة' : 'حفظ التعديلات'}</button><button data-a=ivnew>＋ ${KN[F.k]} جديدة</button>${!pur && !isNew ? '<button data-a=ivprint>🖨 طباعة</button>' : ''}${!pur && !isNew ? '<button class=bad data-a=ivdelf>🚫 إلغاء الفاتورة</button>' : ''}${F.dirty && !isNew ? '<button data-a=ivundo>↩ تراجع عن التعديلات</button>' : ''}</div>
</div>`;
  }
  function spPay(F) {
    const s = F.sp || {};
    return { cash: r3(s.cash), visa: r3(s.visa), click: r3(s.click), debt: r3(s.debt), ...(s.vch ? { vch: r3(s.vch) } : {}) };
  }
  function payTxt(F) {
    if (F.pay != 'split') return PAYN[F.pay] || '';
    const p = spPay(F);
    return (
      Object.entries(p)
        .filter(v => v[1])
        .map(([k, v]) => PAYN[k].replace(' (آجل)', '') + ' ' + M(v))
        .join(' + ') || '—'
    );
  }
  function remTxt(F) {
    const p = spPay(F);
    return r3(sum(F) - p.cash - p.visa - p.click - p.debt - (p.vch || 0));
  }
  function splitHtml(F, dis) {
    const p = spPay(F),
      d = remTxt(F);
    return `<div class=ivsp><b>تقسيم الدفع</b>${['cash', 'visa', 'click', ...(+p.debt > 0 ? ['debt'] : []), ...(p.vch ? ['vch'] : [])].map(k => `<label>${PAYN[k]}<input type=number step=any inputmode=decimal data-fs=${k} value="${p[k] || ''}" placeholder=0 ${dis}></label>`).join('')}<span id=ivrem style="color:${d ? '#b91c1c' : '#15803d'}">${d ? 'المتبقي: ' + M(d) : '✓ مطابق للمجموع'}</span></div>`;
  }
  function upd() {
    const F = V.F;
    if (!F) return;
    {
      const rm = document.getElementById('ivrem');
      if (rm) {
        const d = remTxt(F);
        rm.textContent = d ? 'المتبقي: ' + M(d) : '✓ مطابق للمجموع';
        rm.style.color = d ? '#b91c1c' : '#15803d';
      }
      const pp = document.getElementById('ivpay');
      if (pp) pp.textContent = payTxt(F);
    }
    F.lines.forEach((l, i) => {
      const c = document.getElementById('ivt_' + i);
      if (c) c.textContent = M((+l.q || 0) * (+l.p || 0));
    });
    const s = document.getElementById('ivsum');
    if (s) s.textContent = M(sum(F));
    const c = document.getElementById('ivcnt');
    if (c) c.textContent = N(F.lines.reduce((a, l) => a + (+l.q || 0), 0));
  }
  function res(q) {
    const box = document.getElementById('ivr');
    if (!box) return;
    q = String(q || '').trim();
    if (!q) {
      box.innerHTML = '';
      return;
    }
    const R = spRes(q).slice(0, 12);
    box.innerHTML =
      R.map(
        ([id, i]) =>
          `<button data-a=ivadd data-id=${id}><span>${e(i.name)}</span><small class=mut dir=ltr>${i.tag ? '#' + e(i.tag) + ' · ' : ''}${e(i.code || '')} · ${M(V.F && V.F.k == 'pur' ? i.cost || 0 : i.price || 0)}</small></button>`
      ).join('') || '<p class=mut style="padding:8px;margin:0">لا توجد نتائج</p>';
  }
  function addItem(id) {
    const F = V.F,
      it = D.items[id];
    if (!F || !it || F.lock) return;
    const pur = F.k == 'pur';
    let l = F.lines.find(x => x.id == id);
    if (l) l.q = (+l.q || 0) + 1;
    else
      F.lines.push(
        pur
          ? { id, tg: it.tag, n: it.name, q: 1, p: +it.cost || 0 }
          : { id, tg: it.tag, n: it.name, p: +it.price || 0, c: +it.cost || 0, q: 1 }
      );
    F.q = '';
    F.dirty = true;
    render(true);
    setTimeout(() => {
      const q = document.getElementById('ivq');
      if (q) q.focus();
    }, 30);
  }
  function best(q) {
    q = String(q || '')
      .trim()
      .toLowerCase();
    if (!q) return null;
    const R = spRes(q);
    const ex = R.find(([, i]) => String(i.code || '').toLowerCase() == q || String(i.tag || '') == q);
    return ex ? ex[0] : R.length == 1 ? R[0][0] : null;
  }
  document.addEventListener(
    'input',
    ev => {
      const t = ev.target,
        F = V.F;
      if (!F || V.tab != 'ivf' || !t || !t.closest || !t.closest('#ivf')) return;
      if (t.id == 'ivq') {
        F.q = t.value;
        res(t.value);
        return;
      }
      if (t.dataset.ff) {
        const l = F.lines[+t.dataset.fi];
        if (!l) return;
        l[t.dataset.ff] = t.value === '' ? 0 : +t.value;
        F.dirty = true;
        upd();
        return;
      }
      if (t.dataset.fs) {
        F.sp = F.sp || {};
        F.sp[t.dataset.fs] = t.value === '' ? 0 : +t.value;
        F.dirty = true;
        upd();
        return;
      }
      if (t.dataset.fh) {
        F[t.dataset.fh] = t.value;
        F.dirty = true;
        if (t.dataset.fh == 'pay') {
          if (t.value == 'split' && !Object.values(F.sp || {}).some(v => +v))
            F.sp = { cash: sum(F), visa: 0, click: 0, debt: 0 };
          render(true);
        }
      }
    },
    true
  );
  document.addEventListener(
    'change',
    ev => {
      const t = ev.target;
      if (V.F && t && t.dataset && t.dataset.fh && t.closest && t.closest('#ivf')) {
        V.F[t.dataset.fh] = t.value;
        V.F.dirty = true;
      }
    },
    true
  );
  document.addEventListener(
    'keydown',
    ev => {
      const t = ev.target;
      if (!t || V.tab != 'ivf' || ev.key != 'Enter') return;
      if (t.id == 'ivq') {
        ev.preventDefault();
        ev.stopPropagation();
        const id = best(t.value);
        if (id) addItem(id);
        else {
          res(t.value);
          toast('اختر المادة من القائمة');
        }
      } else if (t.id == 'ivno') {
        ev.preventDefault();
        ev.stopPropagation();
        const v = t.value.trim(),
          F = V.F;
        const hit = list(F.k).find(([, r]) => String(r.no) == v);
        if (!hit) return toast('لا يوجد ' + KN[F.k] + ' بهذا الرقم');
        if (!okLeave()) return;
        load(F.k, hit[0]);
        render(true);
      }
    },
    true
  );

  /* فتح الفواتير والمواد والعملاء من أزرار الإعدادات (المفاتيح اللي بتبلش بـ = بـ js-12) */
  A.ivbar = d => {
    if (d && d.id == 'items') {
      V.nwon = false;
      V.ixc = null;
      V.ixo = {};
      V.ixq = '';
    }
    if (d.id == 'items' || d.id == 'cl') {
      if (V.tab == 'ivf' && !okLeave()) return;
      return A.tab({ id: d.id });
    }
    openF(d.id);
  };
  A.ivk = d => openF(d.id);
  A.ivnav = d => {
    const F = V.F;
    if (!F) return;
    const L = list(F.k);
    if (!L.length) return;
    let i = F.id ? L.findIndex(x => x[0] == F.id) : L.length;
    i =
      d.id == 'first'
        ? 0
        : d.id == 'last'
          ? L.length - 1
          : d.id == 'prev'
            ? Math.max(0, i - 1)
            : Math.min(L.length - 1, i + 1);
    if (L[i][0] == F.id) return toast(d.id == 'prev' || d.id == 'first' ? 'هذه أول فاتورة' : 'هذه آخر فاتورة');
    if (!okLeave()) return;
    load(F.k, L[i][0]);
    render(true);
  };
  A.ivnew = () => {
    if (!okLeave()) return;
    load(V.F ? V.F.k : 'sal', null);
    render(true);
    setTimeout(() => {
      const q = document.getElementById('ivq');
      if (q) q.focus();
    }, 30);
  };
  A.ivundo = () => {
    if (!V.F) return;
    load(V.F.k, V.F.id);
    render(true);
  };
  A.ivrm = d => {
    const F = V.F;
    if (!F || F.lock) return;
    F.lines.splice(+d.i, 1);
    F.dirty = true;
    render(true);
  };
  A.ivadd = d => addItem(d.id);
  A.ivprint = () => {
    const F = V.F;
    if (!F || !F.id) return;
    if (F.dirty) return toast('احفظ التعديلات أولاً');
    const r = D.invs[F.id];
    if (r) printInv(r);
  };
  A.ivsave = d => {
    /* v221 قفل الفاتورة الملغاة وفواتير الصندوق المسكّر */ const F0 = V.F;
    if (F0 && F0.id && F0.k != 'pur') {
      const i = D.invs[F0.id];
      if (i && i.void) return toast('هذه الفاتورة ملغاة');
      if (isClosed(i)) return toast('صندوق هذه الفاتورة مغلق — لا يمكن تعديلها، أنشئ فاتورة مرتجع بدلاً منها');
    }
    return (() => {
      const F = V.F;
      if (!F || F.lock) return;
      if (!F.lines.length) return toast('الفاتورة فارغة');
      const bad = F.lines.find(l => !((+l.q || 0) > 0) || (+l.p || 0) < 0);
      if (bad) return toast('تأكد من الكمية والسعر للمادة: ' + (bad.n || ''));
      const tot = sum(F),
        nt = String(F.nt || '').trim();
      if (F.k == 'pur') {
        const sv = { pc: V.pc, ps: V.ps, pd: V.pd, pedit: V.pedit, pn: V.pn, ph: V.ph, pdt: V.pdt };
        if (
          !F.id &&
          V.pc &&
          V.pc.length &&
          !V.pedit &&
          !confirm(I18N.tr('توجد فاتورة مشتريات غير محفوظة في شاشة المشتريات، وستُمسح. هل تريد المتابعة؟'))
        )
          return;
        const before = new Set(Object.keys(D.purchases));
        V.pedit = F.id || null;
        V.pc = F.lines.map(l => ({ id: l.id, tg: l.tg, n: l.n, q: +l.q, p: +l.p }));
        /* هالشاشة بتعرض التكلفة الفعلية (بعد الخصم والضريبة)، فالخصم ما بينطرح مرة ثانية */
        V.ph = F.id && D.purchases[F.id] ? { ...pHdr(D.purchases[F.id]), dp: 0, dv: 0, nt } : { t: F.t, nt };
        V.ps = String(F.cust || '');
        V.pd = F.d || tdy();
        V.pn = true;
        const keepId = F.id;
        try {
          A.psave();
        } catch (x) {
          toast('تعذر الحفظ: ' + (x.message || x));
          return;
        }
        if (keepId) {
          V.pc = sv.pc;
          V.ps = sv.ps;
          V.pd = sv.pd;
          V.pedit = sv.pedit;
          V.pn = sv.pn;
          V.ph = sv.ph;
          V.pdt = sv.pdt;
          V.tab = 'ivf';
          load('pur', keepId);
          render(true);
          return;
        }
        let tries = 0;
        const w = setInterval(() => {
          tries++;
          const nid = Object.keys(D.purchases).find(k => !before.has(k));
          if (nid) {
            clearInterval(w);
            V.tab = 'ivf';
            load('pur', nid);
            render(true);
          } else if (tries > 120) clearInterval(w);
        }, 500);
        return;
      }
      const custN = String(F.cust || '').trim();
      if ((F.pay == 'debt' || (F.pay == 'split' && +(F.sp || {}).debt > 0)) && !custN)
        return toast('اكتب اسم العميل لأن الدفع دين');
      if (F.id) {
        const inv = D.invs[F.id];
        if (!inv) return toast('الفاتورة غير موجودة');
        let pay;
        const op = pm(inv);
        if (F.pay == 'split') {
          pay = spPay(F);
          const d = remTxt(F);
          if (Math.abs(d) > 0.0005) return toast('يجب أن يساوي مجموع الدفعات ' + M(tot) + ' — الفرق ' + M(d));
        } else pay = { cash: 0, visa: 0, click: 0, debt: 0, [F.pay]: tot };
        V.ei = F.id;
        V.ec = {
          lines: F.lines.map(l => ({ ...l, q: +l.q, p: +l.p })),
          pay,
          cust: custN,
          ret: !!inv.ret,
          d: F.d,
          t: F.t
        };
        A.esave();
        if (V.ei) {
          V.ei = null;
          V.ec = null;
          return;
        }
        const nv = D.invs[F.id];
        if (nv && nt != (nv.nt || '')) put('invs', F.id, { ...nv, nt });
        load(F.k, F.id);
        render(true);
        return;
      }
      if (F.pay == 'split') {
        const d = remTxt(F);
        if (Math.abs(d) > 0.0005) return toast('يجب أن يساوي مجموع الدفعات ' + M(tot) + ' — الفرق ' + M(d));
      }
      if (!curShift()) return toast('يجب فتح الصندوق أولاً لحفظ فاتورة جديدة');
      const sv = { cart: V.cart, ret: V.ret, disc: V.disc, pe: V.pe, sel: V.sel, cpre: V.cpre },
        lastB = V.last;
      V.pe = null;
      V.disc = null;
      V.ret = F.k == 'ret';
      V.cart = F.lines.map(l => ({
        id: l.id,
        tg: l.tg,
        n: l.n,
        p: +l.p,
        c: +l.c || ((D.items[l.id] || {}).cost || 0),
        q: +l.q
      }));
      try {
        A.commit(F.pay == 'split' ? { ...spPay(F), cust: custN } : { [F.pay]: tot, cust: custN });
      } finally {
        V.cart = sv.cart || [];
        V.ret = sv.ret;
        V.disc = sv.disc;
        V.pe = sv.pe;
        V.sel = sv.sel;
        V.cpre = sv.cpre;
      }
      const nid = V.last;
      if (!nid || nid == lastB || !D.invs[nid]) return render(true);
      if (nt) put('invs', nid, { ...D.invs[nid], nt });
      V.tab = 'ivf';
      load(F.k, nid);
      render(true);
    })();
  };
  try {
    if (!T.find(t => t[0] == 'ivf')) T.push(['ivf', 'الفواتير', view]);
  } catch (x) {
    console.error('v191', x);
  }
  /* render مدموج بـ js-04-core.js */
})();
