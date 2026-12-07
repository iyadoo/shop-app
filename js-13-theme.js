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
   ٩. v274: تصميم «زجاج سائل» (Liquid Glass) — بيشتغل بس لما يختاره من الإعدادات (html[data-look=lg])
   ١٠. v277: تصميم «ليلي احترافي» — غامق، أرقام مرتبة، حدود رفيعة (html[data-look=dk])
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
  const S =
    `
@media print{@page{margin:0}#rc{padding:3mm 2mm!important;box-sizing:border-box}#rc.wide{padding:8mm!important}` +
    `}
@media screen{
:is(.qa,.abs) button.cls{background:linear-gradient(135deg,rgba(34,197,94,.92),rgba(16,185,129,.78))!important;` +
    `color:#fff!important;border:1px solid rgba(255,255,255,.4)!important;-webkit-backdrop-filter:blur(10px) saturate(1.4);` +
    `backdrop-filter:blur(10px) saturate(1.4);box-shadow:0 10px 26px -10px rgba(22,163,74,.75),inset 0 1px 0 rgba(255,255,255,.5),inset 0 -8px 16px -8px rgba(0,0,0,.15)!important;` +
    `text-shadow:0 1px 2px rgba(0,0,0,.2)}
:is(.qa,.abs) button.cls svg{color:#fff!important}:is(.qa,.abs) button.cls span{color:#fff!important}` +
    `
:is(.qa,.abs) button.cls:hover{filter:brightness(1.07);transform:translateY(-1px)}

html.ui35{--r1:14px;` +
    `--r2:20px;--gl:color-mix(in srgb,var(--card) 74%,transparent);--gb:color-mix(in srgb,var(--fg) 9%,transparent);` +
    `--ac2:color-mix(in srgb,var(--pri) 55%,#7c3aed);--sh:0 10px 34px -16px color-mix(in srgb,var(--fg) 35%,transparent)}` +
    `
html.ui35 body{background:transparent!important}
html.ui35{min-height:100%;background:
 radial-gradient(1100px 600px at 100% -10%,color-mix(in srgb,var(--pri) 20%,transparent),transparent 60%),
 radial-gradient(900px 600px at -10% 10%,color-mix(in srgb,var(--ac2) 16%,transparent),transparent 60%),
 radial-gradient(800px 500px at 50% 110%,color-mix(in srgb,var(--pri) 12%,transparent),transparent 60%),
 var(--bg)!important;` +
    `background-attachment:fixed!important}
html.ui35 body{font-family:'Segoe UI Variable Text','Segoe UI',system-ui,Tahoma,Arial,sans-serif;` +
    `letter-spacing:.1px}
html.ui35 #nav{background:var(--gl)!important;-webkit-backdrop-filter:blur(18px) saturate(1.5);` +
    `backdrop-filter:blur(18px) saturate(1.5);border-color:var(--gb)!important;box-shadow:var(--sh)}` +
    `
html.ui35 #nav button{border-radius:var(--r1);border-color:transparent;background:transparent;` +
    `transition:background .2s,transform .15s,box-shadow .2s}
html.ui35 #nav button:hover{background:color-mix(in srgb,var(--pri) 12%,transparent)}` +
    `
html.ui35 #nav button.on{background:linear-gradient(135deg,var(--pri),var(--ac2))!important;` +
    `color:#fff!important;box-shadow:0 8px 20px -8px var(--pri)}
html.ui35 .card,html.ui35 .rbw,html.ui35 .rbp,html.ui35 .ixt,html.ui35 .ixbar,html.ui35 .ixgw,html.ui35 .xw{background:var(--gl)!important;` +
    `-webkit-backdrop-filter:blur(16px) saturate(1.4);backdrop-filter:blur(16px) saturate(1.4);border:1px solid var(--gb)!important;` +
    `border-radius:var(--r2)!important;box-shadow:var(--sh),inset 0 1px 0 color-mix(in srgb,#fff 35%,transparent)}` +
    `
html.ui35 .card h3,html.ui35 .card h4{letter-spacing:.2px}
html.ui35 .card>h3:first-child{display:flex;` +
    `align-items:center;gap:8px}
html.ui35 .card>h3:first-child::before{content:"";width:5px;height:1.05em;` +
    `border-radius:4px;background:linear-gradient(var(--pri),var(--ac2));flex:none}
html.ui35 button{border-radius:var(--r1);` +
    `border-color:var(--gb);background:color-mix(in srgb,var(--card) 82%,transparent);transition:transform .15s ease,box-shadow .2s ease,background .2s ease,border-color .2s ease}` +
    `
html.ui35 button:not(:disabled):hover{transform:translateY(-1px);box-shadow:0 8px 18px -10px color-mix(in srgb,var(--fg) 45%,transparent);` +
    `border-color:color-mix(in srgb,var(--pri) 40%,transparent)}
html.ui35 button:not(:disabled):active{transform:translateY(0) scale(.98)}` +
    `
html.ui35 button.pri,html.ui35 button.on{background:linear-gradient(135deg,var(--pri),var(--ac2))!important;` +
    `border-color:transparent!important;color:#fff!important;box-shadow:0 8px 22px -10px var(--pri),inset 0 1px 0 rgba(255,255,255,.3)}` +
    `
html.ui35 .rbt button.on,html.ui35 .ixn.on{background:linear-gradient(135deg,var(--pri),var(--ac2))!important;` +
    `color:#fff!important}
html.ui35 .rbt button.on{box-shadow:none}
html.ui35 .rbi:hover,html.ui35 .ixn:hover{transform:translateY(-1px)}` +
    `
html.ui35 input:not([type=checkbox]):not([type=radio]):not([type=range]):not(.ixi),html.ui35 select,html.ui35 textarea{border-radius:12px!important;` +
    `border:1px solid var(--gb)!important;background:color-mix(in srgb,var(--card) 88%,transparent);` +
    `transition:border-color .2s,box-shadow .2s}
html.ui35 input:not(.ixi):focus,html.ui35 select:focus,html.ui35 textarea:focus{outline:none;` +
    `border-color:var(--pri)!important;box-shadow:0 0 0 4px color-mix(in srgb,var(--pri) 22%,transparent)}` +
    `
html.ui35 table th{background:linear-gradient(color-mix(in srgb,var(--pri) 14%,var(--card)),color-mix(in srgb,var(--pri) 8%,var(--card)))}` +
    `
html.ui35 table tr{transition:background .15s}
html.ui35 #m{-webkit-backdrop-filter:blur(8px);` +
    `backdrop-filter:blur(8px)}
html.ui35 #m .box{border-radius:24px!important;background:color-mix(in srgb,var(--card) 90%,transparent)!important;` +
    `-webkit-backdrop-filter:blur(20px) saturate(1.5);backdrop-filter:blur(20px) saturate(1.5);border:1px solid var(--gb)!important;` +
    `box-shadow:0 30px 80px -20px rgba(0,0,0,.45)}
html.ui35 .hmc{border-radius:24px!important;background:var(--gl)!important;` +
    `-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border:1px solid var(--gb)!important;` +
    `box-shadow:var(--sh);transition:transform .2s,box-shadow .25s}
html.ui35 .hmc:hover{transform:translateY(-3px);` +
    `box-shadow:0 20px 40px -18px color-mix(in srgb,var(--pri) 60%,transparent)}
html.ui35 .hmc svg{color:var(--pri);` +
    `filter:drop-shadow(0 6px 10px color-mix(in srgb,var(--pri) 35%,transparent))}
html.ui35 .kt{border-radius:18px!important;` +
    `background:linear-gradient(160deg,color-mix(in srgb,var(--pri) 10%,var(--card)),var(--card))!important;` +
    `border:1px solid var(--gb)!important;box-shadow:var(--sh)}
html.ui35 .kt b{background:linear-gradient(135deg,var(--pri),var(--ac2));` +
    `-webkit-background-clip:text;background-clip:text;color:transparent}
html.ui35 .abs button:not(.cls){border-radius:16px;` +
    `background:var(--gl);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
html.ui35 .abs button:not(.cls) svg{color:var(--pri)}` +
    `
html.ui35 .gbk{background:var(--gl)!important;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}` +
    `
html.ui35 ::-webkit-scrollbar{width:10px;height:10px}
html.ui35 ::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--pri) 35%,transparent);` +
    `border-radius:10px;border:2px solid transparent;background-clip:padding-box}
html.ui35 ::-webkit-scrollbar-thumb:hover{background:color-mix(in srgb,var(--pri) 60%,transparent);` +
    `background-clip:padding-box}
html.ui35 ::-webkit-scrollbar-track{background:transparent}
html.ui35 ::selection{background:color-mix(in srgb,var(--pri) 30%,transparent)}` +
    `
@media (prefers-reduced-motion:reduce){html.ui35 *{transition:none!important}}
}`;
  const st = document.createElement('style');
  st.id = 'ui35css';
  st.textContent = S;
  document.head.appendChild(st);
})();

/* ════════════════════════════════════════════════════════════
   ٢. v202
   ════════════════════════════════════════════════════════════ */
