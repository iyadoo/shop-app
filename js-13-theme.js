/* ════════════════════════════════════════════════════════════
   js-13-theme.js — المظهر: تصاميم 2035 و visionOS، شريط البحث، خط اسم الشركة، وإعدادات الشكل.
   كل قسم بيضيف ستايل (<style>) فوق اللي قبله — الترتيب مهم لأنه اللاحق بيغلب السابق. الأقسام:
   ١. v201: تصميم 2035 + زر إغلاق الصندوق الأخضر الزجاجي + إزالة رأس وتذييل المتصفح من طباعة الفاتورة
   ٢. v202: تصميم 2035 الجديد كلياً (Aurora Glass) + دليل المواد يفتح مسكّر
   ٣. v203: تصميم visionOS الفاتح + رئيسية جديدة كلوحة أرقام حيّة
   ٤. v204: لمسات تناسق تصميم visionOS
   ٥. v205: أسلوب آبل + بحث بدون إطار + مرتجع أحمر وCheckout أخضر زجاجي
   ٦. v206: بحث زي الآيفون + رقم فاتورة المرتجع أحمر + توحيد الأخضر
   ٧. v207: شريط بحث Liquid Glass زي iOS
   ٨. v208: شريط بحث زجاجي فاتح + خط وحجم اسم الشركة
   ٩. v287: الثيمين «نهاري» و«ليلي» (html[data-look=dk]) — زجاج، توهّج، أزرار كبسولة؛ مكان ثيمات v274 وv277 (v352: وفي ثالث «ناعم» Soft UI = data-look=sf، v363: ورابع «ملوّن» = data-look=cl)
   ════════════════════════════════════════════════════════════ */

/* ════════════════════════════════════════════════════════════
   ١. v201
   ════════════════════════════════════════════════════════════ */
/* v201: تصميم 2035 + زر إغلاق الصندوق الأخضر الزجاجي + إزالة رأس وتذييل المتصفح من طباعة الفاتورة */
(function () {
  const ON = () => true;
  const apply = () => document.documentElement.classList.toggle('ui35', ON());
  apply();
  A.ui35 = () => {};
  /* v322: الـCSS اللي كان هون (#ui35css) كان ينكتب فوقه فوراً بالقسم ٣ — انشال (ما كان إله أي أثر) */
})();

/* ════════════════════════════════════════════════════════════
   ٢. v202
   ════════════════════════════════════════════════════════════ */
/* v202: تصميم 2035 الجديد كلياً (Aurora Glass) + دليل المواد يفتح مسكّر */
(function () {
  const lk = document.createElement('link');
  lk.rel = 'stylesheet';
  lk.href = 'https://fonts.googleapis.com/css2?family=Readex+Pro:wght@300;400;500;600;700&display=swap';
  /* v297: الخط بيتحمّل بالخلفية (media=print لحد ما يوصل) — قبل كان يوقّف تحميل باقي ملفات البرنامج لحد ما Google يرد */
  lk.media = 'print';
  lk.onload = () => (lk.media = 'all');
  document.head.appendChild(lk);
  /* v322: الـCSS اللي كان هون كان ينكتب فوقه فوراً بالقسم ٣ (نفس #ui35css) — انشال */
  const TL = { home: 'الرئيسية', pos: 'شاشة البيع', set: 'الإعدادات', ivf: 'الفواتير', items: 'دليل المواد' };
  const ttl = () => {
    if (V.tab == 'ivf' && V.F) {
      return { sal: 'فواتير المبيعات', ret: 'مرتجعات المبيعات', pur: 'فواتير المشتريات' }[V.F.k] || 'الفواتير';
    }
    if (V.tab == 'items' && V.nwon) return 'المواد الجديدة وطباعة الباركود';
    /* v359: صفحة القسم بتاخد اسم القسم */
    if (V.tab == 'set' && !V.sv && V.sg) return (SEC.find(x => x[0] == V.sg) || [])[1] || '';
    if (V.tab == 'buy' && V.pn) return 'مشتريات طبربور';
    const t = T.find(x => x[0] == V.tab);
    return (t && t[1]) || TL[V.tab] || '';
  };
  const clk = () => {
    const d = new Date();
    return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  };
  const dte = () => new Date().toLocaleDateString(I18N.loc(), { weekday: 'long', day: 'numeric', month: 'long' });
  setInterval(() => {
    const c = document.getElementById('x35clk');
    if (c) c.textContent = clk();
  }, 15000);
  let lastTab = null;
  window.ui35Head = function () {
    {
      if (document.documentElement.classList.contains('ui35')) {
        const m = document.getElementById('main');
        if (m) {
          if (lastTab !== V.tab) {
            m.classList.remove('x35in');
            void m.offsetWidth;
            m.classList.add('x35in');
            setTimeout(() => m.classList.remove('x35in'), 700);
            lastTab = V.tab;
          }
          if (V.tab != 'home' && (V.tab != 'pos' || V.rbon) && !m.querySelector(':scope>.x35h')) {
            const h = document.createElement('div');
            h.className = 'x35h';
            h.innerHTML =
              `<div class=x35t><b>${e(ttl())}</b><small>${e(dte())}</small></div><span class=x35s></span>` +
              `<span class="x35c x35k">🕒 <span id=x35clk>${clk()}</span></span><span class=x35c><i class=x35d style="${navigator.onLine ? '' : 'background:#ef4444;box-shadow:0 0 10px #ef4444'}">` +
              `</i>${navigator.onLine ? 'متصل' : 'غير متصل'}</span>`;
            const g = m.querySelector(':scope>.gbk');
            if (g) h.prepend(g);
            m.prepend(h);
          }
        }
      }
    }
  }; /* بينادى من render */
  /* v283: حركة النوافذ بأسلوب Apple — النافذة بتكبر من مكان الكبسة، ولما تسكّر بتصغر لنفس المكان.
     النافذة الحقيقية (#m) بتتسكّر فوراً زي قبل؛ اللي بيتحرك نسخة شكلية بدون أوامر ولا معرّفات، وبتنشال بعد ربع ثانية. */
  {
    const mm = document.getElementById('m');
    let pt = null,
      wasOpen = false;
    document.addEventListener('pointerdown', ev => (pt = { x: ev.clientX, y: ev.clientY, t: Date.now() }), true);
    if (mm)
      new MutationObserver(() => {
        const open = !!mm.style.display && mm.style.display != 'none';
        if (open == wasOpen) return;
        wasOpen = open;
        document.querySelectorAll('#m.mgh').forEach(g => g.remove());
        const b = mm.querySelector('.box');
        if (!b || !document.documentElement.classList.contains('ui35')) return;
        if (open) {
          b.style.transformOrigin = pt && Date.now() - pt.t < 800 ? `${pt.x - b.offsetLeft}px ${pt.y - b.offsetTop}px` : '';
          return;
        }
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const g = mm.cloneNode(true),
          src = mm.querySelectorAll('input,select,textarea');
        g.querySelectorAll('input,select,textarea').forEach((x, i) => src[i] && x.type != 'file' && (x.value = src[i].value));
        g.querySelectorAll('*').forEach(x => {
          for (const a of [...x.attributes]) if (a.name == 'id' || a.name.startsWith('on') || (a.name.startsWith('data-') && a.name != 'data-noi18n')) x.removeAttribute(a.name);
        });
        g.classList.add('mgh');
        g.style.display = 'flex';
        g.inert = true;
        g.setAttribute('aria-hidden', 'true');
        document.body.appendChild(g);
        setTimeout(() => g.remove(), 260);
      }).observe(mm, { attributes: true, attributeFilter: ['style'] });
  }
  try {
    render(true);
  } catch (x) {}
})();

/* ════════════════════════════════════════════════════════════
   ٣. v203
   ════════════════════════════════════════════════════════════ */
