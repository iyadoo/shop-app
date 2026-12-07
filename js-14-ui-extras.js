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
/* v211: أيقونات الإعدادات — شكل آيفون على الجوال، وشكل مرتب للكمبيوتر */
(function () {
  const P = 'html:not(#z):not(#y):not(#x)';
  const T = [
    '#fff4d6,#ffe7a8',
    '#ffe1e1,#ffc9c9',
    '#dfeeff,#c6e0ff',
    '#dcf7f4,#bfeee8',
    '#ece8ff,#dcd3ff',
    '#e3f8e6,#c8efcf',
    '#fff0e0,#ffdcb8',
    '#eef0f4,#dfe3ea'
  ];
  const tint = T.map(
    (c, i) => `${P} .rbr .rbi:nth-child(8n+${i + 1}) svg{background:linear-gradient(160deg,${c})!important}`
  ).join('\n');
  const css = `@media screen{
${P} .rbn{overflow:visible!important;background:transparent!important}
${P} .rbg{border:0!important;flex:none!important}
${P} .rbc{order:-1!important;text-align:start!important;border:0!important;padding:0!important;font-weight:600!important;color:#8e8e93!important}
${P} .rbr{display:grid!important;flex:none!important}
${P} .rbi{width:auto!important;min-height:0!important;padding:0!important;border:0!important;background:transparent!important;box-shadow:none!important;border-radius:0!important;color:#1d1d1f!important;-webkit-tap-highlight-color:transparent;transition:transform .12s;display:flex!important;flex-direction:column!important;align-items:center!important}
${P} .rbi:hover,${P} .rbi:focus{background:transparent!important;border:0!important;outline:none}
${P} .rbi svg{box-sizing:border-box;flex:none;border:0;box-shadow:inset 0 1px 0 rgba(255,255,255,.8),0 0 0 .5px rgba(0,0,0,.06),0 6px 14px -8px rgba(0,0,0,.3);transition:transform .15s,box-shadow .15s}
${P} .rbi:active{transform:scale(.9)}
${P} .rbi span{line-height:1.25!important;color:#1d1d1f!important;display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-align:center}
${tint}
}
/* الجوال: مثل الشاشة الرئيسية للآيفون */
@media screen and (max-width:700px){
${P} .rbn{display:flex!important;flex-direction:column!important;gap:12px!important;padding:12px 10px 14px!important}
${P} .rbg{display:flex!important;flex-direction:column!important;width:100%!important;padding:12px 8px 14px!important;border-radius:22px!important;background:rgba(255,255,255,.6)!important;box-shadow:0 0 0 .5px rgba(0,0,0,.05),0 6px 18px -12px rgba(0,0,0,.2)!important}
${P} .rbc{margin:0 8px 12px!important;font-size:13px!important}
${P} .rbr{grid-template-columns:repeat(4,1fr)!important;gap:12px 2px!important}
${P} .rbi{gap:6px!important;font-size:12px!important;font-weight:500!important}
${P} .rbi svg{width:48px!important;height:48px!important;padding:7px;border-radius:12px}
${P} .rbi span{max-width:72px;font-size:11.5px!important}
}
@media screen and (max-width:360px){${P} .rbr{grid-template-columns:repeat(3,1fr)!important}}
/* الكمبيوتر: مجموعات متجاورة بشكل مرتب */
@media screen and (min-width:701px){
${P} .rbn{display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;gap:8px!important;padding:10px!important;align-items:stretch}
${P} .rbg{display:flex!important;flex-direction:column!important;width:auto!important;padding:6px 8px 8px!important;border-radius:14px!important;background:rgba(255,255,255,.65)!important;box-shadow:0 0 0 .5px rgba(0,0,0,.06),0 6px 18px -12px rgba(0,0,0,.18)!important}
${P} .rbc{margin:0 2px 6px!important;font-size:11px!important}
${P} .rbr{grid-auto-flow:column!important;grid-auto-columns:66px!important;gap:2px!important}
${P} .rbi{gap:4px!important;padding:5px 1px!important;border-radius:12px!important;font-size:11px!important;font-weight:500!important}
${P} .rbi:hover{background:rgba(0,0,0,.04)!important}
${P} .rbi svg{width:34px!important;height:34px!important;padding:6px;border-radius:10px}
${P} .rbi:hover svg{transform:translateY(-2px);box-shadow:inset 0 1px 0 rgba(255,255,255,.8),0 0 0 .5px rgba(0,0,0,.08),0 12px 20px -10px rgba(0,0,0,.35)}
${P} .rbi span{max-width:64px;font-size:11px!important}
}
/* v251: الزر المفتوح معلّم */
${P} .rbi.on svg{box-shadow:0 0 0 2px var(--a1,#007aff),0 6px 14px -8px rgba(0,0,0,.3)!important}
${P} .rbi.on span{font-weight:700!important}
/* v251-252: شريط الإعدادات: صف واحد قابل للتمرير، بالحجم نفسه في جميع الشاشات (عناوين المجموعات صغيرة، ومخفية على الجوال) */
${P} .rbw.rbmini{margin-bottom:10px!important}
/* v252: عنوان الصفحة وزر الرجوع في سطر واحد، كي لا يتغير ارتفاع العنوان بين الشاشات */
${P} .x35h .gbk{white-space:nowrap!important}
${P} .x35h .x35t b,${P} .x35h .x35t small{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
${P} .rbmini .rbn{flex-direction:row!important;flex-wrap:nowrap!important;overflow-x:auto!important;gap:6px!important;padding:6px 8px!important}
${P} .rbmini .rbg{width:auto!important;flex:none!important;padding:3px 5px!important;border-radius:12px!important}
${P} .rbmini .rbc{font-size:10px!important;margin:0 2px 2px!important;line-height:1.2!important}
@media screen and (max-width:700px){${P} .rbmini .rbc{display:none!important}}
${P} .rbmini .rbr{display:flex!important;gap:2px!important}
${P} .rbmini .rbi{width:58px!important;padding:4px 1px!important;gap:3px!important}
${P} .rbmini .rbi svg{width:28px!important;height:28px!important;padding:4px!important;border-radius:8px!important}
${P} .rbmini .rbi span{max-width:56px!important;font-size:10.5px!important}`;
  const st = document.createElement('style');
  st.id = 'rbgrid2';
  st.textContent = css;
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
  /* v274/v277: تصاميم البرنامج يختار بينهم من الإعدادات (الأسماء هون، والقائمة LOOKS بـ js-04-core) */
  const LKN = { '': 'الحالي (Apple)', lg: 'زجاج سائل', dk: 'ليلي احترافي' };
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
html.ui35 .rbi[data-a=ui35]{display:none!important}
.lkg{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;margin:10px 0 4px}
html:not(#z):not(#y):not(#x) .lkg .lkb{display:flex;flex-direction:column;align-items:stretch;gap:8px;padding:8px!important;border-radius:18px!important;background:rgba(118,118,128,.08)!important;border:2px solid transparent!important;box-shadow:none!important;color:var(--fg)!important;font-size:13px;font-weight:600;min-height:0!important;height:auto!important;transform:none!important;filter:none!important}
html:not(#z):not(#y):not(#x) .lkg .lkb.on{border-color:var(--pri)!important;background:color-mix(in srgb,var(--pri) 8%,transparent)!important}
.lkp{display:grid;grid-template-columns:1fr 2fr 1.3fr;gap:5px;height:64px;padding:6px;border-radius:12px;box-sizing:border-box}
.lkp i{border-radius:7px}
.lk-def .lkp{background:#f5f5f7}.lk-def .lkp i{background:#fff;box-shadow:0 0 0 .5px rgba(0,0,0,.08),0 2px 6px rgba(0,0,0,.06)}
.lk-lg .lkp{background:radial-gradient(60px 50px at 80% 0,color-mix(in srgb,var(--pri) 45%,transparent),transparent),radial-gradient(60px 50px at 10% 100%,rgba(245,185,113,.6),transparent),#e8edf4}
.lk-lg .lkp i{background:rgba(255,255,255,.55);border:1px solid rgba(255,255,255,.9);box-shadow:inset 0 1px 0 #fff}
.lk-dk .lkp{background:#0e1014}.lk-dk .lkp i{background:#161a21;border:1px solid #2a2f39}.lk-dk .lkp i:last-child{background:var(--pri);border:0}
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
