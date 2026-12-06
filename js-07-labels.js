/* ===== كتلة 11 ===== */
/* v175: المواد الجديدة — طباعة ملصقات باركود */
(function () {
  const LKEY = 'lblcfg',
    DEF = { w: 50, h: 30, co: true, nm: true, pr: true };
  const cfg = () => {
    try {
      return Object.assign({}, DEF, JSON.parse(localStorage.getItem(LKEY) || '{}'));
    } catch (x) {
      return { ...DEF };
    }
  };
  const scfg = o => {
    try {
      localStorage.setItem(LKEY, JSON.stringify({ ...cfg(), ...o }));
    } catch (x) {}
  };
  const idTs = id => {
    const t = parseInt(String(id).slice(0, 8), 36);
    return t > 1.6e12 && t < Date.now() + 864e5 ? t : 0;
  };
  const ymd = t => {
    const d = new Date(t);
    return (
      d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
    );
  };
  const d0 = s => new Date(s + 'T00:00:00').getTime();
  const setRange = n => {
    V.nwt = ymd(Date.now());
    V.nwf = ymd(Date.now() - n * 864e5);
  };
  function rows() {
    if (+V.nwl > 0) {
      const N = Math.round(+V.nwl);
      return Object.entries(D.items)
        .map(([id, i]) => ({ id, i, ts: idTs(id), q: Math.max(1, Math.round(+i.qty || 0)), src: 'آخر المواد المضافة' }))
        .sort((a, b) => b.ts - a.ts || (+b.i.tag || 0) - (+a.i.tag || 0))
        .slice(0, N);
    }
    if (!V.nwf || !V.nwt) setRange(7);
    const f = d0(V.nwf),
      t = d0(V.nwt) + 864e5,
      R = {};
    if (isNaN(f) || isNaN(t)) return [];
    for (const p of Object.values(D.purchases)) {
      const ts = +p.ts || 0;
      if (ts < f || ts >= t) continue;
      for (const l of p.lines || []) {
        if (!l.id || !D.items[l.id]) continue;
        const r = R[l.id] || (R[l.id] = { id: l.id, q: 0, src: new Set(), ts: 0 });
        r.q += +l.q || 0;
        r.src.add('شراء #' + p.no);
        r.ts = Math.max(r.ts, ts);
      }
    }
    for (const [id, i] of Object.entries(D.items)) {
      const ts = idTs(id);
      if (ts >= f && ts < t && !R[id]) R[id] = { id, q: Math.max(0, +i.qty || 0), src: new Set(['مادة جديدة']), ts };
    }
    const L = Object.values(R).map(r => ({ ...r, i: D.items[r.id], src: [...r.src].join('، ') }));
    const cc = typeof cmpCode == 'function' ? cmpCode : (a, b) => (+a[1].tag || 0) - (+b[1].tag || 0);
    return L.sort((a, b) => cc([a.id, a.i], [b.id, b.i]));
  }
  const cnt = r => {
    const c = (V.nwc || {})[r.id];
    return c != null ? Math.max(0, Math.round(+c || 0)) : Math.max(0, Math.round(r.q));
  };
  const on = r => !(V.nwx || {})[r.id];
  const bcOf = i => {
    const c = String(i.code || '').trim();
    return c && /^[\x20-\x7e]+$/.test(c) ? c : String(i.tag || '');
  };
  function total(L) {
    return L.filter(on).reduce((t, r) => t + cnt(r), 0);
  }
  function body() {
    const L = rows(),
      c = cfg();
    if (!L.length) return '<p class=mut style="margin:8px 2px">لا توجد مواد جديدة أو مستلمة في هذه الفترة.</p>';
    return `<div class=ptw><table class=ptb><thead><tr><th></th><th>رمز البطاقة</th><th>المادة</th><th>الكود</th><th>سعر البيع</th><th>المستلم</th><th>عدد الملصقات</th><th>التاريخ</th><th>المصدر</th></tr></thead><tbody>${L.map(
      r => {
        const i = r.i,
          bc = bcOf(i),
          okc = bc && bc == String(i.code || '').trim();
        return `<tr style="${on(r) ? '' : 'opacity:.45'}"><td><input type=checkbox data-a=nwck data-id="${r.id}" ${on(r) ? 'checked' : ''} style="width:auto;margin:0"></td><td>${i.tag ? '#' + e(String(i.tag)) : ''}</td><td class=nm>${e(i.name)}</td><td dir=ltr class="${okc ? '' : 'bad'}">${okc ? e(bc) : (i.code ? 'كود غير صالح للباركود' : 'بدون كود') + (bc ? ' ← يُطبع #' + e(bc) : '')}</td><td>${M(i.price || 0)}</td><td>${N(r.q)}</td><td><input class=nwn data-id="${r.id}" type=number min=0 step=1 value="${cnt(r)}" style="width:70px"></td><td>${dt(r.ts)}</td><td><small>${e(r.src)}</small></td></tr>`;
      }
    ).join('')}</tbody></table></div>
<div class=kv><span>المواد المحددة</span><b>${L.filter(on).length} من ${L.length}</b></div><div class=kv><span>مجموع الملصقات</span><b id=nwtot>${total(L)}</b></div>
<div class=btns style="margin:8px 0"><button data-a=lbopen>🎨 تنسيق الملصق (المقاس والمحتوى)</button></div>
<div class=btns><button class=pri data-a=nwprint>🖨 طباعة الملصقات</button><button data-a=nwall>تحديد الكل</button><button data-a=nwnone>إلغاء تحديد الكل</button></div>`;
  }
  function panel() {
    if (!V.nwf || !V.nwt) setRange(7);
    return `<div class=card><div class=top><h3 style="margin:0">🏷 المواد الجديدة — طباعة باركود</h3><button data-a=nwxl>⬇ Excel</button></div>
<div class=drg><label>من تاريخ<input id=nwf type=date value="${e(V.nwf)}"></label><label>إلى تاريخ<input id=nwt type=date value="${e(V.nwt)}"></label></div>
<div class=btns><button data-a=nwp data-id=0>اليوم</button><button data-a=nwp data-id=7>آخر 7 أيام</button><button data-a=nwp data-id=30>آخر 30 يوماً</button></div>
<div class=btns style="align-items:center"><b style="margin-inline-end:4px">أو آخر المواد التي أُضيفت إلى البرنامج:</b>${[1, 5, 10, 20].map(n => `<button class="${+V.nwl == n ? 'on' : ''}" data-a=nwl data-id=${n}>${n == 1 ? 'آخر مادة' : 'آخر ' + n}</button>`).join('')}<label style="display:flex;gap:6px;align-items:center;margin:0">عدد<input id=nwln type=number min=1 max=500 step=1 value="${+V.nwl > 0 && ![1, 5, 10, 20].includes(+V.nwl) ? +V.nwl : ''}" placeholder="مثلاً 3" style="width:80px"></label></div>
${+V.nwl > 0 ? `<p style="margin:4px 2px"><b>📌 المعروض الآن: آخر ${+V.nwl == 1 ? 'مادة' : +V.nwl + ' مواد'} أُضيفت إلى البرنامج (الأحدث أولاً)</b> — للعودة إلى الفترة اختر تاريخاً أو اضغط اليوم / آخر 7 أيام.</p>` : ''}
<p class=mut style="margin:4px 2px">تظهر هنا كل مادة أُضيفت حديثاً إلى البرنامج، أو استُلمت بفاتورة شراء، خلال الفترة التي تختارها. يكون عدد الملصقات مساوياً للكمية المستلمة، ويمكنك تغييره.</p><div id=nwb>${body()}</div></div>`;
  }
  const rb = () => {
    const b = $('#nwb');
    if (b) b.innerHTML = body();
  };
  function one(i, c) {
    const bc = bcOf(i),
      bh = Math.max(6, Math.round(c.h * 0.36));
    const svg = bc
      ? bar128(bc).replace(
          /style="[^"]*"/,
          `style="width:100%;height:${bh}mm;display:block;margin:.4mm 0;shape-rendering:crispEdges"`
        )
      : '';
    return `<div class=lb>${c.co && UI().co ? `<div style="font-weight:bold;font-size:8pt;letter-spacing:1px;line-height:1.1">${e(UI().co)}</div>` : ''}${c.nm ? `<div style="font-size:6.5pt;line-height:1.15;max-height:2.3em;overflow:hidden">${e(i.name)}</div>` : ''}${svg}<div style="font-size:6.5pt;direction:ltr;line-height:1.1">${e(bc)}</div>${c.pr ? `<div style="font-weight:bold;font-size:9pt;direction:ltr;line-height:1.15">${M(i.price || 0)}</div>` : ''}</div>`;
  }
  function printLabels() {
    const L = rows().filter(on),
      c = window.lblCfg ? lblCfg() : cfg();
    let h = '',
      n = 0;
    for (const r of L) {
      const k = cnt(r);
      for (let j = 0; j < k; j++) {
        h += window.lblOne ? lblOne(r.i, c) : one(r.i, c);
        n++;
      }
    }
    if (!n) return toast('لا توجد ملصقات للطباعة — حدد مواد وعدد ملصقات');
    if (n > 2000) return toast('العدد كبير (' + n + ') — اطبعها على دفعات');
    if (window.lblPrint) return lblPrint(h, c);
    const rc = $('#rc');
    if (!rc) return toast('تعذر تجهيز الطباعة');
    const old = rc.innerHTML,
      oc = rc.className;
    rc.className = 'lbl';
    rc.innerHTML = h;
    const st = document.createElement('style');
    st.id = 'lblst';
    st.textContent = `#rc.lbl .lb{width:${c.w}mm;height:${c.h}mm;box-sizing:border-box;padding:1mm 1.5mm;overflow:hidden;page-break-after:always;break-after:page;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-family:Arial,sans-serif;color:#000;background:#fff}@media print{#rc.lbl{max-width:none!important;width:${c.w}mm!important;padding:0!important;margin:0!important}@page{size:${c.w}mm ${c.h}mm;margin:0}}`;
    document.head.appendChild(st);
    let dn = false;
    const done = () => {
      if (dn) return;
      dn = true;
      st.remove();
      rc.className = oc;
      rc.innerHTML = old;
      window.removeEventListener('afterprint', done);
    };
    window.addEventListener('afterprint', done);
    setTimeout(() => {
      try {
        window.print();
      } catch (x) {
        done();
        toast('تعذر فتح الطباعة');
      }
      setTimeout(done, 60000);
    }, 150);
  }
  async function excel() {
    if (typeof XLSX == 'undefined') return toast('تعذر تحميل مكتبة Excel');
    const L = rows().filter(on);
    const ws = XLSX.utils.aoa_to_sheet([
      ['رمز البطاقة', 'الكود', 'المادة', 'سعر البيع', 'المستلم', 'عدد الملصقات', 'التاريخ', 'المصدر'],
      ...L.map(r => [r.i.tag || '', r.i.code || '', r.i.name, +r.i.price || 0, r.q, cnt(r), ymd(r.ts), r.src])
    ]);
    ws['!cols'] = [12, 18, 34, 10, 10, 12, 12, 20].map(w => ({ wch: w }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'مواد جديدة');
    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    try {
      const x = await claude.use('downloads');
      if (!x) return toast('الحفظ غير متاح هنا');
      await x.save({
        filename: 'new-items-' + V.nwf + '_' + V.nwt + '.xlsx',
        data: new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      });
    } catch (x) {
      toast('لم يتم الحفظ');
    }
  }
  document.addEventListener('change', ev => {
    const t = ev.target;
    if (!t || !t.id) return;
    if (t.id == 'nwf' || t.id == 'nwt') {
      V[t.id] = t.value;
      V.nwl = 0;
      render(true);
    } else if (t.id == 'nwln') {
      const v = Math.round(+t.value || 0);
      if (v > 0) {
        V.nwl = Math.min(500, v);
        V.nwc = {};
        V.nwx = {};
        render(true);
      }
    } else if (t.id == 'lblw' || t.id == 'lblh') {
      const v = Math.round(+t.value || 0);
      if (v >= 15 && v <= 120) scfg({ [t.id == 'lblw' ? 'w' : 'h']: v });
    } else if (t.id == 'lblco' || t.id == 'lblnm' || t.id == 'lblpr') scfg({ [t.id.slice(3)]: t.checked });
  });
  document.addEventListener('input', ev => {
    const t = ev.target;
    if (t && t.classList && t.classList.contains('nwn')) {
      V.nwc = V.nwc || {};
      V.nwc[t.dataset.id] = t.value;
      const x = $('#nwtot');
      if (x) x.textContent = total(rows());
    }
  });
  Object.assign(A, {
    nwon: () => {
      V.nwon = !V.nwon;
      if (V.nwon && (!V.nwf || !V.nwt)) setRange(7);
      render(true);
    },
    nwp: d => {
      setRange(+d.id || 0);
      V.nwl = 0;
      V.nwc = {};
      V.nwx = {};
      render(true);
    },
    nwl: d => {
      V.nwl = +d.id || 1;
      V.nwc = {};
      V.nwx = {};
      render(true);
    },
    nwck: d => {
      V.nwx = V.nwx || {};
      V.nwx[d.id] = !V.nwx[d.id];
      rb();
    },
    nwall: () => {
      V.nwx = {};
      rb();
    },
    nwnone: () => {
      V.nwx = {};
      rows().forEach(r => (V.nwx[r.id] = true));
      rb();
    },
    nwprint: () => printLabels(),
    nwxl: () => excel()
  });
  try {
    const k = T.findIndex(t => t[0] == 'items');
    if (k >= 0 && !T[k].nw) {
      const f = T[k][2];
      T[k][2] = () =>
        `<div class=btns><button class="${V.nwon ? 'on' : 'pri'}" data-a=nwon>${V.nwon ? '✓ إخفاء المواد الجديدة' : '🏷 المواد الجديدة (طباعة باركود)'}</button><button data-a=lbopen>🎨 تنسيق ملصق الباركود</button></div>` +
        (V.nwon ? panel() : '') +
        f();
      T[k].nw = 1;
    }
  } catch (x) {
    console.error('nw init', x);
  }
})();

