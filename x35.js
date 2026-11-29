/* v203: تصميم visionOS الفاتح + رئيسية جديدة كلوحة أرقام حيّة */
(function(){
const S=`
@media print{@page{margin:0}#rc{padding:3mm 2mm!important;box-sizing:border-box}#rc.wide{padding:8mm!important}}
@media screen{
:is(.qa,.abs) button.cls,html[data-skin] :is(.qa,.abs) button.cls{background:linear-gradient(160deg,rgba(52,211,153,.95),rgba(16,185,129,.85))!important;color:#fff!important;border:1px solid rgba(255,255,255,.55)!important;-webkit-backdrop-filter:blur(14px) saturate(1.5);backdrop-filter:blur(14px) saturate(1.5);box-shadow:0 14px 30px -14px rgba(16,185,129,.75),inset 0 1px 0 rgba(255,255,255,.6)!important}
:is(.qa,.abs) button.cls svg,:is(.qa,.abs) button.cls span{color:#fff!important}

html.ui35:not(#z){--bg:#eef0f5;--card:#ffffff;--fg:#1d1d1f;--mut:#6e6e73;--bd:rgba(0,0,0,.07);--on:#fff;
--a1:var(--pri);--soft:color-mix(in srgb,var(--pri) 10%,#fff);
--gl:rgba(255,255,255,.62);--gl2:rgba(255,255,255,.78);--ln:rgba(0,0,0,.06);
--sh:0 1px 1px rgba(0,0,0,.03),0 8px 24px -8px rgba(30,40,70,.12),0 30px 60px -30px rgba(30,40,70,.18);
--shs:0 1px 2px rgba(0,0,0,.04),0 4px 12px -4px rgba(30,40,70,.10);
--f35:'Readex Pro','SF Pro Display','Segoe UI Variable Display','Segoe UI',system-ui,sans-serif;
color-scheme:light;min-height:100%;background:#eef0f5!important}
html.ui35 body{background:transparent!important;font-family:var(--f35);color:var(--fg);-webkit-font-smoothing:antialiased;font-size:15px}
html.ui35 body :is(button,input,select,textarea){font-family:var(--f35)}
html.ui35 body::after{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;
background:radial-gradient(60vw 50vh at 85% 0%,color-mix(in srgb,var(--pri) 16%,transparent),transparent 70%),
radial-gradient(50vw 50vh at 0% 30%,rgba(167,139,250,.16),transparent 70%),
radial-gradient(60vw 50vh at 50% 110%,rgba(125,211,252,.18),transparent 70%)}

/* ألواح الزجاج */
html.ui35 :is(.card,.pr,.rbw,.rbp,.ixt,.ixgw,.ixbar,.wgw,.xw,.x35h,.d35c){background:var(--gl)!important;border:1px solid rgba(255,255,255,.75)!important;outline:1px solid var(--ln);outline-offset:-1px;border-radius:26px!important;-webkit-backdrop-filter:blur(30px) saturate(1.8);backdrop-filter:blur(30px) saturate(1.8);box-shadow:var(--sh)!important}
html.ui35 .card{padding:20px 22px;margin-bottom:14px}
html.ui35 :is(.card,.pr) h3{font-weight:600;font-size:19px;letter-spacing:-.3px;color:var(--fg)}
html.ui35 h4{font-weight:600;color:var(--fg)}
html.ui35 .mut,html.ui35 small{color:var(--mut)}

/* القائمة الجانبية */
@media(min-width:821px){
html.ui35 body{grid-template-columns:96px minmax(0,1fr)!important}
html.ui35 #nav{margin:14px;height:calc(100vh - 28px)!important;top:14px!important;width:68px;padding:16px 0!important;border-radius:34px!important;border:1px solid rgba(255,255,255,.8)!important;outline:1px solid var(--ln);background:var(--gl2)!important;-webkit-backdrop-filter:blur(30px) saturate(1.8);backdrop-filter:blur(30px) saturate(1.8);box-shadow:var(--sh)!important;gap:10px!important}}
@media(max-width:820px){
html.ui35 #nav{left:12px!important;right:12px!important;bottom:calc(12px + env(safe-area-inset-bottom,0px))!important;padding:8px!important;border-radius:30px!important;border:1px solid rgba(255,255,255,.8)!important;background:var(--gl2)!important;-webkit-backdrop-filter:blur(30px) saturate(1.8);backdrop-filter:blur(30px) saturate(1.8);box-shadow:var(--sh)!important}
html.ui35 #main{padding-bottom:104px!important}}
html.ui35 #nav button{width:48px!important;height:48px!important;border-radius:50%!important;color:#86868b!important;background:transparent!important;border:0!important;transition:all .25s cubic-bezier(.2,.8,.2,1)}
html.ui35 #nav button:hover{color:var(--fg)!important;background:rgba(0,0,0,.05)!important}
html.ui35 #nav button.on{color:var(--pri)!important;background:#fff!important;box-shadow:var(--shs)!important}
html.ui35 #nav button.on::before{display:none}
html.ui35 #nav .bt{background:rgba(0,0,0,.04)!important}

/* رأس الصفحة */
html.ui35 .x35h{display:flex;align-items:center;gap:14px;padding:14px 18px;margin:0 0 16px;position:sticky;top:12px;z-index:6;border-radius:24px!important}
html.ui35 .x35h .gbk{margin:0!important;border-radius:999px!important;background:#fff!important;box-shadow:var(--shs)!important;border:0!important}
html.ui35 .x35t{display:flex;flex-direction:column;line-height:1.25;min-width:0}
html.ui35 .x35t b{font-size:24px;font-weight:600;letter-spacing:-.5px;color:var(--fg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
html.ui35 .x35t small{font-size:12.5px}
html.ui35 .x35s{flex:1}
html.ui35 .x35c{display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;background:#fff;box-shadow:var(--shs);font-size:13px;color:var(--fg);font-variant-numeric:tabular-nums;white-space:nowrap}
html.ui35 .x35d{width:8px;height:8px;border-radius:50%;background:#34c759;box-shadow:0 0 0 3px rgba(52,199,89,.18)}
@media(max-width:620px){html.ui35 .x35c.x35k{display:none}html.ui35 .x35t b{font-size:20px}}

/* الأزرار */
html.ui35 button{border-radius:999px;border:0;background:rgba(255,255,255,.85);color:var(--fg);font-weight:500;box-shadow:var(--shs);transition:transform .2s cubic-bezier(.2,.8,.2,1),box-shadow .2s,background .2s}
html.ui35 button:not(:disabled):hover{background:#fff;transform:translateY(-1px);box-shadow:0 2px 4px rgba(0,0,0,.04),0 10px 24px -8px rgba(30,40,70,.18)}
html.ui35 button:not(:disabled):active{transform:scale(.97)}
html.ui35 button.pri,html.ui35 button.on:not(#nav button){background:var(--pri)!important;color:#fff!important;border:0!important;font-weight:600;box-shadow:0 8px 20px -8px color-mix(in srgb,var(--pri) 70%,transparent),inset 0 1px 0 rgba(255,255,255,.25)!important}
html.ui35 button.pri:not(:disabled):hover{filter:brightness(1.06)}
html.ui35 button:disabled{opacity:.4}

/* الحقول */
html.ui35 :is(input:not([type=checkbox]):not([type=radio]):not([type=range]):not(.ixi),select,textarea){border-radius:14px!important;border:0!important;background:rgba(118,118,128,.10)!important;color:var(--fg)!important;transition:background .2s,box-shadow .2s}
html.ui35 :is(input:not(.ixi),select,textarea):focus{outline:none!important;background:#fff!important;box-shadow:0 0 0 3px color-mix(in srgb,var(--pri) 30%,transparent)!important}
html.ui35 .sb{border-radius:999px!important;background:rgba(255,255,255,.8)!important;border:0!important;box-shadow:var(--shs)!important;-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px)}
html.ui35 .sb input{background:transparent!important;box-shadow:none!important}

/* الجداول */
html.ui35 table{border-collapse:separate;border-spacing:0}
html.ui35 table th{background:rgba(248,248,250,.92)!important;color:var(--mut)!important;font-weight:500;font-size:12.5px;border-color:var(--ln)!important}
html.ui35 table td{border-color:var(--ln)!important}
html.ui35 table tbody tr:nth-child(even) td{background:rgba(0,0,0,.015)}
html.ui35 table tbody tr:hover td{background:color-mix(in srgb,var(--pri) 7%,transparent)!important}

/* شاشة البيع */
html.ui35 .qa button:not(.cls){background:var(--gl)!important;border:1px solid rgba(255,255,255,.8)!important;color:var(--fg)!important;border-radius:22px!important;-webkit-backdrop-filter:blur(24px);backdrop-filter:blur(24px);box-shadow:var(--shs)!important;font-weight:500!important}
html.ui35 .qa button{border-radius:22px!important;min-height:88px!important}
html.ui35 .qa button svg{box-sizing:content-box;padding:9px;border-radius:50%;width:20px;height:20px;color:var(--pri)!important;background:var(--soft)}
html.ui35 .qa button.fr svg{color:#ff9500!important;background:#fff4e5}
html.ui35 .qa button.rg svg{color:#ff3b30!important;background:#ffeceb}
html.ui35 .qa button.rg.on{background:#ff3b30!important;color:#fff!important}html.ui35 .qa button.rg.on svg{background:rgba(255,255,255,.25);color:#fff!important}
html.ui35 .qa button.cls svg{background:rgba(255,255,255,.25)!important;color:#fff!important}
html.ui35 :is(.pr .co,button.co){border-radius:20px!important;font-weight:600!important;background:var(--pri)!important;box-shadow:0 14px 30px -12px color-mix(in srgb,var(--pri) 75%,transparent)!important}
html.ui35 .cst{border-radius:50%!important;background:#fff!important;border:0!important;box-shadow:var(--shs)}

/* الشريط ودليل المواد */
html.ui35 .rbt{background:transparent!important;border-bottom:0!important;padding:10px!important;gap:6px!important}
html.ui35 .rbt button{border-radius:999px!important;border:0!important;margin:0!important}
html.ui35 .rbt button.on{background:#fff!important;color:var(--fg)!important;box-shadow:var(--shs)!important}
html.ui35 .rbn{background:transparent!important;padding:8px!important}
html.ui35 .rbi{border-radius:20px!important;box-shadow:none!important;background:transparent!important}
html.ui35 .rbi:hover{background:rgba(255,255,255,.9)!important;box-shadow:var(--shs)!important;border-color:transparent!important}
html.ui35 .rbg,html.ui35 .rbc{border-color:var(--ln)!important}
html.ui35 .rbph,html.ui35 .ixth{background:transparent!important;border-color:var(--ln)!important;font-weight:600}
html.ui35 .ixn{border-radius:14px!important;box-shadow:none!important}
html.ui35 .ixn.on{background:#fff!important;color:var(--pri)!important;box-shadow:var(--shs)!important}
html.ui35 .ixn.on small{color:var(--mut)!important}
html.ui35 .ixtg{box-shadow:none!important;background:transparent!important}
html.ui35 .ixac button{box-shadow:none!important;background:transparent!important}
html.ui35 .kt{background:var(--gl)!important;border:1px solid rgba(255,255,255,.8)!important;border-radius:22px!important;box-shadow:var(--shs)!important}
html.ui35 .kt b{color:var(--fg);font-weight:600}

/* النوافذ */
html.ui35 #m{background:rgba(240,242,247,.45)!important;-webkit-backdrop-filter:blur(16px) saturate(1.2);backdrop-filter:blur(16px) saturate(1.2)}
html.ui35 #m .box{background:rgba(255,255,255,.82)!important;border:1px solid rgba(255,255,255,.9)!important;border-radius:30px!important;-webkit-backdrop-filter:blur(40px) saturate(1.8);backdrop-filter:blur(40px) saturate(1.8);box-shadow:0 40px 80px -24px rgba(30,40,70,.35)!important;animation:x35in .3s cubic-bezier(.2,.8,.2,1)}
@keyframes x35in{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:none}}
html.ui35 #t{border-radius:999px!important;background:rgba(255,255,255,.9)!important;color:var(--fg)!important;border:0!important;-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);box-shadow:var(--sh)!important}
html.ui35 #main.x35in>*{animation:x35up .45s cubic-bezier(.2,.8,.2,1) both}
html.ui35 #main.x35in>*:nth-child(2){animation-delay:.05s}html.ui35 #main.x35in>*:nth-child(3){animation-delay:.1s}html.ui35 #main.x35in>*:nth-child(n+4){animation-delay:.15s}
@keyframes x35up{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
html.ui35 ::-webkit-scrollbar{width:8px;height:8px}html.ui35 ::-webkit-scrollbar-track{background:transparent}
html.ui35 ::-webkit-scrollbar-thumb{background:rgba(0,0,0,.18);border-radius:8px}
html.ui35 ::selection{background:color-mix(in srgb,var(--pri) 25%,transparent)}

/* الرئيسية الجديدة */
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
html.ui35 .d35c b span{font-size:14px;font-weight:500;color:var(--mut);margin-inline-start:4px}
html.ui35 .d35c em{font-style:normal;font-size:12.5px;color:var(--mut)}
html.ui35 .d35c em.up{color:#34c759}html.ui35 .d35c em.dn{color:#ff3b30}
html.ui35 .d35ic{width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;background:var(--soft);margin-bottom:4px}
html.ui35 .d35row{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:14px}
html.ui35 .d35ch{padding:18px 20px}
html.ui35 .d35ch h4,html.ui35 .d35tp h4{margin:0 0 12px;font-size:16px}
html.ui35 .d35bars{display:flex;align-items:flex-end;gap:10px;height:170px;padding-top:6px}
html.ui35 .d35bar{flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end;min-width:0}
html.ui35 .d35bar i{display:block;width:100%;max-width:44px;border-radius:12px;background:linear-gradient(180deg,color-mix(in srgb,var(--pri) 75%,#fff),var(--pri));min-height:4px;transition:height .6s cubic-bezier(.2,.8,.2,1);box-shadow:0 8px 16px -10px var(--pri)}
html.ui35 .d35bar.td i{background:linear-gradient(180deg,#5ac8fa,#007aff);box-shadow:0 8px 16px -10px #007aff}
html.ui35 .d35bar small{font-size:11.5px;white-space:nowrap}
html.ui35 .d35bar u{text-decoration:none;font-size:11px;color:var(--mut);font-variant-numeric:tabular-nums}
html.ui35 .d35tp{padding:18px 20px}
html.ui35 .d35li{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--ln)}
html.ui35 .d35li:last-child{border-bottom:0}
html.ui35 .d35li .n{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
html.ui35 .d35li .q{font-size:12px;color:var(--mut)}
html.ui35 .d35li b{font-variant-numeric:tabular-nums;font-weight:600}
html.ui35 .d35rk{width:26px;height:26px;border-radius:50%;background:var(--soft);color:var(--pri);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600;flex:none}
html.ui35 .d35act{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px}
html.ui35 .d35act .hmc{min-height:0!important;padding:18px!important;border-radius:26px!important;background:var(--gl)!important;border:1px solid rgba(255,255,255,.8)!important;box-shadow:var(--shs)!important;-webkit-backdrop-filter:blur(24px);backdrop-filter:blur(24px);display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:flex-start!important;gap:14px!important;text-align:start!important}
html.ui35 .d35act .hmc:hover{transform:translateY(-2px);box-shadow:var(--sh)!important;background:rgba(255,255,255,.9)!important}
html.ui35 .d35act .hmc svg{box-sizing:content-box;width:24px!important;height:24px!important;padding:12px;border-radius:50%;background:var(--soft);color:var(--pri)!important;flex:none}
html.ui35 .d35act .hmc b{font-size:16px!important;font-weight:600}
html.ui35 .d35act .hmc small{display:block;font-size:12.5px!important}
html.ui35 .d35act .hmc>:not(svg){display:block}
html.ui35 .d35w .wgs{margin:0}
@media(max-width:900px){html.ui35 .d35k{grid-template-columns:repeat(2,minmax(0,1fr))}html.ui35 .d35row{grid-template-columns:1fr}html.ui35 .d35hi b{font-size:30px}}
@media (prefers-reduced-motion:reduce){html.ui35 *{animation:none!important;transition:none!important}}
}`;
let st=document.getElementById('ui35css');if(!st){st=document.createElement('style');st.id='ui35css';document.head.appendChild(st)}st.textContent=S;
const ON=()=>document.documentElement.classList.contains('ui35');
function hello(){const h=new Date().getHours();return h<12?'صباح الخير':h<18?'نهارك سعيد':'مساء الخير'}
function stats(){const now=new Date(),key=dkey(now.getTime()),days=[];for(let i=6;i>=0;i--){const d=new Date(now);d.setDate(d.getDate()-i);days.push({k:dkey(d.getTime()),d,net:0})}
const idx={};days.forEach((x,i)=>idx[x.k]=i);let n=0,nr=0,net=0,ret=0,cost=0;const items={};
for(const i of Object.values(D.invs)){const ts=+i.ts;if(!ts)continue;const k=dkey(ts),tt=+i.total||0,g=i.ret?-1:1;if(k in idx)days[idx[k]].net+=g*tt;if(k!=key)continue;
if(i.ret){nr++;ret+=tt}else{n++;net+=tt}const L=i.lines||[],sm=L.reduce((s,l)=>s+(+l.p||0)*(+l.q||0),0),fc=sm>0?tt/sm:1;
for(const l of L){cost+=g*(+l.c||0)*(+l.q||0);const kk=l.id||l.n,x=items[kk]=items[kk]||{n:l.n,q:0,s:0};x.q+=g*(+l.q||0);x.s+=g*(+l.p||0)*(+l.q||0)*fc}}
const y=days[5].net,nn=net-ret,top=Object.values(items).filter(x=>x.q>0).sort((a,b)=>b.s-a.s).slice(0,5);
return {days,n,nr,net:nn,ret,gp:nn-cost,avg:n?net/n:0,y,top}}
function fmt(v){return M(v)}
function dash(orig){const s=stats(),sh=(typeof curShift=='function')&&curShift();const d=document.createElement('div');d.innerHTML=orig;
const tiles=[...d.querySelectorAll('.hmc')].map(x=>x.outerHTML).join(''),wx=d.querySelector('.wgs'),lg=d.querySelector('.lgb'),wb=d.querySelector('.wgb');
const ch=s.y>0?Math.round((s.net-s.y)/s.y*100):null,mx=Math.max(1,...s.days.map(x=>Math.abs(x.net)));
const wd=dt=>dt.toLocaleDateString('ar-JO',{weekday:'short'});
const hb=d.querySelector('.hmb'),co=(hb&&hb.textContent.trim())||'GRAND';
return `<div class=d35>
<div class=d35top><div class=d35hi><small>${hello()} · ${new Date().toLocaleDateString('ar-JO-u-nu-latn',{weekday:'long',day:'numeric',month:'long'})}</small><b>${e(String(co))}<i>.</i></b></div><div class=d35tools>${lg?lg.outerHTML:''}<span class=x35c><i class=x35d style="${navigator.onLine?'':'background:#ff3b30;box-shadow:0 0 0 3px rgba(255,59,48,.18)'}"></i>${navigator.onLine?'متصل':'غير متصل'}</span><span class="x35c x35k">🕒 <span id=x35clk>${new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}</span></span></div></div>
<div class=d35k>
<div class=d35c><div class=d35ic>💰</div><small>صافي مبيعات اليوم</small><b>${fmt(s.net)}<span>${e(CUR)}</span></b><em class="${ch==null?'':ch>=0?'up':'dn'}">${ch==null?'مبارح: '+fmt(s.y):(ch>=0?'▲ ':'▼ ')+Math.abs(ch)+'% عن مبارح'}</em></div>
<div class=d35c><div class=d35ic>🧾</div><small>فواتير اليوم</small><b>${s.n}</b><em>${s.nr?'مرتجعات: '+s.nr+' ('+fmt(s.ret)+')':'بدون مرتجعات'}</em></div>
<div class=d35c><div class=d35ic>📈</div><small>ربح اليوم</small><b>${fmt(s.gp)}<span>${e(CUR)}</span></b><em>هامش ${s.net>0?Math.round(s.gp/s.net*100):0}%</em></div>
<div class=d35c><div class=d35ic>🛍</div><small>متوسط الفاتورة</small><b>${fmt(s.avg)}<span>${e(CUR)}</span></b><em>الصندوق ${sh?'<span style="color:#34c759">مفتوح</span>':'مسكّر'}</em></div>
</div>
<div class=d35row>
<div class="d35c d35ch"><h4>مبيعات آخر 7 أيام</h4><div class=d35bars>${s.days.map((x,i)=>`<div class="d35bar${i==6?' td':''}"><u>${x.net?fmt(x.net):''}</u><i style="height:${Math.max(3,Math.round(Math.abs(x.net)/mx*100))}%"></i><small>${i==6?'اليوم':wd(x.d)}</small></div>`).join('')}</div></div>
<div class="d35c d35tp"><h4>الأكثر مبيعاً اليوم</h4>${s.top.length?s.top.map((x,i)=>`<div class=d35li><span class=d35rk>${i+1}</span><span class=n>${e(x.n||'')}<br><span class=q>${N(x.q)} قطعة</span></span><b>${fmt(x.s)}</b></div>`).join(''):'<p class=mut style="margin:20px 0;text-align:center">لسا ما في مبيعات اليوم</p>'}</div>
</div>
<div class=d35act>${tiles}</div>
${wx?`<div class=d35w>${wx.outerHTML}${wb?wb.outerHTML:''}</div>`:(wb?wb.outerHTML:'')}
</div>`}
try{const k=T.findIndex(t=>t[0]=='home');if(k>=0&&!T[k].d35){const f=T[k][2];T[k][2]=(...a)=>{const h=f(...a);if(!ON())return h;try{return dash(h)}catch(x){console.error('d35',x);return h}};T[k].d35=1}}catch(x){console.error('v203',x)}
try{render(true)}catch(x){}
})();
