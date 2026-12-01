/* ===== كتلة 43 ===== */
/* v228: الدفعة 3 — سجل تدقيق دائم، فحص النسخ الاحتياطية، منع البيع تحت الصفر (اختياري)، رسالة خطأ واضحة للمزامنة */
(function(){
const uid2=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const who=()=>V.staff?V.staff.name:'';
/* ١) سجل تدقيق دائم على Supabase (مجموعة _audit، ما بتنمسح ولا بتنقص) */
let lastA='',lastT=0;window.auditLog=(type,o)=>{try{if(!db)return;const key=type+'|'+(o&&o.ref);if(key===lastA&&Date.now()-lastT<2000)return;lastA=key;lastT=Date.now();db.collection('_audit').doc(uid2()).set({at:Date.now(),by:who(),type,...o})}catch(x){console.warn('audit',x)}};
const P0=window.put;const W=function(c,id,o){try{
 if(c=='meta'&&(id=='dlog'||id=='pdlog')&&o&&Array.isArray(o.list)&&o.list[0]){const prev=((D.meta[id]||{}).list||[])[0];const e0=o.list[0];if(!prev||prev.at!==e0.at)auditLog(id=='dlog'?(e0.void?'inv_void':(e0.full?'inv_delete':'inv_delete')):(e0.edit?'pur_edit':'pur_delete'),{ref:e0.id,before:e0.inv||e0.before||e0.pur||null})}
 else if(c=='invs'&&D.invs&&D.invs[id]&&o){const b=D.invs[id];if(!b.void&&!o.void&&(b.total!==o.total||JSON.stringify(b.lines)!==JSON.stringify(o.lines)||JSON.stringify(b.pay)!==JSON.stringify(o.pay)))auditLog('inv_edit',{ref:id,no:b.no,before:{total:b.total,lines:b.lines,pay:b.pay,disc:b.disc||0},after:{total:o.total,lines:o.lines,pay:o.pay,disc:o.disc||0}})}
 else if(c=='items'&&D.items&&D.items[id]&&o){const b=D.items[id];const ch={};if(!V.quiet)for(const k of ['price','cost','name','code'])if(b[k]!==o[k])ch[k]=[b[k],o[k]];if(Object.keys(ch).length)auditLog('item_edit',{ref:id,name:b.name,ch})}
 else if(c=='shifts'&&D.shifts&&D.shifts[id]&&o&&D.shifts[id].close&&o.close&&D.shifts[id].close!==o.close)auditLog('shift_reclose',{ref:id})
}catch(x){}return P0.apply(this,arguments)};for(const k in P0)W[k]=P0[k];window.put=W;try{put=W}catch(x){}
const D0=window.del;if(typeof D0=='function'){const WD=function(c,id){try{if((c=='items'||c=='invs'||c=='purchases'||c=='expenses')&&D[c]&&D[c][id])auditLog('delete_'+c,{ref:id,before:D[c][id]})}catch(x){}return D0.apply(this,arguments)};window.del=WD;try{del=WD}catch(x){}}
const TY={inv_void:'إلغاء فاتورة',inv_delete:'حذف فاتورة',inv_edit:'تعديل فاتورة',pur_edit:'تعديل مشتريات',pur_delete:'حذف مشتريات',item_edit:'تعديل مادة',delete_items:'حذف مادة',delete_invs:'حذف فاتورة',delete_purchases:'حذف مشتريات',delete_expenses:'حذف مصروف',shift_reclose:'إعادة إغلاق صندوق'};
const desc=x=>{if(x.type=='item_edit')return e(x.name||'')+': '+Object.entries(x.ch||{}).map(([k,v])=>({price:'السعر',cost:'التكلفة',name:'الاسم',code:'الكود'}[k]||k)+' '+e(String(v[0]??''))+' ← '+e(String(v[1]??''))).join('، ');
 const b=x.before||{};if(x.type=='inv_edit')return 'فاتورة #'+e(String(x.no||''))+': '+M(b.total||0)+' ← '+M((x.after||{}).total||0);
 if(b&&b.no!=null)return (b.ret?'مرتجع':'فاتورة')+' #'+e(String(b.no))+' — '+M(b.total||((b.vo||{}).total)||0);if(b&&b.name)return e(b.name);return e(String(x.ref||''))};
A.audopen=async()=>{const m=$('#m');m.innerHTML='<div class="box wide"><h3>سجل التعديلات والإلغاءات</h3><p class=mut>جاري التحميل…</p></div>';m.style.display='flex';
 const cl=window.SBR&&window.SBR.cl;if(!cl){m.querySelector('.mut').textContent='لازم يكون في إنترنت';return}
 const r=await cl.from('kv').select('id,data').eq('coll','_audit').order('updated_at',{ascending:false}).limit(300);
 const L=(r.data||[]).map(x=>x.data).filter(Boolean).sort((a,b)=>b.at-a.at);
 m.innerHTML=`<div class="box wide"><h3>سجل التعديلات والإلغاءات</h3><p class=mut>هالسجل محفوظ على السحابة وما بينمسح. معروض آخر ${L.length} عملية.</p><div class=ptw style="max-height:60vh;overflow:auto"><table class=ptb><thead><tr><th>الوقت</th><th>العملية</th><th>التفاصيل</th><th>الموظف</th></tr></thead><tbody>${L.map(x=>`<tr><td>${fd(x.at)}</td><td>${TY[x.type]||e(x.type)}</td><td>${desc(x)}</td><td>${e(x.by||'')}</td></tr>`).join('')||'<tr><td colspan=4 class=mut>ما في عمليات مسجّلة لسا</td></tr>'}</tbody></table></div><div class=btns><button data-a=mclose>إغلاق</button></div></div>`};
/* ٢) فحص ملف نسخة احتياطية (بدون ما يغيّر أي شي) */
A.bkverify=()=>{const f=document.createElement('input');f.type='file';f.accept='.json,application/json';f.onchange=async()=>{const fl=f.files[0];if(!fl)return;try{const j=JSON.parse(await fl.text());const d=j.data||j;const cnt=o=>Object.keys(o||{}).length;
 const sum=o=>Object.values(o||{}).filter(i=>!i.void&&!i.ret).reduce((a,i)=>a+(+i.total||0),0);
 const rows=[['المواد',cnt(d.items),cnt(D.items)],['الفواتير',cnt(d.invs),cnt(D.invs)],['فواتير المشتريات',cnt(d.purchases),cnt(D.purchases)],['إغلاقات الصندوق',cnt(d.shifts),cnt(D.shifts)],['مجموع المبيعات',M(sum(d.invs)),M(sum(D.invs))]];
 const ok=cnt(d.items)>0&&cnt(d.invs)>0;
 const m=$('#m');m.innerHTML=`<div class=box><h3>${ok?'✓ النسخة سليمة وبتنقرأ':'⚠ النسخة ناقصة أو تالفة'}</h3><p class=mut>${e(fl.name)} — ${j.at?fd(j.at):''}</p><table class=ptb><thead><tr><th></th><th>بالنسخة</th><th>بالبرنامج هلأ</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table><p class=mut>الفحص ما غيّر أي شي. للاسترجاع الفعلي من نسخة سحابية استعمل زر الاسترجاع بقائمة النسخ السحابية.</p><div class=btns><button data-a=mclose>تمام</button></div></div>`;m.style.display='flex'}catch(x){toast('الملف مش نسخة احتياطية صالحة: '+(x.message||x))}};f.click()};
/* ٣) منع البيع تحت الصفر (بموافقة المدير) — مطفي افتراضياً */
const negOn=()=>!!(D.meta.neg&&D.meta.neg.on);
A.negtog=()=>{const on=!negOn();const go=()=>{put('meta','neg',{on,at:Date.now(),by:who()});auditLog('setting',{ref:'neg',on});toast(on?'تم تفعيل منع البيع تحت الصفر':'تم إيقاف منع البيع تحت الصفر');render(true)};if(D.meta.pw&&D.meta.pw.h)pinVerify('رمز المدير',D.meta.pw).then(ok=>{if(ok)go()});else go()};
const short=id=>{const it=D.items[id];if(!it||V.ret)return false;const inC=V.cart.filter(l=>l.id==id).reduce((a,l)=>a+(+l.q||0),0);return (+it.qty||0)-inC-1<0};
const guard=(f,getId)=>d=>{if(!negOn())return f(d);const id=getId(d);if(!id||!short(id))return f(d);const it=D.items[id];if(!(D.meta.pw&&D.meta.pw.h)){toast('⚠ '+it.name+': الكمية ما بتكفي');return}
 pinVerify('الكمية ما بتكفي ('+it.name+': '+N(+it.qty||0)+') — رمز المدير للموافقة',D.meta.pw).then(ok=>{if(ok){auditLog('neg_sale',{ref:id,name:it.name,qty:+it.qty||0});f(d)}})};
for(const k of ['add','addq']){const f=A[k];if(f)A[k]=guard(f,d=>d.id)}{const f=A.inc;if(f)A.inc=guard(f,d=>(V.cart[d.i]||{}).id)}
/* ٤) الكرت بشاشة الصندوق */
try{const k=T.findIndex(t=>t[0]=='box');if(k>=0&&!T[k].v228){const f=T[k][2];T[k][2]=function(){return f.apply(this,arguments)+`<div class=card><h3>السجل والحماية</h3>
<div class=btns><button data-a=audopen>📜 سجل التعديلات والإلغاءات</button><button data-a=bkverify>🔎 فحص ملف نسخة احتياطية</button></div>
<label style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type=checkbox ${negOn()?'checked':''} data-a=negtog style="width:auto;margin:0"> منع البيع إذا الكمية بالمخزون ما بتكفي، إلا برمز المدير <span class=mut>(فعّله بعد ما يخلص الجرد)</span></label></div>`};T[k].v228=1}}catch(x){console.error('v228 box',x)}
/* ٥) رسالة المزامنة: سبب الخطأ الحقيقي بدل "غير متصل" */
const S0=window.sbStatus;if(typeof S0=='function'){const SW=function(){const r=S0.apply(this,arguments);try{const el=document.getElementById('sbs');const q=(typeof sbQ!='undefined'&&sbQ.q)||[];const err=q.length&&q[0].err&&navigator.onLine?q[0].err:'';if(el&&err&&el.style.display!='none'){el.style.background='#b91c1c';el.textContent='⚠ تعذر الحفظ على السحابة ('+q.length+' بالانتظار): '+err.slice(0,80)}}catch(x){}return r};window.sbStatus=SW;try{sbStatus=SW}catch(x){}}
})();
