/* ════════════════════════════════════════════════════════════
   js-04-home.js — الصفحة الرئيسية ولوحة المؤشرات
   الصفحة الرئيسية (الطقس والساعة والودجات)، ولوحة مؤشرات المبيعات.
   ════════════════════════════════════════════════════════════ */


/* ── الصفحة الرئيسية: الطقس والساعة ── */
const GLB =
  '<svg viewBox="0 0 24 24" width=20 height=20 fill=none stroke=currentColor stroke-width=1.8 stroke-linecap=round stroke-linejoin=round>' +
  '<circle cx=12 cy=12 r=9 /><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg>';
const WXC = [
  ['عمّان', 31.95, 35.93],
  ['إربد', 32.55, 35.85],
  ['الزرقاء', 32.07, 36.09],
  ['العقبة', 29.53, 35.01],
  ['السلط', 32.04, 35.73],
  ['مادبا', 31.72, 35.79],
  ['الكرك', 31.18, 35.7],
  ['معان', 30.19, 35.73],
  ['جرش', 32.27, 35.9],
  ['عجلون', 32.33, 35.75],
  ['المفرق', 32.34, 36.21],
  ['الطفيلة', 30.84, 35.6]
];
const WXS = (b, c) => `<svg viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`,
  WXSUN =
    '<circle cx="32" cy="32" r="11" fill="#fbbf24" stroke="#f59e0b" stroke-width="2"/><g stroke="#fbbf24" stroke-width="3">' +
    '<path d="M32 8v6M32 50v6M8 32h6M50 32h6M15 15l4 4M45 45l4 4M49 15l-4 4M19 45l-4 4"/></g>',
  WXMOON = '<path d="M44 40A18 18 0 0 1 24 14a18 18 0 1 0 20 26z" fill="#fde68a" stroke="#facc15" stroke-width="2"/>',
  WXCLD = (x, y) =>
    `<path d="M${18 + x} ${46 + y}h26a9 9 0 0 0 1-17.9A12 12 0 0 0 22 31a8 8 0 0 0-4 15z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>`,
  WXICO = (c, d) => {
    const sun = d ? WXSUN : WXMOON;
    if (c == 0) return WXS(sun);
    if (c <= 2) return WXS(`<g transform="translate(-6 -8) scale(.7) translate(14 6)">${sun}</g>` + WXCLD(0, 4));
    if (c == 3) return WXS(WXCLD(0, 0));
    if (c == 45 || c == 48)
      return WXS(WXCLD(0, -4) + '<path d="M16 50h32M20 57h24" stroke="#94a3b8" stroke-width="3"/>');
    if ((c >= 71 && c <= 77) || c == 85 || c == 86)
      return WXS(
        WXCLD(0, -6) +
          '<g stroke="#bae6fd" stroke-width="2.5"><path d="M24 48v8M20 52h8M34 50v8M30 54h8M44 48v8M40 52h8"/></g>'
      );
    if (c >= 95)
      return WXS(WXCLD(0, -6) + '<path d="M34 44l-6 9h7l-4 8" stroke="#facc15" stroke-width="3" fill="none"/>');
    if (c >= 51)
      return WXS(
        WXCLD(0, -6) + '<g stroke="#38bdf8" stroke-width="3"><path d="M24 48l-3 8M34 48l-3 8M44 48l-3 8"/></g>'
      );
    return WXS(WXCLD(0, 0));
  },
  WXT = c =>
    c == 0
      ? 'صافٍ'
      : c <= 2
        ? 'غائم جزئياً'
        : c == 3
          ? 'غائم'
          : c == 45 || c == 48
            ? 'ضباب'
            : c >= 95
              ? 'عاصفة رعدية'
              : (c >= 71 && c <= 77) || c == 85 || c == 86
                ? 'ثلوج'
                : c >= 80
                  ? 'زخات مطر'
                  : c >= 61
                    ? 'مطر'
                    : c >= 51
                      ? 'رذاذ'
                      : 'غائم',
  WXCOL = (c, d) =>
    !d
      ? '#6366f1'
      : c == 0
        ? '#fbbf24'
        : c <= 3
          ? '#60a5fa'
          : c >= 95
            ? '#a855f7'
            : c >= 71 && c <= 77
              ? '#93c5fd'
              : c >= 51
                ? '#38bdf8'
                : '#94a3b8';
