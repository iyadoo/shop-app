(mode)=>{
const IDS=['ui35css','ui35b','ui35c','ui35d','ui35e','ui35f'];
const H=s=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return h};
const csStr=(el,ps)=>{const c=getComputedStyle(el,ps);let o='';for(let i=0;i<c.length;i++){const n=c[i];o+=n+':'+c.getPropertyValue(n)+';'}return o};
if(mode=='snap'){
  const out={};const all=[...document.querySelectorAll('*')];
  const path=e=>{const a=[];while(e&&e!==document.documentElement){let i=0,s=e;while(s=s.previousElementSibling)i++;a.push(e.tagName+i);e=e.parentElement}return a.reverse().join('/')};
  for(const e of all){let s=csStr(e);for(const ps of ['::before','::after']){const c=getComputedStyle(e,ps);if(c.content&&c.content!='none'&&c.content!='normal')s+=ps+csStr(e,ps)}out[path(e)]=H(s)}
  return out}
const DYN=/:(hover|focus|focus-visible|focus-within|active|checked|placeholder-shown|target|visited|disabled|invalid|valid|empty|has)\b/;
const PSE=/::?(before|after|placeholder|selection|-webkit-[\w-]+|first-letter|first-line|marker|backdrop|-moz-[\w-]+|view-transition[\w-]*(\([^)]*\))?)/g;
const res={};
const walk=(list,key,mediaOk)=>{for(let i=0;i<list.length;i++){const r=list[i],k=key+'/'+i;
  if(r.type==4){walk(r.cssRules,k+'@'+r.conditionText,mediaOk&&matchMedia(r.conditionText).matches&&!/print|reduced-motion|prefers-contrast|transparency/.test(r.conditionText));continue}
  if(r.type!=1){res[k]={t:'other'};continue}
  const st=r.selectorText,o=(res[k]={s:st,m:0,ch:0,dyn:DYN.test(st)});
  if(!mediaOk){o.inact=1;continue}
  if(o.dyn)continue;
  const parts=st.split(/,(?![^(]*\))/);let els=[];const pse=[];
  for(const pt of parts){const m=pt.match(PSE);const base=pt.replace(PSE,'').trim()||'*';let q;try{q=document.querySelectorAll(base)}catch(e){o.bad=1;continue}
    for(const e of q){els.push([e,m?m[0].replace(/^:+/,'::'):null])}}
  o.m=els.length;if(!els.length)continue;
  const props=[...r.style].filter(n=>n);const pri=n=>r.style.getPropertyPriority(n);
  const snap=()=>els.map(([e,ps])=>{let ok=true;try{getComputedStyle(e,ps)}catch(x){ok=false};if(!ok)return'';const c=getComputedStyle(e,(ps&&/before|after|placeholder|marker|first/.test(ps))?ps:null);return props.map(n=>c.getPropertyValue(n)).join('|')});
  const a=snap();const txt=r.cssText;const parent=r.parentStyleSheet&&r.parentRule?r.parentRule:r.parentStyleSheet;
  parent.deleteRule(i);const b=snap();parent.insertRule(txt,i);
  for(let j=0;j<a.length;j++)if(a[j]!==b[j]){o.ch=1;break}
}};
for(const id of IDS){const s=document.getElementById(id);if(s&&s.sheet)walk(s.sheet.cssRules,id,true)}
return res}
