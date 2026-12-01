/* v238: تسجيل أخطاء البرنامج بـ Supabase (مجموعة _errors) — بنعرف بالغلط قبل ما يوصلنا من المحل. ما بيسجّل بيانات زباين ولا مبالغ */
(function(){const seen=new Set(),Q=[];let n=0;
const flush=()=>{try{if(!Q.length||typeof db=='undefined'||!db)return;while(Q.length){const o=Q.shift();db.collection('_errors').doc(o.at.toString(36)+Math.random().toString(36).slice(2,6)).set(o).catch(()=>{})}}catch(x){}};
const rec=(msg,src,line,col,stack)=>{try{msg=String(msg||'').slice(0,300);const k=msg+'|'+src+'|'+line;if(seen.has(k)||n>=20)return;seen.add(k);n++;
Q.push({at:Date.now(),msg,src:String(src||'').replace(location.origin,'').slice(0,120),line:line||0,col:col||0,stack:String(stack||'').slice(0,1200),ver:window.__appVer||0,mode:window.MODE||'',tab:(window.V&&window.V.tab)||'',ua:navigator.userAgent.slice(0,160)});flush()}catch(x){}};
window.addEventListener('error',e=>rec(e.message,e.filename,e.lineno,e.colno,e.error&&e.error.stack));
window.addEventListener('unhandledrejection',e=>{const r=e.reason;rec('promise: '+((r&&r.message)||r),'',0,0,r&&r.stack)});
setInterval(flush,15000);window.__errLog={Q,flush,rec}})();
;
/* ===== كتلة 0 ===== */
/* v179: نسخة محلية كاملة بـIndexedDB للعمل بدون إنترنت */(function(){const DB='shopcache',ST='c',K='sbcache';window.__idbP=new Promise(ok=>{let done=false;const fin=v=>{if(!done){done=true;ok(v)}};setTimeout(()=>fin(null),4000);try{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{try{r.result.createObjectStore(ST)}catch(x){}};r.onsuccess=()=>{const d=r.result;window.__idbOK=true;window.__idbPut=o=>{try{d.transaction(ST,'readwrite').objectStore(ST).put(o,K)}catch(x){}};try{const g=d.transaction(ST).objectStore(ST).get(K);g.onsuccess=()=>{window.__idbC=g.result||null;fin(g.result||null)};g.onerror=()=>fin(null)}catch(x){fin(null)}};r.onerror=()=>fin(null)}catch(x){fin(null)}})})();
;
/* ===== كتلة 1 ===== */
/* v180: تخزين دائم — المتصفح ما بيمسح النسخة المحلية */(function(){try{const s=navigator.storage;if(!s||!s.persist)return;const go=()=>s.persisted().then(p=>{window.__persist=p;if(!p)return s.persist().then(r=>{window.__persist=r})}).catch(()=>{});go();window.addEventListener('load',()=>setTimeout(go,3000))}catch(x){}})();
;
/* ===== كتلة 2 ===== */
if(location.hostname=='127.0.0.1'||location.port=='8766'){(function(){let all=null;const fail=async e=>{let lg='';try{lg=await (await fetch('/api/log')).text()}catch(x){}const go=()=>{const b=document.getElementById('lg');if(!b)return setTimeout(go,200);b.style.display='flex';b.innerHTML='<div class=box style="max-width:560px;text-align:right"><h2>POS BY IYAD</h2><p style="color:#c0392b;font-weight:700">تعذر تحميل البيانات</p><pre dir=ltr style="white-space:pre-wrap;font-size:11px;text-align:left;max-height:180px;overflow:auto;background:#0001;padding:8px;border-radius:8px">'+String(e&&e.message||e).replace(/</g,'&lt;')+'\n'+lg.replace(/</g,'&lt;')+'</pre><button onclick="location.reload()" style="margin-top:10px;padding:10px 18px;border-radius:10px;border:0;background:#16a34a;color:#fff;font-size:15px;cursor:pointer">إعادة المحاولة</button></div>'};go()};
const ld=()=>all||(all=new Promise((ok,no)=>{const to=setTimeout(()=>no(new Error('timeout: server did not answer /api/all in 25s')),25000);fetch('/api/all').then(async r=>{if(!r.ok)throw new Error('HTTP '+r.status+' '+await r.text());return r.json()}).then(v=>{clearTimeout(to);ok(v)},e=>{clearTimeout(to);no(e)})}).catch(e=>{fail(e);throw e}));
const call=(m,u,b)=>fetch(u,{method:m,headers:{'Content-Type':'application/json'},body:b}).then(r=>{if(!r.ok)throw new Error('http');return r});
window.LOCAL=true;window.claude={use:async n=>{
if(n=='db')return{collection:c=>({doc:id=>({set:o=>call('PUT','/api/doc/'+c+'/'+encodeURIComponent(id),JSON.stringify(o)),delete:()=>call('DELETE','/api/doc/'+c+'/'+encodeURIComponent(id))}),onSnapshot:(ok,er)=>{ld().then(a=>{const m=a[c]||{};ok({docs:Object.keys(m).map(id=>({id,data:()=>m[id]}))})}).catch(()=>er&&er())}})};
if(n=='downloads')return{save:async o=>{try{const r=await call('POST','/api/save?name='+encodeURIComponent(o.filename),o.data),pth=await r.text();if(window.toast)toast('تم الحفظ: '+pth)}catch(x){const u=URL.createObjectURL(o.data instanceof Blob?o.data:new Blob([o.data])),a=document.createElement('a');a.href=u;a.download=o.filename;document.body.appendChild(a);a.click();a.remove();if(window.toast)toast('تم تنزيل الملف في مجلد التنزيلات')}}};
return null}};
const ping=()=>fetch('/api/ping').catch(()=>{});ping();setInterval(ping,10000)})()}