function wxInner() {
  const w = V.wx,
    ct = V.wxn || '';
  if (!w)
    return `<div class=wxe>${V.wxe ? '<div>تعذر تحميل الطقس</div><button data-a=wxr>إعادة المحاولة</button>' : '<div>جاري تحميل الطقس...</div>'}</div>`;
  const cu = w.current,
    d = w.daily,
    lg = UI().lang == 'en' ? 'en' : 'ar',
    wd = t => new Date(t + 'T12:00').toLocaleDateString(lg, { weekday: 'short' }),
    R = Math.round;
  return (
    `<div class=wxm><div class=wxi>${WXICO(cu.weather_code, cu.is_day)}</div><div class=wxt><b>${R(cu.temperature_2m)}°</b>` +
    `<span>${WXT(cu.weather_code)}</span></div><button class=wxc data-a=wxcity>${ct}</button></div>
<div class=wxd>` +
    `<div><small>إحساس</small><b>${R(cu.apparent_temperature)}°</b></div><div><small>رطوبة</small>` +
    `<b>${R(cu.relative_humidity_2m)}%</b></div><div><small>رياح</small><b dir=ltr>${R(cu.wind_speed_10m)} km/h</b>` +
    `</div></div>
<div class=wxf>${d.time
      .slice(0, 5)
      .map(
        (t, k) =>
          `<div><small>${k ? wd(t) : lg == 'en' ? 'Today' : 'اليوم'}</small>${WXICO(d.weather_code[k], 1)}<b>${R(d.temperature_2m_max[k])}°</b> <small>${R(d.temperature_2m_min[k])}°</small>` +
          `</div>`
      )
      .join('')}</div>`
  );
}
function wxPaint() {
  const el = document.getElementById('wx');
  if (!el) return;
  const w = V.wx;
  el.style.setProperty('--wxc', w ? WXCOL(w.current.weather_code, w.current.is_day) : '#38bdf8');
  el.innerHTML = wxInner();
}
const jf = async (u, ms) => {
  const ac = new AbortController(),
    t = setTimeout(() => ac.abort(), ms || 8000);
  try {
    const r = await fetch(u, { signal: ac.signal });
    if (!r.ok) throw 0;
    return await r.json();
  } finally {
    clearTimeout(t);
  }
};
async function wxLoc(force) {
  const m = UI().wx | 0;
  if (m > 0) {
    const c = WXC[m - 1];
    return { la: c[1], lo: c[2], name: c[0] };
  }
  let c = null;
  try {
    c = JSON.parse(localStorage.getItem('wxl') || 'null');
  } catch (x) {}
  if (!force && c && Date.now() - c.t < 21600000) return c;
  let la,
    lo,
    nm = '';
  try {
    const p = await new Promise((ok, no) =>
      navigator.geolocation
        ? navigator.geolocation.getCurrentPosition(ok, no, { timeout: 7000, maximumAge: 3600000 })
        : no()
    );
    la = p.coords.latitude;
    lo = p.coords.longitude;
  } catch (x) {}
  if (la == null) {
    try {
      const d = await jf('https://ipwho.is/');
      if (d && d.success !== false && d.latitude != null) {
        la = d.latitude;
        lo = d.longitude;
        nm = d.city || '';
      }
    } catch (x) {}
  }
  if (la == null) {
    la = 31.95;
    lo = 35.93;
    nm = 'عمّان';
  }
  try {
    const g = await jf(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${la}&longitude=${lo}&localityLanguage=${UI().lang == 'en' ? 'en' : 'ar'}` +
        ``,
      6000
    );
    nm = g.city || g.locality || g.principalSubdivision || nm;
  } catch (x) {}
  const r = { la, lo, name: nm || 'موقعي', t: Date.now() };
  try {
    localStorage.setItem('wxl', JSON.stringify(r));
  } catch (x) {}
  return r;
}
async function wxLoad(force) {
  const m = UI().wx | 0;
  let c = null;
  try {
    c = JSON.parse(localStorage.getItem('wxc') || 'null');
  } catch (x) {}
  if (!force && c && c.m == m && Date.now() - c.t < 1200000) {
    V.wx = c.d;
    V.wxn = c.n;
    V.wxe = false;
    return wxPaint();
  }
  if (V.wxl) return;
  V.wxl = 1;
  if (!V.wx && c && c.m == m) {
    V.wx = c.d;
    V.wxn = c.n;
    wxPaint();
  }
  try {
    const L = await wxLoc(force),
      d = await jf(
        `https://api.open-meteo.com/v1/forecast?latitude=${L.la}&longitude=${L.lo}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`,
        9000
      );
    if (!d.current || !d.daily) throw 0;
    V.wx = d;
    V.wxn = L.name;
    V.wxe = false;
    try {
      localStorage.setItem('wxc', JSON.stringify({ m, t: Date.now(), d, n: L.name }));
    } catch (x) {}
  } catch (x) {
    V.wxe = true;
  }
  V.wxl = 0;
  wxPaint();
}
const wxBox = () => {
  setTimeout(() => {
    wxPaint();
    wxLoad();
  }, 0);
  return '<div class=wx id=wx></div>';
};
const WGL = [
    ['wx', 'الطقس'],
    ['sales', 'مبيعات اليوم'],
    ['clock', 'الساعة والتاريخ'],
    ['stock', 'تنبيه المخزون']
  ],
  wgOn = () => UI().wg || ['wx'];
