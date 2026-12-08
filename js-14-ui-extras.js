/* ===== كتلة 33 ===== */
/* v209: شاشة تغيير السعر مع لوحة أرقام */
(function () {
  const css = `#m .npx{width:min(360px,94vw);padding:22px 20px 18px;border-radius:30px;background:linear-gradient(180deg,rgba(255,255,255,.86),rgba(246,246,250,.8));border:1px solid rgba(255,255,255,.9);box-shadow:inset 0 1px 0 #fff,0 0 0 .5px rgba(0,0,0,.08),0 30px 70px -20px rgba(0,0,0,.35);-webkit-backdrop-filter:blur(40px) saturate(1.8);backdrop-filter:blur(40px) saturate(1.8);color:#1d1d1f;animation:npin .22s cubic-bezier(.2,.9,.3,1.2)}
@keyframes npin{from{transform:scale(.94);opacity:0}to{transform:none;opacity:1}}
.npx .nph{text-align:center;font-size:13px;color:#6e6e73;margin:0 0 2px;font-weight:500}
.npx .npn{text-align:center;font-size:17px;font-weight:700;margin:0 0 12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.npx .npd{direction:ltr;display:flex;align-items:baseline;justify-content:center;gap:8px;padding:14px 16px;border-radius:20px;background:rgba(118,118,128,.1);margin-bottom:6px;min-height:64px}
.npx .npd b{font-size:40px;font-weight:600;letter-spacing:-.5px;font-variant-numeric:tabular-nums;max-width:100%;overflow:hidden;text-overflow:ellipsis}
.npx .npd b.fr{color:#007aff}
.npx .npd span{font-size:15px;color:#8e8e93;font-weight:600}
.npx .npo{text-align:center;font-size:12.5px;color:#8e8e93;margin-bottom:14px;direction:rtl}
.npx .npo .up{color:#34c759}.npx .npo .dn{color:#ff3b30}
.npx .npk{direction:ltr;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.npx .npk button{height:58px;border-radius:18px;border:1px solid rgba(255,255,255,.9);background:linear-gradient(180deg,rgba(255,255,255,.95),rgba(244,244,248,.9));box-shadow:inset 0 1px 0 #fff,0 0 0 .5px rgba(0,0,0,.07),0 4px 12px -6px rgba(0,0,0,.2);font-size:24px;font-weight:500;color:#1d1d1f;cursor:pointer;transition:transform .08s,background .15s;font-family:inherit;padding:0;display:flex;align-items:center;justify-content:center}
.npx .npk button:hover{background:#fff}
.npx .npk button:active,.npx .npk button.hit{transform:scale(.93);background:rgba(0,122,255,.12)}
.npx .npk button.fn{background:rgba(118,118,128,.12);font-size:20px;color:#3a3a3c}
.npx .npk button.fn:active,.npx .npk button.fn.hit{background:rgba(118,118,128,.24)}
.npx .npa{display:grid;grid-template-columns:1fr 1.6fr;gap:10px;margin-top:14px}
.npx .npa button{height:52px;border-radius:26px;font-size:16px;font-weight:600;cursor:pointer;font-family:inherit;border:1px solid rgba(255,255,255,.85)}
.npx .npa .no{background:rgba(118,118,128,.14);color:#1d1d1f}
.npx .npa .ok{color:#fff;border-color:rgba(255,255,255,.35);background:linear-gradient(180deg,rgba(72,214,110,.95),rgba(40,180,80,.95));box-shadow:inset 0 1px 0 rgba(255,255,255,.45),0 10px 24px -10px rgba(40,180,80,.7)}
.npx .npa .ok:active,.npx .npa .no:active{transform:scale(.97)}`;
  const st = document.createElement('style');
  st.id = 'npcss';
  st.textContent = css;
  document.head.appendChild(st);
  const cur = () => {
    try {
      return CUR;
    } catch (x) {
      return 'JD';
    }
  };
  const fm = v => {
    const n = +v || 0;
    return (Math.round(n * 1000) / 1000).toString();
  };
  function pad(title, name, val, cb) {
    const m = $('#m');
    let s = fm(val),
      fresh = true;
    const orig = +val || 0;
    m.innerHTML = `<div class="box npx"><p class=nph>${e(title)}</p><p class=npn>${e(name)}</p>
<div class=npd><b class=fr id=npv></b><span>${e(cur())}</span></div><div class=npo id=npo></div>
<div class=npk>${['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'].map(k => `<button type=button data-k="${k}" class="${k == '⌫' || k == '.' ? 'fn' : ''}">${k}</button>`).join('')}</div>
<div class=npa><button type=button class=no id=npno>إلغاء</button><button type=button class=ok id=npok>تأكيد السعر</button></div></div>`;
    m.style.display = 'flex';
    const v = m.querySelector('#npv'),
      o = m.querySelector('#npo');
    const draw = () => {
      v.textContent = s === '' ? '0' : s;
      v.classList.toggle('fr', fresh);
      const n = parseFloat(s) || 0;
      if (n === orig || !orig) o.innerHTML = 'السعر الحالي: ' + fm(orig) + ' ' + e(cur());
      else {
        const d = Math.round(((n - orig) / orig) * 1000) / 10;
        o.innerHTML =
          'السعر الحالي: ' +
          fm(orig) +
          ' — <span class=' +
          (d > 0 ? 'up' : 'dn') +
          '>' +
          (d > 0 ? '+' : '') +
          d +
          '%</span>';
      }
    };
    const key = k => {
      if (k == '⌫') {
        if (fresh) {
          s = '';
          fresh = false;
        } else s = s.slice(0, -1);
      } else if (k == 'C') {
        s = '';
        fresh = false;
      } else {
        if (fresh) {
          s = '';
          fresh = false;
        }
        if (k == '.') {
          if (s.includes('.')) return;
          s = (s || '0') + '.';
        } else {
          const p = s.split('.');
          if (p[1] != null && p[1].length >= 3) return;
          if (s.replace('.', '').length >= 9) return;
          s = (s === '0' ? '' : s) + k;
        }
      }
      draw();
    };
    const close = () => {
      m.style.display = 'none';
      removeEventListener('keydown', kd, true);
    };
    const done = () => {
      const n = parseFloat(s);
      if (!isFinite(n) || n < 0) return toast('اكتب سعراً صحيحاً');
      close();
      cb(Math.round(n * 1000) / 1000);
    };
    const flash = k => {
      const b = m.querySelector(`[data-k="${k}"]`);
      if (b) {
        b.classList.add('hit');
        setTimeout(() => b.classList.remove('hit'), 110);
      }
    };
    function kd(ev) {
      if (m.style.display == 'none') return removeEventListener('keydown', kd, true);
      let k = ev.key;
      if (k == ',' || k == 'Decimal') k = '.';
      if (/^[0-9.]$/.test(k)) {
        key(k);
        flash(k);
      } else if (k == 'Backspace') {
        key('⌫');
        flash('⌫');
      } else if (k == 'Delete') {
        key('C');
      } else if (k == 'Enter' || k == 'NumpadEnter') done();
      else if (k == 'Escape') close();
      else if (/^[٠-٩]$/.test(k)) {
        const d = String('٠١٢٣٤٥٦٧٨٩'.indexOf(k));
        key(d);
        flash(d);
      } else return;
      ev.preventDefault();
      ev.stopPropagation();
    }
    addEventListener('keydown', kd, true);
    m.querySelectorAll('.npk button').forEach(
      b =>
        (b.onclick = ev => {
          ev.stopPropagation();
          key(b.dataset.k);
        })
    );
    m.querySelector('#npno').onclick = ev => {
      ev.stopPropagation();
      close();
    };
    m.querySelector('#npok').onclick = ev => {
      ev.stopPropagation();
      done();
    };
    try {
      document.activeElement && document.activeElement.blur();
    } catch (x) {}
    draw();
  }
  window.pricePad = pad;
  A.chg = () => {
    const l = V.cart[V.sel];
    if (!l) return toast('اختر مادة من الفاتورة أولاً');
    pad('تغيير السعر', l.n, l.p, p => {
      l.p = p;
      render(true);
      const f = $('#q');
      if (f) f.focus();
    });
  };
})();

