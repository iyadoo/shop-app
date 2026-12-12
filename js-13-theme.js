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
   ٩. v287: الثيمين «نهاري» و«ليلي» (html[data-look=dk]) — زجاج، توهّج، أزرار كبسولة؛ مكان ثيمات v274 وv277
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
@media print{@page{margin:0}#rc{padding:3mm 2mm!important;box-sizing:border-box}` +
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
html.ui35 .card,html.ui35 .rbp,html.ui35 .ixt,html.ui35 .ixbar,html.ui35 .ixgw,html.ui35 .xw{background:var(--gl)!important;` +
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
html.ui35 .ixn.on{background:linear-gradient(135deg,var(--pri),var(--ac2))!important;` +
    `color:#fff!important}
html.ui35 .ixn:hover{transform:translateY(-1px)}` +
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
  /* v297: الخط بيتحمّل بالخلفية (media=print لحد ما يوصل) — قبل كان يوقّف تحميل باقي ملفات البرنامج لحد ما Google يرد */
  lk.media = 'print';
  lk.onload = () => (lk.media = 'all');
  document.head.appendChild(lk);
  const S =
    `
@media print{@page{margin:0}#rc{padding:3mm 2mm!important;box-sizing:border-box}` +
    `}
@media screen{
:is(.qa,.abs) button.cls{background:linear-gradient(135deg,rgba(34,197,94,.92),rgba(16,185,129,.78))!important;` +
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
html.ui35 :is(.card,.pr,.rbp,.ixt,.ixgw,.ixbar,.wgw,.xw,.x35h){background:linear-gradient(var(--gl),var(--gl)) padding-box,var(--edge) border-box!important;` +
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
html.ui35 button.pri,html.ui35 button.on:not(#snv button){background:linear-gradient(120deg,var(--a1),var(--a2),var(--a3),var(--a1))!important;` +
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

/* الإعدادات ودليل المواد */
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
@media print{@page{margin:0}#rc{padding:3mm 2mm!important;box-sizing:border-box}` +
    `}
@media screen{
:is(.qa,.abs) button.cls{background:linear-gradient(160deg,rgba(52,211,153,.95),rgba(16,185,129,.85))!important;` +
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
html.ui35 :is(.card,.pr,.rbp,.ixt,.ixgw,.ixbar,.wgw,.xw,.x35h,.d35c){background:var(--gl)!important;` +
    `border:1px solid rgba(255,255,255,.75)!important;outline:1px solid var(--ln);outline-offset:-1px;` +
    `border-radius:26px!important;-webkit-backdrop-filter:blur(30px) saturate(1.8);backdrop-filter:blur(30px) saturate(1.8);` +
    `box-shadow:var(--sh)!important}
html.ui35 .card{padding:20px 22px;margin-bottom:14px}
html.ui35 :is(.card,.pr) h3{font-weight:600;` +
    `font-size:19px;letter-spacing:-.3px;color:var(--fg)}
html.ui35 h4{font-weight:600;color:var(--fg)}` +
    `
html.ui35 .mut,html.ui35 small{color:var(--mut)}

` +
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
html.ui35 button.pri,html.ui35 button.on:not(#snv button){background:var(--pri)!important;` +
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

/* دليل المواد */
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
    '@media screen{\nhtml.ui35 #lg.kp{background:transparent!important}\nhtml.ui35 #lg.kp::before{content:"";' +
    'position:fixed;inset:0;z-index:-1;background:radial-gradient(60vw 50vh at 85% 0%,color-mix(in ' +
    'srgb,var(--pri) 18%,transparent),transparent 70%),radial-gradient(50vw 50vh at 0% 40%,rgba(167,139,250,.18),transparent ' +
    '70%),radial-gradient(60vw 50vh at 50% 110%,rgba(125,211,252,.2),transparent 70%),#eef0f5}\nhtml.ui35 #lg h3{font-size:22px!important;' +
    'font-weight:600!important;letter-spacing:-.4px;color:var(--fg)!important}\nhtml.ui35 #lg .kl{letter-spacing:6px;' +
    'color:var(--mut)!important}\nhtml.ui35 :is(details.sub,details.card)>summary{border-radius:16px;' +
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
    '\n@media (prefers-reduced-transparency:reduce),(prefers-contrast:more){html.ui35:not(#z):not(#y):not(#x):not(#w) :is(.card,.pr,.rbp,.ixt,.ixgw,.ixbar,.xw,.x35h,.d35c,.wgw,.stat,.flist,.hmc,.kt,.mvside,.snv-rail,.snv-panel,#t,#m .box,#m .npx){' +
    'background:var(--card)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}' +
    'html.ui35:not(#z):not(#y):not(#x):not(#w) #m{background:rgba(0,0,0,.5)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}' +
    'html.ui35:not(#z):not(#y):not(#x):not(#w) body::after{display:none!important}}' +
    '\n@media (prefers-contrast:more){html.ui35:not(#z):not(#y):not(#x):not(#w) :is(.card,.pr,.rbp,.ixt,.ixgw,.ixbar,.xw,.x35h,.d35c,.wgw,.stat,.flist,.hmc,.kt,.mvside,.snv-rail,.snv-panel,#m .box,.sb,button:not(:is(.sb,#snv) *),input:not(:is(.sb,#snv) *),select,textarea){' +
    'outline:1px solid color-mix(in srgb,var(--fg) 45%,transparent)!important;outline-offset:-1px}' +
    'html.ui35:not(#z):not(#y):not(#x):not(#w) :is(.mut,small,th,label){color:color-mix(in srgb,var(--fg) 88%,var(--card))!important}}' +
'\nhtml.ui35:not(#z) :is(body,button,input,select,textarea){font-variant-numeric:tabular-nums}html.ui35 :is(small,th,.mut,label){letter-spacing:.01em}html.ui35 :is(h1,h2,h3,.x35t b,.d35hi b,.d35c b){line-height:1.2}' +
    '\nhtml.ui35 body::after{background:radial-gradient(70vw 60vh at 90% -10%,color-mix(in srgb,var(--pri) ' +
    '7%,transparent),transparent 70%),radial-gradient(60vw 60vh at -10% 110%,rgba(0,122,255,.06),transparent 70%)!important}' +
    '\nhtml.ui35:not(#z) :is(.card,.pr,.rbp,.ixt,.ixgw,.ixbar,.xw,.x35h,.d35c,.wgw){background:var(--gl)!important;' +
    'border:0!important;outline:0!important;border-radius:22px!important;box-shadow:var(--sh)!important;' +
    '-webkit-backdrop-filter:blur(40px) saturate(1.8);backdrop-filter:blur(40px) saturate(1.8)}\nhtml.ui35 :is(h1,h2,h3){letter-spacing:-.025em!important;' +
    'font-weight:700!important}\nhtml.ui35 .x35t b,html.ui35 .d35hi b{font-weight:700!important;' +
    'letter-spacing:-.03em!important}\nhtml.ui35 .d35c b{font-weight:700!important;letter-spacing:-.03em!important}' +
    '\n/* الأزرار بأسلوب آبل */\nhtml.ui35 button{box-shadow:none;background:var(--fill);border:0;' +
    'border-radius:12px;font-weight:500;color:var(--fg)}\nhtml.ui35 button:not(:disabled):hover{background:rgba(118,118,128,.18);' +
    'transform:none;box-shadow:none}\nhtml.ui35 button:not(:disabled):active{transform:scale(.97);' +
    'opacity:.85;transition-duration:.1s}\nhtml.ui35:not(#z) :is(button.pri:not(.co),button.on:not(#snv button):not(.rg)){border-radius:12px!important;' +
    'box-shadow:none!important}\nhtml.ui35:not(#z) :is(button.pri:not(.co),button.on:not(#snv button):not(.rg)):hover{filter:brightness(1.08)}' +
    '\n/* الحقول */\nhtml.ui35:not(#z) :is(input:not([type=checkbox]):not([type=radio]):not([type=range]):not(.ixi),select,textarea):not(#snv *){background:var(--fill)!important;' +
    'border:0!important;border-radius:10px!important;box-shadow:none!important;outline:none!important}' +
    '\nhtml.ui35:not(#z) :is(input:not(.ixi),select,textarea):not(#snv *):focus{background:#fff!important;box-shadow:var(--ring)!important;' +
    'outline:none!important}\n/* شريط البحث: بدون إطار داخلي */\nhtml.ui35:not(#z) .sb{background:var(--fill)!important;' +
    'border:0!important;border-radius:12px!important;box-shadow:none!important;outline:0!important;' +
    '-webkit-backdrop-filter:none;backdrop-filter:none;transition:background .2s,box-shadow .2s}' +
    '\nhtml.ui35:not(#z) .sb:focus-within{background:#fff!important;box-shadow:var(--ring)!important}' +
    '\nhtml.ui35:not(#z) .sb :is(input,input:focus,input:focus-visible){background:transparent!important;' +
    'border:0!important;outline:none!important;box-shadow:none!important;border-radius:0!important}' +
    '\nhtml.ui35:not(#z) .sb button{background:transparent!important}\nhtml.ui35:not(#z) .sbr .sb,html.ui35:not(#z) .sbr .cst{border-radius:12px!important}' +
    '\n/* شاشة البيع */\nhtml.ui35:not(#z) .qa button:not(.cls):not(.rg.on){background:#fff!important;' +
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
    'box-shadow:var(--shs)!important;border-radius:14px!important}' +
    '\nhtml.ui35:not(#z) .ixn.on{background:color-mix(in srgb,var(--pri) 12%,transparent)!important;' +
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
   وبدون «تقليل الشفافية»؛ غير هيك بيضل الزجاج بدون ضبابية زي v160. شاشة الدخول (#lg/.kp) ما إلها دخل. */
(function () {
  const P = 'html.ui35:not(#z):not(#y):not(#x)';
  const DAY = 'html.ui35:not([data-look=dk]):not(#z):not(#y):not(#x)';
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
${DAY} .d35bar i{background:color-mix(in srgb,var(--pri) 70%,#fff)!important}
${DAY} .d35bar.td i{background:var(--ta)!important}
${P} ::-webkit-scrollbar-thumb{background:var(--tb2);border-radius:8px}
${P} ::selection{background:color-mix(in srgb,var(--pri) 40%,transparent)}
/* v317: العدسة — بس بـ html.lgx، وبتنطفي مع «تقليل الشفافية» و«تباين أعلى». بتغلب قاعدة v160 (backdrop-filter:none على الكل) لأنها أدق.
   بس على أزرار البيع والدفع والزر الرئيسي والنوافذ (والقائمة الجانبية بـ app.css)، مش على كل زر ولوح، عشان ما تثقّل التمرير */
@media (prefers-reduced-transparency:no-preference) and (prefers-contrast:no-preference){
${PX} :is(.qa button,.pr .co,button.co,button.pri:not(:is(#snv,.acg,.lkg,#lg,.kp) button),#bkbar,#m .box:not(:has(.kp))){-webkit-backdrop-filter:${LX}!important;backdrop-filter:${LX}!important}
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