const wgX = k => `<button class=wgx data-a=wgx data-k=${k} title="إزالة" aria-label="إزالة">✕</button>`,
  wgToday = () => {
    const t = tdy();
    let n = 0,
      tot = 0,
      rn = 0,
      rt = 0;
    for (const i of Object.values(D.invs)) {
      if (!i.ts) continue;
      const d = new Date(i.ts),
        k =
          d.getFullYear() +
          '-' +
          String(d.getMonth() + 1).padStart(2, '0') +
          '-' +
          String(d.getDate()).padStart(2, '0');
      if (k != t) continue;
      if (i.ret) {
        rn++;
        rt += +i.total || 0;
      } else {
        n++;
        tot += +i.total || 0;
      }
    }
    return { n, tot, rn, rt };
  },
  wgClk = () => {
    const lg = UI().lang == 'en' ? 'en' : 'ar',
      d = new Date();
    return (
      `<small>${d.toLocaleDateString(lg, { weekday: 'long' })}</small><b>${d.toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit', hour12: false })}</b>` +
      `<span>${d.toLocaleDateString(lg, { day: 'numeric', month: 'long', year: 'numeric' })}</span>`
    );
  },
  WGH = {
    wx: () => `<div class="wgw wide">${wgX('wx')}${wxBox()}</div>`,
    sales: () => {
      const x = wgToday();
      return (
        `<div class=wgw>${wgX('sales')}<div class=wc style="--c:#16a34a"><small>مبيعات اليوم</small>` +
        `<b>${M(x.tot)}</b><span>${x.n} فاتورة</span>${x.rn ? `<span class=bad>مرتجع ${M(x.rt)}</span>` : ''}</div>` +
        `</div>`
      );
    },
    clock: () => `<div class=wgw>${wgX('clock')}<div class="wc ck" id=wclk style="--c:#6366f1">${wgClk()}</div></div>`,
    stock: () => {
      const L = Object.values(D.items).filter(i => (i.qty || 0) <= (i.min || 0) && (i.min || i.qty <= 0));
      L.sort((a, b) => (a.qty || 0) - (b.qty || 0));
      return (
        `<div class=wgw>${wgX('stock')}<div class=wc style="--c:${L.length ? '#f59e0b' : '#16a34a'}"><small>تنبيه المخزون</small>${
          L.length
            ? `<b class=bad>${L.length}</b><ul>${L.slice(0, 3)
                .map(i => `<li><span>${e(i.name)}</span><span class=bad>${N(i.qty)}</span></li>`)
                .join('')}</ul>`
            : '<b>✓</b><span>لا يوجد نقص</span>'
        }` + `</div></div>`
      );
    }
  };