/* v202: تصميم 2035 الجديد كلياً (Aurora Glass) + دليل المواد يفتح مسكّر */
(function () {
  const lk = document.createElement('link');
  lk.rel = 'stylesheet';
  lk.href = 'https://fonts.googleapis.com/css2?family=Readex+Pro:wght@300;400;500;600;700&display=swap';
  document.head.appendChild(lk);
  const S =
    `
@media print{@page{margin:0}#rc{padding:3mm 2mm!important;box-sizing:border-box}#rc.wide{padding:8mm!important}` +
    `}
@media screen{
:is(.qa,.abs) button.cls,html[data-skin] :is(.qa,.abs) button.cls{background:linear-gradient(135deg,rgba(34,197,94,.92),rgba(16,185,129,.78))!important;` +
    `color:#fff!important;border:1px solid rgba(255,255,255,.4)!important;-webkit-backdrop-filter:blur(10px) saturate(1.4);` +
    `backdrop-filter:blur(10px) saturate(1.4);box-shadow:0 12px 28px -12px rgba(22,163,74,.8),inset 0 1px 0 rgba(255,255,255,.5),inset 0 -10px 18px -10px rgba(0,0,0,.18)!important;` +
    `text-shadow:0 1px 2px rgba(0,0,0,.2)}
:is(.qa,.abs) button.cls svg,:is(.qa,.abs) button.cls span{color:#fff!important}` +
    `

html.ui35{--a1:var(--pri);--a2:color-mix(in srgb,var(--pri) 40%,#8b5cf6);--a3:color-mix(in srgb,var(--pri) 45%,#06b6d4);` +
    `
--gl:color-mix(in srgb,var(--card) 64%,transparent);--gl2:color-mix(in srgb,var(--card) 82%,transparent);` +
    `
--ln:color-mix(in srgb,var(--fg) 10%,transparent);
--edge:linear-gradient(135deg,color-mix(in srgb,var(--a3) 65%,transparent),color-mix(in srgb,var(--fg) 7%,transparent) 38%,color-mix(in srgb,var(--fg) 5%,transparent) 62%,color-mix(in srgb,var(--a2) 60%,transparent));` +
    `
--sh:0 24px 60px -30px color-mix(in srgb,#0b1020 55%,transparent),0 2px 6px -2px color-mix(in srgb,#0b1020 12%,transparent);` +
    `
--glow:0 10px 30px -10px color-mix(in srgb,var(--a1) 70%,transparent);
--f35:'Readex Pro','Segoe UI Variable Text','Segoe UI',system-ui,Tahoma,sans-serif;` +
    `
min-height:100%;background:var(--bg)!important;
background-image:linear-gradient(color-mix(in srgb,var(--fg) 4%,transparent) 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--fg) 4%,transparent) 1px,transparent 1px)!important;` +
    `background-size:44px 44px!important;background-attachment:fixed!important}
html.ui35 body{background:transparent!important;` +
    `font-family:var(--f35);font-size:15px;letter-spacing:0;-webkit-font-smoothing:antialiased}
html.ui35 body button,html.ui35 body input,html.ui35 body select,html.ui35 body textarea{font-family:var(--f35)}` +
    `
html.ui35 body::after{content:"";position:fixed;inset:-20vmax;z-index:-1;pointer-events:none;` +
    `
background:radial-gradient(38vmax 30vmax at 82% 12%,color-mix(in srgb,var(--a1) 42%,transparent),transparent 70%),
radial-gradient(34vmax 28vmax at 12% 28%,color-mix(in srgb,var(--a2) 38%,transparent),transparent 70%),
radial-gradient(40vmax 30vmax at 55% 95%,color-mix(in srgb,var(--a3) 34%,transparent),transparent 70%);` +
    `
filter:blur(40px) saturate(1.2);opacity:.55;animation:x35aur 26s ease-in-out infinite alternate}` +
    `
@keyframes x35aur{0%{transform:translate3d(0,0,0) rotate(0)}50%{transform:translate3d(-3vmax,2vmax,0) rotate(8deg)}` +
    `100%{transform:translate3d(2vmax,-2vmax,0) rotate(-6deg)}}

/* ألواح زجاجية بحواف متدرجة */
html.ui35 :is(.card,.pr,.rbw,.rbp,.ixt,.ixgw,.ixbar,.wgw,.xw,.x35h){background:linear-gradient(var(--gl),var(--gl)) padding-box,var(--edge) border-box!important;` +
    `border:1px solid transparent!important;border-radius:24px!important;-webkit-backdrop-filter:blur(24px) saturate(1.6);` +
    `backdrop-filter:blur(24px) saturate(1.6);box-shadow:var(--sh),inset 0 1px 0 color-mix(in srgb,#fff 30%,transparent)!important}` +
    `
html.ui35 .card{padding:16px 18px}
html.ui35 :is(.card,.pr) h3{font-weight:700;font-size:18px;` +
    `letter-spacing:-.2px}
html.ui35 .card>h3:first-child,html.ui35 .card>h3{display:flex;align-items:center;` +
    `gap:10px}
html.ui35 .card>h3::before{content:"";width:8px;height:8px;border-radius:50%;background:linear-gradient(135deg,var(--a3),var(--a2));` +
    `box-shadow:0 0 0 4px color-mix(in srgb,var(--a1) 18%,transparent),0 0 14px var(--a1);flex:none}` +
    `
html.ui35 h4{font-weight:600;color:color-mix(in srgb,var(--fg) 85%,var(--a1))}
html.ui35 .mut,html.ui35 small{color:var(--mut)}` +
    `

/* القائمة الجانبية: Dock عائم */
@media(min-width:821px){
html.ui35 body{grid-template-columns:92px minmax(0,1fr)!important}` +
    `
html.ui35 #nav{margin:12px;height:calc(100vh - 24px)!important;top:12px!important;width:68px;` +
    `padding:14px 0!important;border-radius:28px!important;border:1px solid transparent!important;` +
    `background:linear-gradient(var(--gl2),var(--gl2)) padding-box,var(--edge) border-box!important;` +
    `-webkit-backdrop-filter:blur(26px) saturate(1.7);backdrop-filter:blur(26px) saturate(1.7);box-shadow:var(--sh)!important;` +
    `gap:8px!important}}
@media(max-width:820px){
html.ui35 #nav{left:10px!important;right:10px!important;` +
    `bottom:calc(10px + env(safe-area-inset-bottom,0px))!important;padding:8px!important;border-radius:24px!important;` +
    `border:1px solid transparent!important;background:linear-gradient(var(--gl2),var(--gl2)) padding-box,var(--edge) border-box!important;` +
    `-webkit-backdrop-filter:blur(26px) saturate(1.7);backdrop-filter:blur(26px) saturate(1.7);box-shadow:var(--sh)!important}` +
    `
html.ui35 #main{padding-bottom:100px!important}}
html.ui35 #nav button{width:48px!important;` +
    `height:48px!important;border-radius:16px!important;color:var(--mut)!important;background:transparent!important;` +
    `border:0!important;transition:transform .2s cubic-bezier(.2,.8,.2,1),background .2s,color .2s,box-shadow .2s}` +
    `
html.ui35 #nav button:hover{color:var(--fg)!important;background:color-mix(in srgb,var(--a1) 14%,transparent)!important;` +
    `transform:scale(1.08)}
html.ui35 #nav button.on{color:#fff!important;background:linear-gradient(135deg,var(--a1),var(--a2))!important;` +
    `box-shadow:var(--glow),inset 0 1px 0 rgba(255,255,255,.35)!important}
html.ui35 #nav button.on::before{display:none}` +
    `
html.ui35 #nav .bt{background:color-mix(in srgb,var(--fg) 6%,transparent)!important}

/* رأس الصفحة الجديد */
html.ui35 .x35h{display:flex;` +
    `align-items:center;gap:14px;padding:12px 16px;margin:0 0 14px;position:sticky;top:10px;z-index:6}` +
    `
html.ui35 .x35h .gbk{margin:0!important}
html.ui35 .x35t{display:flex;flex-direction:column;` +
    `line-height:1.2;min-width:0}
html.ui35 .x35t b{font-size:21px;font-weight:700;letter-spacing:-.3px;` +
    `background:linear-gradient(90deg,var(--fg),color-mix(in srgb,var(--a1) 75%,var(--fg)));-webkit-background-clip:text;` +
    `background-clip:text;color:transparent;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}` +
    `
html.ui35 .x35t small{font-size:12px}
html.ui35 .x35s{flex:1}
html.ui35 .x35c{display:flex;` +
    `align-items:center;gap:8px;padding:7px 12px;border-radius:999px;background:color-mix(in srgb,var(--fg) 5%,transparent);` +
    `border:1px solid var(--ln);font-size:13px;color:var(--fg);font-variant-numeric:tabular-nums;` +
    `white-space:nowrap}
html.ui35 .x35d{width:8px;height:8px;border-radius:50%;background:#22c55e;` +
    `box-shadow:0 0 0 3px rgba(34,197,94,.2),0 0 10px #22c55e;animation:x35p 2s ease-in-out infinite}` +
    `
@keyframes x35p{50%{box-shadow:0 0 0 6px rgba(34,197,94,0),0 0 4px #22c55e}}
@media(max-width:620px){html.ui35 .x35c.x35k{display:none}` +
    `html.ui35 .x35t b{font-size:18px}}

/* الأزرار */
html.ui35 button{border-radius:14px;border:1px solid var(--ln);` +
    `background:color-mix(in srgb,var(--card) 70%,transparent);color:var(--fg);font-weight:500;transition:transform .18s cubic-bezier(.2,.8,.2,1),box-shadow .2s,background .2s,border-color .2s,filter .2s}` +
    `
html.ui35 button:not(:disabled):hover{transform:translateY(-2px);border-color:color-mix(in srgb,var(--a1) 45%,transparent);` +
    `box-shadow:0 12px 24px -16px color-mix(in srgb,var(--a1) 80%,transparent)}
html.ui35 button:not(:disabled):active{transform:translateY(0) scale(.97)}` +
    `
html.ui35 button.pri,html.ui35 button.on:not(#nav button){background:linear-gradient(120deg,var(--a1),var(--a2),var(--a3),var(--a1))!important;` +
    `background-size:250% 100%!important;color:#fff!important;border-color:transparent!important;` +
    `font-weight:600;box-shadow:var(--glow),inset 0 1px 0 rgba(255,255,255,.35)!important;transition:background-position .6s ease,transform .18s,box-shadow .2s}` +
    `
html.ui35 button.pri:not(:disabled):hover{background-position:100% 0!important}
html.ui35 button:disabled{opacity:.45}` +
    `

/* الحقول */
html.ui35 :is(input:not([type=checkbox]):not([type=radio]):not([type=range]):not(.ixi),select,textarea){border-radius:14px!important;` +
    `border:1px solid var(--ln)!important;background:color-mix(in srgb,var(--card) 72%,transparent)!important;` +
    `color:var(--fg)!important;transition:border-color .2s,box-shadow .2s,background .2s}
html.ui35 :is(input:not(.ixi),select,textarea):focus{outline:none!important;` +
    `border-color:color-mix(in srgb,var(--a1) 70%,transparent)!important;background:var(--card)!important;` +
    `box-shadow:0 0 0 4px color-mix(in srgb,var(--a1) 18%,transparent),0 8px 24px -14px var(--a1)!important}` +
    `
html.ui35 .sb{border-radius:18px!important;background:linear-gradient(var(--gl2),var(--gl2)) padding-box,var(--edge) border-box!important;` +
    `border:1px solid transparent!important;box-shadow:var(--sh)!important}
html.ui35 .sb input{background:transparent!important;` +
    `border:0!important;box-shadow:none!important}

/* الجداول */
html.ui35 table{border-collapse:separate;` +
    `border-spacing:0}
html.ui35 table th{background:color-mix(in srgb,var(--a1) 10%,var(--gl2))!important;` +
    `color:color-mix(in srgb,var(--fg) 80%,var(--a1))!important;font-weight:600;font-size:12.5px;` +
    `letter-spacing:.2px;border-color:var(--ln)!important}
html.ui35 table td{border-color:var(--ln)!important}` +
    `
html.ui35 table tbody tr:hover td{background:color-mix(in srgb,var(--a1) 9%,transparent)!important}` +
    `

/* الرئيسية */
html.ui35 .hmb{font-weight:700!important;letter-spacing:6px!important;background:linear-gradient(100deg,var(--a1),var(--a2) 45%,var(--a3));` +
    `-webkit-background-clip:text;background-clip:text;color:transparent!important;filter:drop-shadow(0 8px 24px color-mix(in srgb,var(--a1) 40%,transparent))}` +
    `
html.ui35 .hmc{background:linear-gradient(var(--gl),var(--gl)) padding-box,var(--edge) border-box!important;` +
    `border:1px solid transparent!important;border-radius:28px!important;-webkit-backdrop-filter:blur(24px) saturate(1.6);` +
    `backdrop-filter:blur(24px) saturate(1.6);box-shadow:var(--sh)!important;transition:transform .3s cubic-bezier(.2,.8,.2,1),box-shadow .3s!important}` +
    `
html.ui35 .hmc:hover{transform:translateY(-6px) scale(1.02)!important;box-shadow:0 30px 60px -30px var(--a1)!important}` +
    `
html.ui35 .hmc svg{box-sizing:content-box;padding:13px;border-radius:20px;color:#fff!important;` +
    `background:linear-gradient(135deg,var(--a1),var(--a2));box-shadow:var(--glow),inset 0 1px 0 rgba(255,255,255,.4)}` +
    `
html.ui35 .hmc:nth-child(2) svg{background:linear-gradient(135deg,var(--a3),var(--a1))}
html.ui35 .hmc:nth-child(3) svg{background:linear-gradient(135deg,var(--a2),#ec4899)}` +
    `
html.ui35 .hmc b{font-weight:700}

/* شاشة البيع */
html.ui35 .qa button:not(.cls){background:linear-gradient(var(--gl),var(--gl)) padding-box,var(--edge) border-box!important;` +
    `border:1px solid transparent!important;color:var(--fg)!important;border-radius:20px!important;` +
    `-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);box-shadow:var(--sh)!important}` +
    `
html.ui35 .qa button{border-radius:20px!important;min-height:86px!important}
html.ui35 .qa button svg{box-sizing:content-box;` +
    `padding:8px;border-radius:12px;width:20px;height:20px;color:#fff!important;background:linear-gradient(135deg,var(--a1),var(--a2));` +
    `box-shadow:0 8px 18px -8px var(--a1)}
html.ui35 .qa button.fr svg{background:linear-gradient(135deg,#f59e0b,#f97316);` +
    `box-shadow:0 8px 18px -8px #f59e0b}
html.ui35 .qa button.rg svg{background:linear-gradient(135deg,#fb7185,#e11d48);` +
    `box-shadow:0 8px 18px -8px #e11d48}
html.ui35 .qa button.rg.on{background:linear-gradient(135deg,#fb7185,#e11d48)!important;` +
    `color:#fff!important}
html.ui35 .qa button.cls svg{background:rgba(255,255,255,.22)!important;` +
    `box-shadow:none}
html.ui35 .pr .co,html.ui35 button.co{border-radius:18px!important;font-weight:700!important;` +
    `letter-spacing:.3px;background:linear-gradient(120deg,var(--a1),var(--a2),var(--a3),var(--a1))!important;` +
    `background-size:300% 100%!important;animation:x35sh 6s linear infinite;box-shadow:0 18px 40px -18px var(--a1),inset 0 1px 0 rgba(255,255,255,.35)!important}` +
    `
@keyframes x35sh{to{background-position:300% 0}}
html.ui35 .cst{border-radius:16px!important;` +
    `background:var(--gl2)!important;border:1px solid var(--ln)!important}

/* الشريط والإعدادات ودليل المواد */
html.ui35 .rbt{background:transparent!important;` +
    `border-bottom:1px solid var(--ln)!important}
html.ui35 .rbt button.on{background:linear-gradient(135deg,var(--a1),var(--a2))!important;` +
    `color:#fff!important;border-color:transparent!important;border-radius:14px 14px 0 0!important}` +
    `
html.ui35 .rbn{background:transparent!important}
html.ui35 .rbi{border-radius:18px!important}` +
    `
html.ui35 .rbi:hover{background:color-mix(in srgb,var(--a1) 12%,transparent)!important;border-color:color-mix(in srgb,var(--a1) 35%,transparent)!important;` +
    `transform:translateY(-3px)}
html.ui35 .rbi svg{filter:drop-shadow(0 6px 10px color-mix(in srgb,var(--a1) 35%,transparent))}` +
    `
html.ui35 .rbg{border-color:var(--ln)!important}html.ui35 .rbc{border-color:var(--ln)!important;` +
    `letter-spacing:.3px}
html.ui35 :is(.ixn.on,.rbph){background:linear-gradient(135deg,var(--a1),var(--a2))!important;` +
    `color:#fff!important}
html.ui35 .rbph{border-bottom:0!important}html.ui35 .ixth{background:transparent!important;` +
    `border-color:var(--ln)!important;font-weight:700}
html.ui35 .kt{background:linear-gradient(var(--gl),var(--gl)) padding-box,var(--edge) border-box!important;` +
    `border:1px solid transparent!important;border-radius:22px!important;box-shadow:var(--sh)!important}` +
    `
html.ui35 .kt b{background:linear-gradient(100deg,var(--a1),var(--a2));-webkit-background-clip:text;` +
    `background-clip:text;color:transparent;font-weight:700}

/* النوافذ والتنبيهات */
html.ui35 #m{background:color-mix(in srgb,#060a14 38%,transparent)!important;` +
    `-webkit-backdrop-filter:blur(12px) saturate(1.3);backdrop-filter:blur(12px) saturate(1.3)}
html.ui35 #m .box{background:linear-gradient(var(--gl2),var(--gl2)) padding-box,var(--edge) border-box!important;` +
    `border:1px solid transparent!important;border-radius:28px!important;-webkit-backdrop-filter:blur(30px) saturate(1.6);` +
    `backdrop-filter:blur(30px) saturate(1.6);box-shadow:0 40px 100px -30px rgba(0,0,0,.55)!important;` +
    `animation:x35in .28s cubic-bezier(.2,.8,.2,1)}
@keyframes x35in{from{opacity:0;transform:translateY(14px) scale(.97)}` +
    `to{opacity:1;transform:none}}
html.ui35 #t{border-radius:999px!important;background:linear-gradient(var(--gl2),var(--gl2)) padding-box,var(--edge) border-box!important;` +
    `border:1px solid transparent!important;color:var(--fg)!important;-webkit-backdrop-filter:blur(20px);` +
    `backdrop-filter:blur(20px);box-shadow:var(--sh)!important}

/* حركة دخول الصفحات */
html.ui35 #main.x35in>*{animation:x35up .42s cubic-bezier(.2,.8,.2,1) both}` +
    `
html.ui35 #main.x35in>*:nth-child(2){animation-delay:.04s}html.ui35 #main.x35in>*:nth-child(3){animation-delay:.08s}` +
    `html.ui35 #main.x35in>*:nth-child(4){animation-delay:.12s}html.ui35 #main.x35in>*:nth-child(n+5){animation-delay:.16s}` +
    `
@keyframes x35up{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}

html.ui35 ::-webkit-scrollbar{width:10px;` +
    `height:10px}html.ui35 ::-webkit-scrollbar-track{background:transparent}
html.ui35 ::-webkit-scrollbar-thumb{background:linear-gradient(var(--a1),var(--a2));` +
    `border-radius:10px;border:3px solid transparent;background-clip:padding-box}
html.ui35 ::selection{background:color-mix(in srgb,var(--a1) 35%,transparent)}` +
    `
@media (prefers-reduced-motion:reduce){html.ui35 *,html.ui35 body::after{animation:none!important;` +
    `transition:none!important}}
}`;
  let st = document.getElementById('ui35css');
  if (!st) {
    st = document.createElement('style');
    st.id = 'ui35css';
    document.head.appendChild(st);
  }
  st.textContent = S;
  const TL = { home: 'الرئيسية', pos: 'شاشة البيع', set: 'الإعدادات', ivf: 'الفواتير', items: 'دليل المواد' };
  const ttl = () => {
    if (V.tab == 'ivf' && V.F) {
      return { sal: 'فواتير المبيعات', ret: 'مرتجعات المبيعات', pur: 'فواتير المشتريات' }[V.F.k] || 'الفواتير';
    }
    if (V.tab == 'items' && V.nwon) return 'المواد الجديدة وطباعة الباركود';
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
            /* v252: الصفحة اللي فيها شريط الإعدادات ما بتتحرك (الشريط لازم يضل ثابت) */
            if (!m.querySelector(':scope>.rbw')) {
              m.classList.remove('x35in');
              void m.offsetWidth;
              m.classList.add('x35in');
              setTimeout(() => m.classList.remove('x35in'), 700);
            }
            lastTab = V.tab;
          }
          if (m.querySelector(':scope>.rbw')) m.classList.remove('x35in');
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
        g.querySelectorAll('input,select,textarea').forEach((x, i) => src[i] && (x.value = src[i].value));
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
@media print{@page{margin:0}#rc{padding:3mm 2mm!important;box-sizing:border-box}#rc.wide{padding:8mm!important}` +
    `}
@media screen{
:is(.qa,.abs) button.cls,html[data-skin] :is(.qa,.abs) button.cls{background:linear-gradient(160deg,rgba(52,211,153,.95),rgba(16,185,129,.85))!important;` +
    `color:#fff!important;border:1px solid rgba(255,255,255,.55)!important;-webkit-backdrop-filter:blur(14px) saturate(1.5);` +
    `backdrop-filter:blur(14px) saturate(1.5);box-shadow:0 14px 30px -14px rgba(16,185,129,.75),inset 0 1px 0 rgba(255,255,255,.6)!important}` +
    `
:is(.qa,.abs) button.cls svg,:is(.qa,.abs) button.cls span{color:#fff!important}

html.ui35:not(#z){--bg:#eef0f5;` +
    `--card:#ffffff;--fg:#1d1d1f;--mut:#6e6e73;--bd:rgba(0,0,0,.07);--on:#fff;
--a1:var(--pri);--soft:color-mix(in srgb,var(--pri) 10%,#fff);` +
    `
--gl:rgba(255,255,255,.62);--gl2:rgba(255,255,255,.78);--ln:rgba(0,0,0,.06);
--sh:0 1px 1px rgba(0,0,0,.03),0 8px 24px -8px rgba(30,40,70,.12),0 30px 60px -30px rgba(30,40,70,.18);` +
    `
--shs:0 1px 2px rgba(0,0,0,.04),0 4px 12px -4px rgba(30,40,70,.10);
--f35:'Readex Pro','SF Pro Display','Segoe UI Variable Display','Segoe UI',system-ui,sans-serif;` +
    `
color-scheme:light;min-height:100%;background:#eef0f5!important}
html.ui35 body{background:transparent!important;` +
    `font-family:var(--f35);color:var(--fg);-webkit-font-smoothing:antialiased;font-size:15px}
html.ui35 body :is(button,input,select,textarea){font-family:var(--f35)}` +
    `
html.ui35 body::after{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;
background:radial-gradient(60vw 50vh at 85% 0%,color-mix(in srgb,var(--pri) 16%,transparent),transparent 70%),
radial-gradient(50vw 50vh at 0% 30%,rgba(167,139,250,.16),transparent 70%),
radial-gradient(60vw 50vh at 50% 110%,rgba(125,211,252,.18),transparent 70%)}` +
    `

/* ألواح الزجاج */
html.ui35 :is(.card,.pr,.rbw,.rbp,.ixt,.ixgw,.ixbar,.wgw,.xw,.x35h,.d35c){background:var(--gl)!important;` +
    `border:1px solid rgba(255,255,255,.75)!important;outline:1px solid var(--ln);outline-offset:-1px;` +
    `border-radius:26px!important;-webkit-backdrop-filter:blur(30px) saturate(1.8);backdrop-filter:blur(30px) saturate(1.8);` +
    `box-shadow:var(--sh)!important}
html.ui35 .card{padding:20px 22px;margin-bottom:14px}
html.ui35 :is(.card,.pr) h3{font-weight:600;` +
    `font-size:19px;letter-spacing:-.3px;color:var(--fg)}
html.ui35 h4{font-weight:600;color:var(--fg)}` +
    `
html.ui35 .mut,html.ui35 small{color:var(--mut)}

/* القائمة الجانبية */
@media(min-width:821px){
html.ui35 body{grid-template-columns:96px minmax(0,1fr)!important}` +
    `
html.ui35 #nav{margin:14px;height:calc(100vh - 28px)!important;top:14px!important;width:68px;` +
    `padding:16px 0!important;border-radius:34px!important;border:1px solid rgba(255,255,255,.8)!important;` +
    `outline:1px solid var(--ln);background:var(--gl2)!important;-webkit-backdrop-filter:blur(30px) saturate(1.8);` +
    `backdrop-filter:blur(30px) saturate(1.8);box-shadow:var(--sh)!important;gap:10px!important}` +
    `}
@media(max-width:820px){
html.ui35 #nav{left:12px!important;right:12px!important;bottom:calc(12px + env(safe-area-inset-bottom,0px))!important;` +
    `padding:8px!important;border-radius:30px!important;border:1px solid rgba(255,255,255,.8)!important;` +
    `background:var(--gl2)!important;-webkit-backdrop-filter:blur(30px) saturate(1.8);backdrop-filter:blur(30px) saturate(1.8);` +
    `box-shadow:var(--sh)!important}
html.ui35 #main{padding-bottom:104px!important}}
html.ui35 #nav button{width:48px!important;` +
    `height:48px!important;border-radius:50%!important;color:#86868b!important;background:transparent!important;` +
    `border:0!important;transition:all .25s cubic-bezier(.2,.8,.2,1)}
html.ui35 #nav button:hover{color:var(--fg)!important;` +
    `background:rgba(0,0,0,.05)!important}
html.ui35 #nav button.on{color:var(--pri)!important;background:#fff!important;` +
    `box-shadow:var(--shs)!important}
html.ui35 #nav button.on::before{display:none}
html.ui35 #nav .bt{background:rgba(0,0,0,.04)!important}` +
    `

/* رأس الصفحة */
html.ui35 .x35h{display:flex;align-items:center;gap:14px;padding:14px 18px;` +
    `margin:0 0 16px;position:sticky;top:12px;z-index:6;border-radius:24px!important}
html.ui35 .x35h .gbk{margin:0!important;` +
    `border-radius:999px!important;background:#fff!important;box-shadow:var(--shs)!important;border:0!important}` +
    `
html.ui35 .x35t{display:flex;flex-direction:column;line-height:1.25;min-width:0}
html.ui35 .x35t b{font-size:24px;` +
    `font-weight:600;letter-spacing:-.5px;color:var(--fg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}` +
    `
html.ui35 .x35t small{font-size:12.5px}
html.ui35 .x35s{flex:1}
html.ui35 .x35c{display:flex;` +
    `align-items:center;gap:8px;padding:8px 14px;border-radius:999px;background:#fff;box-shadow:var(--shs);` +
    `font-size:13px;color:var(--fg);font-variant-numeric:tabular-nums;white-space:nowrap}
html.ui35 .x35d{width:8px;` +
    `height:8px;border-radius:50%;background:#34c759;box-shadow:0 0 0 3px rgba(52,199,89,.18)}
@media(max-width:620px){html.ui35 .x35c.x35k{display:none}` +
    `html.ui35 .x35t b{font-size:20px}}

/* الأزرار */
html.ui35 button{border-radius:999px;border:0;` +
    `background:rgba(255,255,255,.85);color:var(--fg);font-weight:500;box-shadow:var(--shs);transition:transform .2s cubic-bezier(.2,.8,.2,1),box-shadow .2s,background .2s}` +
    `
html.ui35 button:not(:disabled):hover{background:#fff;transform:translateY(-1px);box-shadow:0 2px 4px rgba(0,0,0,.04),0 10px 24px -8px rgba(30,40,70,.18)}` +
    `
html.ui35 button:not(:disabled):active{transform:scale(.97)}
html.ui35 button.pri,html.ui35 button.on:not(#nav button){background:var(--pri)!important;` +
    `color:#fff!important;border:0!important;font-weight:600;box-shadow:0 8px 20px -8px color-mix(in srgb,var(--pri) 70%,transparent),inset 0 1px 0 rgba(255,255,255,.25)!important}` +
    `
html.ui35 button.pri:not(:disabled):hover{filter:brightness(1.06)}
html.ui35 button:disabled{opacity:.4}` +
    `

/* الحقول */
html.ui35 :is(input:not([type=checkbox]):not([type=radio]):not([type=range]):not(.ixi),select,textarea){border-radius:14px!important;` +
    `border:0!important;background:rgba(118,118,128,.10)!important;color:var(--fg)!important;transition:background .2s,box-shadow .2s}` +
    `
html.ui35 :is(input:not(.ixi),select,textarea):focus{outline:none!important;background:#fff!important;` +
    `box-shadow:0 0 0 3px color-mix(in srgb,var(--pri) 30%,transparent)!important}
html.ui35 .sb{border-radius:999px!important;` +
    `background:rgba(255,255,255,.8)!important;border:0!important;box-shadow:var(--shs)!important;` +
    `-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px)}
html.ui35 .sb input{background:transparent!important;` +
    `box-shadow:none!important}

/* الجداول */
html.ui35 table{border-collapse:separate;border-spacing:0}` +
    `
html.ui35 table th{background:rgba(248,248,250,.92)!important;color:var(--mut)!important;font-weight:500;` +
    `font-size:12.5px;border-color:var(--ln)!important}
html.ui35 table td{border-color:var(--ln)!important}` +
    `
html.ui35 table tbody tr:nth-child(even) td{background:rgba(0,0,0,.015)}
html.ui35 table tbody tr:hover td{background:color-mix(in srgb,var(--pri) 7%,transparent)!important}` +
    `

/* شاشة البيع */
html.ui35 .qa button:not(.cls){background:var(--gl)!important;border:1px solid rgba(255,255,255,.8)!important;` +
    `color:var(--fg)!important;border-radius:22px!important;-webkit-backdrop-filter:blur(24px);backdrop-filter:blur(24px);` +
    `box-shadow:var(--shs)!important;font-weight:500!important}
html.ui35 .qa button{border-radius:22px!important;` +
    `min-height:88px!important}
html.ui35 .qa button svg{box-sizing:content-box;padding:9px;border-radius:50%;` +
    `width:20px;height:20px;color:var(--pri)!important;background:var(--soft)}
html.ui35 .qa button.fr svg{color:#ff9500!important;` +
    `background:#fff4e5}
html.ui35 .qa button.rg svg{color:#ff3b30!important;background:#ffeceb}` +
    `
html.ui35 .qa button.rg.on{background:#ff3b30!important;color:#fff!important}html.ui35 .qa button.rg.on svg{background:rgba(255,255,255,.25);` +
    `color:#fff!important}
html.ui35 .qa button.cls svg{background:rgba(255,255,255,.25)!important;` +
    `color:#fff!important}
html.ui35 :is(.pr .co,button.co){border-radius:20px!important;font-weight:600!important;` +
    `background:var(--pri)!important;box-shadow:0 14px 30px -12px color-mix(in srgb,var(--pri) 75%,transparent)!important}` +
    `
html.ui35 .cst{border-radius:50%!important;background:#fff!important;border:0!important;box-shadow:var(--shs)}` +
    `

/* الشريط ودليل المواد */
html.ui35 .rbt{background:transparent!important;border-bottom:0!important;` +
    `padding:10px!important;gap:6px!important}
html.ui35 .rbt button{border-radius:999px!important;` +
    `border:0!important;margin:0!important}
html.ui35 .rbt button.on{background:#fff!important;color:var(--fg)!important;` +
    `box-shadow:var(--shs)!important}
html.ui35 .rbn{background:transparent!important;padding:8px!important}` +
    `
html.ui35 .rbi{border-radius:20px!important;box-shadow:none!important;background:transparent!important}` +
    `
html.ui35 .rbi:hover{background:rgba(255,255,255,.9)!important;box-shadow:var(--shs)!important;` +
    `border-color:transparent!important}
html.ui35 .rbg,html.ui35 .rbc{border-color:var(--ln)!important}` +
    `
html.ui35 .rbph,html.ui35 .ixth{background:transparent!important;border-color:var(--ln)!important;` +
    `font-weight:600}
html.ui35 .ixn{border-radius:14px!important;box-shadow:none!important}
html.ui35 .ixn.on{background:#fff!important;` +
    `color:var(--pri)!important;box-shadow:var(--shs)!important}
html.ui35 .ixn.on small{color:var(--mut)!important}` +
    `
html.ui35 .ixtg{box-shadow:none!important;background:transparent!important}
html.ui35 .ixac button{box-shadow:none!important;` +
    `background:transparent!important}
html.ui35 .kt{background:var(--gl)!important;border:1px solid rgba(255,255,255,.8)!important;` +
    `border-radius:22px!important;box-shadow:var(--shs)!important}
html.ui35 .kt b{color:var(--fg);` +
    `font-weight:600}

/* النوافذ */
html.ui35 #m{background:rgba(240,242,247,.45)!important;-webkit-backdrop-filter:blur(16px) saturate(1.2);` +
    `backdrop-filter:blur(16px) saturate(1.2)}
html.ui35 #m .box{background:rgba(255,255,255,.82)!important;` +
    `border:1px solid rgba(255,255,255,.9)!important;border-radius:30px!important;-webkit-backdrop-filter:blur(40px) saturate(1.8);` +
    `backdrop-filter:blur(40px) saturate(1.8);box-shadow:0 40px 80px -24px rgba(30,40,70,.35)!important;` +
    `animation:x35in .32s cubic-bezier(.2,.8,.2,1)}
@keyframes x35in{from{opacity:0;transform:scale(.9)}` +
    `to{opacity:1;transform:none}}
/* v283: النافذة بتسكّر بنفس الحركة اللي فتحت فيها (نسخة شكلية .mgh بتختفي)، وراحة العين: بدون تكبير */
html.ui35 #m.mgh{pointer-events:none;animation:x35fd .22s ease forwards}` +
    `html.ui35 #m.mgh .box{animation:x35out .22s cubic-bezier(.4,0,1,1) forwards}
@keyframes x35fd{to{opacity:0}}@keyframes x35out{to{opacity:0;transform:scale(.9)}}` +
    `
@media (prefers-reduced-motion:reduce){html.ui35:not(#z) #m .box{animation:x35op .15s ease!important}html.ui35 #m.mgh{display:none!important}}
@keyframes x35op{from{opacity:0}}
html.ui35 #t{border-radius:999px!important;background:rgba(255,255,255,.9)!important;` +
    `color:var(--fg)!important;border:0!important;-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);` +
    `box-shadow:var(--sh)!important}
html.ui35 #main.x35in>*{animation:x35up .45s cubic-bezier(.2,.8,.2,1) both}` +
    `
html.ui35 #main.x35in>*:nth-child(2){animation-delay:.05s}html.ui35 #main.x35in>*:nth-child(3){animation-delay:.1s}` +
    `html.ui35 #main.x35in>*:nth-child(n+4){animation-delay:.15s}
@keyframes x35up{from{opacity:0;` +
    `transform:translateY(8px)}to{opacity:1;transform:none}}
html.ui35 ::-webkit-scrollbar{width:8px;` +
    `height:8px}html.ui35 ::-webkit-scrollbar-track{background:transparent}
html.ui35 ::-webkit-scrollbar-thumb{background:rgba(0,0,0,.18);` +
    `border-radius:8px}
html.ui35 ::selection{background:color-mix(in srgb,var(--pri) 25%,transparent)}` +
    `

/* الرئيسية الجديدة */
html.ui35 .d35{max-width:1180px;margin:0 auto;display:flex;flex-direction:column;` +
    `gap:18px;padding:6px 4px 10px}
html.ui35 .d35top{display:flex;align-items:flex-end;justify-content:space-between;` +
    `gap:12px;flex-wrap:wrap;padding:8px 6px 0}
html.ui35 .d35hi small{display:block;font-size:14px;` +
    `color:var(--mut)}
html.ui35 .d35hi b{display:block;font-size:40px;font-weight:600;letter-spacing:-1.2px;` +
    `line-height:1.1;color:var(--fg)}
html.ui35 .d35hi b i{font-style:normal;color:var(--pri)}
html.ui35 .d35tools{display:flex;` +
    `gap:8px;align-items:center}
html.ui35 .d35k{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));` +
    `gap:14px}
html.ui35 .d35c{padding:18px 20px;display:flex;flex-direction:column;gap:6px;min-width:0}` +
    `
html.ui35 .d35c small{font-size:13px}
html.ui35 .d35c b{font-size:30px;font-weight:600;letter-spacing:-.8px;` +
    `font-variant-numeric:tabular-nums;line-height:1.15}
html.ui35 .d35li b{font-size:17px!important}
html.ui35 .d35c b span{font-size:14px;font-weight:500;` +
    `color:var(--mut);margin-inline-start:4px}
html.ui35 .d35c em{font-style:normal;font-size:12.5px;` +
    `color:var(--mut)}
html.ui35 .d35c em.up{color:#34c759}html.ui35 .d35c em.dn{color:#ff3b30}
html.ui35 .d35ic{width:38px;` +
    `height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;` +
    `background:var(--soft);margin-bottom:4px}
html.ui35 .d35row{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);` +
    `gap:14px}
html.ui35 .d35ch{padding:18px 20px}
html.ui35 .d35ch h4,html.ui35 .d35tp h4{margin:0 0 12px;` +
    `font-size:16px}
html.ui35 .d35bars{display:flex;align-items:flex-end;gap:10px;height:170px;` +
    `padding-top:6px}
html.ui35 .d35bar{flex:1;display:flex;flex-direction:column;align-items:center;` +
    `gap:6px;height:100%;justify-content:flex-end;min-width:0}
html.ui35 .d35bar i{display:block;` +
    `width:100%;max-width:44px;border-radius:12px;background:linear-gradient(180deg,color-mix(in srgb,var(--pri) 75%,#fff),var(--pri));` +
    `min-height:4px;transition:height .6s cubic-bezier(.2,.8,.2,1);box-shadow:0 8px 16px -10px var(--pri)}` +
    `
html.ui35 .d35bar.td i{background:linear-gradient(180deg,#5ac8fa,#007aff);box-shadow:0 8px 16px -10px #007aff}` +
    `
html.ui35 .d35bar small{font-size:11.5px;white-space:nowrap}
html.ui35 .d35bar u{text-decoration:none;` +
    `font-size:11px;color:var(--mut);font-variant-numeric:tabular-nums}
html.ui35 .d35tp{padding:18px 20px}` +
    `
html.ui35 .d35li{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--ln)}` +
    `
html.ui35 .d35li:last-child{border-bottom:0}
html.ui35 .d35li .n{flex:1;min-width:0;white-space:nowrap;` +
    `overflow:hidden;text-overflow:ellipsis}
html.ui35 .d35li .q{font-size:12px;color:var(--mut)}` +
    `
html.ui35 .d35li b{font-variant-numeric:tabular-nums;font-weight:600}
html.ui35 .d35rk{width:26px;` +
    `height:26px;border-radius:50%;background:var(--soft);color:var(--pri);display:flex;align-items:center;` +
    `justify-content:center;font-size:12px;font-weight:600;flex:none}
html.ui35 .d35act{display:grid;` +
    `grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px}
html.ui35 .d35act .hmc{min-height:0!important;` +
    `padding:18px!important;border-radius:26px!important;background:var(--gl)!important;border:1px solid rgba(255,255,255,.8)!important;` +
    `box-shadow:var(--shs)!important;-webkit-backdrop-filter:blur(24px);backdrop-filter:blur(24px);` +
    `display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:flex-start!important;` +
    `gap:14px!important;text-align:start!important}
html.ui35 .d35act .hmc:hover{transform:translateY(-2px);` +
    `box-shadow:var(--sh)!important;background:rgba(255,255,255,.9)!important}
html.ui35 .d35act .hmc svg{box-sizing:content-box;` +
    `width:24px!important;height:24px!important;padding:12px;border-radius:50%;background:var(--soft);` +
    `color:var(--pri)!important;flex:none}
html.ui35 .d35act .hmc b{font-size:16px!important;font-weight:600}` +
    `
html.ui35 .d35act .hmc small{display:block;font-size:12.5px!important}
html.ui35 .d35act .hmc>:not(svg){display:block}` +
    `
html.ui35 .d35w .wgs{margin:0}
@media(max-width:900px){html.ui35 .d35k{grid-template-columns:repeat(2,minmax(0,1fr))}` +
    `html.ui35 .d35row{grid-template-columns:1fr}html.ui35 .d35hi b{font-size:30px}}
@media (prefers-reduced-motion:reduce){html.ui35 *{animation:none!important;` +
    `transition:none!important}}
}`;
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
      lg = d.querySelector('.lgb'),
      wb = d.querySelector('.wgb');
    const ch = s.yh > 0 ? Math.round(((s.net - s.yh) / s.yh) * 100) : null,
      mx = Math.max(1, ...s.days.map(x => Math.abs(x.net)));
    const wd = dt => dt.toLocaleDateString(I18N.loc(), { weekday: 'short' });
    const hb = d.querySelector('.hmb'),
      co = (hb && hb.textContent.trim()) || 'GRAND';
    return (
      `<div class=d35>
<div class=d35top><div class=d35hi><small>${hello()} · ${new Date().toLocaleDateString(I18N.loc(), { weekday: 'long', day: 'numeric', month: 'long' })}</small>` +
      `<b>${e(String(co))}<i>.</i></b></div><div class=d35tools>${lg ? lg.outerHTML : ''}<span class=x35c>` +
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
      `<small>متوسط الفاتورة</small><b>${fmt(s.avg)}<span>${e(CUR)}</span></b><em>الصندوق ${sh ? '<span style="color:#34c759">مفتوح</span>' : 'مغلق'}</em>` +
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
    '@media screen{\nhtml.ui35 #lg.kp{background:transparent!important}\nhtml.ui35 #lg.kp::before{content:"";' +
    'position:fixed;inset:0;z-index:-1;background:radial-gradient(60vw 50vh at 85% 0%,color-mix(in ' +
    'srgb,var(--pri) 18%,transparent),transparent 70%),radial-gradient(50vw 50vh at 0% 40%,rgba(167,139,250,.18),transparent ' +
    '70%),radial-gradient(60vw 50vh at 50% 110%,rgba(125,211,252,.2),transparent 70%),#eef0f5}\nhtml.ui35 #lg h3{font-size:22px!important;' +
    'font-weight:600!important;letter-spacing:-.4px;color:var(--fg)!important}\nhtml.ui35 #lg .kl{letter-spacing:6px;' +
    'color:var(--mut)!important}\nhtml.ui35 #lg .k{background:rgba(255,255,255,.72)!important;color:var(--fg)!important;' +
    'border:1px solid rgba(255,255,255,.9)!important;box-shadow:var(--shs)!important;-webkit-backdrop-filter:blur(20px);' +
    'backdrop-filter:blur(20px);border-radius:50%!important}\nhtml.ui35 #lg .k:hover{background:#fff!important}' +
    '\nhtml.ui35 #lg .k:active{background:color-mix(in srgb,var(--pri) 15%,#fff)!important;transform:scale(.94)}' +
    '\nhtml.ui35 #lg .kd i{border-color:var(--pri)!important}\nhtml.ui35 :is(details.sub,details.card)>summary{border-radius:16px;' +
    'padding:10px 14px;cursor:pointer;list-style-position:inside}\nhtml.ui35 details.sub{border:1px solid var(--ln)!important;' +
    'border-radius:18px!important;background:rgba(255,255,255,.5)!important;margin:8px 0;overflow:hidden}' +
    '\nhtml.ui35 details.sub[open]>summary{background:rgba(255,255,255,.7);border-bottom:1px solid var(--ln);' +
    'border-radius:0}\nhtml.ui35 .kv{padding:9px 4px;border-bottom:1px solid var(--ln)!important}' +
    '\nhtml.ui35 .kv:last-child{border-bottom:0!important}\nhtml.ui35 .btns{gap:8px!important}\nhtml.ui35 :is(.frow,.irow,button.row){border-radius:16px!important;' +
    'background:rgba(255,255,255,.7)!important;border:1px solid rgba(255,255,255,.9)!important;box-shadow:var(--shs)!important;' +
    'margin-bottom:6px}\nhtml.ui35 :is(.frow,.irow).act{outline:2px solid var(--pri)!important;outline-offset:-2px}' +
    '\nhtml.ui35 .lines .lh{color:var(--mut);font-weight:500}\nhtml.ui35 .ptw,html.ui35 .xw{border-radius:18px!important;' +
    'overflow:auto}\nhtml.ui35 #m .box h3{font-weight:600;font-size:20px;letter-spacing:-.3px}\nhtml.ui35 .stat{background:var(--gl)!important;' +
    '-webkit-backdrop-filter:blur(24px);backdrop-filter:blur(24px);border-radius:18px;border:1px solid rgba(255,255,255,.8);' +
    'box-shadow:var(--shs);padding:8px 14px!important;margin-top:12px}\nhtml.ui35 .chips span,html.ui35 .chips button{border-radius:999px!important}' +
    '\nhtml.ui35 .hint0{color:var(--mut);background:rgba(255,255,255,.5);border-radius:18px;border:1px dashed var(--ln)}' +
    '\nhtml.ui35 .wgw{color:var(--fg)}\nhtml.ui35 hr{border:0;border-top:1px solid var(--ln)}\n}';
  document.head.appendChild(s);
})();

/* ════════════════════════════════════════════════════════════
   ٥. v205
   ════════════════════════════════════════════════════════════ */
/* v205: أسلوب آبل + بحث بدون إطار + مرتجع أحمر وCheckout أخضر زجاجي */ (function () {
  const s = document.createElement('style');
  s.id = 'ui35c';
  s.textContent =
    '@media screen{\nhtml.ui35:not(#z){--ab:#007aff;--ring:0 0 0 4px rgba(0,122,255,.22);--hair:rgba(60,60,67,.12);' +
    "--fill:rgba(118,118,128,.12);--fill2:rgba(118,118,128,.08);\n--f35:-apple-system,BlinkMacSystemFont,'SF " +
    "Pro Text','SF Arabic','Readex Pro','Segoe UI Variable Text','Segoe UI',system-ui,sans-serif;" +
    '\n--gl:rgba(255,255,255,.78);--gl2:rgba(255,255,255,.86);--sh:0 0 0 .5px rgba(0,0,0,.06),0 2px 6px rgba(0,0,0,.04),0 12px 32px -12px rgba(0,0,0,.10);' +
    '--shs:0 0 0 .5px rgba(0,0,0,.05),0 1px 3px rgba(0,0,0,.06);\nbackground:#f5f5f7!important;letter-spacing:0}' +
    '\n/* v284: الخطوط بأسلوب Apple — التباعد حسب الحجم (مش رقم واحد للكل): العناوين أضيق، النص العادي 0، الصغير أوسع شوي؛ والأسطر أضيق بالعناوين الكبيرة؛ والأرقام بعرض ثابت (tabular) عشان المبالغ تصطف وما ترقص وهي تتغيّر */' +
    '\n/* v285: راحة العين — حسب إعدادات الجهاز، وبكل التصاميم (البادئة بـ 4 معرّفات عشان تغلب الزجاج السائل والليلي): '+
    'تقليل الشفافية = أسطح صلبة بدون ضباب؛ تباين أعلى = أسطح صلبة بحدود واضحة ونص ثانوي أغمق. الحدود outline عشان ما يتحرك الترتيب */' +
    '\n@media (prefers-reduced-transparency:reduce),(prefers-contrast:more){html.ui35:not(#z):not(#y):not(#x):not(#w) :is(.card,.pr,.rbw,.rbp,.ixt,.ixgw,.ixbar,.xw,.x35h,.d35c,.wgw,.stat,.flist,.hmc,.kt,.mvside,#nav,#t,#m .box,#m .npx){' +
    'background:var(--card)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}' +
    'html.ui35:not(#z):not(#y):not(#x):not(#w) #m{background:rgba(0,0,0,.5)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}' +
    'html.ui35:not(#z):not(#y):not(#x):not(#w) body::after{display:none!important}}' +
    '\n@media (prefers-contrast:more){html.ui35:not(#z):not(#y):not(#x):not(#w) :is(.card,.pr,.rbw,.rbp,.ixt,.ixgw,.ixbar,.xw,.x35h,.d35c,.wgw,.stat,.flist,.hmc,.kt,.mvside,#nav,#m .box,.sb,button:not(.sb *),input:not(.sb *),select,textarea){' +
    'outline:1px solid color-mix(in srgb,var(--fg) 45%,transparent)!important;outline-offset:-1px}' +
    'html.ui35:not(#z):not(#y):not(#x):not(#w) :is(.mut,small,th,label){color:color-mix(in srgb,var(--fg) 88%,var(--card))!important}}' +
'\nhtml.ui35:not(#z) :is(body,button,input,select,textarea){font-variant-numeric:tabular-nums}html.ui35 :is(small,th,.mut,label){letter-spacing:.01em}html.ui35 :is(h1,h2,h3,.x35t b,.d35hi b,.d35c b){line-height:1.2}' +
    '\nhtml.ui35 body::after{background:radial-gradient(70vw 60vh at 90% -10%,color-mix(in srgb,var(--pri) ' +
    '7%,transparent),transparent 70%),radial-gradient(60vw 60vh at -10% 110%,rgba(0,122,255,.06),transparent 70%)!important}' +
    '\nhtml.ui35:not(#z) :is(.card,.pr,.rbw,.rbp,.ixt,.ixgw,.ixbar,.xw,.x35h,.d35c,.wgw){background:var(--gl)!important;' +
    'border:0!important;outline:0!important;border-radius:22px!important;box-shadow:var(--sh)!important;' +
    '-webkit-backdrop-filter:blur(40px) saturate(1.8);backdrop-filter:blur(40px) saturate(1.8)}\nhtml.ui35 :is(h1,h2,h3){letter-spacing:-.025em!important;' +
    'font-weight:700!important}\nhtml.ui35 .x35t b,html.ui35 .d35hi b{font-weight:700!important;' +
    'letter-spacing:-.03em!important}\nhtml.ui35 .d35c b{font-weight:700!important;letter-spacing:-.03em!important}' +
    '\n/* الأزرار بأسلوب آبل */\nhtml.ui35 button{box-shadow:none;background:var(--fill);border:0;' +
    'border-radius:12px;font-weight:500;color:var(--fg)}\nhtml.ui35 button:not(:disabled):hover{background:rgba(118,118,128,.18);' +
    'transform:none;box-shadow:none}\nhtml.ui35 button:not(:disabled):active{transform:scale(.97);' +
    'opacity:.85;transition-duration:.1s}\nhtml.ui35:not(#z) :is(button.pri:not(.co),button.on:not(#nav button):not(.rg)){border-radius:12px!important;' +
    'box-shadow:none!important}\nhtml.ui35:not(#z) :is(button.pri:not(.co),button.on:not(#nav button):not(.rg)):hover{filter:brightness(1.08)}' +
    '\n/* الحقول */\nhtml.ui35:not(#z) :is(input:not([type=checkbox]):not([type=radio]):not([type=range]):not(.ixi),select,textarea){background:var(--fill)!important;' +
    'border:0!important;border-radius:10px!important;box-shadow:none!important;outline:none!important}' +
    '\nhtml.ui35:not(#z) :is(input:not(.ixi),select,textarea):focus{background:#fff!important;box-shadow:var(--ring)!important;' +
    'outline:none!important}\n/* شريط البحث: بدون إطار داخلي */\nhtml.ui35:not(#z) .sb{background:var(--fill)!important;' +
    'border:0!important;border-radius:12px!important;box-shadow:none!important;outline:0!important;' +
    '-webkit-backdrop-filter:none;backdrop-filter:none;transition:background .2s,box-shadow .2s}' +
    '\nhtml.ui35:not(#z) .sb:focus-within{background:#fff!important;box-shadow:var(--ring)!important}' +
    '\nhtml.ui35:not(#z) .sb :is(input,input:focus,input:focus-visible){background:transparent!important;' +
    'border:0!important;outline:none!important;box-shadow:none!important;border-radius:0!important}' +
    '\nhtml.ui35:not(#z) .sb button{background:transparent!important}\nhtml.ui35:not(#z) .sbr .sb,html.ui35:not(#z) .sbr .cst{border-radius:12px!important}' +
    '\n/* القائمة الجانبية */\nhtml.ui35:not(#z) #nav{background:rgba(255,255,255,.72)!important;' +
    'border:0!important;outline:0!important;box-shadow:var(--sh)!important;-webkit-backdrop-filter:blur(40px) saturate(1.8);' +
    'backdrop-filter:blur(40px) saturate(1.8)}\nhtml.ui35:not(#z) #nav button{border-radius:14px!important;' +
    'color:#8e8e93!important}\nhtml.ui35:not(#z) #nav button:hover{background:var(--fill)!important;' +
    'transform:none!important}\nhtml.ui35:not(#z) #nav button:not(:disabled):active{transform:scale(.92)!important;transition-duration:.1s}' +
    '\nhtml.ui35:not(#z) #nav button.on{background:color-mix(in srgb,var(--pri) 12%,transparent)!important;' +
    'color:var(--pri)!important;box-shadow:none!important}\n/* شاشة البيع */\nhtml.ui35:not(#z) .qa button:not(.cls):not(.rg.on){background:#fff!important;' +
    'border:0!important;box-shadow:var(--shs)!important;border-radius:18px!important}\nhtml.ui35:not(#z) .qa button svg{border-radius:10px!important}' +
    '\nhtml.ui35:not(#z) .qa button.rg.on{background:linear-gradient(160deg,rgba(255,105,97,.95),rgba(255,59,48,.88))!important;' +
    'color:#fff!important;border:1px solid rgba(255,255,255,.5)!important;border-radius:18px!important;' +
    '-webkit-backdrop-filter:blur(14px) saturate(1.5);backdrop-filter:blur(14px) saturate(1.5);box-shadow:0 ' +
    '14px 30px -14px rgba(255,59,48,.75),inset 0 1px 0 rgba(255,255,255,.55)!important}\nhtml.ui35:not(#z) .qa button.rg.on :is(svg,span){color:#fff!important}' +
    '\nhtml.ui35:not(#z) .qa button.rg.on svg{background:rgba(255,255,255,.22)!important}\nhtml.ui35:not(#z) .qa button.cls{border-radius:18px!important}' +
    '\nhtml.ui35:not(#z) :is(.pr .co,button.co){background:linear-gradient(160deg,rgba(52,199,89,.96),rgba(36,170,72,.9))!important;' +
    'color:#fff!important;border:1px solid rgba(255,255,255,.5)!important;border-radius:16px!important;' +
    '-webkit-backdrop-filter:blur(14px) saturate(1.5);backdrop-filter:blur(14px) saturate(1.5);box-shadow:0 ' +
    '16px 32px -14px rgba(52,199,89,.8),inset 0 1px 0 rgba(255,255,255,.55)!important;animation:none!important}' +
    '\nhtml.ui35:not(#z) :is(.pr .co,button.co) *{color:#fff!important}\n/* الجداول والقوائم */\nhtml.ui35:not(#z) table th{background:rgba(248,248,250,.95)!important;' +
    'color:#8e8e93!important;font-weight:600!important;font-size:12px!important;border-color:var(--hair)!important}' +
    '\nhtml.ui35:not(#z) table td{border-color:var(--hair)!important}\nhtml.ui35:not(#z) .kv{border-color:var(--hair)!important}' +
    '\nhtml.ui35:not(#z) :is(.frow,.irow,button.row){background:#fff!important;border:0!important;' +
    'box-shadow:var(--shs)!important;border-radius:14px!important}\nhtml.ui35:not(#z) .rbt{background:var(--fill)!important;' +
    'border-radius:12px!important;padding:3px!important;margin:10px!important;display:inline-flex!important;' +
    'gap:2px!important}\nhtml.ui35:not(#z) .rbt button{background:transparent!important;color:var(--fg)!important;' +
    'border-radius:9px!important;padding:6px 16px!important;font-weight:500!important}\nhtml.ui35:not(#z) .rbt button.on{background:#fff!important;' +
    'color:var(--fg)!important;box-shadow:0 3px 8px rgba(0,0,0,.12),0 3px 1px rgba(0,0,0,.04)!important}' +
    '\nhtml.ui35:not(#z) .rbi:hover{background:var(--fill2)!important;box-shadow:none!important;' +
    'transform:none!important}\nhtml.ui35:not(#z) .ixn.on{background:color-mix(in srgb,var(--pri) 12%,transparent)!important;' +
    'color:var(--pri)!important;box-shadow:none!important}\nhtml.ui35:not(#z) .x35c{background:var(--fill)!important;' +
    'box-shadow:none!important}\nhtml.ui35:not(#z) .x35h .gbk{background:var(--fill)!important;box-shadow:none!important}' +
    '\nhtml.ui35:not(#z) #m .box{background:rgba(255,255,255,.9)!important;border:0!important;border-radius:24px!important;' +
    'box-shadow:0 0 0 .5px rgba(0,0,0,.08),0 30px 80px -20px rgba(0,0,0,.3)!important}\nhtml.ui35:not(#z) #m{background:rgba(0,0,0,.18)!important}' +
    '\nhtml.ui35:not(#z) .d35act .hmc{background:#fff!important;border:0!important;box-shadow:var(--shs)!important}' +
    '\nhtml.ui35:not(#z) .d35act .hmc:hover{transform:none!important;box-shadow:var(--sh)!important}' +
    '\nhtml.ui35:not(#z) .d35bar i{border-radius:8px!important;box-shadow:none!important}\nhtml.ui35:not(#z) .d35bar.td i{background:linear-gradient(180deg,#5ac8fa,#007aff)!important}' +
    '\nhtml.ui35:not(#z) :is(.d35ic,.d35rk){background:var(--fill)!important}\nhtml.ui35:not(#z) #t{background:rgba(30,30,32,.86)!important;' +
    'color:#fff!important;box-shadow:0 10px 30px -10px rgba(0,0,0,.4)!important}\n}';
  document.head.appendChild(s);
})();

/* ════════════════════════════════════════════════════════════
   ٦. v206
   ════════════════════════════════════════════════════════════ */
/* v206: بحث زي الآيفون + رقم فاتورة المرتجع أحمر + توحيد الأخضر */ (function () {
  const s = document.createElement('style');
  s.id = 'ui35d';
  s.textContent =
    '@media screen{\nhtml.ui35:not(#z):not(#y) .sb{height:44px!important;min-height:0!important;' +
    'background:rgba(118,118,128,.12)!important;border:0!important;outline:0!important;border-radius:12px!important;' +
    'padding:0 12px!important;gap:8px!important;box-shadow:none!important;transform:none!important;' +
    '-webkit-backdrop-filter:none!important;backdrop-filter:none!important}\nhtml.ui35:not(#z):not(#y) ' +
    '.sb:focus-within,html.ui35:not(#z):not(#y) .sb:hover{background:rgba(118,118,128,.16)!important;' +
    'box-shadow:none!important;border:0!important;transform:none!important}\nhtml.ui35:not(#z):not(#y) ' +
    '.sb :is(input,input:focus,input:hover,input:focus-visible){background:transparent!important;' +
    'border:0!important;outline:0!important;box-shadow:none!important;border-radius:0!important;' +
    'padding:0!important;height:100%!important;font-size:16px!important;color:#1d1d1f!important}' +
    '\nhtml.ui35:not(#z):not(#y) .sb input::placeholder{color:#8e8e93!important;opacity:1!important}' +
    '\nhtml.ui35:not(#z):not(#y) .sb :is(.sbi,svg){color:#8e8e93!important}\nhtml.ui35:not(#z):not(#y) .sb button{background:transparent!important;' +
    'box-shadow:none!important;border:0!important;color:#8e8e93!important}\nhtml.ui35:not(#z):not(#y) .sb .sbx{background:rgba(118,118,128,.28)!important;' +
    'color:#fff!important;width:18px!important;height:18px!important;font-size:13px!important}\nhtml.ui35:not(#z):not(#y) .sb :is(kbd,.sbk,.bc){border:0!important;' +
    'background:rgba(118,118,128,.14)!important;color:#8e8e93!important;border-radius:6px!important}' +
    '\nhtml.ui35:not(#z):not(#y) .sbr .cst{height:44px!important;width:44px!important;border-radius:12px!important;' +
    'background:rgba(118,118,128,.12)!important;box-shadow:none!important}\nhtml.ui35:not(#z):not(#y) ' +
    '.pos:has(.qa .rg.on) .ph2 h3,html.ui35:not(#z):not(#y) .pos:has(.qa .rg.on) .ph2 h3 *{color:#ff3b30!important}' +
    '\nhtml.ui35:not(#z):not(#y) :is(.qa,.abs) button.cls,html.ui35:not(#z):not(#y) :is(.pr .co,button.co),html.ui35:not(#z):not(#y) ' +
    '#m .box:has(#cph) #ok{background:linear-gradient(160deg,rgba(52,199,89,.96),rgba(36,170,72,.9))!important;' +
    'color:#fff!important;border:1px solid rgba(255,255,255,.5)!important;-webkit-backdrop-filter:blur(14px) saturate(1.5);' +
    'backdrop-filter:blur(14px) saturate(1.5);box-shadow:0 14px 30px -14px rgba(52,199,89,.75),inset 0 1px 0 rgba(255,255,255,.55)!important}' +
    '\nhtml.ui35:not(#z):not(#y) #m .box:has(#cph) #ok{border-radius:12px!important;font-weight:600!important}\n}';
  document.head.appendChild(s);
})();

/* ════════════════════════════════════════════════════════════
   ٧. v207
   ════════════════════════════════════════════════════════════ */
/* v207: شريط بحث Liquid Glass زي iOS */ (function () {
  const s = document.createElement('style');
  s.id = 'ui35e';
  s.textContent =
    '@media screen{\nhtml.ui35:not(#z):not(#y) .sb{height:52px!important;min-height:0!important;' +
    'border-radius:999px!important;padding:0 18px!important;gap:12px!important;background:linear-gradient(180deg,rgba(58,58,64,.72),rgba(28,28,32,.78))!important;' +
    'border:1px solid rgba(255,255,255,.16)!important;outline:0!important;box-shadow:inset 0 1px ' +
    '0 rgba(255,255,255,.2),inset 0 -1px 0 rgba(0,0,0,.3),0 10px 28px -12px rgba(0,0,0,.45)!important;' +
    '-webkit-backdrop-filter:blur(24px) saturate(1.8)!important;backdrop-filter:blur(24px) saturate(1.8)!important;' +
    'transform:none!important;transition:border-color .2s,box-shadow .2s!important}\nhtml.ui35:not(#z):not(#y) ' +
    '.sb:hover,html.ui35:not(#z):not(#y) .sb:focus-within{background:linear-gradient(180deg,rgba(64,64,70,.76),rgba(30,30,34,.82))!important;' +
    'border-color:rgba(255,255,255,.26)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.24),inset 0 -1px 0 rgba(0,0,0,.3),0 12px 30px -12px rgba(0,0,0,.5)!important;' +
    'transform:none!important}\nhtml.ui35:not(#z):not(#y) .sb :is(input,input:focus,input:hover,input:focus-visible){background:transparent!important;' +
    'border:0!important;outline:0!important;box-shadow:none!important;padding:0!important;height:100%!important;' +
    'font-size:18px!important;color:#fff!important;caret-color:#fff!important}\nhtml.ui35:not(#z):not(#y) .sb input::placeholder{color:rgba(235,235,245,.45)!important;' +
    'opacity:1!important}\nhtml.ui35:not(#z):not(#y) .sb :is(.sbi,.sbi svg){color:#fff!important;' +
    'opacity:1!important}\nhtml.ui35:not(#z):not(#y) .sb .sbi svg{width:24px!important;height:24px!important;' +
    'stroke-width:2.4}\nhtml.ui35:not(#z):not(#y) .sb button{background:transparent!important;color:#fff!important;' +
    'border:0!important;box-shadow:none!important}\nhtml.ui35:not(#z):not(#y) .sb button svg{color:#fff!important}' +
    '\nhtml.ui35:not(#z):not(#y) .sb .sbx{background:rgba(255,255,255,.28)!important;color:#1c1c1e!important;' +
    'width:20px!important;height:20px!important;font-size:14px!important;border-radius:50%!important}' +
    '\nhtml.ui35:not(#z):not(#y) .sb :is(kbd,.sbk,.bc){background:rgba(255,255,255,.12)!important;' +
    'color:rgba(255,255,255,.75)!important;border:1px solid rgba(255,255,255,.14)!important;border-radius:8px!important}' +
    '\nhtml.ui35:not(#z):not(#y) .sbr .cst{height:52px!important;width:52px!important;border-radius:50%!important;' +
    'background:linear-gradient(180deg,rgba(58,58,64,.72),rgba(28,28,32,.78))!important;border:1px solid rgba(255,255,255,.16)!important;' +
    'color:#fff!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 10px 28px -12px rgba(0,0,0,.45)!important}' +
    '\nhtml.ui35:not(#z):not(#y) .sbr .cst.ok{color:#30d158!important}\n}';
  document.head.appendChild(s);
})();

/* ════════════════════════════════════════════════════════════
   ٨. v208
   ════════════════════════════════════════════════════════════ */
/* v208: شريط بحث زجاجي فاتح + خط وحجم اسم الشركة */
(function () {
  const css =
    `@media screen{
html.ui35:not(#z):not(#y) .sb{background:linear-gradient(180deg,rgba(255,255,255,.72),rgba(242,242,247,.62))!important;` +
    `border:1px solid rgba(255,255,255,.85)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.95),inset 0 -1px 0 rgba(0,0,0,.04),0 0 0 .5px rgba(0,0,0,.08),0 10px 26px -14px rgba(0,0,0,.25)!important;` +
    `-webkit-backdrop-filter:blur(30px) saturate(1.8)!important;backdrop-filter:blur(30px) saturate(1.8)!important}` +
    `
html.ui35:not(#z):not(#y) .sb:hover,html.ui35:not(#z):not(#y) .sb:focus-within{background:linear-gradient(180deg,rgba(255,255,255,.88),rgba(246,246,250,.8))!important;` +
    `border-color:#fff!important;box-shadow:inset 0 1px 0 #fff,0 0 0 .5px rgba(0,0,0,.1),0 14px 30px -14px rgba(0,0,0,.3)!important}` +
    `
html.ui35:not(#z):not(#y) .sb :is(input,input:focus,input:hover,input:focus-visible){color:#1d1d1f!important;` +
    `caret-color:#007aff!important}
html.ui35:not(#z):not(#y) .sb input::placeholder{color:rgba(60,60,67,.5)!important}` +
    `
html.ui35:not(#z):not(#y) .sb :is(.sbi,.sbi svg,button,button svg){color:#3a3a3c!important}` +
    `
html.ui35:not(#z):not(#y) .sb .sbx{background:rgba(60,60,67,.3)!important;color:#fff!important}` +
    `
html.ui35:not(#z):not(#y) .sb :is(kbd,.sbk,.bc){background:rgba(118,118,128,.12)!important;` +
    `color:#6e6e73!important;border:1px solid rgba(0,0,0,.06)!important}
html.ui35:not(#z):not(#y) .sbr .cst{background:linear-gradient(180deg,rgba(255,255,255,.72),rgba(242,242,247,.62))!important;` +
    `border:1px solid rgba(255,255,255,.85)!important;color:#3a3a3c!important;box-shadow:inset 0 1px 0 #fff,0 0 0 .5px rgba(0,0,0,.08),0 10px 26px -14px rgba(0,0,0,.25)!important}` +
    `
html.ui35:not(#z):not(#y) .sbr .cst.ok{color:#34c759!important}
.cofp{margin-top:10px;padding:14px;` +
    `border-radius:16px;background:rgba(118,118,128,.08);text-align:center;overflow:hidden;white-space:nowrap;` +
    `text-overflow:ellipsis}
.cofr{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px}` +
    `.cofr label{display:flex;flex-direction:column;gap:4px;font-size:13px;color:var(--mut)}
.cofr input[type=range]{width:100%;` +
    `accent-color:var(--pri)}
@media(max-width:600px){.cofr{grid-template-columns:1fr}}
}`;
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
</div><div class=cofp>${e(u.co || 'GRAND')}</div><div class=btns style="margin-top:8px">` +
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
   ٩. v274
   ════════════════════════════════════════════════════════════ */
/* v274: تصميم «زجاج سائل» (Liquid Glass) — ثيم اختياري فوق التصميم الحالي.
   applyUI بيحط data-look=lg على <html> لما UI().look=='lg'. كل القواعد هون محصورة بـ P، فالتصميم الحالي ما بيتغيّر. */
(function () {
  const P = 'html.ui35[data-look=lg]:not(#z):not(#y)';
  /* الأزرار العادية بس — بدون أزرار القائمة والتبويبات والبحث والألوان، وبدون إغلاق الصندوق والدفع والمرتجع */
  const B = 'button:not(.pri):not(.on):not(.cls):not(.co):not(.rg):not(:is(#nav,.rbt,.sb,.acg,.lkg,.qa) button)';
  const css = `@media screen{
${P}{--gl:rgba(255,255,255,.5);--gl2:rgba(255,255,255,.6);--lgb:rgba(255,255,255,.85);
--lgh:inset 0 1px 0 rgba(255,255,255,.95),inset 0 -1px 0 rgba(255,255,255,.3);
--sh:0 0 0 .5px rgba(20,30,60,.06),0 10px 30px -10px rgba(20,30,60,.16),0 30px 60px -30px rgba(20,30,60,.22);
--shs:0 0 0 .5px rgba(20,30,60,.05),0 4px 14px -6px rgba(20,30,60,.16);background:#e8edf4!important}
${P} body::after{background:radial-gradient(42vw 42vw at 80% -8%,color-mix(in srgb,var(--pri) 50%,transparent),transparent 62%),
radial-gradient(38vw 38vw at 8% 106%,rgba(245,185,113,.55),transparent 62%),
radial-gradient(34vw 34vw at -4% 18%,rgba(167,139,250,.32),transparent 65%),
radial-gradient(30vw 30vw at 104% 86%,rgba(94,234,212,.3),transparent 65%)!important}
${P} :is(.card,.pr,.rbw,.rbp,.ixt,.ixgw,.ixbar,.xw,.x35h,.d35c,.wgw,.stat){background:linear-gradient(160deg,rgba(255,255,255,.62),rgba(255,255,255,.34))!important;
border:1px solid var(--lgb)!important;outline:0!important;border-radius:28px!important;
-webkit-backdrop-filter:blur(28px) saturate(2);backdrop-filter:blur(28px) saturate(2);box-shadow:var(--lgh),var(--sh)!important}
${P} .x35h{background:linear-gradient(160deg,rgba(255,255,255,.9),rgba(255,255,255,.78))!important}
${P} #nav{background:linear-gradient(160deg,rgba(255,255,255,.7),rgba(255,255,255,.45))!important;border:1px solid var(--lgb)!important;
-webkit-backdrop-filter:blur(30px) saturate(2);backdrop-filter:blur(30px) saturate(2);box-shadow:var(--lgh),var(--sh)!important}
${P} #nav button.on{background:var(--pri)!important;color:var(--on,#fff)!important;
box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 8px 18px -8px color-mix(in srgb,var(--pri) 75%,transparent)!important}
${P} ${B}{background:rgba(255,255,255,.55)!important;border:1px solid rgba(255,255,255,.9)!important;border-radius:16px!important;
-webkit-backdrop-filter:blur(16px) saturate(1.8);backdrop-filter:blur(16px) saturate(1.8);box-shadow:var(--lgh),var(--shs)!important}
${P} ${B}:not(:disabled):hover{background:rgba(255,255,255,.8)!important}
${P} :is(button.pri:not(.co),button.on:not(.rg)):not(:is(#nav,.rbt,.acg,.lkg) button){background:linear-gradient(180deg,color-mix(in srgb,var(--pri) 80%,#fff),var(--pri))!important;
border:1px solid rgba(255,255,255,.35)!important;border-radius:16px!important;
box-shadow:inset 0 1px 0 rgba(255,255,255,.45),0 10px 22px -10px color-mix(in srgb,var(--pri) 75%,transparent)!important}
${P} .qa button:not(.cls):not(.rg.on){background:rgba(255,255,255,.55)!important;border:1px solid var(--lgb)!important;border-radius:24px!important;
-webkit-backdrop-filter:blur(24px) saturate(1.8);backdrop-filter:blur(24px) saturate(1.8);box-shadow:var(--lgh),var(--shs)!important}
${P} :is(.qa button.cls,.qa button.rg.on,.pr .co,button.co){border-radius:24px!important}
${P} .sb{background:rgba(255,255,255,.6)!important;border:1px solid var(--lgb)!important;border-radius:999px!important;
-webkit-backdrop-filter:blur(20px) saturate(1.8);backdrop-filter:blur(20px) saturate(1.8);box-shadow:var(--lgh),var(--shs)!important}
${P} .sb:focus-within{background:rgba(255,255,255,.88)!important;box-shadow:var(--lgh),0 0 0 4px color-mix(in srgb,var(--pri) 22%,transparent)!important}
${P} :is(input:not([type=checkbox]):not([type=radio]):not([type=range]):not(.ixi),select,textarea):not(.sb *){background:rgba(255,255,255,.55)!important;
border:1px solid rgba(255,255,255,.9)!important;border-radius:14px!important;box-shadow:inset 0 1px 2px rgba(20,30,60,.06)!important}
${P} :is(input:not(.ixi),select,textarea):not(.sb *):focus{background:rgba(255,255,255,.92)!important;
box-shadow:0 0 0 4px color-mix(in srgb,var(--pri) 24%,transparent)!important}
${P} #m .box{background:linear-gradient(160deg,rgba(255,255,255,.8),rgba(255,255,255,.6))!important;border:1px solid var(--lgb)!important;border-radius:30px!important;
-webkit-backdrop-filter:blur(36px) saturate(2);backdrop-filter:blur(36px) saturate(2);box-shadow:var(--lgh),0 30px 80px -20px rgba(20,30,60,.35)!important}
${P} :is(.frow,.irow,button.row){background:rgba(255,255,255,.55)!important;border:1px solid var(--lgb)!important;border-radius:18px!important;box-shadow:var(--lgh),var(--shs)!important}
${P} table th{background:rgba(255,255,255,.55)!important}
${P} .rbt{background:rgba(255,255,255,.4)!important;border:1px solid var(--lgb)!important;border-radius:999px!important;box-shadow:var(--lgh)!important}
${P} .rbt button{border-radius:999px!important}
${P} .rbt button.on{background:rgba(255,255,255,.95)!important}
${P} :is(.x35c,.x35h .gbk){background:rgba(255,255,255,.6)!important;border:1px solid var(--lgb)!important;box-shadow:var(--lgh)!important}
}`;
  const st = document.createElement('style');
  st.id = 'ui35lg';
  st.textContent = css;
  document.head.appendChild(st);
})();

/* ════════════════════════════════════════════════════════════
   ١٠. v277
   ════════════════════════════════════════════════════════════ */
/* v277: تصميم «ليلي احترافي» — ثيم اختياري غامق: خلفية فحمي، ألواح بحدود رفيعة بدون زجاج، أرقام بعرض ثابت، واللون المختار للتمييز.
   محصور بـ P (3 ids عشان يغلب قواعد js-14)، فباقي التصاميم ما بتتأثر. أزرار الدفع وإغلاق الصندوق والمرتجع بتضل بألوانها. */
(function () {
  const P = 'html.ui35[data-look=dk]:not(#z):not(#y):not(#x)';
  const B = 'button:not(.pri):not(.on):not(.cls):not(.co):not(.rg):not(:is(#nav,.rbt,.sb,.acg,.lkg,.qa) button)';
  const PN = ':is(.card,.pr,.rbw,.rbp,.ixt,.ixgw,.ixbar,.xw,.x35h,.d35c,.wgw,.stat,.flist,.hmc,.kt,.mvside,.mvlay>div)';
  const css = `@media screen{
${P}{color-scheme:dark;--bg:#0e1014;--card:#161a21;--fg:#e8eaee;--mut:#9aa1ae;--bd:#262b34;--ln:#22262e;--hair:#22262e;
--fill:#1b1f27;--fill2:#161a21;--gl:#12151b;--gl2:#12151b;--soft:color-mix(in srgb,var(--pri) 18%,#12151b);
--sh:none;--shs:none;--ok:#34c759;--bad:#ff453a;--prt:color-mix(in srgb,var(--pri) 60%,#fff);--wf:#1b1f27;--wb:#2a2f39;--wb2:#2a2f39;--wd:#e8eaee;--wi:#e8eaee;background:#0e1014!important}
${P} body{color:#e8eaee;font-variant-numeric:tabular-nums}
${P} body::after{background:none!important}
${P} ${PN}{background:#12151b!important;background-image:none!important;border:1px solid #22262e!important;outline:0!important;
border-radius:14px!important;box-shadow:none!important;-webkit-backdrop-filter:none;backdrop-filter:none;color:#e8eaee}
${P} .x35h{background:#0e1014!important;border-color:#22262e!important}
${P} :is(h1,h2,h3,h4,.x35t b,.flist .shd b,.ftx b,.d35c b,.kt b,.brand,.hmb){color:#e8eaee!important;-webkit-text-fill-color:currentColor}
${P} :is(.mut,small,.x35t small){color:#9aa1ae!important}
${P} #nav{background:#12151b!important;border:1px solid #22262e!important;outline:0!important;box-shadow:none!important;-webkit-backdrop-filter:none;backdrop-filter:none}
${P} #nav button{color:#8b93a3!important;background:transparent!important}
${P} #nav button:hover{background:#1b1f27!important;color:#e8eaee!important}
${P} #nav button.on{background:var(--pri)!important;color:var(--on,#fff)!important}
${P} ${B}{background:#1b1f27!important;color:#e8eaee!important;border:1px solid #2a2f39!important;box-shadow:none!important;border-radius:10px!important;
-webkit-backdrop-filter:none;backdrop-filter:none}
${P} ${B}:not(:disabled):hover{background:#232833!important;border-color:#3a404c!important}
${P} :is(button.pri:not(.co),button.on:not(.rg)):not(:is(#nav,.rbt,.acg,.lkg) button){background:var(--pri)!important;color:var(--on,#fff)!important;
border:0!important;border-radius:10px!important;box-shadow:none!important}
${P} .qa button:not(.cls):not(.rg.on){background:#161a21!important;color:#e8eaee!important;border:1px solid #2a2f39!important;border-radius:14px!important;
box-shadow:none!important;-webkit-backdrop-filter:none;backdrop-filter:none}
${P} .qa button:not(.cls):not(.rg.on):hover{border-color:var(--pri)!important}
${P} .qa button svg{background:var(--soft)!important}
${P} :is(.qa button.cls,.qa button.rg.on,.pr .co,button.co){border-radius:14px!important}
${P} :is(input:not([type=checkbox]):not([type=radio]):not([type=range]):not(.ixi),select,textarea):not(.sb *){background:#0e1014!important;
color:#e8eaee!important;border:1px solid #2a2f39!important;border-radius:10px!important;box-shadow:none!important}
${P} :is(input:not(.ixi),select,textarea):not(.sb *):focus{border-color:var(--pri)!important;box-shadow:0 0 0 3px color-mix(in srgb,var(--pri) 25%,transparent)!important}
${P} ::placeholder{color:#6b7280}
${P} .sb{background:#0e1014!important;border:1px solid var(--pri)!important;border-radius:10px!important;box-shadow:none!important;-webkit-backdrop-filter:none;backdrop-filter:none}
${P} .sb :is(input,.sbi,button){color:#e8eaee!important;background:transparent!important}
${P} .sb .sbk{background:var(--pri)!important;color:var(--on,#fff)!important;border:0!important}
${P} .sbr .cst{background:#12151b!important;border:1px solid #22262e!important;box-shadow:none!important;color:#9aa1ae!important}
${P} .sbr .cst.ok{color:#34c759!important}${P} .sbr .cst.off{color:#ff453a!important}
${P} table th{background:#161a21!important;color:#8b93a3!important;border-color:#22262e!important}
${P} table td{border-color:#22262e!important;color:#e8eaee}
${P} table tbody tr:nth-child(even) td{background:transparent!important}
${P} table tbody tr:hover td{background:color-mix(in srgb,var(--pri) 10%,transparent)!important}
${P} :is(tr.sel,tr.sel td){background:color-mix(in srgb,var(--pri) 18%,transparent)!important}
${P} :is(.frow,.irow,button.row){background:#161a21!important;border:1px solid #22262e!important;box-shadow:none!important;border-radius:12px!important;color:#e8eaee!important}
${P} :is(.frow,.irow,button.row):hover,${P} :is(.frow,.irow).act{border-color:var(--pri)!important;outline:0!important}
${P} .irow .lt{background:#1b1f27!important;border:1px solid #2a2f39!important;color:var(--prt)!important}
${P} :is(a,.d35rk,.d35c i){color:var(--prt)!important}
${P} .rbg{background:#161a21!important;border:1px solid #22262e!important;box-shadow:none!important}
${P} :is(.rbi span,.row b,.row span:not(.ok):not(.bad)){color:#e8eaee!important}
${P} :is(#ivr button,button.row[data-nr]){color:#e8eaee!important}
${P} :is(#ivr button,button.row[data-nr]) :is(span:not(.ok):not(.bad),b){color:#e8eaee!important}
${P} :is(#ivr button,button.row[data-nr]) small{color:#9aa1ae!important}
${P} :is(#ivr button,button.row[data-nr]):is(.act,:hover){background:color-mix(in srgb,var(--pri) 14%,#12151b)!important}
${P} .irow .ip{background:#1b1f27!important;color:#e8eaee!important}
${P} .irow.act .ip{background:var(--pri)!important;color:var(--on,#fff)!important}
${P} #m{background:rgba(0,0,0,.6)!important}
${P} #m .box{background:#12151b!important;border:1px solid #2a2f39!important;box-shadow:0 30px 80px rgba(0,0,0,.6)!important;color:#e8eaee;
-webkit-backdrop-filter:none;backdrop-filter:none}
${P} .rbt{background:#161a21!important;border:1px solid #22262e!important}
${P} .rbt button{color:#c9ced8!important}
${P} .rbt button.on{background:#2a2f39!important;color:#fff!important;box-shadow:none!important}
${P} :is(.rbi,.ixn){color:#e8eaee!important}
${P} :is(.rbi,.ixn):hover{background:#1b1f27!important}
${P} .ixn.on{background:color-mix(in srgb,var(--pri) 18%,transparent)!important;color:var(--pri)!important}
${P} :is(.x35c,.x35h .gbk,.gbk){background:#1b1f27!important;color:#e8eaee!important;border:1px solid #2a2f39!important;box-shadow:none!important}
${P} :is(.hint0,.cofp,.acp){background:#12151b!important;color:#9aa1ae!important;border:1px dashed #2a2f39!important}
${P} .flist .shd button{background:#1b1f27!important;color:#c9ced8!important}
${P} :is(details.sub,details.sub[open]>summary){background:#161a21!important;border-color:#22262e!important}
${P} .kv{border-color:#22262e!important}
${P} :is(.d35ic,.d35rk){background:#1b1f27!important}
${P} .lkg .lkb{background:#161a21!important}
/* شاشة الدخول ورمز المرور (#lg) */
${P} #lg,${P} #lg.kp::before{background:#0e1014!important;color:#e8eaee}
${P} #lg :is(h2,h3,b){color:#e8eaee!important}
${P} #lg :is(.kl,.mut,small){color:#9aa1ae!important}
${P} #lg .box{background:#12151b!important;border:1px solid #22262e!important;box-shadow:none!important;color:#e8eaee}
${P} #lg .k{background:#161a21!important;border:1px solid #2a2f39!important;color:#e8eaee!important;box-shadow:none!important}
${P} #lg .k i{color:#9aa1ae!important}
${P} #lg .k:hover{background:#1b1f27!important}
${P} #lg .k:active{background:color-mix(in srgb,var(--pri) 30%,#161a21)!important}
${P} #lg .kd i{border-color:var(--prt)!important}
${P} #lg .kd i.on{background:var(--prt)!important}
${P} ::-webkit-scrollbar-thumb{background:#2a2f39;border-radius:8px}
${P} ::selection{background:color-mix(in srgb,var(--pri) 40%,transparent)}
}`;
  const st = document.createElement('style');
  st.id = 'ui35dk';
  st.textContent = css;
  document.head.appendChild(st);
})();
