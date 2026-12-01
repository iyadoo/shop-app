/* ===== كتلة 41 ===== */
/* v221: مراجعة محاسبية — مصاريف الصندوق، إلغاء الفاتورة بدل حذفها، قفل الصناديق المسكّرة، متوسط التكلفة المرجّح، تنبيهات البيع */
(function(){
/* ١) مصاريف من الصندوق */
window.bxE=id=>{let t=0;for(const x of Object.values(D.expenses||{}))if(x&&x.box&&x.sh==id)t+=+x.amt||0;return Math.round(t*1000)/1000};
A.bxexp=()=>{const c=curShift();if(!c)return toast('الصندوق مسكّر');ask('مصروف من الصندوق',[['c','البند (توصيل، ضيافة، أغراض…)','text',''],['a','المبلغ ('+CUR+')','number',''],['n','ملاحظة (اختياري)','text','']],o=>{if(!o.c||!(o.a>0))return toast('اكتب البند والمبلغ');put('expenses',uid(),{ts:Date.now(),cat:o.c.trim(),amt:+o.a,note:(o.n||'').trim(),sh:c[0],box:1,...(V.staff?{by:V.staff.name}:{})});toast('انخصم '+M(+o.a)+' من الصندوق')})};
/* ٢) إلغاء الفاتورة بدل الحذف — الرقم بيضل محجوز */
const isClosed=i=>!!(i&&i.sh&&D.shifts[i.sh]&&D.shifts[i.sh].close);
function voidInv(id,after){const i=D.invs[id];if(!i)return toast('الفاتورة غير موجودة');if(i.void)return toast('هالفاتورة ملغاة من قبل');
const kind=i.ret?'المرتجع':'الفاتورة';
cdel('إلغاء '+kind+' رقم '+i.no+' ('+M(i.total)+' '+CUR+')؟ المواد بترجع للمخزون'+(isClosed(i)?'، وتقرير إغلاق الصندوق المسكّر ما بيتغير':' والمبلغ بينشال من الصندوق الحالي')+'. الرقم بيضل محجوز وبتنكتب عليها "ملغاة". ما في تراجع.',()=>{
V.quiet=true;try{const g=i.ret?-1:1;
for(const l of i.lines||[]){const it=D.items[l.id];if(it)put('items',l.id,{...it,qty:(it.qty||0)+g*(+l.q||0)})}
const lg=((D.meta.dlog||{}).list)||[];put('meta','dlog',{list:[{at:Date.now(),by:V.staff?V.staff.name:'',id,inv:i,void:1},...lg].slice(0,50)});
put('invs',id,{...i,void:1,vt:Date.now(),vby:V.staff?V.staff.name:'',vo:{lines:i.lines,total:i.total,pay:i.pay,disc:i.disc||0,cust:i.cust||''},lines:[],total:0,pay:{},disc:0,cust:''});
}finally{V.quiet=false}
if(V.pe==id){V.pe=null;V.cart=[]}toast('تم إلغاء '+kind+' رقم '+i.no);if(after)after();else render(true)})}
window.voidInv=voidInv;
A.ivdelf=()=>{const F=V.F;if(!F||!F.id||F.k=='pur')return;if(typeof can=='function'&&!can('edit'))return noPerm();const id=F.id;voidInv(id,()=>{try{ivOpen(F.k,id)}catch(x){render(true)}})};
const invdel0=A.invdel;A.invdel=d=>{if(typeof can=='function'&&!can('edit'))return noPerm();const i=D.invs[d.id];if(!i)return;if(!isTdy(i))return toast('الإلغاء من هون مسموح لفواتير اليوم فقط — للفواتير القديمة استعمل شاشة فواتير المبيعات بالإعدادات');voidInv(d.id)};
/* ٣) قفل تعديل فواتير الصناديق المسكّرة والملغاة */
const ie0=A.iedit;if(ie0)A.iedit=d=>{const i=D.invs[d&&d.id];if(i&&i.void)return toast('هالفاتورة ملغاة');if(isClosed(i))return toast('صندوق هالفاتورة مسكّر — ما بتنعدّل، اعمل فاتورة مرتجع بدالها');return ie0(d)};
const sv0=A.ivsave;if(sv0)A.ivsave=d=>{const F=V.F;if(F&&F.id&&F.k!='pur'){const i=D.invs[F.id];if(i&&i.void)return toast('هالفاتورة ملغاة');if(isClosed(i))return toast('صندوق هالفاتورة مسكّر — ما بتنعدّل، اعمل فاتورة مرتجع بدالها')}return sv0(d)};
/* ٤) متوسط التكلفة المرجّح لفواتير المشتريات الجديدة */
let snap=null;const ps0=A.psave;if(ps0)A.psave=d=>{snap=null;if(!V.pedit&&V.pc&&V.pc.length){snap={};for(const l of V.pc){const it=D.items[l.id];if(it&&!snap[l.id])snap[l.id]={q:+it.qty||0,c:+it.cost||0}}}return ps0(d)};
const put1=window.put;
const W=function(c,id,o){const isNewPur=c=='purchases'&&snap&&o&&o.lines&&!(D.purchases&&D.purchases[id]);const r=put1.apply(this,arguments);
if(isNewPur){const S0=snap;snap=null;const agg={};for(const l of o.lines){if(!S0[l.id])continue;const a=agg[l.id]||(agg[l.id]={q:0,v:0});a.q+=+l.q||0;a.v+=(+l.q||0)*(+l.p||0)}
const q0=V.quiet;V.quiet=true;try{for(const [iid,a] of Object.entries(agg)){const it=D.items[iid];if(!it||!(a.q>0))continue;const s=S0[iid],oq=Math.max(0,s.q),avg=(s.c>0&&oq>0)?(oq*s.c+a.v)/(oq+a.q):a.v/a.q;const nc=Math.round(avg*1000)/1000;if(nc>0&&Math.abs(nc-(+it.cost||0))>1e-9)put1('items',iid,{...it,cost:nc,lpc:Math.round(a.v/a.q*1000)/1000})}}finally{V.quiet=q0}}
return r};for(const k in put1)W[k]=put1[k];window.put=W;try{put=W}catch(x){}
/* ٥) تنبيهات وقت البيع: مخزون سالب أو مادة بدون تكلفة */
let lastW='';const warn=id=>{const it=D.items[id];if(!it||V.ret)return;const inC=V.cart.filter(l=>l.id==id).reduce((a,l)=>a+(+l.q||0),0),left=(+it.qty||0)-inC;let m='';if(left<0)m='⚠ '+it.name+': الكمية بالمخزون '+N(+it.qty||0)+' بس';else if(!(+it.cost>0))m='⚠ '+it.name+': ما إلها تكلفة — الربح رح يطلع غلط';if(m&&m!=lastW){lastW=m;toast(m);setTimeout(()=>{if(lastW==m)lastW=''},4000)}};
for(const k of ['add','addq','inc']){const f=A[k];if(f)A[k]=d=>{const r=f(d);try{const id=k=='inc'?(V.cart[d.i]||{}).id:d.id;if(id)warn(id)}catch(x){}return r}}
/* ٦) شكل الفاتورة الملغاة + إخفاء الديون */
const css=`.vban{margin:0 0 10px;padding:10px 14px;border-radius:14px;background:rgba(255,59,48,.1);color:#d70015;font-weight:600}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const R0=window.render;if(typeof R0=='function'&&!R0.__v221){const RW=function(){try{if(V.tab=='ivf'&&V.F&&V.F.id&&V.F.k!='pur'){const i=D.invs[V.F.id];if(i&&(i.void||isClosed(i)))V.F.lock=true}if(V.tab=='debt')V.tab='home'}catch(x){}const r=R0.apply(this,arguments);try{if(V.tab=='ivf'&&V.F&&V.F.id){const i=D.invs[V.F.id];const m=document.getElementById('main');if(i&&m&&!m.querySelector('.vban')){const card=m.querySelector('.card');if(i.void){if(card)card.insertAdjacentHTML('afterbegin',`<div class=vban>🚫 هالفاتورة ملغاة${i.vt?' بتاريخ '+fd(i.vt):''}${i.vby?' — '+e(i.vby):''} — المبلغ الأصلي ${M((i.vo||{}).total||0)} ${CUR}</div>`);const b=m.querySelector('[data-a=ivdelf]');if(b)b.remove()}else if(isClosed(i)&&card)card.insertAdjacentHTML('afterbegin','<div class=vban style="background:rgba(118,118,128,.1);color:#3a3a3c">🔒 صندوق هالفاتورة مسكّر — للتصحيح اعمل فاتورة مرتجع</div>')}}}catch(x){}return r};for(const k in R0)RW[k]=R0[k];RW.__v221=1;window.render=RW;try{render=RW}catch(x){}}
})();