function wgBox() {
  const on = wgOn().filter(k => WGH[k]);
  return `<div class=wgs>${on.map(k => WGH[k]()).join('')}</div><button class=wgb data-a=wgedit>${on.length ? '+ إضافة / إزالة ودجات' : '+ إضافة ودجات'}</button>`;
}
setInterval(() => {
  const c = document.getElementById('wclk');
  if (c) c.innerHTML = wgClk();
}, 1000);
function home() {
  const u = UI(),
    h = new Date().getHours(),
    g = h < 12 ? 'صباح الخير' : h < 18 ? 'مساء الخير' : 'مساء الخير',
    dk = u.look == 'dk';
  /* v320: زر الليلي/النهاري جنب زر اللغة (.hmtl) — التبديل بدايرة من الزر (lookSet) */
  return (
    `<div class=hm><div class=hmtl><button class=lgb data-a=lang title="Language">${GLB}<span>${UI().lang == 'en' ? 'عربي' : 'EN'}</span>` +
    `</button><button class="lgb thb" data-a=thsw role=switch aria-checked=${dk} title="${dk ? 'الوضع النهاري' : 'الوضع الليلي'}" aria-label="${dk ? 'الوضع النهاري' : 'الوضع الليلي'}">${snIc(dk ? 'sun' : 'moon', 18)}</button></div><div class=hmt><div class=hmb>${e(u.co || '')}</div><div class=hmg>${g} — ${dt(Date.now())}</div>` +
    `</div>${wgBox()}<div class=hmg2>${[['pos', 'بيع', 'pos', 'شاشة المبيعات وإنشاء الفواتير']]
      /* v362: غير المدير بيشوف بقسم الإعدادات اللغة والاختصارات بس، فالوصف زي اللي جوّاه */
      .concat(SEC.map(([k, l, ic, d]) => ['^' + k, l, ic, k == 'sys' && !can('set') ? 'اللغة واختصارات لوحة المفاتيح' : d]))
      .filter(([k]) => snOk(k))
      /* v359: بيع + أزرار الأقسام (نفس أقسام القائمة الجانبية) */
      .map(([k, l, ic, d]) => `<button class=hmc data-a=sngo data-id="${k}">${snIc(ic, 58)}<b>${e(l)}</b><small>${e(d)}</small></button>`)
      .join('')}</div>` +
    `</div>`
  );
}