/* v203: تصميم visionOS الفاتح + رئيسية جديدة كلوحة أرقام حيّة */
(function () {
  const S =
    `
@media print{
@page{margin:0}
#rc{padding:3mm 2mm!important;box-sizing:border-box}
}
@media screen{
html.ui35:not(#z){--bg:#eef0f5;--card:#ffffff;--fg:#1d1d1f;--mut:#6e6e73;--bd:rgba(0,0,0,.07);--on:#fff; --a1:var(--pri);--soft:color-mix(in srgb,var(--pri) 10%,#fff); --gl:rgba(255,255,255,.62);--gl2:rgba(255,255,255,.78);--ln:rgba(0,0,0,.06); --sh:0 1px 1px rgba(0,0,0,.03),0 8px 24px -8px rgba(30,40,70,.12),0 30px 60px -30px rgba(30,40,70,.18); --shs:0 1px 2px rgba(0,0,0,.04),0 4px 12px -4px rgba(30,40,70,.10); --f35:'Readex Pro','SF Pro Display','Segoe UI Variable Display','Segoe UI',system-ui,sans-serif; color-scheme:light;min-height:100%;background:#eef0f5!important}
html.ui35 body{background:transparent!important;font-family:var(--f35);color:var(--fg);-webkit-font-smoothing:antialiased;font-size:15px}
html.ui35 body :is(button,input,select,textarea){font-family:var(--f35)}
html.ui35 :is(.card,.pr,.rbp,.ixt,.ixgw,.ixbar,.wgw,.xw,.x35h,.d35c){background:var(--gl)!important;border:1px solid rgba(255,255,255,.75)!important;outline:1px solid var(--ln);outline-offset:-1px;border-radius:26px!important;-webkit-backdrop-filter:blur(30px) saturate(1.8);backdrop-filter:blur(30px) saturate(1.8);box-shadow:var(--sh)!important}
html.ui35 .card{padding:20px 22px;margin-bottom:14px}
html.ui35 :is(.card,.pr) h3{font-weight:600;font-size:19px;letter-spacing:-.3px;color:var(--fg)}
html.ui35 h4{font-weight:600;color:var(--fg)}
html.ui35 .x35h{display:flex;align-items:center;gap:14px;padding:14px 18px;margin:0 0 16px;position:sticky;top:12px;z-index:6;border-radius:24px!important}
html.ui35 .x35h .gbk{margin:0!important;border-radius:999px!important;background:#fff!important;box-shadow:var(--shs)!important;border:0!important}
html.ui35 .x35t{display:flex;flex-direction:column;line-height:1.25;min-width:0}
html.ui35 .x35t b{font-size:24px;font-weight:600;letter-spacing:-.5px;color:var(--fg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
html.ui35 .x35s{flex:1}
html.ui35 .x35c{display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;background:#fff;box-shadow:var(--shs);font-size:13px;color:var(--fg);font-variant-numeric:tabular-nums;white-space:nowrap}
html.ui35 .x35d{width:8px;height:8px;border-radius:50%;background:#34c759;box-shadow:0 0 0 3px rgba(52,199,89,.18)}
@media(max-width:620px){
html.ui35 .x35c.x35k{display:none}
html.ui35 .x35t b{font-size:20px}
html.ui35 .x35h .gbk{padding:6px 12px!important;font-size:13px}
html.ui35 .x35c{padding:6px 10px;font-size:12px}
html.ui35 .pos .qa button{min-height:44px!important;border-radius:999px!important}
html.ui35 .pos .qa button svg{padding:5px;width:16px;height:16px}
}
html.ui35 button{border-radius:999px;border:0;background:rgba(255,255,255,.85);color:var(--fg);font-weight:500;box-shadow:var(--shs);transition:transform .2s cubic-bezier(.2,.8,.2,1),box-shadow .2s,background .2s}
html.ui35 button:not(:disabled):hover{background:#fff;transform:translateY(-1px);box-shadow:0 2px 4px rgba(0,0,0,.04),0 10px 24px -8px rgba(30,40,70,.18)}
html.ui35 button:not(:disabled):active{transform:scale(.97)}
html.ui35 button.pri,html.ui35 button.on:not(#snv button){background:var(--pri)!important;color:#fff!important;border:0!important;font-weight:600;box-shadow:0 8px 20px -8px color-mix(in srgb,var(--pri) 70%,transparent),inset 0 1px 0 rgba(255,255,255,.25)!important}
html.ui35 button.pri:not(:disabled):hover{filter:brightness(1.06)}
html.ui35 button:disabled{opacity:.4}
html.ui35 :is(input:not([type=checkbox]):not([type=radio]):not([type=range]):not(.ixi),select,textarea){border-radius:14px!important;border:0!important;background:rgba(118,118,128,.10)!important;color:var(--fg)!important;transition:background .2s,box-shadow .2s}
html.ui35 :is(input:not(.ixi),select,textarea):focus{outline:none!important;background:#fff!important;box-shadow:0 0 0 3px color-mix(in srgb,var(--pri) 30%,transparent)!important}
html.ui35 table tbody tr:hover td{background:color-mix(in srgb,var(--pri) 7%,transparent)!important}
html.ui35 .qa button:not(.cls){background:var(--gl)!important;border:1px solid rgba(255,255,255,.8)!important;color:var(--fg)!important;border-radius:22px!important;-webkit-backdrop-filter:blur(24px);backdrop-filter:blur(24px);box-shadow:var(--shs)!important;font-weight:500!important}
html.ui35 .qa button{border-radius:22px!important;min-height:88px!important}
html.ui35 .qa button svg{box-sizing:content-box;padding:9px;border-radius:50%;width:20px;height:20px;color:var(--pri)!important;background:var(--soft)}
html.ui35 :is(.pr .co,button.co){border-radius:20px!important;font-weight:600!important;background:var(--pri)!important;box-shadow:0 14px 30px -12px color-mix(in srgb,var(--pri) 75%,transparent)!important}
html.ui35 .rbph,html.ui35 .ixth{background:transparent!important;border-color:var(--ln)!important;font-weight:600}
html.ui35 .ixn.on{background:#fff!important;color:var(--pri)!important;box-shadow:var(--shs)!important}
html.ui35 .ixn.on small{color:var(--mut)!important}
html.ui35 .kt{background:var(--gl)!important;border:1px solid rgba(255,255,255,.8)!important;border-radius:22px!important;box-shadow:var(--shs)!important}
html.ui35 .kt b{color:var(--fg);font-weight:600}
html.ui35 #m .box{background:rgba(255,255,255,.82)!important;border:1px solid rgba(255,255,255,.9)!important;border-radius:30px!important;-webkit-backdrop-filter:blur(40px) saturate(1.8);backdrop-filter:blur(40px) saturate(1.8);box-shadow:0 40px 80px -24px rgba(30,40,70,.35)!important;animation:x35in .32s cubic-bezier(.2,.8,.2,1)}
@keyframes x35in{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:none}}
html.ui35 #m.mgh{pointer-events:none;animation:x35fd .22s ease forwards}
html.ui35 #m.mgh .box{animation:x35out .22s cubic-bezier(.4,0,1,1) forwards}
@keyframes x35fd{to{opacity:0}}
@keyframes x35out{to{opacity:0;transform:scale(.9)}}
@media (prefers-reduced-motion:reduce){
html.ui35:not(#z) #m .box{animation:x35op .15s ease!important}
html.ui35 #m.mgh{display:none!important}
}
@keyframes x35op{from{opacity:0}}
html.ui35 #t{border-radius:999px!important;background:rgba(255,255,255,.9)!important;color:var(--fg)!important;border:0!important;-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);box-shadow:var(--sh)!important}
html.ui35 #main.x35in>*{animation:x35up .45s cubic-bezier(.2,.8,.2,1) both}
html.ui35 #main.x35in>*:nth-child(2){animation-delay:.05s}
html.ui35 #main.x35in>*:nth-child(3){animation-delay:.1s}
html.ui35 #main.x35in>*:nth-child(n+4){animation-delay:.15s}
/* v343: على الجوال زر الدفع ثابت تحت (position:fixed جوّا .pos)، وحركة الدخول (transform) كانت تخلّيه يبين بنص الشاشة لحد ما تخلص.
   وزرّي اللغة والثيم بالرئيسية بسطر الأدوات نفسه (كانوا فوق الصفحة بمكان زر القائمة اللي انشال) */
@media(max-width:820px){html.ui35 #main.x35in>.pos{animation-name:x35op}}
/* v363: زرّي اللغة والثيم جنب الساعة بكل المقاسات (كانوا راكبين فوقها على الكمبيوتر) */
html.ui35 .d35tools .hmtl{position:static}
@keyframes x35up{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
html.ui35 ::-webkit-scrollbar{width:8px;height:8px}
html.ui35 ::-webkit-scrollbar-track{background:transparent}
html.ui35 ::-webkit-scrollbar-thumb{background:rgba(0,0,0,.18);border-radius:8px}
html.ui35 ::selection{background:color-mix(in srgb,var(--pri) 25%,transparent)}
html.ui35 .d35{max-width:1180px;margin:0 auto;display:flex;flex-direction:column;gap:18px;padding:6px 4px 10px}
html.ui35 .d35top{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:8px 6px 0}
html.ui35 .d35hi small{display:block;font-size:14px;color:var(--mut)}
html.ui35 .d35hi b{display:block;font-size:40px;font-weight:600;letter-spacing:-1.2px;line-height:1.1;color:var(--fg)}
html.ui35 .d35hi b i{font-style:normal;color:var(--pri)}
html.ui35 .d35tools{display:flex;gap:8px;align-items:center}
html.ui35 .d35k{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
html.ui35 .d35c{padding:18px 20px;display:flex;flex-direction:column;gap:6px;min-width:0}
html.ui35 .d35c small{font-size:13px}
html.ui35 .d35c b{font-size:30px;font-weight:600;letter-spacing:-.8px;font-variant-numeric:tabular-nums;line-height:1.15}
html.ui35 .d35li b{font-size:17px!important}
html.ui35 .d35c b span{font-size:14px;font-weight:500;color:var(--mut);margin-inline-start:4px}
html.ui35 .d35c em{font-style:normal;font-size:12.5px;color:var(--mut)}
html.ui35 .d35c em.up{color:#34c759}
html.ui35 .d35c em.dn{color:#ff3b30}
html.ui35 .d35ic{width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;background:var(--soft);margin-bottom:4px}
html.ui35 .d35row{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:14px}
html.ui35 .d35ch h4,html.ui35 .d35tp h4{margin:0 0 12px;font-size:16px}
html.ui35 .d35bars{display:flex;align-items:flex-end;gap:10px;height:170px;padding-top:6px}
html.ui35 .d35bar{flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end;min-width:0}
html.ui35 .d35bar i{display:block;width:100%;max-width:44px;border-radius:12px;background:linear-gradient(180deg,color-mix(in srgb,var(--pri) 75%,#fff),var(--pri));min-height:4px;transition:height .6s cubic-bezier(.2,.8,.2,1);box-shadow:0 8px 16px -10px var(--pri)}
html.ui35 .d35bar small{font-size:11.5px;white-space:nowrap}
html.ui35 .d35bar u{text-decoration:none;font-size:11px;color:var(--mut);font-variant-numeric:tabular-nums}
html.ui35 .d35li{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--ln)}
html.ui35 .d35li:last-child{border-bottom:0}
html.ui35 .d35li .n{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
html.ui35 .d35li .q{font-size:12px;color:var(--mut)}
html.ui35 .d35li b{font-variant-numeric:tabular-nums;font-weight:600}
html.ui35 .d35rk{width:26px;height:26px;border-radius:50%;background:var(--soft);color:var(--pri);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600;flex:none}
html.ui35 .d35act{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px}
html.ui35 .d35act .hmc{min-height:0!important;padding:18px!important;border-radius:26px!important;background:var(--gl)!important;border:1px solid rgba(255,255,255,.8)!important;box-shadow:var(--shs)!important;-webkit-backdrop-filter:blur(24px);backdrop-filter:blur(24px);display:grid!important;grid-template-columns:auto minmax(0,1fr);align-items:center!important;justify-content:stretch!important;gap:2px 14px!important;text-align:start!important}
html.ui35 .d35act .hmc:hover{transform:translateY(-2px);box-shadow:var(--sh)!important;background:rgba(255,255,255,.9)!important}
html.ui35 .d35act .hmc svg{grid-row:span 2;box-sizing:content-box;width:24px!important;height:24px!important;padding:12px;border-radius:50%;background:var(--soft);color:var(--pri)!important;flex:none}
html.ui35 .d35act .hmc b{font-size:16px!important;font-weight:600}
html.ui35 .d35act .hmc small{display:block;font-size:12.5px!important}
@media(max-width:900px){
html.ui35 .d35k{grid-template-columns:repeat(2,minmax(0,1fr))}
html.ui35 .d35row{grid-template-columns:1fr}
html.ui35 .d35hi b{font-size:30px}
}
@media (prefers-reduced-motion:reduce){
html.ui35 *{animation:none!important;transition:none!important}
}
}
`;
  let st = document.getElementById('ui35css');
  if (!st) {
    st = document.createElement('style');
    st.id = 'ui35css';
    document.head.appendChild(st);
  }
  st.textContent = S;
  const ON = () => document.documentElement.classList.contains('ui35');
  function hello() {
    const h = new Date().getHours();
    return h < 12 ? 'صباح الخير' : h < 18 ? 'نهارك سعيد' : 'مساء الخير';
  }
  function stats() {
    const now = new Date(),
      key = dkey(now.getTime()),
      days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      days.push({ k: dkey(d.getTime()), d, net: 0 });
    }
    const idx = {};
    days.forEach((x, i) => (idx[x.k] = i));
    let n = 0,
      nr = 0,
      net = 0,
      ret = 0,
      cost = 0,
      yh = 0; /* v267: صافي أمس لحد نفس الساعة — المقارنة العادلة مع اليوم */
    const items = {},
      yCut = now.getTime() - 864e5;
    for (const i of Object.values(D.invs)) {
      const ts = +i.ts;
      if (!ts) continue;
      const k = dkey(ts),
        tt = +i.total || 0,
        g = i.ret ? -1 : 1;
      if (k in idx) days[idx[k]].net += g * tt;
      if (k == days[5].k && ts <= yCut) yh += g * tt;
      if (k != key) continue;
      if (i.ret) {
        nr++;
        ret += tt;
      } else {
        n++;
        net += tt;
      }
      const L = i.lines || [],
        sm = L.reduce((s, l) => s + (+l.p || 0) * (+l.q || 0), 0),
        fc = sm > 0 ? tt / sm : 1;
      for (const l of L) {
        cost += g * (+l.c || 0) * (+l.q || 0);
        const kk = l.id || l.n,
          x = (items[kk] = items[kk] || { n: l.n, q: 0, s: 0 });
        x.q += g * (+l.q || 0);
        x.s += g * (+l.p || 0) * (+l.q || 0) * fc;
      }
    }
    const y = days[5].net,
      nn = net - ret,
      top = Object.values(items)
        .filter(x => x.q > 0)
        .sort((a, b) => b.s - a.s)
        .slice(0, 5);
    return { days, n, nr, net: nn, ret, gp: nn - cost, avg: n ? net / n : 0, y, yh, top };
  }
  function fmt(v) {
    return Mn(v);
  }
  function dash(orig) {
    const s = stats(),
      sh = typeof curShift == 'function' && curShift();
    const d = document.createElement('div');
    d.innerHTML = orig;
    const tiles = [...d.querySelectorAll('.hmc')].map(x => x.outerHTML).join(''),
      wx = d.querySelector('.wgs'),
      lg = d.querySelector('.hmtl'),
      wb = d.querySelector('.wgb');
    const ch = s.yh > 0 ? Math.round(((s.net - s.yh) / s.yh) * 100) : null,
      mx = Math.max(1, ...s.days.map(x => Math.abs(x.net)));
    const wd = dt => dt.toLocaleDateString(I18N.loc(), { weekday: 'short' });
    const hb = d.querySelector('.hmb'),
      co = (hb && hb.textContent.trim()) || '';
    return (
      `<div class=d35>
<div class=d35top><div class=d35hi><small>${hello()} · ${new Date().toLocaleDateString(I18N.loc(), { weekday: 'long', day: 'numeric', month: 'long' })}</small>` +
      `${co ? `<b>${e(String(co))}<i>.</i></b>` : ''}</div><div class=d35tools>${lg ? lg.outerHTML : ''}<span class=x35c>` +
      `<i class=x35d style="${navigator.onLine ? '' : 'background:#ff3b30;box-shadow:0 0 0 3px rgba(255,59,48,.18)'}">` +
      `</i>${navigator.onLine ? 'متصل' : 'غير متصل'}</span><span class="x35c x35k">🕒 <span id=x35clk>${new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}` +
      `</span></span></div></div>
<div class=d35k>
<div class=d35c><div class=d35ic>💰</div><small>صافي مبيعات اليوم</small>` +
      `<b>${fmt(s.net)}<span>${e(CUR)}</span></b><em class="${ch == null ? '' : ch >= 0 ? 'up' : 'dn'}">${ch == null ? 'أمس: ' + fmt(s.y) + ' ' + e(CUR) : (ch >= 0 ? '▲ ' : '▼ ') + Math.abs(ch) + '% عن نفس الوقت أمس'}</em>` +
      `</div>
<div class=d35c><div class=d35ic>🧾</div><small>فواتير اليوم</small><b>${s.n}</b><em>${s.nr ? 'مرتجعات: ' + s.nr + ' (' + M(s.ret) + ')' : 'بدون مرتجعات'}` +
      `</em></div>
<div class=d35c><div class=d35ic>📈</div><small>ربح اليوم</small><b>${fmt(s.gp)}<span>${e(CUR)}` +
      `</span></b><em>هامش ${s.net > 0 ? Math.round((s.gp / s.net) * 100) : 0}%</em></div>
<div class=d35c><div class=d35ic>🛍</div>` +
      `<small>متوسط الفاتورة</small><b>${fmt(s.avg)}<span>${e(CUR)}</span></b><em>الصندوق ${sh ? '<span style="color:var(--ok,#34c759)">مفتوح</span>' : 'مغلق'}</em>` +
      `</div>
</div>
<div class=d35row>
<div class="d35c d35ch"><h4>مبيعات آخر 7 أيام</h4><div class=d35bars>${s.days
        .map(
          (x, i) =>
            `<div class="d35bar${i == 6 ? ' td' : ''}"><u>${x.net ? fmt(x.net) : ''}</u><i style="height:${Math.max(3, Math.round((Math.abs(x.net) / mx) * 100))}%">` +
            `</i><small>${i == 6 ? 'اليوم' : wd(x.d)}</small></div>`
        )
        .join('')}` +
      `</div></div>
<div class="d35c d35tp"><h4>الأكثر مبيعاً اليوم</h4>${
        s.top.length
          ? s.top
              .map(
                (x, i) =>
                  `<div class=d35li><span class=d35rk>${i + 1}</span><span class=n>${e(x.n || '')}<br><span class=q>${N(x.q)} قطعة</span>` +
                  `</span><b>${M(x.s)}</b></div>`
              )
              .join('')
          : '<p class=mut style="margin:20px 0;text-align:center">لا توجد مبيعات اليوم بعد</p>'
      }</div>
</div>
<div class=d35act>${tiles}` +
      `</div>
${wx ? `<div class=d35w>${wx.outerHTML}${wb ? wb.outerHTML : ''}</div>` : wb ? wb.outerHTML : ''}
</div>`
    );
  }
  try {
    const k = T.findIndex(t => t[0] == 'home');
    if (k >= 0 && !T[k].d35) {
      const f = T[k][2];
      T[k][2] = (...a) => {
        const h = f(...a);
        if (!ON() || (typeof MODE != 'undefined' && MODE == 'pos')) return h;
        try {
          return dash(h);
        } catch (x) {
          console.error('d35', x);
          return h;
        }
      };
      T[k].d35 = 1;
    }
  } catch (x) {
    console.error('v203', x);
  }
  try {
    render(true);
  } catch (x) {}
})();