/* ===== كتلة 12 ===== */
/* v176: شاشة تنسيق ملصق الباركود */
(function () {
  const FL = [
    ['co', 'اسم المحل'],
    ['nm', 'اسم المادة'],
    ['bc', 'الباركود'],
    ['cd', 'الكود مكتوب'],
    ['pr', 'السعر'],
    ['tg', 'رمز البطاقة'],
    ['ct', 'الصنف'],
    ['tx', 'نص ثابت']
  ];
  const DEF = {
    w: 50,
    h: 30,
    pad: 1,
    brd: 0,
    dx: 0,
    dy: 0,
    co: '',
    ord: ['co', 'nm', 'bc', 'cd', 'pr', 'tg', 'ct', 'tx'],
    f: {
      co: { on: 1, fs: 8, b: 1 },
      nm: { on: 1, fs: 6.5, b: 0 },
      bc: { on: 1, h: 11, wp: 100 },
      cd: { on: 1, fs: 6.5, b: 0 },
      pr: { on: 1, fs: 9, b: 1 },
      tg: { on: 0, fs: 6.5, b: 0 },
      ct: { on: 0, fs: 6.5, b: 0 },
      tx: { on: 0, fs: 6.5, b: 0, t: '' }
    }
  };
  const clone = o => JSON.parse(JSON.stringify(o));
  function merge(s) {
    const o = clone(DEF);
    if (!s) return o;
    for (const k of ['w', 'h', 'pad', 'brd', 'dx', 'dy', 'co']) if (s[k] != null) o[k] = s[k];
    if (Array.isArray(s.ord)) {
      const ord = s.ord.filter(k => o.f[k]);
      for (const k of DEF.ord) if (!ord.includes(k)) ord.push(k);
      o.ord = ord;
    }
    if (s.f) for (const k in o.f) Object.assign(o.f[k], s.f[k] || {});
    return o;
  }
  window.lblCfg = () => {
    let s = D.meta && D.meta.lbl;
    if (!s) {
      try {
        const l = JSON.parse(localStorage.getItem('lblcfg') || 'null');
        if (l)
          s = {
            w: l.w,
            h: l.h,
            f: {
              co: { on: l.co === false ? 0 : 1 },
              nm: { on: l.nm === false ? 0 : 1 },
              pr: { on: l.pr === false ? 0 : 1 }
            }
          };
      } catch (x) {}
    }
    return merge(s);
  };
  const bcOf = (i, cf) => {
    const src = (cf && cf.f && cf.f.bc && cf.f.bc.src) || 'code',
      c = String(i.code || '').trim(),
      ok = c && /^[\x20-\x7e]+$/.test(c),
      tg = String(i.tag || '').trim();
    if (src == 'code' && ok) return c;
    return tg || (ok ? c : '');
  };
  window.lblOne = (i, c) => {
    c = c || lblCfg();
    const F = c.f,
      co = String(c.co || '').trim() || UI().co || '';
    const tx = (k, v, ltr) => {
      const f = F[k];
      return v
        ? `<div style="font-size:${+f.fs || 6}pt;${+f.b ? 'font-weight:bold;' : ''}line-height:1.15;max-width:100%;overflow:hidden;${k == 'nm' ? 'max-height:2.35em;' : 'white-space:nowrap;'}${ltr ? 'direction:ltr;' : ''}">${e(String(v))}</div>`
        : '';
    };
    let h = '';
    for (const k of c.ord) {
      const f = F[k];
      if (!f || !+f.on) continue;
      if (k == 'co') h += tx(k, co);
      else if (k == 'nm') h += tx(k, i.name);
      else if (k == 'cd') h += tx(k, bcOf(i, c), 1);
      else if (k == 'pr') h += tx(k, M(i.price || 0), 1);
      else if (k == 'tg') h += tx(k, i.tag ? '#' + i.tag : '', 1);
      else if (k == 'ct') h += tx(k, ((D.cats || {})[i.cat] || {}).name || '');
      else if (k == 'tx') h += tx(k, f.t || '');
      else if (k == 'bc') {
        const b = bcOf(i, c);
        if (b) h += window.bcSvg ? bcSvg(b, f, c) : bar128(b);
      }
    }
    return `<div class=lb style="width:${c.w}mm;height:${c.h}mm;box-sizing:border-box;padding:${+c.pad || 0}mm;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-family:Arial,sans-serif;color:#000;background:#fff;${+c.brd ? 'border:0.25mm solid #000;' : ''}page-break-after:always;break-after:page;page-break-inside:avoid;-webkit-print-color-adjust:exact;print-color-adjust:exact"><div class=lbi data-dx="${+c.dx || 0}" data-dy="${+c.dy || 0}" style="flex:none;width:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.3mm;transform-origin:center center;transform:translate(${+c.dx || 0}mm,${+c.dy || 0}mm)">${h}</div></div>`;
  };
  /* v225: إذا المحتوى أكبر من الملصق بينصغّر تلقائياً (بالمعاينة والطباعة نفس الشي) */
  window.lblFit = root => {
    let mn = 1;
    root.querySelectorAll('.lb').forEach(lb => {
      const n = lb.querySelector('.lbi');
      if (!n) return;
      n.style.transform = `translate(${+n.dataset.dx || 0}mm,${+n.dataset.dy || 0}mm)`;
      const cs = getComputedStyle(lb),
        ah = lb.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom),
        aw = lb.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      if (!(ah > 0 && aw > 0)) return;
      const k = Math.min(1, ah / Math.max(1, n.scrollHeight), aw / Math.max(1, n.scrollWidth));
      if (k < 0.999) {
        n.style.transform += ` scale(${k.toFixed(3)})`;
        mn = Math.min(mn, k);
      }
    });
    return mn;
  };
  window.lblPrint = (html, c) => {
    c = c || lblCfg();
    const rc = $('#rc');
    if (!rc) return toast('تعذر تجهيز الطباعة');
    const old = rc.innerHTML,
      oc = rc.className;
    const tmp = document.createElement('div');
    tmp.style.cssText = 'position:fixed;left:-10000px;top:0;visibility:hidden';
    tmp.innerHTML = html;
    document.body.appendChild(tmp);
    try {
      lblFit(tmp);
    } catch (x) {}
    html = tmp.innerHTML;
    tmp.remove();
    rc.className = 'lbl';
    rc.innerHTML = html;
    const st = document.createElement('style');
    st.textContent = `@media print{html,body{margin:0!important;padding:0!important;background:#fff!important}#rc.lbl{display:block!important;max-width:none!important;width:${c.w}mm!important;padding:0!important;margin:0!important;zoom:1!important;transform:none!important}#rc.lbl .lb{margin:0!important}#rc.lbl .lb:last-child{page-break-after:auto!important;break-after:auto!important}@page{size:${c.w}mm ${c.h}mm;margin:0}}`;
    document.head.appendChild(st);
    let dn = false;
    const done = () => {
      if (dn) return;
      dn = true;
      st.remove();
      rc.className = oc;
      rc.innerHTML = old;
      window.removeEventListener('afterprint', done);
    };
    window.addEventListener('afterprint', done);
    setTimeout(() => {
      try {
        window.print();
      } catch (x) {
        done();
        toast('تعذر فتح الطباعة');
      }
      setTimeout(done, 60000);
    }, 150);
  };
  const C = () => V.lbc || (V.lbc = lblCfg());
  function sample() {
    const id =
      V.lbs && D.items[V.lbs]
        ? V.lbs
        : Object.keys(D.items).find(k => /^[\x20-\x7e]+$/.test(String(D.items[k].code || ''))) ||
          Object.keys(D.items)[0];
    return D.items[id] || { name: 'مادة تجريبية', code: 'F510ABD2700.00', tag: 1700, price: 25 };
  }
  function pv() {
    const c = C(),
      z = Math.max(0.5, Math.min(5, 300 / (c.w * 3.78)));
    return `<div class=lbpz style="zoom:${z.toFixed(2)};box-shadow:0 1px 6px rgba(0,0,0,.25)">${lblOne(sample(), c)}</div>`;
  }
  function pvFit() {
    const b = $('#lbpv'),
      w = $('#lbwarn');
    if (!b) return;
    let k = 1;
    try {
      k = lblFit(b);
    } catch (x) {}
    const c = C(),
      m = [];
    if (k < 0.999)
      m.push(
        '⚠ المحتوى أكبر من الملصق، فصُغِّر تلقائياً إلى' +
          Math.round(k * 100) +
          '% (في الطباعة أيضاً). لنتيجة أوضح صغّر الخطوط أو ارتفاع الباركود.'
      );
    if ((+c.pad || 0) < 1)
      m.push(
        '⚠ الهامش الداخلي أقل من 1 ملم: معظم طابعات الباركود لا تطبع آخر ملم من الأطراف، فقد ينقص اسم المحل أو السعر. اجعله 1 – 1.5 ملم.'
      );
    if (w) w.innerHTML = m.map(x => `<div style="margin:4px 0">${x}</div>`).join('');
  }
  const num = (k, v, st, mn, mx) =>
    `<input type=number data-lk="${k}" value="${v}" step="${st}" min="${mn}" max="${mx}" style="width:72px">`;
  const chk = (k, v) => `<input type=checkbox data-lk="${k}" ${+v ? 'checked' : ''} style="width:auto;margin:0">`;
  function rowF(k, n, last) {
    const c = C(),
      f = c.f[k],
      lb = (FL.find(x => x[0] == k) || [, k])[1];
    return `<tr><td>${chk('f.' + k + '.on', f.on)}</td><td><b>${lb}</b>${k == 'tx' ? `<br><input data-lk="f.tx.t" value="${e(f.t || '')}" placeholder="مثلاً: تبديل خلال 3 أيام" style="margin-top:4px">` : ''}</td>
<td>${
      k == 'bc'
        ? `ارتفاع ${num('f.bc.h', f.h, 0.5, 4, 60)} ملم<br>أقصى عرض ${num('f.bc.wp', f.wp, 5, 30, 100)} %<br>المحتوى <select data-lk="f.bc.src" style="width:auto">${[
            ['code', 'الكود الكامل'],
            ['tag', 'رمز البطاقة (أقصر وأوضح)']
          ]
            .map(([v, l]) => `<option value="${v}" ${(f.src || 'code') == v ? 'selected' : ''}>${l}</option>`)
            .join(
              ''
            )}</select><br>دقة الطابعة <select data-lk="f.bc.dpi" style="width:auto">${['203', '300'].map(v => `<option value="${v}" ${String(f.dpi || 203) == v ? 'selected' : ''}>${v} dpi</option>`).join('')}</select>`
        : `حجم ${num('f.' + k + '.fs', f.fs, 0.5, 4, 30)} pt`
    }</td>
<td>${k == 'bc' ? '' : `<label style="display:flex;gap:4px;align-items:center;margin:0">${chk('f.' + k + '.b', f.b)} عريض</label>`}</td>
<td style="white-space:nowrap"><button data-a=lbup data-id=${k} ${n == 0 ? 'disabled style="opacity:.35"' : ''} title="للأعلى">▲</button> <button data-a=lbdn data-id=${k} ${last ? 'disabled style="opacity:.35"' : ''} title="للأسفل">▼</button></td></tr>`;
  }
  window.lblPage = function () {
    const c = C(),
      s = sample();
    return `<div class=card><div class=top><h3 style="margin:0">🎨 تنسيق ملصق الباركود</h3></div>
<p class=mut style="margin:4px 2px 10px">غيّر المقاس والمحتوى وشاهد النتيجة في المعاينة مباشرة. عند الانتهاء اضغط <b>حفظ التنسيق</b>، وستُطبع جميع الملصقات بعدها بالشكل نفسه.</p>
<div style="display:flex;gap:18px;flex-wrap:wrap;align-items:flex-start">
<div style="flex:1 1 340px;min-width:300px">
<h4 style="margin:4px 0">مقاس الملصق</h4>
<div class=drg><label>العرض (ملم)${num('w', c.w, 1, 15, 120)}</label><label>الارتفاع (ملم)${num('h', c.h, 1, 10, 120)}</label><label>الهامش الداخلي (ملم)${num('pad', c.pad, 0.5, 0, 10)}</label></div>
<h4 style="margin:10px 0 4px">ضبط الطباعة (إذا ظهر الملصق منزاحاً)</h4><div class=drg><label>إزاحة يمين/يسار (ملم)${num('dx', c.dx || 0, 0.5, -10, 10)}</label><label>إزاحة للأعلى/للأسفل (ملم)${num('dy', c.dy || 0, 0.5, -10, 10)}</label></div><p class=mut style="margin:0 2px 6px">موجب = لليمين / للأسفل، سالب = لليسار / للأعلى.</p>
<label style="display:flex;gap:8px;align-items:center">${chk('brd', c.brd)} إطار حول الملصق</label>
<label>اسم المحل على الملصق<input data-lk="co" value="${e(c.co || '')}" placeholder="${e(UI().co || 'GRAND')}"></label>
<h4 style="margin:10px 0 4px">المحتوى والترتيب</h4><p class=mut style="margin:0 2px 6px">حدّد ما تريد إظهاره، وغيّر ترتيبه بالأسهم.</p>
<div class=ptw><table class=ptb><thead><tr><th>يظهر</th><th>العنصر</th><th>الحجم</th><th></th><th>الترتيب</th></tr></thead><tbody>${c.ord.map((k, n) => rowF(k, n, n == c.ord.length - 1)).join('')}</tbody></table></div>
</div>
<div style="flex:1 1 300px;min-width:280px;position:sticky;top:8px">
<h4 style="margin:4px 0">المعاينة</h4>
<div id=lbpv style="background:#d1d5db;padding:18px;border-radius:12px;display:flex;justify-content:center;align-items:center;min-height:160px;overflow:auto">${pv()}</div>
<div id=lbwarn class=bad style="font-size:13px"></div>
<label style="margin-top:8px">مادة للمعاينة (اسم، رمز بطاقة أو كود)<input id=lbsq autocomplete=off placeholder="${e(s.name || '')}"></label>
<div class=btns style="margin-top:10px"><button class=pri data-a=lbsave>💾 حفظ التنسيق</button><button data-a=lbtest>🖨 طباعة ملصق تجربة</button><button data-a=lbreset>إرجاع الافتراضي</button></div>
<p class=mut style="margin:6px 2px">يُحفظ التنسيق تلقائياً أولاً بأول. اطبع ملصق تجربة واحداً قبل طباعة كمية.</p>
<div class=card style="margin-top:8px;padding:10px 12px"><b>🖨 لتظهر الطباعة مطابقة للمعاينة تماماً</b><ol style="margin:6px 0 0;padding-inline-start:20px;font-size:13px;line-height:1.7"><li>في نافذة الطباعة اختر طابعة الباركود.</li><li>افتح «مزيد من الإعدادات»: <b>المقياس = افتراضي (100%)</b> وليس «ملاءمة»، و<b>الهوامش = بلا</b>، وأزل علامة «الرؤوس والتذييلات».</li><li>بإعدادات الطابعة نفسها (Printing Preferences في الويندوز) اجعل حجم الورق <b>${c.w} × ${c.h} ملم</b> بمقاس الملصق نفسه هنا.</li><li>إذا بقي منزاحاً، عدّل «الإزاحة» في الأعلى بمقدار نصف ملم في كل مرة.</li></ol></div></div></div></div>`;
  };
  const rp = () => {
    const b = $('#lbpv');
    if (b) {
      b.innerHTML = pv();
      pvFit();
    }
  };
  let svT = null;
  const autoSave = () => {
    clearTimeout(svT);
    svT = setTimeout(() => {
      const c = C();
      if (!(c.w >= 15 && c.h >= 10)) return;
      V.quiet = true;
      try {
        put('meta', 'lbl', clone(c));
      } finally {
        V.quiet = false;
      }
    }, 700);
  };
  function setK(path, el) {
    const c = C(),
      p = path.split('.');
    let o = c;
    for (let j = 0; j < p.length - 1; j++) o = o[p[j]];
    const k = p[p.length - 1];
    if (el.type == 'checkbox') o[k] = el.checked ? 1 : 0;
    else if (el.type == 'number') {
      const v = parseFloat(el.value);
      if (isNaN(v)) return;
      o[k] = v;
    } else o[k] = el.value;
    rp();
    autoSave();
  }
  const onEv = ev => {
    const t = ev.target;
    if (!t) return;
    if (t.dataset && t.dataset.lk && V.tab == 'lbl') setK(t.dataset.lk, t);
    else if (t.id == 'lbsq') {
      const q = t.value.trim().toLowerCase();
      if (!q) {
        V.lbs = null;
        return rp();
      }
      const r =
        Object.entries(D.items).find(([, i]) => String(i.tag || '') == q || String(i.code || '').toLowerCase() == q) ||
        Object.entries(D.items).find(
          ([, i]) =>
            String(i.name || '')
              .toLowerCase()
              .includes(q) ||
            String(i.code || '')
              .toLowerCase()
              .includes(q)
        );
      if (r) {
        V.lbs = r[0];
        rp();
      }
    }
  };
  document.addEventListener('input', onEv);
  document.addEventListener('change', ev => {
    if (ev.target && ev.target.type == 'checkbox') onEv(ev);
  });
  const mv = (k, d) => {
    const o = C().ord,
      i = o.indexOf(k),
      j = i + d;
    if (i < 0 || j < 0 || j >= o.length) return;
    [o[i], o[j]] = [o[j], o[i]];
    autoSave();
    render(true);
  };
  Object.assign(A, {
    lbopen: () => {
      V.lbc = lblCfg();
      A.tab({ id: 'lbl' });
    },
    lbup: d => mv(d.id, -1),
    lbdn: d => mv(d.id, 1),
    lbsave: () => {
      const c = C();
      if (!(c.w >= 15 && c.h >= 10)) return toast('المقاس غير صحيح');
      V.quiet = true;
      try {
        put('meta', 'lbl', clone(c));
      } finally {
        V.quiet = false;
      }
      toast('✓ تم حفظ تنسيق الملصق');
    },
    lbreset: () =>
      ask('إرجاع تنسيق الملصق للافتراضي؟', [], () => {
        V.lbc = clone(DEF);
        autoSave();
        render(true);
      }),
    lbtest: () => lblPrint(lblOne(sample(), C()), C())
  });
  setInterval(() => {
    const b = $('#lbpv');
    if (b && !b.dataset.f) {
      b.dataset.f = 1;
      pvFit();
    }
  }, 400);
  try {
    if (!T.find(t => t[0] == 'lbl')) {
      T.push([
        'lbl',
        'تنسيق الملصق',
        () => {
          if (!V.lbc) V.lbc = lblCfg();
          return lblPage();
        }
      ]);
      if (Array.isArray(SUB) && !SUB.includes('lbl') && MODE != 'pos') SUB.push('lbl');
      NI.lbl = NI.items;
      TABP.lbl = 'stk';
      if (!LK.includes('lbl')) LK.push('lbl');
    }
  } catch (x) {
    console.error('lbl init', x);
  }
})();