/* ── لوحة المؤشرات ── */
function kpiPaint() {
  const x = document.getElementById('kpb');
  if (x) x.innerHTML = kpiBody();
}
function kpiBody() {
  /* v323: المؤشر بيطلع لحاله أول ما تكتمل الفترة (زر فترة سريعة أو التاريخين) — كان يستنى «عرض» فإياد ما كان يشوفه */
  if (!V.kf || !V.kt) return PICKS;
  const f0 = new Date((V.kf || '') + 'T00:00:00'),
    t0 = new Date((V.kt || '') + 'T00:00:00');
  if (!yrOk(f0) || !yrOk(t0) || t0 < f0) return '<p class=bad>اختر فترة صحيحة (تاريخ "إلى" بعد "من")</p>';
  const nd = Math.round((t0 - f0) / 864e5) + 1;
  const t1 = new Date(t0);
  t1.setDate(t1.getDate() + 1);
  const R = accCalc(f0.getTime(), t1.getTime());
  const pf0 = new Date(f0);
  pf0.setDate(pf0.getDate() - nd);
  const P = accCalc(pf0.getTime(), f0.getTime());
  const gr = V.kg || (nd <= 45 ? 'd' : nd <= 200 ? 'w' : nd <= 1100 ? 'm' : 'y'),
    pad = x => String(x).padStart(2, '0');
  const bk = d => {
    if (gr == 'd') return dkey(d.getTime());
    if (gr == 'y') return String(d.getFullYear());
    if (gr == 'm') return d.getFullYear() + '-' + pad(d.getMonth() + 1);
    const x = new Date(d);
    x.setDate(x.getDate() - x.getDay());
    return dkey(x.getTime());
  };
  const B = new Map();
  for (let d = new Date(f0); d < t1; d.setDate(d.getDate() + 1)) {
    const k = bk(d);
    if (!B.has(k)) B.set(k, { k, s: 0, r: 0, c: 0, n: 0 });
  }
  for (const [dk, x] of Object.entries(R.days)) {
    const b = B.get(bk(new Date(dk + 'T00:00:00')));
    if (b) {
      b.s += x.s;
      b.r += x.r;
      b.c += x.c;
      b.n += x.n;
    }
  }
  const A = [...B.values()].map(b => ({ k: b.k, net: b.s - b.r, pf: b.s - b.r - b.c, n: b.n })),
    showP = V.kp !== 0;
  const lbl = k => (gr == 'm' || gr == 'y' ? k : k.slice(8) + '/' + k.slice(5, 7));
  const W = 700,
    H = 300,
    ml = 62,
    mr = 12,
    mt = 14,
    mb = 44,
    pw = W - ml - mr,
    ph = H - mt - mb;
  let hi = Math.max(1e-9, ...A.map(a => a.net), ...(showP ? A.map(a => a.pf) : [0])),
    lo = Math.min(0, ...A.map(a => a.net), ...(showP ? A.map(a => a.pf) : [0]));
  const stp = Math.pow(10, Math.floor(Math.log10(hi - lo || 1)));
  let u = stp;
  for (const m of [1, 2, 2.5, 5, 10]) {
    u = stp * m;
    if ((hi - lo) / u <= 5) break;
  }
  hi = Math.ceil(hi / u) * u;
  lo = Math.floor(lo / u) * u;
  if (hi == lo) hi = lo + u;
  const Y = v => mt + ph - ((v - lo) / (hi - lo)) * ph,
    bw = pw / A.length,
    X = i => ml + bw * i + bw / 2,
    fv = v =>
      Math.abs(v) >= 1000
        ? (v / 1000).toLocaleString('en', { maximumFractionDigits: 1 }) + 'k'
        : v.toLocaleString('en', { maximumFractionDigits: u < 1 ? 2 : 0 });
  let g = '';
  for (let v = lo; v <= hi + u / 1e3; v += u)
    g +=
      `<line x1=${ml} x2=${W - mr} y1=${Y(v)} y2=${Y(v)} stroke="var(--bd)"/><text x=${ml - 6} y=${Y(v) + 4} text-anchor=end font-size=11 fill="var(--mut)">${fv(v)}` +
      `</text>`;
  const bwi = Math.max(1, bw * 0.7),
    ev = Math.ceil(A.length / 9);
  g += A.map(
    (a, i) =>
      `<rect x=${X(i) - bwi / 2} y=${Math.min(Y(a.net), Y(0))} width=${bwi} height=${Math.max(1, Math.abs(Y(a.net) - Y(0)))} rx=2 fill="var(--pri)" opacity=.85>` +
      `<title>${lbl(a.k)} — صافي المبيعات: ${M(a.net)} — ${a.n} فاتورة${showP ? ' — الربح: ' + M(a.pf) : ''}</title>` +
      `</rect>`
  ).join('');
  if (showP)
    g +=
      `<polyline fill=none stroke="#f59e0b" stroke-width=2.5 stroke-linejoin=round points="${A.map((a, i) => X(i) + ',' + Y(a.pf)).join(' ')}"/>` +
      (A.length <= 60
        ? A.map(
            (a, i) =>
              `<circle cx=${X(i)} cy=${Y(a.pf)} r=3 fill="#f59e0b"><title>${lbl(a.k)} — الربح: ${M(a.pf)}` +
              `</title></circle>`
          ).join('')
        : '');
  g += A.map((a, i) =>
    i % ev
      ? ''
      : `<text x=${X(i)} y=${H - mb + 16} text-anchor=middle font-size=11 fill="var(--mut)">${lbl(a.k)}</text>`
  ).join('');
  const best = A.reduce((m, a) => (a.net > m.net ? a : m), A[0]),
    ch = (a, b) => (b > 0 ? Math.round(((a - b) / b) * 1000) / 10 : null),
    cn = ch(R.net, P.net),
    cp = ch(R.gp, P.gp);
  const cs = v =>
    v == null
      ? '<small>لا توجد فترة سابقة للمقارنة</small>'
      : `<small class="${v < 0 ? 'bad' : 'ok'}">${v > 0 ? '▲ ' : v < 0 ? '▼ ' : ''}${Math.abs(v)}% عن الفترة السابقة</small>`;
  const tile = (l, v, x) => `<div class=kt><small>${l}</small><b>${v}</b>${x || ''}</div>`;
  const TI = {};
  for (const iv of [...R.sInv, ...R.rInv]) {
    const g = iv.ret ? -1 : 1,
      L = iv.lines || [],
      sm = L.reduce((s, l) => s + (+l.p || 0) * (+l.q || 0), 0),
      fc = sm > 0 ? (+iv.total || 0) / sm : 1;
    for (const l of L) {
      const k = l.id || l.n,
        x = (TI[k] = TI[k] || { tg: tgOf(l), n: l.n, q: 0, s: 0 });
      x.q += g * (+l.q || 0);
      x.s += g * (+l.p || 0) * (+l.q || 0) * fc;
    }
  }
  const top = Object.values(TI)
    .filter(x => x.q > 0 || x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, 10);
  return (
    `<div class=kgrid>${tile('صافي المبيعات', M(R.net), cs(cn))}${tile('عدد الفواتير', R.n, '<small>مرتجعات: ' + R.nr + '</small>')}${tile('متوسط الفاتورة', M(R.n ? R.gross / R.n : 0))}` +
    `${tile('مجمل الربح', M(R.gp), cs(cp))}${tile('هامش الربح', (R.net ? Math.round((R.gp / R.net) * 1000) / 10 : 0) + '%')}${tile('المرتجعات', M(R.ret), '<small>' + R.nr + ' فاتورة</small>')}` +
    `${tile('الخصومات', M(R.disc))}${tile('المصاريف', M(R.expT))}${tile('صافي الربح (بعد المصاريف)', M(R.np))}${tile('المشتريات', M(R.purT), '<small>' + R.pur.length + ' فاتورة</small>')}` +
    `${tile('أفضل ' + (gr == 'd' ? 'يوم' : gr == 'w' ? 'أسبوع' : gr == 'y' ? 'سنة' : 'شهر'), M(best.net), '<small>' + lbl(best.k) + '</small>')}${tile('متوسط المبيعات اليومي', M(R.net / nd), '<small>' + nd + ' يوم</small>')}` +
    `</div>
<div class=kleg><span><i style="background:var(--pri)"></i>صافي المبيعات</span>${showP ? '<span><i style="background:#f59e0b"></i>مجمل الربح</span>' : ''}<span class=mut>(${gr == 'd' ? 'يومي' : gr == 'w' ? 'أسبوعي' : gr == 'y' ? 'سنوي' : 'شهري'} — ${A.length} نقطة)</span>` +
    `</div>
<svg class=kchart viewBox="0 0 ${W} ${H}" role=img aria-label="مؤشر المبيعات">${g}</svg>
${R.noCost ? '<p class=mut>ملاحظة: ' + R.noCost + ' بند مباع بدون تكلفة، فمجمل الربح قد يظهر أعلى من الحقيقة.</p>' : ''}
<h4>أكثر المواد مبيعاً بالفترة</h4>${aTbl(
      ['رمز البطاقة', 'المادة', 'الكمية', 'المبيعات (' + CUR + ')'],
      top.map(x => [x.tg ? '#' + e(x.tg) : '', e(x.n), N(x.q), M(x.s)])
    )}
<h4>المقبوضات (صافي)</h4>${aRow('كاش', R.pay.cash)}` +
    `${aRow('فيزا', R.pay.visa)}${aRow('CliQ', R.pay.click)}${aRow('دين (آجل)', R.pay.debt)}${R.pay.vch ? aRow('رصيد / قسيمة', R.pay.vch) : ''}`
  );
}
function kpiSet() {
  const gr = V.kg || 'a';
  return (
    `<div class=card><h3>مؤشر المبيعات</h3><div class=drg><label>من تاريخ<input id=kf type=date value="${e(V.kf || '')}" onchange="V.kf=this.value;V.kpr=null;kpiPaint()">` +
    `</label><label>إلى تاريخ<input id=kt type=date value="${e(V.kt || '')}" onchange="V.kt=this.value;V.kpr=null;kpiPaint()">` +
    `</label></div>
<div class=btns><button class=pri data-a=kpgo>عرض</button>${[
      ['7', 'آخر 7 أيام'],
      ['30', 'آخر 30 يوماً'],
      ['month', 'هذا الشهر'],
      ['pmonth', 'الشهر الماضي'],
      ['90', 'آخر 3 أشهر'],
      ['year', 'هذه السنة'],
      ['pyear', 'السنة الماضية'],
      ['all', 'كل الفترة']
    ]
      .map(([k, l]) => `<button class="${V.kpr == k ? 'pri' : ''}" data-a=kpp data-id=${k}>${l}</button>`)
      .join('')}</div>
<div class=btns>${[
      ['a', 'تجميع تلقائي'],
      ['d', 'يومي'],
      ['w', 'أسبوعي'],
      ['m', 'شهري'],
      ['y', 'سنوي']
    ]
      .map(([k, l]) => `<button class="${gr == k ? 'pri' : ''}" data-a=kpg data-id=${k}>${l}</button>`)
      .join('')}` +
    `<button class="${V.kp === 0 ? '' : 'pri'}" data-a=kpl>خط الربح</button></div></div><div class=card id=kpb>${kpiBody()}` +
    `</div>`
  );
}