/* ════════════════════════════════════════════════════════════
   ٤. v204
   ════════════════════════════════════════════════════════════ */
/* v204: لمسات تناسق تصميم visionOS */ (function () {
  const s = document.createElement('style');
  s.id = 'ui35b';
  s.textContent =
    `
@media screen{
html.ui35 #lg.kp::before{content:"";position:fixed;inset:0;z-index:-1;background:radial-gradient(60vw 50vh at 85% 0%,color-mix(in srgb,var(--pri) 18%,transparent),transparent 70%),radial-gradient(50vw 50vh at 0% 40%,rgba(167,139,250,.18),transparent 70%),radial-gradient(60vw 50vh at 50% 110%,rgba(125,211,252,.2),transparent 70%),#eef0f5}
html.ui35 #lg h3{font-size:22px!important;font-weight:600!important;letter-spacing:-.4px;color:var(--fg)!important}
html.ui35 #lg .kl{letter-spacing:6px;color:var(--mut)!important}
html.ui35 :is(details.sub,details.card)>summary{border-radius:16px;padding:10px 14px;cursor:pointer;list-style-position:inside}
html.ui35 details.sub{border:1px solid var(--ln)!important;border-radius:18px!important;background:rgba(255,255,255,.5)!important;margin:8px 0;overflow:hidden}
html.ui35 details.sub[open]>summary{background:rgba(255,255,255,.7);border-bottom:1px solid var(--ln);border-radius:0}
html.ui35 .kv{padding:9px 4px;border-bottom:1px solid var(--ln)!important}
html.ui35 .kv:last-child{border-bottom:0!important}
html.ui35 .btns{gap:8px!important}
html.ui35 :is(.frow,.irow,button.row){border-radius:16px!important;background:rgba(255,255,255,.7)!important;border:1px solid rgba(255,255,255,.9)!important;box-shadow:var(--shs)!important;margin-bottom:6px}
html.ui35 :is(.frow,.irow).act{outline:2px solid var(--pri)!important;outline-offset:-2px}
html.ui35 .lines .lh{color:var(--mut);font-weight:500}
html.ui35 #m .box h3{font-weight:600;font-size:20px;letter-spacing:-.3px}
html.ui35 .stat{background:var(--gl)!important;-webkit-backdrop-filter:blur(24px);backdrop-filter:blur(24px);border-radius:18px;border:1px solid rgba(255,255,255,.8);box-shadow:var(--shs);padding:8px 14px!important;margin-top:12px}
html.ui35 .chips span,html.ui35 .chips button{border-radius:999px!important}
html.ui35 .hint0{color:var(--mut);background:rgba(255,255,255,.5);border-radius:18px;border:1px dashed var(--ln)}
html.ui35 .wgw{color:var(--fg)}
html.ui35 hr{border:0;border-top:1px solid var(--ln)}
}
`;
  document.head.appendChild(s);
})();

/* ════════════════════════════════════════════════════════════
   ٥. v205
   ════════════════════════════════════════════════════════════ */
/* v205: أسلوب آبل + بحث بدون إطار + مرتجع أحمر وCheckout أخضر زجاجي */ (function () {
  const s = document.createElement('style');
  s.id = 'ui35c';
  s.textContent =
    `
@media screen{
html.ui35:not(#z){--ab:#007aff;--ring:0 0 0 4px rgba(0,122,255,.22);--hair:rgba(60,60,67,.12);--fill:rgba(118,118,128,.12);--fill2:rgba(118,118,128,.08); --f0:-apple-system,BlinkMacSystemFont,'SF Pro Text','SF Arabic','Readex Pro','Segoe UI Variable Text','Segoe UI',system-ui,sans-serif;--f35:var(--fu,)var(--f0); --gl:rgba(255,255,255,.78);--gl2:rgba(255,255,255,.86);--sh:0 0 0 .5px rgba(0,0,0,.06),0 2px 6px rgba(0,0,0,.04),0 12px 32px -12px rgba(0,0,0,.10);--shs:0 0 0 .5px rgba(0,0,0,.05),0 1px 3px rgba(0,0,0,.06); background:#f5f5f7!important;letter-spacing:0}
@media (prefers-reduced-transparency:reduce),(prefers-contrast:more){
html.ui35:not(#z):not(#y):not(#x):not(#w) :is(.card,.pr,.rbp,.ixt,.ixgw,.ixbar,.xw,.x35h,.d35c,.wgw,.stat,.flist,.hmc,.kt,.mvside,.snv-rail,.snv-panel,#t,#m .box,#m .npx){background:var(--card)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
html.ui35:not(#z):not(#y):not(#x):not(#w) #m{background:rgba(0,0,0,.5)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
html.ui35:not(#z):not(#y):not(#x):not(#w) body::after{display:none!important}
}
@media (prefers-contrast:more){
html.ui35:not(#z):not(#y):not(#x):not(#w) :is(.card,.pr,.rbp,.ixt,.ixgw,.ixbar,.xw,.x35h,.d35c,.wgw,.stat,.flist,.hmc,.kt,.mvside,.snv-rail,.snv-panel,#m .box,.sb,button:not(:is(.sb,#snv) *),input:not(:is(.sb,#snv) *),select,textarea){outline:1px solid color-mix(in srgb,var(--fg) 45%,transparent)!important;outline-offset:-1px}
html.ui35:not(#z):not(#y):not(#x):not(#w) :is(.mut,small,th,label){color:color-mix(in srgb,var(--fg) 88%,var(--card))!important}
}
html.ui35:not(#z) :is(body,button,input,select,textarea){font-variant-numeric:tabular-nums}
html.ui35 :is(small,th,.mut,label){letter-spacing:.01em}
html.ui35 :is(h1,h2,h3,.x35t b,.d35hi b,.d35c b){line-height:1.2}
html.ui35:not(#z) :is(.card,.pr,.rbp,.ixt,.ixgw,.ixbar,.xw,.x35h,.d35c,.wgw){background:var(--gl)!important;border:0!important;outline:0!important;border-radius:22px!important;box-shadow:var(--sh)!important;-webkit-backdrop-filter:blur(40px) saturate(1.8);backdrop-filter:blur(40px) saturate(1.8)}
html.ui35 :is(h1,h2,h3){letter-spacing:-.025em!important;font-weight:700!important}
html.ui35 .d35c b{font-weight:700!important;letter-spacing:-.03em!important}
html.ui35 button{box-shadow:none;background:var(--fill);border:0;border-radius:12px;font-weight:500;color:var(--fg)}
html.ui35 button:not(:disabled):hover{background:rgba(118,118,128,.18);transform:none;box-shadow:none}
html.ui35 button:not(:disabled):active{transform:scale(.97);opacity:.85;transition-duration:.1s}
html.ui35:not(#z) :is(button.pri:not(.co),button.on:not(#snv button):not(.rg)){border-radius:12px!important;box-shadow:none!important}
html.ui35:not(#z) :is(button.pri:not(.co),button.on:not(#snv button):not(.rg)):hover{filter:brightness(1.08)}
html.ui35:not(#z) :is(input:not([type=checkbox]):not([type=radio]):not([type=range]):not(.ixi),select,textarea):not(#snv *){background:var(--fill)!important;border:0!important;border-radius:10px!important;box-shadow:none!important;outline:none!important}
html.ui35:not(#z) :is(input:not(.ixi),select,textarea):not(#snv *):focus{background:#fff!important;box-shadow:var(--ring)!important;outline:none!important}
html.ui35:not(#z) .sb:focus-within{background:#fff!important;box-shadow:var(--ring)!important}
html.ui35:not(#z) .sb :is(input,input:focus,input:focus-visible){background:transparent!important;border:0!important;outline:none!important;box-shadow:none!important;border-radius:0!important}
html.ui35:not(#z) .qa button svg{border-radius:10px!important}
html.ui35:not(#z) :is(.pr .co,button.co){background:linear-gradient(160deg,rgba(52,199,89,.96),rgba(36,170,72,.9))!important;color:#fff!important;border:1px solid rgba(255,255,255,.5)!important;border-radius:16px!important;-webkit-backdrop-filter:blur(14px) saturate(1.5);backdrop-filter:blur(14px) saturate(1.5);box-shadow:0 16px 32px -14px rgba(52,199,89,.8),inset 0 1px 0 rgba(255,255,255,.55)!important;animation:none!important}
html.ui35:not(#z) table th{background:rgba(248,248,250,.95)!important;color:#8e8e93!important;font-weight:600!important;font-size:12px!important;border-color:var(--hair)!important}
html.ui35:not(#z) :is(.frow,.irow,button.row){background:#fff!important;border:0!important;box-shadow:var(--shs)!important;border-radius:14px!important}
html.ui35:not(#z) .ixn.on{background:color-mix(in srgb,var(--pri) 12%,transparent)!important;color:var(--pri)!important;box-shadow:none!important}
html.ui35:not(#z) .d35act .hmc:hover{transform:none!important;box-shadow:var(--sh)!important}
html.ui35:not(#z) .d35bar i{border-radius:8px!important;box-shadow:none!important}
html.ui35:not(#z) #t{background:rgba(30,30,32,.86)!important;color:#fff!important;box-shadow:0 10px 30px -10px rgba(0,0,0,.4)!important}
}
`;
  document.head.appendChild(s);
})();

/* ════════════════════════════════════════════════════════════
   ٦. v206
   ════════════════════════════════════════════════════════════ */