/* ===== كتلة 35 ===== */
/* v252: عنوان الصفحة وزر الرجوع في سطر واحد، كي لا يتغير ارتفاع العنوان بين الشاشات (أيقونات شريط الإعدادات انشالت مع الشريط بـ v287) */
(function () {
  const P = 'html:not(#z):not(#y):not(#x)';
  const st = document.createElement('style');
  st.id = 'rbgrid2';
  st.textContent = `${P} .x35h .gbk{white-space:nowrap!important}
${P} .x35h .x35t b,${P} .x35h .x35t small{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}`;
  document.head.appendChild(st);
})();

/* ===== كتلة 36 ===== */
/* v212: اعتماد تصميم Apple كثيم ثابت + اختيار لون البرنامج بنفس المظهر */
(function () {
  try {
    localStorage.setItem('ui35', '1');
  } catch (x) {}
  document.documentElement.classList.add('ui35');
  const COL = [
    ['#c8e65a', 'ليموني'],
    ['#0f766e', 'أخضر بترولي'],
    ['#007aff', 'أزرق'],
    ['#0a84a8', 'سماوي'],
    ['#34a853', 'أخضر'],
    ['#5856d6', 'نيلي'],
    ['#af52de', 'بنفسجي'],
    ['#ff2d55', 'زهري'],
    ['#ff3b30', 'أحمر'],
    ['#f57c00', 'برتقالي'],
    ['#a2845e', 'بني'],
    ['#1c1c1e', 'أسود'],
    ['#636366', 'رمادي']
  ];
  /* v287: التصميمين (الأسماء هون، والقائمة LOOKS بـ js-04-core) */
  const LKN = { '': 'نهاري', dk: 'ليلي' };
  const css = `.acg{display:grid;grid-template-columns:repeat(auto-fill,minmax(74px,1fr));gap:14px 6px;margin:10px 0 4px}
.acb{display:flex;flex-direction:column;align-items:center;gap:6px;background:none!important;border:0!important;box-shadow:none!important;padding:4px 0!important;cursor:pointer;font-size:12px;color:var(--fg)!important;font-family:inherit;min-height:0!important}
.acb i{position:relative;width:46px;height:46px;border-radius:50%;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 0 0 .5px rgba(0,0,0,.1),0 6px 14px -6px rgba(0,0,0,.35);transition:transform .15s}
.acb:hover i{transform:scale(1.08)}.acb:active i{transform:scale(.92)}
html:not(#z):not(#y):not(#x) .acb.on i{box-shadow:0 0 0 3px var(--card,#fff),0 0 0 5.5px var(--c,#888)!important,0 6px 14px -6px rgba(0,0,0,.35)}
.acb.on i:after{content:'';position:absolute;left:50%;top:46%;width:9px;height:17px;border:solid #fff;border-width:0 3px 3px 0;transform:translate(-50%,-50%) rotate(45deg)}
.acb input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%}
.acb .rb{background:conic-gradient(#ff3b30,#ff9500,#ffcc00,#34c759,#00c7be,#007aff,#5856d6,#af52de,#ff2d55,#ff3b30)}
.acp{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:12px;padding:14px;border-radius:18px;background:rgba(118,118,128,.08)}
.acp .b1{padding:9px 18px;border-radius:999px;background:var(--pri);color:var(--on,#fff);font-weight:600;font-size:14px}
.acp .b2{padding:9px 18px;border-radius:999px;background:color-mix(in srgb,var(--pri) 14%,transparent);color:var(--pri);font-weight:600;font-size:14px}
.acp .tg{width:46px;height:28px;border-radius:999px;background:var(--pri);position:relative}.acp .tg:after{content:'';position:absolute;top:2px;right:2px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 2px 4px rgba(0,0,0,.25)}
.acp .ln{flex:1;min-width:80px;height:6px;border-radius:3px;background:linear-gradient(90deg,var(--pri) 62%,rgba(118,118,128,.2) 62%)}
.lkg{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;margin:10px 0 4px}
html:not(#z):not(#y):not(#x) .lkg .lkb{display:flex;flex-direction:column;align-items:stretch;gap:8px;padding:8px!important;border-radius:18px!important;background:rgba(118,118,128,.08)!important;border:2px solid transparent!important;box-shadow:none!important;color:var(--fg)!important;font-size:13px;font-weight:600;min-height:0!important;height:auto!important;transform:none!important;filter:none!important}
html:not(#z):not(#y):not(#x) .lkg .lkb.on{border-color:var(--pri)!important;background:color-mix(in srgb,var(--pri) 8%,transparent)!important}
.lkp{display:grid;grid-template-columns:1fr 2fr 1.3fr;gap:5px;height:64px;padding:6px;border-radius:12px;box-sizing:border-box}
.lkp i{border-radius:7px}
.lk-def .lkp{background:radial-gradient(60px 50px at 20% 10%,rgba(190,224,80,.5),transparent),radial-gradient(60px 50px at 90% 100%,rgba(60,180,165,.3),transparent),#edf1ea}
.lk-def .lkp i{background:rgba(255,255,255,.75);border:1px solid rgba(12,28,34,.08)}.lk-def .lkp i:last-child{background:var(--pri);border:0;border-radius:999px}
.lk-dk .lkp{background:radial-gradient(60px 50px at 20% 10%,rgba(176,214,64,.3),transparent),radial-gradient(60px 50px at 90% 100%,rgba(30,150,140,.32),transparent),#081116}
.lk-dk .lkp i{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12)}.lk-dk .lkp i:last-child{background:var(--pri);border:0;border-radius:999px}
html:not(#z):not(#y):not(#x) .acg .acb,html:not(#z):not(#y):not(#x) .acg .acb:is(.on,:hover,:focus,:active){background:none!important;border:0!important;box-shadow:none!important;outline:none!important;padding:4px 0!important;min-height:0!important;height:auto!important;width:auto!important}`;
  const st = document.createElement('style');
  st.id = 'acccss';
  st.textContent = css;
  document.head.appendChild(st);
  const box = () => {
    let u = {};
    try {
      u = UI() || {};
    } catch (x) {}
    const cur = (u.pri || '#0f766e').toLowerCase();
    const known = COL.some(([c]) => c == cur);
    const look = LOOKS.includes(u.look) ? u.look : '';
    return `<label class=mut style="display:block;margin-top:14px">تصميم البرنامج</label>
<div class=lkg>${LOOKS.map(k => [k, LKN[k]]).map(([k, l]) => `<button type=button class="lkb lk-${k || 'def'} ${look == k ? 'on' : ''}" data-a=look data-id="${k}"><span class=lkp><i></i><i></i><i></i></span><span>${l}</span></button>`).join('')}</div>
<label class=mut style="display:block;margin-top:14px">لون البرنامج</label>
<div class=acg>${COL.map(([c, l]) => `<button type=button class="acb ${cur == c ? 'on' : ''}" data-a=acc data-id="${c}" style="--c:${c}"><i style="background:${c}"></i><span style="color:var(--fg)">${l}</span></button>`).join('')}
<label class="acb ${known ? '' : 'on'}" style="--c:${known ? '#888' : cur}"><i class=rb style="${known ? '' : `background:${cur}`}"><input type=color value="${cur}" onchange="A.acc({id:this.value})"></i><span style="color:var(--fg)">لون مخصص</span></label></div>
<div class=acp><span class=b1>زر رئيسي</span><span class=b2>زر ثانوي</span><span class=tg></span><span class=ln></span></div>
<p class=mut style="margin:6px 2px 0;font-size:12.5px">اللون يتغيّر في الأزرار والأيقونات والتحديد في جميع الشاشات، مع كل التصاميم.</p>`;
  };
  A.acc = d => {
    const c = String(d.id || '').toLowerCase();
    if (!/^#[0-9a-f]{6}$/.test(c)) return;
    saveUI({ pri: c, skin: '', theme: 'light' });
  };
  A.look = d => saveUI({ look: LOOKS.includes(d.id) ? d.id : '' });
  try {
    const P0 = window.pageSet;
    if (typeof P0 == 'function' && !P0.__acc) {
      const P = function () {
        let h = P0.apply(this, arguments);
        const a = h.indexOf('<label class=mut style="display:block;margin-top:12px">ثيمات البرنامج</label>');
        const b = h.indexOf('<label class=mut style="display:block;margin-top:12px">حجم الأيقونات');
        if (a >= 0 && b > a) h = h.slice(0, a) + box() + h.slice(b);
        return h;
      };
      P.__acc = 1;
      window.pageSet = P;
      try {
        pageSet = P;
      } catch (x) {}
    }
  } catch (x) {
    console.error('v212', x);
  }
})();

/* ===== كتلة 37 ===== */
/* v214: نتائج البحث وقوائم المواد بشاشة المبيعات بنفس تصميم Apple */
(function () {
  const P = 'html:not(#z):not(#y):not(#x)';
  const css = `@media screen{
${P} .flist{background:rgba(255,255,255,.72)!important;background-image:none!important;border:1px solid rgba(255,255,255,.95)!important;border-radius:22px!important;box-shadow:0 0 0 .5px rgba(0,0,0,.06),0 10px 30px -16px rgba(30,40,70,.22)!important;-webkit-backdrop-filter:blur(30px) saturate(1.8);backdrop-filter:blur(30px) saturate(1.8);padding:8px!important;gap:2px!important}
${P} .flist::before,${P} .flist::after{display:none!important}
${P} .flist .shd{background:transparent!important;border:0!important;padding:6px 8px 10px!important;margin:0!important;display:flex;align-items:center;justify-content:space-between}
${P} .flist .shd b{color:#1d1d1f!important;font-size:15px!important;font-weight:700!important}
${P} .flist .shd button{background:rgba(118,118,128,.12)!important;color:#3a3a3c!important;border:0!important;box-shadow:none!important;border-radius:999px!important;padding:5px 12px!important;min-height:0!important;font-size:12.5px!important;font-weight:600!important}
${P} .flist .shd button:hover{background:rgba(118,118,128,.2)!important}
${P} .flist .frow{background:transparent!important;background-image:none!important;border:0!important;border-radius:14px!important;box-shadow:none!important;padding:9px 10px!important;margin:0!important;color:#1d1d1f!important;transition:background .12s;position:relative}
${P} .flist .frow+.frow::before{content:'';position:absolute;top:0;inset-inline:60px 12px;height:.5px;background:rgba(60,60,67,.16)}
${P} .flist .frow:hover{background:rgba(118,118,128,.08)!important}
${P} .flist .frow.act{background:color-mix(in srgb,var(--pri) 10%,#fff)!important;box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--pri) 45%,transparent)!important}
${P} .flist .frow.act::before,${P} .flist .frow.act+.frow::before{display:none}
${P} .flist .frow .lt{width:40px!important;height:40px!important;min-width:40px;border-radius:12px!important;background:color-mix(in srgb,var(--pri) 13%,#fff)!important;background-image:none!important;color:var(--pri)!important;border:0!important;box-shadow:inset 0 0 0 .5px color-mix(in srgb,var(--pri) 25%,transparent)!important;font-weight:700!important;font-size:16px!important;display:flex!important;align-items:center;justify-content:center}
${P} .flist .frow .ftx b{color:#1d1d1f!important;font-size:15px!important;font-weight:600!important}
${P} .flist .frow .ftx small{color:#8e8e93!important;font-size:12px!important}
${P} .flist .frow .ftx small u{text-decoration:none!important;color:#3a3a3c!important;font-weight:600}
${P} .flist .frow .ftx small u.bad{color:#ff3b30!important}
${P} .flist .frow .ip{color:#1d1d1f!important;background:rgba(118,118,128,.1)!important;border:0!important;border-radius:10px!important;padding:5px 10px!important;font-weight:600!important;font-variant-numeric:tabular-nums}
${P} .flist .frow.act .ip{background:var(--pri)!important;color:var(--on,#fff)!important}
${P} .flist .frow:active{transform:scale(.99)}
${P} #ivr:not(:empty){background:rgba(255,255,255,.92)!important;background-image:none!important;border:1px solid rgba(255,255,255,.95)!important;border-radius:18px!important;box-shadow:0 0 0 .5px rgba(0,0,0,.08),0 18px 40px -18px rgba(30,40,70,.35)!important;-webkit-backdrop-filter:blur(30px) saturate(1.8);backdrop-filter:blur(30px) saturate(1.8);padding:6px!important}
${P} :is(#ivr button,button.row[data-nr]){background:transparent!important;background-image:none!important;border:0!important;border-radius:12px!important;box-shadow:none!important;color:#1d1d1f!important;padding:9px 12px!important;text-align:start;min-height:0!important}
${P} :is(#ivr button,button.row[data-nr]):hover{background:rgba(118,118,128,.08)!important}
${P} :is(#ivr button,button.row[data-nr]).act{background:color-mix(in srgb,var(--pri) 10%,#fff)!important;box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--pri) 45%,transparent)!important}
${P} :is(#ivr button,button.row[data-nr]) :is(span,b){color:#1d1d1f!important}
${P} :is(#ivr button,button.row[data-nr]) small{color:#8e8e93!important}
}`;
  const st = document.createElement('style');
  st.id = 'srchcss';
  st.textContent = css;
  document.head.appendChild(st);
})();
