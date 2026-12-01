/* ===== كتلة 42 ===== */
/* v226: كلمة سر Supabase ما بتنحفظ + تقريب المبالغ لـ3 خانات + فحص تطابق الفاتورة */
(function(){
window.sbAskPw=email=>new Promise(ok=>{try{ask('تسجيل الدخول لحساب البيانات',[['p','كلمة مرور حساب Supabase ('+(email||'')+')','password','']],o=>ok((o&&o.p)||''))}catch(x){ok(prompt('كلمة مرور حساب Supabase')||'')}});
const hasSb=()=>{try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^sb-.*-auth-token$/.test(k)){const v=JSON.parse(localStorage.getItem(k)||'null');if(v&&v.refresh_token)return true}}}catch(x){}return false};
const hasFb=()=>{try{const a=JSON.parse(localStorage.getItem('fbauth2')||'null');return !!(a&&a.rt)}catch(x){return false}};
const strip=()=>{try{const c=JSON.parse(localStorage.getItem('sbcfg')||'null');if(!c||!c.pw)return;if(!hasSb()||!hasFb())return;window.__sbpw=window.__sbpw||c.pw;delete c.pw;localStorage.setItem('sbcfg',JSON.stringify(c))}catch(x){}};
setTimeout(strip,8000);setInterval(strip,60000);
const r3=x=>{const n=+x;return isFinite(n)?Math.round(n*1000)/1000:0};
const fixInv=o=>{if(!o||typeof o!='object'||!Array.isArray(o.lines))return o;const n={...o};
n.lines=o.lines.map(l=>l&&typeof l=='object'?{...l,...(l.p!=null?{p:r3(l.p)}:{}),...(l.c!=null?{c:r3(l.c)}:{})}:l);
if(n.total!=null)n.total=r3(n.total);if(n.disc!=null)n.disc=r3(n.disc);
if(n.pay&&typeof n.pay=='object'){const p={};for(const k in n.pay)p[k]=typeof n.pay[k]=='number'?r3(n.pay[k]):n.pay[k];n.pay=p}
if(!n.void&&n.lines.length&&n.total!=null){const sum=r3(n.lines.reduce((a,l)=>a+(+l.q||0)*(+l.p||0),0)),want=r3(sum-(+n.disc||0));
if(Math.abs(want-n.total)>0.0005){const d=r3(sum-n.total);console.warn('inv mismatch',n.no,{sum,disc:n.disc,total:n.total});n.disc=d;n.adj=1;if(!V.quiet)toast('⚠ انصلح خصم الفاتورة '+(n.no||'')+' ليطابق الإجمالي ('+M(n.total)+')')}
if(n.pay){const ps=r3(Object.values(n.pay).reduce((a,v)=>a+(typeof v=='number'?v:0),0));if(Math.abs(ps-n.total)>0.0005&&!V.quiet)toast('⚠ مجموع طرق الدفع ('+M(ps)+') مش مطابق لإجمالي الفاتورة ('+M(n.total)+')')}}
return n};
const fixPur=o=>{if(!o||typeof o!='object')return o;const n={...o};if(Array.isArray(o.lines))n.lines=o.lines.map(l=>l&&typeof l=='object'&&l.p!=null?{...l,p:r3(l.p)}:l);for(const k of ['total','disc','paid'])if(typeof n[k]=='number')n[k]=r3(n[k]);return n};
const P0=window.put;const W=function(c,id,o){if(c=='invs')o=fixInv(o);else if(c=='purchases')o=fixPur(o);else if(c=='expenses'&&o&&typeof o.amt=='number')o={...o,amt:r3(o.amt)};else if(c=='items'&&o&&typeof o=='object'){const n={...o};for(const k of ['price','cost','lpc'])if(typeof n[k]=='number')n[k]=r3(n[k]);o=n}return P0.call(this,c,id,o)};
for(const k in P0)W[k]=P0[k];window.put=W;try{put=W}catch(x){}
window.__r3=r3;window.__fixInv=fixInv;
})();