/* v206: بحث زي الآيفون + رقم فاتورة المرتجع أحمر + توحيد الأخضر */ (function () {
  const s = document.createElement('style');
  s.id = 'ui35d';
  s.textContent =
    `
@media screen{
html.ui35:not(#z):not(#y) .sb:focus-within,html.ui35:not(#z):not(#y) .sb:hover{background:rgba(118,118,128,.16)!important;box-shadow:none!important;border:0!important;transform:none!important}
html.ui35:not(#z):not(#y) .sb :is(input,input:focus,input:hover,input:focus-visible){background:transparent!important;border:0!important;outline:0!important;box-shadow:none!important;border-radius:0!important;padding:0!important;height:100%!important;font-size:16px!important;color:#1d1d1f!important}
html.ui35:not(#z):not(#y) .sb input::placeholder{color:#8e8e93!important;opacity:1!important}
html.ui35:not(#z):not(#y) .pos:has(.qa .rg.on) .ph2 h3,html.ui35:not(#z):not(#y) .pos:has(.qa .rg.on) .ph2 h3 *{color:#ff3b30!important}
html.ui35:not(#z):not(#y) :is(.qa,.abs) button.cls,html.ui35:not(#z):not(#y) :is(.pr .co,button.co),html.ui35:not(#z):not(#y) #m .box:has(#cph) #ok{background:linear-gradient(160deg,rgba(52,199,89,.96),rgba(36,170,72,.9))!important;color:#fff!important;border:1px solid rgba(255,255,255,.5)!important;-webkit-backdrop-filter:blur(14px) saturate(1.5);backdrop-filter:blur(14px) saturate(1.5);box-shadow:0 14px 30px -14px rgba(52,199,89,.75),inset 0 1px 0 rgba(255,255,255,.55)!important}
html.ui35:not(#z):not(#y) #m .box:has(#cph) #ok{border-radius:12px!important;font-weight:600!important}
}
`;
  document.head.appendChild(s);
})();

/* ════════════════════════════════════════════════════════════
   ٧. v207
   ════════════════════════════════════════════════════════════ */
/* v207: شريط بحث Liquid Glass زي iOS */ (function () {
  const s = document.createElement('style');
  s.id = 'ui35e';
  s.textContent =
    `
@media screen{
html.ui35:not(#z):not(#y) .sb{height:52px!important;min-height:0!important;border-radius:999px!important;padding:0 18px!important;gap:12px!important;background:linear-gradient(180deg,rgba(58,58,64,.72),rgba(28,28,32,.78))!important;border:1px solid rgba(255,255,255,.16)!important;outline:0!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.2),inset 0 -1px 0 rgba(0,0,0,.3),0 10px 28px -12px rgba(0,0,0,.45)!important;-webkit-backdrop-filter:blur(24px) saturate(1.8)!important;backdrop-filter:blur(24px) saturate(1.8)!important;transform:none!important;transition:border-color .2s,box-shadow .2s!important}
html.ui35:not(#z):not(#y) .sb:hover,html.ui35:not(#z):not(#y) .sb:focus-within{background:linear-gradient(180deg,rgba(64,64,70,.76),rgba(30,30,34,.82))!important;border-color:rgba(255,255,255,.26)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.24),inset 0 -1px 0 rgba(0,0,0,.3),0 12px 30px -12px rgba(0,0,0,.5)!important;transform:none!important}
html.ui35:not(#z):not(#y) .sb :is(input,input:focus,input:hover,input:focus-visible){background:transparent!important;border:0!important;outline:0!important;box-shadow:none!important;padding:0!important;height:100%!important;font-size:18px!important;color:#fff!important;caret-color:#fff!important}
html.ui35:not(#z):not(#y) .sb input::placeholder{color:rgba(235,235,245,.45)!important;opacity:1!important}
html.ui35:not(#z):not(#y) .sb .sbi svg{width:24px!important;height:24px!important;stroke-width:2.4}
html.ui35:not(#z):not(#y) .sb .sbx{background:rgba(255,255,255,.28)!important;color:#1c1c1e!important;width:20px!important;height:20px!important;font-size:14px!important;border-radius:50%!important}
html.ui35:not(#z):not(#y) .sbr .cst{height:52px!important;width:52px!important;border-radius:50%!important;background:linear-gradient(180deg,rgba(58,58,64,.72),rgba(28,28,32,.78))!important;border:1px solid rgba(255,255,255,.16)!important;color:#fff!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 10px 28px -12px rgba(0,0,0,.45)!important}
html.ui35:not(#z):not(#y) .sbr .cst.ok{color:#30d158!important}
}
`;
  document.head.appendChild(s);
})();

/* ════════════════════════════════════════════════════════════
   ٨. v208
   ════════════════════════════════════════════════════════════ */
/* v208: شريط بحث زجاجي فاتح + خط وحجم اسم الشركة */
(function () {
  const css =
    `
@media screen{
html.ui35:not(#z):not(#y) .sb{background:linear-gradient(180deg,rgba(255,255,255,.72),rgba(242,242,247,.62))!important;border:1px solid rgba(255,255,255,.85)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.95),inset 0 -1px 0 rgba(0,0,0,.04),0 0 0 .5px rgba(0,0,0,.08),0 10px 26px -14px rgba(0,0,0,.25)!important;-webkit-backdrop-filter:blur(30px) saturate(1.8)!important;backdrop-filter:blur(30px) saturate(1.8)!important}
html.ui35:not(#z):not(#y) .sb:hover,html.ui35:not(#z):not(#y) .sb:focus-within{background:linear-gradient(180deg,rgba(255,255,255,.88),rgba(246,246,250,.8))!important;border-color:#fff!important;box-shadow:inset 0 1px 0 #fff,0 0 0 .5px rgba(0,0,0,.1),0 14px 30px -14px rgba(0,0,0,.3)!important}
html.ui35:not(#z):not(#y) .sb :is(input,input:focus,input:hover,input:focus-visible){color:#1d1d1f!important;caret-color:#007aff!important}
html.ui35:not(#z):not(#y) .sb input::placeholder{color:rgba(60,60,67,.5)!important}
html.ui35:not(#z):not(#y) .sb :is(.sbi,.sbi svg,button,button svg){color:#3a3a3c!important}
html.ui35:not(#z):not(#y) .sbr .cst.ok{color:#34c759!important}
.cofp{margin-top:10px;padding:14px;border-radius:16px;background:rgba(118,118,128,.08);text-align:center;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.cofr{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px}
.cofr label{display:flex;flex-direction:column;gap:4px;font-size:13px;color:var(--mut)}
.cofr input[type=range]{width:100%;accent-color:var(--pri)}
@media(max-width:600px){
.cofr{grid-template-columns:1fr}
}
}
`;
  const st = document.createElement('style');
  st.id = 'ui35f';
  st.textContent = css;
  document.head.appendChild(st);
  const FONTS = [
    ['', 'الخط الأصلي'],
    ['Poiret One', 'Poiret One'],
    ['Reem Kufi', 'ريم كوفي'],
    ['Cairo', 'القاهرة Cairo'],
    ['Tajawal', 'تجوال Tajawal'],
    ['Lalezar', 'لاله‌زار Lalezar'],
    ['Marhey', 'مرحي Marhey'],
    ['Aref Ruqaa', 'رقعة Aref Ruqaa'],
    ['Amiri', 'أميري Amiri'],
    ['Readex Pro', 'Readex Pro'],
    ['Playfair Display', 'Playfair Display'],
    ['Cinzel', 'Cinzel'],
    ['Montserrat', 'Montserrat'],
    ['Bebas Neue', 'Bebas Neue'],
    ['Righteous', 'Righteous'],
    ['Orbitron', 'Orbitron']
  ];
  const loaded = {};
  function loadF(f) {
    if (!f || loaded[f]) return;
    loaded[f] = 1;
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href =
      'https://fonts.googleapis.com/css2?family=' +
      encodeURIComponent(f).replace(/%20/g, '+') +
      ':wght@400;700;900&display=swap';
    l.media = 'print';
    l.onload = () => (l.media = 'all');
    document.head.appendChild(l);
  }
  let ap = document.getElementById('cofcss');
  if (!ap) {
    ap = document.createElement('style');
    ap.id = 'cofcss';
    document.head.appendChild(ap);
  }
  function apply() {
    let u = {};
    try {
      u = UI() || {};
    } catch (x) {}
    const f = u.cof || '',
      s = +u.cos || 0,
      w = +u.cow || 0,
      ls = u.col != null && u.col !== '' ? +u.col : null;
    loadF(f);
    const r = [];
    if (f) r.push(`font-family:'${f}',var(--f35,'Segoe UI'),sans-serif!important`);
    if (s) r.push(`font-size:${s}px!important;line-height:1.15!important`);
    if (w) r.push(`font-weight:${w}!important`);
    if (ls != null) r.push(`letter-spacing:${ls}px!important`);
    const css2 = r.length ? `.brand,.hmb,html.ui35 .d35hi b,.cofp{${r.join(';')}}` : '';
    if (ap.textContent !== css2) ap.textContent = css2;
  }
  const box = () => {
    let u = {};
    try {
      u = UI() || {};
    } catch (x) {}
    const s = +u.cos || 0,
      w = +u.cow || 0,
      ls = u.col != null && u.col !== '' ? +u.col : '';
    return (
      `<div class=cofb style="margin-top:12px"><label class=mut style="display:block">خط اسم الشركة وحجمه</label>` +
      `<div class=cofr>
<label>نوع الخط<select onchange="saveUI({cof:this.value})">${FONTS.map(([k, l]) => `<option value="${k}" ${(u.cof || '') == k ? 'selected' : ''} style="font-family:'${k || 'inherit'}'">${l}</option>`).join('')}</select>` +
      `</label>
<label>سماكة الخط<select onchange="saveUI({cow:+this.value||0})">${[
        [0, 'الأصلية'],
        [300, 'رفيع'],
        [400, 'عادي'],
        [700, 'عريض'],
        [900, 'ثقيل جداً']
      ]
        .map(([k, l]) => `<option value="${k}" ${w == k ? 'selected' : ''}>${l}</option>`)
        .join('')}</select>` +
      `</label>
<label>الحجم: <b id=cosv>${s ? s + 'px' : 'الأصلي'}</b><input type=range min=18 max=96 step=1 value="${s || 34}" oninput="document.getElementById('cosv').textContent=this.value+'px';` +
      `document.querySelectorAll('.cofp').forEach(x=>x.style.setProperty('font-size',this.value+'px','important'))" onchange="saveUI({cos:+this.value})">` +
      `</label>
<label>تباعد الحروف: <b id=colv>${ls === '' ? 'الأصلي' : ls + 'px'}</b><input type=range min=-2 max=20 step=1 value="${ls === '' ? 2 : ls}" oninput="document.getElementById('colv').textContent=this.value+'px';` +
      `document.querySelectorAll('.cofp').forEach(x=>x.style.setProperty('letter-spacing',this.value+'px','important'))" onchange="saveUI({col:+this.value})">` +
      `</label>
</div><div class=cofp>${e(u.co || 'اسم الشركة')}</div><div class=btns style="margin-top:8px">` +
      `<button data-a=cofrs>↺ رجوع للخط الأصلي</button></div></div>`
    );
  };
  A.cofrs = () => saveUI({ cof: '', cos: 0, cow: 0, col: '' });
  try {
    const P0 = window.pageSet;
    if (typeof P0 == 'function' && !P0.__cof) {
      const P = function () {
        const h = P0.apply(this, arguments);
        const k = h.indexOf('placeholder="مثال: GRAND" autocomplete=off>');
        if (k < 0) return h;
        const j = k + 'placeholder="مثال: GRAND" autocomplete=off>'.length;
        return h.slice(0, j) + box() + h.slice(j);
      };
      P.__cof = 1;
      window.pageSet = P;
      try {
        pageSet = P;
      } catch (x) {}
    }
  } catch (x) {
    console.error('v208', x);
  }
  window.cofApply = apply; /* بينادى من render */
  apply();
})();

/* ════════════════════════════════════════════════════════════
   ٩. v287
   ════════════════════════════════════════════════════════════ */
/* v287: ثيمين بس — «ليلي» (كحلي غامق، زجاج، توهّج ليموني/فيروزي، حبيبات ناعمة) و«نهاري» (عكسه: فاتح بنفس الروح).
   كل الشكل مبني على متغيّرات --t*؛ القواعد مشتركة والفرق بالمتغيّرات بس. الخلفية والتوهّج والألواح مشتقة من --pri، فتغيير اللون بيغيّر الثيم كله. applyUI بيحط data-look=dk لليلي.
   محصور بـ P (3 ids + class) عشان يغلب قواعد js-14. أزرار الدفع وإغلاق الصندوق والمرتجع (co/cls/rg) بتضل بألوانها.
   v317: زجاج سائل (Liquid Glass زي iOS 26/27) لكل الأزرار والألواح: لمعة من فوق وانعكاس خفيف من تحت (--lgs)، حافة ضوء (--lgr)،
   وضو بيلحق الماوس (LT: --mx/--my/--lgo على الزر نفسه). عدسة بتكسر اللي ورا الزجاج (#lgf) بس بـ html.lgx = Chrome/Edge على جهاز مش بطيء
   وبدون «تقليل الشفافية»؛ غير هيك بيضل الزجاج بدون ضبابية زي v160. شاشة الدخول (#lg/.kp) ما إلها دخل.
   v352: ثيم ثالث «ناعم» (html[data-look=sf]) = Soft UI (Neumorphism، صورة إياد) — بدون زجاج ولا عدسة ولا توهّج (كتلة v351 تحت). النهاري رجع زي ما كان. */