/* ── الأوامر (أزرار data-a=…) ── */
Object.assign(A, {
wgx: d => saveUI({ wg: wgOn().filter(k => k != d.k) }),
wgedit: () => {
    const m = $('#m'),
      on = wgOn();
    m.innerHTML =
      `<div class=box><h3>ودجات الشاشة الرئيسية</h3>${WGL.map(([k, l]) => `<label class=wgl><input type=checkbox data-w=${k} ${on.includes(k) ? 'checked' : ''}><span>${l}</span></label>`).join('')}<div class=btns>` +
      `<button class=pri id=wgok>تم</button></div></div>`;
    m.style.display = 'flex';
    m.querySelectorAll('[data-w]').forEach(
      c =>
        (c.onchange = () =>
          saveUI({ wg: WGL.map(x => x[0]).filter(k => m.querySelector('[data-w="' + k + '"]').checked) }))
    );
    $('#wgok').onclick = () => {
      m.style.display = 'none';
      render(true);
    };
  },
wxr: () => {
    V.wxe = false;
    V.wxl = 0;
    V.wx = null;
    wxPaint();
    wxLoad(true);
  },
wxcity: () =>
    ask(
      'موقع الطقس',
      [['c', 'الموقع', 'sel', UI().wx | 0, WXC.map((c, i) => [i + 1, { name: c[0] }]), 'تلقائي (حسب موقعي)']],
      o => {
        const n = +o.c || 0;
        V.wx = null;
        V.wxl = 0;
        saveUI({ wx: n });
        wxPaint();
        wxLoad(true);
      }
    ),
kpipg: () => {
    V.sv = 'kpi';
    V.kf = V.kt = undefined;
    V.kpr = null;
    V.kg = null;
    render(true);
  },
kpp: d => {
    const n = new Date(),
      p = x => dkey(x.getTime());
    let f = new Date(n),
      t = new Date(n);
    const id = d.id;
    if (id == '7') f.setDate(f.getDate() - 6);
    else if (id == '30') f.setDate(f.getDate() - 29);
    else if (id == '90') f.setDate(f.getDate() - 89);
    else if (id == 'month') f = new Date(n.getFullYear(), n.getMonth(), 1);
    else if (id == 'pmonth') {
      f = new Date(n.getFullYear(), n.getMonth() - 1, 1);
      t = new Date(n.getFullYear(), n.getMonth(), 0);
    } else if (id == 'pyear') {
      f = new Date(n.getFullYear() - 1, 0, 1);
      t = new Date(n.getFullYear() - 1, 11, 31);
    } else if (id == 'all') {
      let m = Infinity,
        x = 0;
      for (const i of Object.values(D.invs)) {
        const v = +i.ts;
        if (v > 0) {
          if (v < m) m = v;
          if (v > x) x = v;
        }
      }
      f = isFinite(m) ? new Date(m) : new Date(n);
      if (x > n.getTime()) t = new Date(x);
    } else f = new Date(n.getFullYear(), 0, 1);
    V.kf = p(f);
    V.kt = p(t);
    V.kg = null;
    V.kpr = id;
    render(true);
  },
kpgo: () => {
    if (!V.kf || !V.kt) return toast(PICKT);
    kpiPaint();
  },
kpg: d => {
    V.kg = d.id == 'a' ? null : d.id;
    render(true);
  },
kpl: () => {
    V.kp = V.kp === 0 ? 1 : 0;
    render(true);
  },
});