(function () {
  const P = 'html.ui35:not(#z):not(#y):not(#x)';
  /* v352: :not(a,b) بياخد دقة attribute وحدة — النهاري بنفس دقته قبل */
  const DAY = 'html.ui35:not([data-look=dk],[data-look=sf]):not(#z):not(#y):not(#x)';
  const SF = 'html.ui35[data-look=sf]:not(#z):not(#y):not(#x)';
  const CL = 'html.ui35[data-look=cl]:not(#z):not(#y):not(#x)';
  const NIGHT = 'html.ui35[data-look=dk]:not(#z):not(#y):not(#x)';
  /* الأزرار الثانوية — بدون القائمة الجانبية والبحث والألوان والتصاميم وأزرار البيع السريعة */
  const B = 'button:not(.pri):not(.on):not(.cls):not(.co):not(.rg):not(:is(#snv,.sb,.acg,.lkg,.qa,#lg,.kp,#bkbar) button)';
  /* v317: العدسة (PX) والضو اللي بيلحق الماوس (LT) */
  const PX = 'html.ui35.lgx:not(#z):not(#y):not(#x)';
  const LT = 'radial-gradient(150px circle at var(--mx,50%) var(--my,-60px),rgba(255,255,255,calc(var(--lgo,0)*.34)),transparent 70%)';
  const LX = 'blur(3px) url(#lgf) saturate(1.7)';
  const PN = ':is(.card,.pr,.rbp,.ixt,.ixgw,.ixbar,.xw,.d35c,.wgw,.stat,.flist,.hmc,.kt,.mvside,.mvlay>div)';
  const IN = ':is(input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not(.ixi),select,textarea):not(:is(.sb,#snv,.kf) *)';
  /* حبيبات ناعمة فوق الخلفية (زي الصور) */
  const GR = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .07 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;
  const css = `@media screen{
${NIGHT}{color-scheme:dark;--t0:color-mix(in srgb,var(--pri) 5%,#081116);--tg1:color-mix(in srgb,var(--pri) 24%,transparent);
--tg2:color-mix(in srgb,color-mix(in oklch,var(--pri) 45%,#1e968c) 22%,transparent);--tg3:color-mix(in srgb,color-mix(in oklch,var(--pri) 30%,#3860c8) 20%,transparent);
--tp:color-mix(in srgb,var(--pri) 4%,rgba(17,30,37,.58));--tp2:color-mix(in srgb,var(--pri) 4%,rgba(20,35,43,.88));--tb:rgba(255,255,255,.08);--tb2:rgba(255,255,255,.15);
--tf:rgba(255,255,255,.05);--tf2:rgba(255,255,255,.1);--ti:rgba(3,10,14,.5);--tx:#eef3f1;--tm:#98a8ad;
--ta:color-mix(in srgb,var(--pri) 82%,#fff);--tsh:inset 0 1px 0 rgba(255,255,255,.05),0 24px 48px -26px rgba(0,0,0,.75);--tsc:rgba(2,6,8,.55);
--bg:var(--t0);--card:color-mix(in srgb,var(--pri) 5%,#0f1b21);--fg:#eef3f1;--mut:#98a8ad;--bd:rgba(255,255,255,.1);--ln:rgba(255,255,255,.07);--hair:rgba(255,255,255,.07);
--fill:rgba(255,255,255,.05);--fill2:rgba(255,255,255,.08);--ok:#4ade80;--bad:#ff5a52;--wf:#13222a;--wb:rgba(255,255,255,.14);--wb2:rgba(255,255,255,.14);--wd:#eef3f1;--wi:#eef3f1;
--lgs:linear-gradient(180deg,rgba(255,255,255,.17),rgba(255,255,255,.04) 44%,rgba(255,255,255,0) 58%,rgba(255,255,255,.07));
--lgr:inset 0 1px 0 rgba(255,255,255,.24),inset 0 -1px 1px rgba(255,255,255,.07),inset 0 0 0 .5px rgba(255,255,255,.1);--lgd:0 10px 24px -14px rgba(0,0,0,.75)}
${DAY}{color-scheme:light;--t0:color-mix(in srgb,var(--pri) 9%,#f1f3f0);--tg1:color-mix(in srgb,var(--pri) 40%,transparent);
--tg2:color-mix(in srgb,color-mix(in oklch,var(--pri) 45%,#3cb4a5) 22%,transparent);--tg3:color-mix(in srgb,color-mix(in oklch,var(--pri) 30%,#5a82e6) 16%,transparent);
--tp:rgba(255,255,255,.62);--tp2:rgba(255,255,255,.9);--tb:rgba(12,28,34,.08);--tb2:rgba(12,28,34,.14);
--tf:rgba(255,255,255,.72);--tf2:#fff;--ti:rgba(255,255,255,.82);--tx:#0d191e;--tm:#56666c;
--ta:color-mix(in srgb,var(--pri) 48%,#0d191e);--tsh:inset 0 1px 0 rgba(255,255,255,.9),0 1px 2px rgba(12,28,34,.04),0 18px 40px -22px rgba(12,28,34,.28);--tsc:rgba(12,28,34,.22);
--bg:var(--t0);--card:#fff;--fg:#0d191e;--mut:#56666c;--bd:rgba(12,28,34,.12);--ln:rgba(12,28,34,.08);--hair:rgba(12,28,34,.08);
--fill:rgba(12,28,34,.04);--fill2:rgba(12,28,34,.06);--ok:#16a34a;--bad:#dc2626;--wf:#fff;--wb:rgba(12,28,34,.14);--wb2:rgba(12,28,34,.14);--wd:#0d191e;--wi:#0d191e;
--lgs:linear-gradient(180deg,rgba(255,255,255,.62),rgba(255,255,255,.14) 44%,rgba(255,255,255,0) 58%,rgba(255,255,255,.18));
--lgr:inset 0 1px 0 rgba(255,255,255,.95),inset 0 -1px 1px rgba(255,255,255,.4),inset 0 0 0 .5px rgba(255,255,255,.55);--lgd:0 8px 20px -12px rgba(12,28,34,.38)}
${SF}{color-scheme:light;--t0:color-mix(in srgb,var(--pri) 4%,#e3e6e9);--tg1:transparent;--tg2:transparent;--tg3:transparent;
--nl:rgba(255,255,255,.92);--nd:rgba(146,155,168,.52);--nr:5px 5px 12px var(--nd),-5px -5px 12px var(--nl);--nr2:10px 10px 24px var(--nd),-10px -10px 24px var(--nl);
--nh:3px 3px 7px var(--nd),-3px -3px 7px var(--nl);--ni:inset 4px 4px 9px var(--nd),inset -4px -4px 9px var(--nl);
--tp:var(--t0);--tp2:var(--t0);--tb:rgba(110,120,134,.18);--tb2:rgba(110,120,134,.24);
--tf:var(--t0);--tf2:var(--t0);--ti:var(--t0);--tx:#23292f;--tm:#4f5862;
--ta:color-mix(in srgb,var(--pri) 45%,#1f2328);--tsh:var(--nr2);--tsc:rgba(60,68,80,.28);
--bg:var(--t0);--card:color-mix(in srgb,var(--t0) 55%,#fff);--fg:#23292f;--mut:#4f5862;--bd:rgba(110,120,134,.2);--ln:rgba(110,120,134,.16);--hair:rgba(110,120,134,.16);
--fill:rgba(110,120,134,.08);--fill2:rgba(110,120,134,.12);--ok:#15803d;--bad:#dc2626;--wf:var(--t0);--wb:rgba(110,120,134,.2);--wb2:rgba(110,120,134,.2);--wd:#23292f;--wi:#23292f;
--lgs:linear-gradient(145deg,rgba(255,255,255,.42),rgba(255,255,255,0) 55%,rgba(146,155,168,.1));
--lgr:inset 1px 1px 0 rgba(255,255,255,.7);--lgd:var(--nr);
--nlq:radial-gradient(120% 130% at 26% 14%,rgba(255,255,255,.5),rgba(255,255,255,0) 44%)}
${P}{--a1:var(--pri);--prt:var(--ta);--soft:color-mix(in srgb,var(--pri) 16%,transparent);--gl:var(--tp);--gl2:var(--tp2);--sh:var(--tsh);--shs:none;background:var(--t0)!important}
${P} body{color:var(--tx);background:transparent!important;font-variant-numeric:tabular-nums}
${P} body::after{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;display:block!important;
background:${GR},radial-gradient(46vw 40vw at 22% 18%,var(--tg1),transparent 68%),radial-gradient(40vw 36vw at 88% 30%,var(--tg2),transparent 70%),
radial-gradient(44vw 40vw at 60% 104%,var(--tg3),transparent 70%),radial-gradient(30vw 30vw at -4% 92%,var(--tg1),transparent 70%)!important}
/* الألواح: زجاج بحد رفيع */
${P} ${PN}{background:var(--tp)!important;background-image:none!important;border:1px solid var(--tb)!important;outline:0!important;border-radius:20px!important;
box-shadow:var(--lgr),var(--tsh)!important;-webkit-backdrop-filter:blur(22px) saturate(1.4);backdrop-filter:blur(22px) saturate(1.4);color:var(--tx)}
${P} .x35h{background:var(--tp2)!important;background-image:none!important;border:1px solid var(--tb)!important;border-radius:20px!important;box-shadow:var(--tsh)!important;
-webkit-backdrop-filter:blur(24px) saturate(1.5);backdrop-filter:blur(24px) saturate(1.5)}
${P} :is(h1,h2,h3,h4,.x35t b,.flist .shd b,.ftx b,.d35c b,.kt b,.brand,.hmb,label,th,td,.kv,legend,summary){color:var(--tx);-webkit-text-fill-color:currentColor}
${P} .x35t b{font-weight:800!important;letter-spacing:-.02em!important}
${P} :is(.mut,small,.x35t small,.kl){color:var(--tm)!important}
${P} :is(a,.d35rk,.d35c i){color:var(--ta)!important}
/* الأزرار الثانوية: زجاج، حد رفيع، زوايا 12 */
${P} ${B}{background:${LT},var(--lgs),var(--tf)!important;color:var(--tx)!important;border:1px solid var(--tb2)!important;border-radius:12px!important;box-shadow:var(--lgr),var(--lgd)!important;
font-weight:500;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);transition:background .18s,border-color .18s,transform .12s}
${P} ${B}:not(:disabled):hover{--lgo:1;background:${LT},var(--lgs),var(--tf2)!important;border-color:color-mix(in srgb,var(--pri) 45%,var(--tb2))!important}
${P} ${B}:disabled{opacity:.45}
/* أزرار الحذف: حمرا بكل الثيمين */
${P} ${B}:is(.bad,.rmb){color:var(--bad)!important;border-color:color-mix(in srgb,var(--bad) 40%,transparent)!important}
${P} ${B}:is(.bad,.rmb) svg{color:var(--bad)!important}
${P} ${B}:is(.bad,.rmb):not(:disabled):hover{background:${LT},var(--lgs),color-mix(in srgb,var(--bad) 14%,transparent)!important;border-color:var(--bad)!important}
/* الزر الرئيسي: كبسولة باللون الأساسي ونص غامق/فاتح حسب اللون (--on) */
${P} button.pri:not(.co):not(:is(#snv,.acg,.lkg,#lg,.kp) button){background:${LT},var(--lgs),var(--pri)!important;color:var(--on,#111)!important;border:0!important;border-radius:999px!important;font-weight:650!important;
box-shadow:var(--lgr),0 10px 24px -12px color-mix(in srgb,var(--pri) 80%,transparent)!important;transition:filter .18s,transform .12s,box-shadow .18s}
${P} button.pri:not(.co):not(:disabled):hover{--lgo:1;filter:brightness(1.06) saturate(1.05)}
/* الزر المختار (تبويب/فلتر/صنف): تعبئة باللون الأساسي */
${P} button.on:not(.rg):not(.pri):not(:is(#snv,.acg,.lkg,#lg,.kp) button){background:${LT},var(--lgs),var(--pri)!important;color:var(--on,#111)!important;border:1px solid transparent!important;border-radius:12px!important;box-shadow:var(--lgr)!important;font-weight:600}
/* أزرار البيع السريعة (شاشة البيع) */
${P} .qa button:not(.cls):not(.rg.on){background:${LT},var(--lgs),var(--tp)!important;color:var(--tx)!important;border:1px solid var(--tb)!important;border-radius:18px!important;box-shadow:var(--lgr),var(--tsh)!important;
-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px)}
${P} .qa button:not(.cls):not(.rg.on):hover{--lgo:1;border-color:color-mix(in srgb,var(--pri) 60%,transparent)!important;background:${LT},var(--lgs),var(--tp2)!important}
${P} .qa button svg{background:var(--soft)!important;color:var(--ta)!important}
${P} :is(.qa button.cls,.qa button.rg.on,.pr .co,button.co){border-radius:18px!important}
/* إغلاق الصندوق وزر الدفع: زجاج بلون الثيم المختار (المرتجع .rt بيضل أحمر) */
${P} :is(.qa button.cls,.pr .co:not(.rt),button.co:not(.rt)){background:${LT},var(--lgs),linear-gradient(160deg,color-mix(in srgb,var(--pri) 95%,transparent),color-mix(in srgb,var(--pri) 78%,transparent))!important;
color:var(--on,#111)!important;border:1px solid color-mix(in srgb,var(--pri) 55%,#fff)!important;
box-shadow:inset 0 1px 0 rgba(255,255,255,.45),inset 0 -1px 0 rgba(0,0,0,.08),0 14px 32px -14px color-mix(in srgb,var(--pri) 85%,transparent)!important;
-webkit-backdrop-filter:blur(18px) saturate(1.6);backdrop-filter:blur(18px) saturate(1.6)}
${P} :is(.qa button.cls,.pr .co:not(.rt),button.co:not(.rt)) *{color:var(--on,#111)!important}
${P} :is(.qa button.cls,.pr .co:not(.rt),button.co:not(.rt)):not(:disabled):hover{--lgo:1;filter:brightness(1.06) saturate(1.05)}
${P} .qa button.cls svg{background:rgba(255,255,255,.28)!important;color:var(--on,#111)!important}
/* وضع المرتجع: زر الدفع وزر المرتجع نفس الأحمر الزجاجي */
${P} :is(.pr .co.rt,button.co.rt,.qa button.rg.on){background:${LT},var(--lgs),linear-gradient(160deg,color-mix(in srgb,var(--bad) 95%,transparent),color-mix(in srgb,var(--bad) 78%,transparent))!important;
color:#fff!important;border:1px solid color-mix(in srgb,var(--bad) 55%,#fff)!important;
box-shadow:inset 0 1px 0 rgba(255,255,255,.4),inset 0 -1px 0 rgba(0,0,0,.08),0 14px 32px -14px color-mix(in srgb,var(--bad) 85%,transparent)!important;
-webkit-backdrop-filter:blur(18px) saturate(1.6);backdrop-filter:blur(18px) saturate(1.6)}
${P} :is(.pr .co.rt,button.co.rt,.qa button.rg.on) *{color:#fff!important}
${P} .qa button.rg.on svg{background:rgba(255,255,255,.25)!important}
/* الحقول */
${P} ${IN}{background:var(--ti)!important;color:var(--tx)!important;border:1px solid var(--tb2)!important;border-radius:12px!important;box-shadow:none!important;transition:border-color .18s,box-shadow .18s}
${P} ${IN}:focus{border-color:color-mix(in srgb,var(--pri) 75%,var(--tx))!important;box-shadow:0 0 0 3px color-mix(in srgb,var(--pri) 28%,transparent)!important;outline:0!important}
${P} select option{background:var(--card);color:var(--tx)}
${P} ::placeholder{color:var(--tm);opacity:.85}
/* شريط البحث (شاشة البيع والإعدادات): كبسولة زجاج */
${P} .sb{background:var(--ti)!important;border:1px solid var(--tb2)!important;border-radius:999px!important;box-shadow:none!important;-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}
${P} .sb:focus-within{border-color:color-mix(in srgb,var(--pri) 75%,var(--tx))!important;box-shadow:0 0 0 3px color-mix(in srgb,var(--pri) 26%,transparent)!important}
${P} .sb :is(input,.sbi,button:not(.sbk)){color:var(--tx)!important;background:transparent!important;border:0!important;box-shadow:none!important}
${P} .sb .sbk{background:var(--lgs),var(--pri)!important;box-shadow:var(--lgr)!important;color:var(--on,#111)!important;border:0!important;border-radius:999px!important}
${P} .sbr .cst{background:var(--lgs),var(--tf)!important;border:1px solid var(--tb)!important;box-shadow:var(--lgr),var(--lgd)!important;color:var(--tm)!important;border-radius:999px!important}
${P} .sbr .cst.ok{color:var(--ok)!important}${P} .sbr .cst.off{color:var(--bad)!important}
/* الجداول */
${P} table th{background:transparent!important;color:var(--tm)!important;border-color:var(--tb)!important;font-weight:600}
${P} table td{border-color:var(--tb)!important;color:var(--tx)}
${P} table tbody tr:nth-child(even) td{background:transparent!important}
${P} table tbody tr:hover td{background:color-mix(in srgb,var(--pri) 9%,transparent)!important}
${P} :is(tr.sel,tr.sel td){background:color-mix(in srgb,var(--pri) 18%,transparent)!important}
/* الصفوف والقوائم */
${P} :is(.frow,.irow,button.row){background:${LT},var(--tf)!important;border:1px solid var(--tb)!important;box-shadow:var(--lgr)!important;border-radius:14px!important;color:var(--tx)!important}
${P} :is(.frow,.irow,button.row):hover{--lgo:1}
${P} :is(.frow,.irow,button.row):hover,${P} :is(.frow,.irow).act{border-color:color-mix(in srgb,var(--pri) 65%,transparent)!important;outline:0!important}
${P} :is(.row b,.row span:not(.ok):not(.bad),#ivr button,button.row[data-nr]){color:var(--tx)!important}
${P} :is(#ivr button,button.row[data-nr]) :is(span:not(.ok):not(.bad),b){color:var(--tx)!important}
${P} :is(#ivr button,button.row[data-nr]) small{color:var(--tm)!important}
${P} :is(#ivr button,button.row[data-nr]):is(.act,:hover){background:color-mix(in srgb,var(--pri) 12%,var(--tf))!important}
${P} .irow .lt{background:var(--soft)!important;border:1px solid var(--tb)!important;color:var(--ta)!important}
${P} .irow .ip{background:var(--tf2)!important;color:var(--tx)!important}
${P} .irow.act .ip{background:var(--pri)!important;color:var(--on,#111)!important}
${P} :is(.ok){color:var(--ok)!important}${P} :is(.bad){color:var(--bad)!important}
/* النوافذ */
${P} #m{background:var(--tsc)!important;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
${P} #m .box{background:var(--tp2)!important;border:1px solid var(--tb2)!important;border-radius:24px!important;color:var(--tx);
box-shadow:var(--lgr),0 40px 90px -30px rgba(0,0,0,.6)!important;-webkit-backdrop-filter:blur(30px) saturate(1.5);backdrop-filter:blur(30px) saturate(1.5)}
/* التبويبات والكبسولات */
${P} .ixn{color:var(--tx)!important;border-radius:999px!important}
${P} .ixn:hover{background:var(--tf2)!important}
${P} .ixn.on{background:var(--lgs),color-mix(in srgb,var(--pri) 18%,transparent)!important;color:var(--ta)!important;box-shadow:var(--lgr),inset 0 0 0 1px color-mix(in srgb,var(--pri) 55%,transparent)!important}
${P} :is(.x35c,.x35h .gbk,.gbk){background:${LT},var(--lgs),var(--tf)!important;color:var(--tx)!important;border:1px solid var(--tb)!important;box-shadow:var(--lgr)!important;border-radius:999px!important}
${P} :is(.x35c,.x35h .gbk,.gbk):hover{--lgo:1}
${P} :is(.hint0,.cofp,.acp){background:var(--tf)!important;color:var(--tm)!important;border:1px dashed var(--tb2)!important}
${P} .flist .shd button{background:${LT},var(--lgs),var(--tf)!important;color:var(--tx)!important;box-shadow:var(--lgr)!important}
${P} :is(details.sub,details.sub[open]>summary){background:var(--tf)!important;border-color:var(--tb)!important}
${P} .kv{border-color:var(--tb)!important}
${P} :is(.d35ic,.d35rk){background:var(--soft)!important;color:var(--ta)!important}
${P} .rbph{background:color-mix(in srgb,var(--pri) 10%,transparent)!important;border-color:var(--tb)!important;color:var(--tx)}
${P} .rbst{border-color:var(--tb2)!important;color:var(--tm)!important}${P} .rbst b{color:var(--tx)!important}
/* شاشة الدخول ونوافذ كلمة المرور (.kp = #lg و#pp): خلفية الثيم بتوهّجها */
${P} #lg,${P} .kp,${P} #lg.kp::before{background:${GR},radial-gradient(46vw 40vw at 22% 18%,var(--tg1),transparent 68%),radial-gradient(40vw 36vw at 88% 30%,var(--tg2),transparent 70%),
radial-gradient(44vw 40vw at 60% 104%,var(--tg3),transparent 70%),var(--t0)!important;color:var(--tx)}
${P} :is(#lg,.kp) :is(h2,h3,b){color:var(--tx)!important}
${P} :is(#lg,.kp) :is(.kl,.mut,small){color:var(--tm)!important}
${P} #lg .box{background:var(--tp2)!important;border:1px solid var(--tb)!important;box-shadow:var(--tsh)!important;color:var(--tx);border-radius:24px!important}
/* v316: شاشة الدخول ونوافذ كلمة المرور: بطاقة زجاج والحقول بألوان الثيم (حقول .kf برّا قاعدة الحقول العامة IN) */
${P} .kp .kb{background:var(--tp2)!important;border-color:var(--tb)!important;box-shadow:var(--tsh)!important}
${P} .kp .kti{background:var(--tf)!important;border:1px solid var(--tb2)!important;border-radius:16px!important;box-shadow:none!important;color:var(--tx)!important;padding:14px 46px!important}
${P} .kp .kti:focus{background:var(--tf2)!important;border-color:color-mix(in srgb,var(--pri) 60%,transparent)!important;box-shadow:none!important}
${P} .kp :is(.kf>svg,.keye){color:var(--tm)}
${P} .kp :is(.kf:focus-within>svg,.keye.on,.kco){color:var(--ta)!important}
${P} .kp .kok{background:var(--pri)!important;color:var(--on,#111)!important}
${P} .kp .kb.ok .kok{background:#16a34a!important;color:#fff!important}
${P} #lg button.pri{background:var(--pri)!important;color:var(--on,#111)!important;border-radius:999px!important;border:0!important}
/* شريط النسخ الاحتياطي (js-04-save): كان أبيض ثابت — بالليلي كان نصه ما بيبين */
${P} #bkbar{background:var(--tp2)!important;color:var(--tx)!important;border:1px solid var(--tb2)!important;border-radius:18px!important;box-shadow:var(--tsh),0 20px 50px -20px rgba(0,0,0,.4)!important;
-webkit-backdrop-filter:blur(24px) saturate(1.5);backdrop-filter:blur(24px) saturate(1.5)}
${P} #bkbar button{background:${LT},var(--lgs),var(--tf2)!important;color:var(--tx)!important;border:1px solid var(--tb2)!important;border-radius:999px!important;box-shadow:var(--lgr)!important}
${P} #bkbar button:hover{--lgo:1}
${P} #bkbar button:first-of-type{background:${LT},var(--lgs),var(--pri)!important;color:var(--on,#111)!important;border:0!important;font-weight:650}
/* رسم المبيعات بالرئيسية: الأيام باللون الأساسي الخفيف، واليوم كامل */
${P} .d35bar i{background:color-mix(in srgb,var(--pri) 42%,transparent)!important;box-shadow:none!important}
${P} .d35bar.td i{background:var(--pri)!important;box-shadow:0 10px 24px -12px var(--pri)!important}
${DAY} .d35bar i,${SF} .d35bar i{background:color-mix(in srgb,var(--pri) 70%,#fff)!important}
${DAY} .d35bar.td i,${SF} .d35bar.td i{background:var(--ta)!important}
${P} ::-webkit-scrollbar-thumb{background:var(--tb2);border-radius:8px}
${P} ::selection{background:color-mix(in srgb,var(--pri) 40%,transparent)}
/* v351 (v352 صار ثيم «ناعم» sf): Soft UI (Neumorphism) — كل إشي من نفس لون الخلفية، بارز بظلين (فاتح فوق-يسار، غامق تحت-يمين) والمكبوس محفور.
   اللون الأساسي (--pri) بس للأشياء المهمة: الدفع، الزر الرئيسي، المختار — بلمعة «سائلة» (--nlq). بدون زجاج ولا ضبابية ولا توهّج. الليلي ما تغيّر */
${SF} body::after{background:none!important}
${SF} :is(${PN},.x35h,#bkbar){background:var(--lgs),var(--t0)!important;border-color:transparent!important;box-shadow:var(--lgr),var(--nr2)!important;-webkit-backdrop-filter:none;backdrop-filter:none}
${SF} ${B}{background:var(--lgs),var(--t0)!important;border-color:transparent!important;border-radius:14px!important;box-shadow:var(--lgr),var(--nr)!important;font-weight:600;
-webkit-backdrop-filter:none;backdrop-filter:none;transition:box-shadow .18s,color .18s,transform .12s}
${SF} ${B}:not(:disabled):hover{background:var(--lgs),var(--t0)!important;border-color:transparent!important;box-shadow:var(--lgr),var(--nh)!important;color:var(--ta)!important}
${SF} :is(${B},.qa button:not(.cls):not(.rg.on),.frow,.irow,button.row,.x35c,.gbk,#bkbar button):not(:disabled):active{box-shadow:var(--ni)!important}
${SF} ${B}:is(.bad,.rmb){border-color:transparent!important}
${SF} ${B}:is(.bad,.rmb):not(:disabled):hover{background:var(--lgs),color-mix(in srgb,var(--bad) 8%,var(--t0))!important;color:var(--bad)!important}
/* الزر الرئيسي والدفع وإغلاق الصندوق: لون الثيم بلمعة سائلة، بارز عن الخلفية */
${SF} button.pri:not(.co):not(:is(#snv,.acg,.lkg,#lg,.kp) button){background:var(--nlq),linear-gradient(160deg,color-mix(in srgb,var(--pri) 100%,transparent),color-mix(in srgb,var(--pri) 84%,#000))!important;
box-shadow:inset 0 1px 0 rgba(255,255,255,.45),var(--nr),0 10px 22px -12px var(--pri)!important}
${SF} :is(.qa button.cls,.pr .co:not(.rt),button.co:not(.rt)){background:var(--nlq),linear-gradient(160deg,color-mix(in srgb,var(--pri) 100%,transparent),color-mix(in srgb,var(--pri) 84%,#000))!important;
border:0!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.5),inset 0 -3px 8px rgba(0,0,0,.1),var(--nr),0 12px 26px -12px var(--pri)!important;-webkit-backdrop-filter:none;backdrop-filter:none}
${SF} :is(.pr .co.rt,button.co.rt,.qa button.rg.on){background:var(--nlq),linear-gradient(160deg,var(--bad),color-mix(in srgb,var(--bad) 82%,#000))!important;
border:0!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.4),var(--nr),0 12px 26px -12px var(--bad)!important;-webkit-backdrop-filter:none;backdrop-filter:none}
${SF} :is(.qa button.cls,.pr .co,button.co,button.pri):not(:disabled):active{filter:brightness(.97)}
/* المختار (تبويب/فلتر/صنف): مكبوس لجوّا بلون الثيم الخفيف، والنص غامق عشان يبين */
${SF} button.on:not(.rg):not(.pri):not(:is(#snv,.acg,.lkg,#lg,.kp) button){background:color-mix(in srgb,var(--pri) 24%,var(--t0))!important;color:var(--tx)!important;border-color:transparent!important;box-shadow:var(--ni)!important;font-weight:700}
/* أزرار البيع السريعة: بارزة أكثر من باقي الأزرار، والأيقونة بدايرة محفورة بلون الثيم */
${SF} .qa button:not(.cls):not(.rg.on){background:var(--lgs),var(--t0)!important;border-color:transparent!important;border-radius:20px!important;box-shadow:var(--lgr),var(--nr)!important;font-weight:650;
-webkit-backdrop-filter:none;backdrop-filter:none}
${SF} .qa button:not(.cls):not(.rg.on):hover{background:var(--lgs),var(--t0)!important;box-shadow:var(--lgr),var(--nh)!important}
${SF} .qa button:not(.cls):not(.rg.on) svg{background:color-mix(in srgb,var(--pri) 20%,var(--t0))!important;color:var(--ta)!important;box-shadow:var(--ni)}
/* الحقول والبحث: محفورة */
${SF} ${IN}{background:var(--t0)!important;border-color:transparent!important;box-shadow:var(--ni)!important}
${SF} ${IN}:focus{border-color:transparent!important;box-shadow:var(--ni),0 0 0 2px color-mix(in srgb,var(--pri) 70%,transparent)!important}
${SF} .sb{background:var(--t0)!important;border-color:transparent!important;box-shadow:var(--ni)!important;-webkit-backdrop-filter:none;backdrop-filter:none}
${SF} .sb:focus-within{border-color:transparent!important;box-shadow:var(--ni),0 0 0 1.5px color-mix(in srgb,var(--pri) 55%,transparent)!important}
${SF} .sb .sbk{background:var(--nlq),var(--pri)!important;box-shadow:var(--nh)!important}
${SF} .sbr .cst{background:var(--t0)!important;border-color:transparent!important;box-shadow:var(--nh)!important}
/* الصفوف والقوائم: بارزة شوي، والمختار بحلقة بلون الثيم */
${SF} :is(.frow,.irow,button.row){background:var(--lgs),var(--t0)!important;border-color:transparent!important;box-shadow:var(--lgr),var(--nh)!important}
${SF} :is(.frow,.irow,button.row):hover{border-color:transparent!important;box-shadow:var(--lgr),var(--nr)!important}
${SF} :is(.frow,.irow).act{border-color:transparent!important;box-shadow:var(--nh),inset 0 0 0 2px color-mix(in srgb,var(--pri) 80%,transparent)!important}
${SF} :is(#ivr button,button.row[data-nr]):is(.act,:hover){background:color-mix(in srgb,var(--pri) 12%,var(--t0))!important}
${SF} .irow .lt{background:var(--t0)!important;border-color:transparent!important;box-shadow:var(--ni)!important}
${SF} .irow .ip{background:var(--t0)!important;box-shadow:var(--ni)!important}
${SF} .irow.act .ip{background:var(--nlq),var(--pri)!important;box-shadow:var(--nh)!important}
/* النوافذ */
${SF} #m{background:var(--tsc)!important}
${SF} #m .box{background:var(--t0)!important;border-color:transparent!important;box-shadow:var(--lgr),18px 18px 48px rgba(80,88,100,.42),-10px -10px 30px rgba(255,255,255,.55)!important;-webkit-backdrop-filter:none;backdrop-filter:none}
/* التبويبات والكبسولات */
${SF} .ixn.on{background:color-mix(in srgb,var(--pri) 20%,var(--t0))!important;color:var(--tx)!important;box-shadow:var(--ni)!important;font-weight:700}
${SF} :is(.x35c,.x35h .gbk,.gbk,.flist .shd button,#bkbar button){background:var(--lgs),var(--t0)!important;border-color:transparent!important;box-shadow:var(--lgr),var(--nh)!important}
${SF} #bkbar button:first-of-type{background:var(--nlq),var(--pri)!important}
${SF} :is(.hint0,.cofp,.acp){background:var(--t0)!important;border-color:transparent!important;box-shadow:var(--ni)!important}
${SF} :is(details.sub,details.sub[open]>summary){background:var(--t0)!important;border-color:transparent!important}
${SF} :is(.d35ic,.d35rk){background:color-mix(in srgb,var(--pri) 18%,var(--t0))!important;box-shadow:var(--ni)}
/* شاشة الدخول ونوافذ كلمة المرور: خلفية سادة، بطاقة بارزة، الخانات محفورة */
${SF} #lg,${SF} .kp,${SF} #lg.kp::before{background:var(--t0)!important}
${SF} .korb{display:none}
${SF} :is(#lg .box,.kp .kb){background:var(--lgs),var(--t0)!important;border-color:transparent!important;box-shadow:var(--lgr),var(--nr2)!important}
${SF} .kp .kti{background:var(--t0)!important;border-color:transparent!important;box-shadow:var(--ni)!important}
${SF} .kp .kti:focus{background:var(--t0)!important;border-color:transparent!important;box-shadow:var(--ni)!important}
${SF} :is(.kp .kok,#lg button.pri){background:var(--nlq),var(--pri)!important;box-shadow:var(--nr)!important}
/* القائمة الجانبية وشريط الجوال: لوح بارز، والشاشة الحالية مكبوسة لجوّا */
${SF} :is(.snv-rail,.snv-panel,#snv .snv-tb){background:var(--lgs),var(--t0)!important;border-color:transparent!important;box-shadow:var(--lgr),var(--nr2)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
${SF} #snv :is(.snv-ri,.snv-i,.snv-x,.snv-nt):hover{background:var(--t0)!important;box-shadow:var(--nh)!important}
${SF} #snv :is(.snv-ri,.snv-i,.snv-ti).cur{background:color-mix(in srgb,var(--pri) 16%,var(--t0))!important;border-color:transparent!important;box-shadow:var(--ni)!important;color:var(--tx)}
${SF} #snv .snv-logo{background:var(--nlq),var(--pri)!important;box-shadow:var(--nr)!important}
/* «تباين أعلى»: الظلال لحالها ضعيفة، فبنرجّع حد واضح للأزرار والحقول */
@media (prefers-contrast:more){${SF} :is(${B},.qa button,${IN},.sb,.frow,.irow,button.row){border:1px solid rgba(35,41,47,.55)!important}}
/* v363: ثيم «ملوّن» (html[data-look=cl]، طلب إياد 22/12/2026): أبيض نظيف، خلفية بلمسة لون، تدرّج من لون الثيم، ولكل قسم لونه (--sc). بياخد متغيّرات النهاري وبيغيّر فوقها.
   الزوايا سلّم واحد: نافذة ولوح كبير --r1 (28) ← بطاقة --r2 (22) ← زر وحقل وصف --r3 (14)، وأزرار القرار كبسولة. بدون ضبابية ولا عدسة (خفيف على الأجهزة البطيئة).
   الأحمر للحذف والمرتجع بس. شاشة البيع خلفيتها سادة */
${CL}{--r1:28px;--r2:22px;--r3:14px;--g1:oklch(from var(--pri) calc(l - .02) c calc(h - 24));--g3:oklch(from var(--pri) calc(l + .02) c calc(h + 62));
--grd:linear-gradient(115deg,var(--g1),var(--pri) 52%,var(--g3));--t0:color-mix(in srgb,var(--pri) 5%,#f7f6fa);
--tg1:color-mix(in srgb,var(--g3) 17%,transparent);--tg2:color-mix(in srgb,var(--pri) 15%,transparent);--tg3:color-mix(in srgb,var(--g1) 13%,transparent);
--tp:#fff;--tp2:#fff;--tb:rgba(40,34,80,.09);--tb2:rgba(40,34,80,.16);--tf:#fff;--tf2:color-mix(in srgb,var(--pri) 6%,#fff);--ti:#fff;--tx:#14121f;--tm:#544f66;
--ta:color-mix(in srgb,var(--pri) 74%,#14121f);--tsc:rgba(28,22,58,.42);--card:#fff;--fg:#14121f;--mut:#544f66;--wd:#14121f;--wi:#14121f;--bad:#cf2436;--ok:#0b7a53;
--lgs:linear-gradient(#0000,#0000);--lgr:0 0 #0000;--lgd:0 1px 2px rgba(40,34,80,.06);--tsh:0 1px 2px rgba(40,34,80,.05),0 16px 36px -20px rgba(64,52,130,.32);--sc:var(--pri)}
${CL} [data-id="^sales"],${CL} [data-sg=sales]{--sc:#0b7a53}
${CL} [data-id="^stock"],${CL} [data-sg=stock]{--sc:#1c62d1}
${CL} [data-id="^rep"],${CL} [data-sg=rep]{--sc:#7a35d6}
${CL} [data-id="^sys"],${CL} [data-sg=sys]{--sc:#4a5268}
${CL}:has(#main .pos) body::after{background:none!important}
/* الألواح والبطاقات */
${CL} :is(${PN},.x35h){background:#fff!important;border:1px solid var(--tb)!important;border-radius:var(--r2)!important;box-shadow:var(--tsh)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
${CL} #bkbar{background:#fff!important;border:1px solid var(--tb)!important;border-radius:var(--r2)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
${CL} :is(.pr,.rbp,.x35h){border-radius:var(--r1)!important}
${CL} .pr{overflow:clip}
/* أزرار الأقسام والسلة: :not(#w):not(#v) = دقة أعلى من قاعدة الأزرار الثانوية (B) */
${CL} .pr button.acu:not(#w):not(#v){width:auto!important;min-height:40px!important;margin:10px 12px!important;border-style:dashed!important;color:var(--ta)!important;text-align:center!important;justify-content:center!important}
/* الأزرار الثانوية: أبيض بحد رفيع، والمرور بلون القسم */
${CL} ${B}{background:#fff!important;border:1px solid var(--tb2)!important;border-radius:var(--r3)!important;box-shadow:var(--lgd)!important;font-weight:600;-webkit-backdrop-filter:none;backdrop-filter:none}
${CL} ${B}:not(:disabled):hover{background:color-mix(in srgb,var(--sc) 6%,#fff)!important;border-color:color-mix(in srgb,var(--sc) 55%,transparent)!important}
${CL} ${B}:is(.bad,.rmb):not(:disabled):hover{background:color-mix(in srgb,var(--bad) 8%,#fff)!important;border-color:var(--bad)!important}
/* زر القرار: كبسولة بتدرّج الثيم */
${CL} :is(button.pri:not(.co):not(:is(#snv,.acg,.lkg,#lg,.kp) button),.kp .kok,#lg button.pri){background:var(--grd)!important;border:0!important;border-radius:999px!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 10px 22px -10px color-mix(in srgb,var(--pri) 75%,transparent)!important}
${CL} .kp .kb.ok .kok{background:#0b7a53!important}
${CL} :is(.qa button.cls,.pr .co:not(.rt),button.co:not(.rt)){background:var(--grd)!important;border:0!important;border-radius:20px!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 14px 28px -14px var(--pri)!important;-webkit-backdrop-filter:none;backdrop-filter:none}
${CL} :is(.pr .co.rt,button.co.rt,.qa button.rg.on){background:linear-gradient(115deg,#a8172c,#d9304a)!important;border:0!important;border-radius:20px!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 14px 28px -14px var(--bad)!important;-webkit-backdrop-filter:none;backdrop-filter:none}
${CL} button.on:not(.rg):not(.pri):not(:is(#snv,.acg,.lkg,#lg,.kp) button){background:var(--pri)!important;border-radius:var(--r3)!important;box-shadow:0 6px 14px -8px var(--pri)!important}
/* أزرار البيع السريعة: كبسولة بيضا بحد متدرّج، والأيقونة بدايرة ملوّنة */
${CL} .qa button:not(.cls):not(.rg.on){background:linear-gradient(#fff,#fff) padding-box,linear-gradient(115deg,color-mix(in srgb,var(--g1) 38%,#fff),color-mix(in srgb,var(--pri) 30%,#fff) 50%,color-mix(in srgb,var(--g3) 48%,#fff)) border-box!important;
border:1.5px solid transparent!important;border-radius:20px!important;box-shadow:0 8px 18px -14px rgba(64,52,130,.5)!important;font-weight:650;-webkit-backdrop-filter:none;backdrop-filter:none}
${CL} .qa button:not(.cls):not(.rg.on):hover{background:linear-gradient(var(--tf2),var(--tf2)) padding-box,var(--grd) border-box!important;border-color:transparent!important}
${CL} .qa button:not(.cls):not(.rg.on) svg{background:var(--grd)!important;color:#fff!important}
/* الحقول والبحث */
${CL} ${IN}{background:#fff!important;border-radius:var(--r3)!important}
${CL} .sb{background:#fff!important;-webkit-backdrop-filter:none;backdrop-filter:none}
${CL} .sb .sbk{background:var(--grd)!important}
${CL} :is(.frow,.irow,button.row){background:#fff!important;border-radius:var(--r3)!important;box-shadow:none!important}
${CL} table th{background:color-mix(in srgb,var(--pri) 5%,#fff)!important;font-weight:700}
/* الرئيسية: أول رقم بتدرّج، وزر كل قسم بلونه */
${CL} .d35c b{font-weight:750;letter-spacing:-.02em}
${CL} .d35k .d35c{position:relative;overflow:hidden}
${CL} .d35k .d35c:first-child{background:var(--grd)!important;border-color:transparent!important}
${CL} .d35k .d35c:first-child :is(small,b,b span,em){color:var(--on,#fff)!important}
${CL} .d35k .d35c:first-child .d35ic{background:rgba(255,255,255,.22)!important}
${CL} .d35act button.hmc:not(#w):not(#v){--sc:var(--pri);background:radial-gradient(130px 110px at 12% 0,rgba(255,255,255,.2),transparent 70%),linear-gradient(170deg,var(--sc),color-mix(in srgb,var(--sc) 82%,#000))!important;border:0!important;border-radius:var(--r2)!important;
box-shadow:0 16px 30px -18px var(--sc)!important;color:#fff!important}
${CL} .d35act button.hmc:not(#w):not(#v)[data-id="^sales"]{--sc:#0b7a53}${CL} .d35act button.hmc:not(#w):not(#v)[data-id="^stock"]{--sc:#1c62d1}${CL} .d35act button.hmc:not(#w):not(#v)[data-id="^rep"]{--sc:#7a35d6}${CL} .d35act button.hmc:not(#w):not(#v)[data-id="^sys"]{--sc:#4a5268}
${CL} .d35act button.hmc:not(#w):not(#v)[data-id=pos]{background:var(--grd)!important;box-shadow:0 16px 30px -18px var(--pri)!important}
${CL} .d35act button.hmc:not(#w):not(#v) :is(b,small){color:#fff!important}
${CL} .d35act button.hmc:not(#w):not(#v)[data-id=pos] :is(b,small,svg){color:var(--on,#fff)!important}
${CL} .d35act button.hmc:not(#w):not(#v) svg{background:rgba(255,255,255,.18)!important;color:#fff!important;border-radius:var(--r3)}
/* صفحة القسم: خط بلون القسم وأيقونات بمربعات مدوّرة */
${CL} .sng{border-radius:var(--r1)!important}
${CL} .sng h3{display:flex;align-items:center;gap:10px;font-size:20px;margin:2px 0 14px}
${CL} .sng h3::before{content:'';width:6px;height:22px;border-radius:6px;background:var(--sc)}
${CL} .sngg button:not(#w):not(#v){border-radius:var(--r2)!important;border-color:var(--tb)!important;padding:16px 8px 14px}
${CL} .sngg button:not(#w):not(#v) svg{box-sizing:content-box;padding:11px;border-radius:var(--r3);background:color-mix(in srgb,var(--sc) 11%,#fff);color:var(--sc)!important}
${CL} .sngg button:not(#w):not(#v):hover svg{background:var(--sc);color:#fff!important}
/* النوافذ: زاوية كبيرة، وجه بلمسة لون من فوق، حد متدرّج رفيع، وأزرار القرار كبسولات واضحة */
${CL} #m{-webkit-backdrop-filter:none;backdrop-filter:none}
${CL} #m .box{background:radial-gradient(110% 150px at 50% 0,color-mix(in srgb,var(--pri) 13%,#fff),#fff 100%) padding-box,linear-gradient(160deg,color-mix(in srgb,var(--g1) 45%,#fff),#fff 40%,color-mix(in srgb,var(--g3) 45%,#fff)) border-box!important;
border:1.5px solid transparent!important;border-radius:var(--r1)!important;box-shadow:0 2px 6px rgba(28,22,58,.1),0 44px 90px -28px rgba(38,28,90,.6)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
${CL} #m .box>h3:first-child{font-size:20px;font-weight:750;letter-spacing:-.01em}
${CL} #m .box>.row:last-child{margin-top:16px}
${CL} #m .box>.row:last-child>button:not(#w){min-height:48px;border-radius:999px!important;font-weight:650}
${CL} #m .sure .sri{background:var(--grd)!important;color:var(--on,#fff)!important;border-radius:18px}
${CL} #m .sure .sri svg{color:inherit!important}
/* التبويبات والكبسولات */
${CL} :is(.x35c,.gbk,.x35h .gbk,.flist .shd button){background:#fff!important;border:1px solid var(--tb2)!important;box-shadow:var(--lgd)!important}
${CL} #bkbar button:first-of-type{background:var(--grd)!important;border:0!important}
/* الدخول */
${CL} :is(#lg .box,.kp .kb){background:#fff!important;border:1px solid var(--tb)!important;border-radius:var(--r1)!important}
/* القائمة الجانبية: لوح أبيض، والقسم الحالي بلونه */
${CL} :is(.snv-rail,.snv-panel,#snv .snv-tb){background:#fff!important;border-color:var(--tb)!important;box-shadow:var(--tsh)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
${CL} :is(.snv-rail,.snv-panel){border-radius:var(--r1)!important}
${CL} #snv .snv-logo{background:var(--grd)!important}
${CL} #snv :is(.snv-ri,.snv-i,.snv-ti).cur{background:color-mix(in srgb,var(--sc) 13%,#fff)!important;border-color:transparent!important;box-shadow:none!important;color:var(--sc)!important}
${CL} #snv :is(.snv-ri,.snv-i,.snv-ti).cur svg{color:var(--sc)!important}
${CL} #snv .snv-ri:not(.cur):hover{background:color-mix(in srgb,var(--sc) 8%,#fff)!important;color:var(--sc)}
@media (prefers-contrast:more){${CL} :is(${B},.qa button,${IN},.sb,.frow,.irow,button.row){border:1px solid rgba(20,18,31,.6)!important}}
/* v317: العدسة — بس بـ html.lgx، وبتنطفي مع «تقليل الشفافية» و«تباين أعلى». بتغلب قاعدة v160 (backdrop-filter:none على الكل) لأنها أدق.
   بس على الدفع والزر الرئيسي والنوافذ (والقائمة لما تنفتح بـ app.css). v367: انشالت عن .qa والشريط الجانبي: وراهم خلفية سادة فما كانت
   تبين (فرق 18 من 255 بالحواف)، وكانت تاخد ثلث وقت الرسم مع كل مادة بتنضاف */
@media (prefers-reduced-transparency:no-preference) and (prefers-contrast:no-preference){
${PX}:not([data-look=sf],[data-look=cl]) :is(.pr .co,button.co,button.pri:not(:is(#snv,.acg,.lkg,#lg,.kp) button),#bkbar,#m .box:not(:has(.kp))){-webkit-backdrop-filter:${LX}!important;backdrop-filter:${LX}!important}
}
}`;
  const st = document.createElement('style');
  st.id = 'ui35dk';
  st.textContent = css;
  document.head.appendChild(st);
  /* v317: العدسة بس على Chrome/Edge (بيقرأ فلتر SVG ورا الزجاج) وجهاز فيه 4 أنوية و4GB أو أكثر («تقليل الشفافية» و«تباين أعلى» بيطفّوها من الـ CSS).
     الخريطة: أحمر يمين-شمال وأخضر فوق-تحت، والنص (128) ما بيتحرك — فالحواف بس بتنكسر زي العدسة */
  const mq = q => matchMedia(q).matches;
  const ua = navigator.userAgentData;
  const lens = !!(ua && ua.brands && ua.brands.some(b => /Chromium/.test(b.brand))) && (navigator.hardwareConcurrency || 0) >= 4 &&
    (navigator.deviceMemory || 8) >= 4;
  if (lens) {
    const map = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'>" +
      "<linearGradient id='r'><stop offset='0' stop-color='#f00'/><stop offset='.16' stop-color='#800000'/><stop offset='.84' stop-color='#800000'/><stop offset='1' stop-color='#000'/></linearGradient>" +
      "<linearGradient id='g' x2='0' y2='1'><stop offset='0' stop-color='#0f0'/><stop offset='.22' stop-color='#008000'/><stop offset='.78' stop-color='#008000'/><stop offset='1' stop-color='#000'/></linearGradient>" +
      "<rect width='100' height='100' fill='url(#r)'/><rect width='100' height='100' fill='url(#g)' style='mix-blend-mode:screen'/></svg>";
    const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    sv.setAttribute('aria-hidden', 'true');
    sv.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden');
    sv.innerHTML = '<filter id="lgf" x="0" y="0" width="1" height="1" primitiveUnits="objectBoundingBox" color-interpolation-filters="sRGB">' +
      '<feImage x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="m" href="data:image/svg+xml,' + encodeURIComponent(map) + '"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="m" scale=".07" xChannelSelector="R" yChannelSelector="G"/></filter>';
    document.body.appendChild(sv);
    document.documentElement.classList.add('lgx');
  }
  /* الضو اللي بيلحق الماوس: بس بالماوس وبدون «تقليل الحركة»؛ بيكتب مكان المؤشر على الزر (--mx/--my) مرة بكل فريم */
  if (mq('(pointer: fine)') && !mq('(prefers-reduced-motion: reduce)')) {
    let ev = null;
    document.addEventListener('pointermove', e => {
      if (!ev) requestAnimationFrame(() => {
        const t = ev.target.closest && ev.target.closest('button,.frow,.irow,.x35c,.gbk');
        if (t) { const r = t.getBoundingClientRect(); t.style.setProperty('--mx', (ev.clientX - r.left) + 'px'); t.style.setProperty('--my', (ev.clientY - r.top) + 'px'); }
        ev = null;
      });
      ev = e;
    }, { passive: true });
  }
})();
