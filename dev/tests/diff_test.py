"""اختبار مقارنة: نفس السيناريوهات على v231 وعلى النسخة المدموجة، ولازم النتائج تطلع متطابقة.
تشغيل:  python tests/diff_test.py <مجلد النسخة القديمة>/sales.html sales.html ShopData-latest.json
"""
import sys, json, hashlib
from playwright.sync_api import sync_playwright
OLD, NEW, DATA = sys.argv[1], sys.argv[2], sys.argv[3]
SNAP = json.load(open(DATA, encoding='utf-8'))['data']
SETUP = open(__import__('pathlib').Path(__file__).parent/'screens.py',encoding='utf-8').read().split('SETUP = r"""')[1].split('"""')[0]
SCEN = r"""
async()=>{const out={};const L=[];window.toast=m=>L.push('T:'+m);window.cdel=(m,cb)=>{L.push('C:'+m);cb()};window.confirm=()=>true;
const H=()=>{const m=document.getElementById('main');return m?m.innerHTML.replace(/\s+/g,' ').length+':'+[...m.innerHTML].reduce((a,c)=>(a*31+c.charCodeAt(0))|0,0):''};
const known=new Set(Object.values(D).flatMap(o=>Object.keys(o||{})).concat(['e1','pz','cnew','vt1']));const nid=(c,id)=>c=='_audit'||!known.has(id)?'R':id;const calls=[];const fakeDb={collection:c=>({doc:id=>({set:async o=>{calls.push(['set',c,nid(c,id),c=='_audit'?o.type:JSON.stringify(o).length])},delete:async()=>{calls.push(['del',c,id])}})})};
const step=(k,f)=>{try{const r=f();out[k]={r:r===undefined?'u':String(r).slice(0,200),tab:V.tab,hist:JSON.stringify(V.hist||[]),un:!!V.unlocked,adm:!!V.admOk,h:H(),L:L.splice(0)}}catch(e){out[k]={err:e.message,L:L.splice(0)}}};
const it=Object.keys(D.items),inv=Object.keys(D.invs).sort((a,b)=>D.invs[b].ts-D.invs[a].ts);
step('nav1',()=>{A.tab({id:'items'});A.tab({id:'inv'});A.tab({id:'box'})});
step('nav2',()=>{A.goback()});step('nav3',()=>{A.goback()});step('home',()=>{A.tab({id:'home'})});
step('items-type',()=>{A.tab({id:'items'});const i=document.querySelector('#ixw input,#ixw select');if(i)i.focus();const m=document.getElementById('main');m.insertAdjacentHTML('beforeend','<i id=mk></i>');render();return !!document.getElementById('mk')});
step('items-new',()=>{V.nwon=true;render(true);V.nwon=false;A.tab({id:'items'})});
step('ivf',()=>{ivOpen('sal');const i=document.querySelector('#ivf input');if(i)i.focus();const m=document.getElementById('main');m.insertAdjacentHTML('beforeend','<i id=mk2></i>');render();return !!document.getElementById('mk2')+'|'+(V.F&&V.F.lock)});
step('ivf-pur',()=>{ivOpen('pur');render(true);return !!document.querySelector('.ivnwt')});
step('ivbar',()=>{(A.ivbar||A.tab)({id:'items'});return V.tab});
step('set-noadm',()=>{V.admOk=false;V.tab='set';const m=document.getElementById('main');m.insertAdjacentHTML('beforeend','<i id=mk3></i>');render();return !!document.getElementById('mk3')});
step('set-adm',()=>{V.admOk=true;render(true);return document.getElementById('main').className});
step('lock',()=>{A.lock();return V.admOk});step('relog',()=>{V.admOk=true;V.unlocked=false;A.tab({id:'home'});return V.unlocked});
step('logout',()=>{V.admOk=true;A.logout();return V.admOk+'|'+V.li});V.li=true;V.admOk=true;V.unlocked=true;
step('ui35',()=>{document.documentElement.classList.add('ui35');A.tab({id:'box'});const x=!!document.querySelector('.x35h');document.documentElement.classList.remove('ui35');return x});
// البيع والتنبيهات
const z=it.find(k=>(+D.items[k].qty||0)<=0),p=it.find(k=>(+D.items[k].qty||0)>3&&+D.items[k].cost>0),nc=it.find(k=>!(+D.items[k].cost>0)&&(+D.items[k].qty||0)>3);
step('warn',()=>{A.tab({id:'pos'});V.cart=[];A.add({id:z});A.addq({id:z});A.inc({i:0});if(nc)A.add({id:nc});return V.cart.length});
step('neg-nopw',()=>{V.cart=[];D.meta.neg={on:true};const pw=D.meta.pw;D.meta.pw=null;A.add({id:z});A.addq({id:z});D.meta.pw=pw;return V.cart.length});
const pv=window.pinVerify;window.pinVerify=async()=>true;
step('neg-pw',()=>{V.cart=[];D.meta.pw={h:'x',n:4};A.add({id:z});return V.cart.length});
await new Promise(r=>setTimeout(r,50));step('neg-pw2',()=>{A.inc({i:0});return V.cart.length+'|'+JSON.stringify(V.cart.map(l=>l.q))});
await new Promise(r=>setTimeout(r,50));step('neg-pw3',()=>V.cart.length+'|'+JSON.stringify(V.cart.map(l=>l.q)));
D.meta.neg=null;window.pinVerify=pv;V.cart=[];
// الكتابة: تدقيق + تقريب + واتساب + متوسط التكلفة + إلغاء
const odb=db;db=fakeDb;V.quiet=false;
step('audit-item',()=>{put('items',p,{...D.items[p],price:+D.items[p].price+1.00049});return D.items[p].price});
step('audit-inv',()=>{const i=D.invs[inv[1]];put('invs',inv[1],{...i,total:i.total+0.1000004,lines:i.lines.map(l=>({...l,p:l.p+0.1000004/i.lines.length/(l.q||1)}))});const n=D.invs[inv[1]];return JSON.stringify([n.total,n.disc,n.adj])});
step('money',()=>{put('expenses','e1',{amt:1.23456,ts:1});put('purchases','pz',{lines:[{id:p,q:1,p:1.23456}],total:1.23456,paid:2.0004});return JSON.stringify([D.expenses.e1,D.purchases.pz])});
step('del',()=>{del('expenses','e1');del('purchases','pz');return Object.keys(D.expenses).length});
const ow=window.open;window.open=(u)=>{L.push('W:'+String(u).slice(0,60));return {}};
step('wa',()=>{put('clients','cnew',{phone:'0791234567',name:'زبون جديد'});return JSON.stringify(Object.keys(D.clients.cnew||{}).sort())});
window.open=()=>null;
step('wa-popup',()=>{put('clients','cnew2',{phone:'0797654321',name:'زبون ثاني'});return 1});
await new Promise(r=>setTimeout(r,900));
step('wa-popup2',()=>{const a=document.querySelector('a[href*="wa.me"],a[href*="whatsapp"]');if(a){a.addEventListener('click',ev=>ev.preventDefault());a.click()}return !!a+'|'+JSON.stringify(Object.keys(D.clients.cnew2||{}).sort())});
window.open=ow;
step('avg',()=>{const q=D.items[p];const sq=q.qty,sc=q.cost;V.pedit=null;V.pc=[{id:p,tg:q.tag,n:q.name,q:2,p:+q.cost+3}];V.pd='2026-11-30';V.ps='اختبار';window.ask=(t,fs,cb)=>{L.push('A:'+t);cb({})};A.psave();return JSON.stringify([sq,sc,D.items[p].qty,D.items[p].cost,D.items[p].lpc])});
step('iedit-closed',()=>{const c=inv.find(i=>D.invs[i].sh&&D.shifts[D.invs[i].sh]&&D.shifts[D.invs[i].sh].close&&!D.invs[i].void);A.iedit({id:c});return V.tab+'|'+V.ei});
step('ivsave-closed',()=>{const c=inv.find(i=>D.invs[i].sh&&D.shifts[D.invs[i].sh]&&D.shifts[D.invs[i].sh].close&&!D.invs[i].ret&&!D.invs[i].void);ivOpen('sal',c);render(true);const lk=V.F.lock;A.ivsave();return lk});
step('void',()=>{const s=Object.entries(D.shifts).find(([,x])=>!x.close)[0];put('invs','vt1',{no:99999,ts:Date.now(),sh:s,lines:[{id:p,q:1,p:5}],total:5,pay:{cash:5}});A.invdel({id:'vt1'});return JSON.stringify([!!D.invs.vt1.void,D.invs.vt1.no])});
step('void-view',()=>{ivOpen('sal','vt1');render(true);return !!document.querySelector('.vban')+'|'+!!document.querySelector('[data-a=ivdelf]')});
step('debt-tab',()=>{V.tab='debt';render(true);return V.tab});
db=odb;out.calls=calls;return out}"""
def run(html):
    with sync_playwright() as p:
        b=p.chromium.launch();ctx=b.new_context(locale='en-GB',timezone_id='Asia/Amman');pg=ctx.new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.route('**/*',lambda r:r.abort() if not r.request.url.startswith('file:') else r.continue_())
        pg.clock.install(time='2026-11-30T18:00:00+03:00')
        pg.goto('file://'+str(__import__('pathlib').Path(html).resolve()));pg.clock.run_for(3000);pg.evaluate(SETUP,SNAP)
        pg.clock.resume()
        r=pg.evaluate(SCEN);b.close();r['errs']=errs;return r
a,b=run(OLD),run(NEW);bad=0
IGN=[x.split('=',1)[1] for x in sys.argv if x.startswith('--ignore=')]
for r in (a,b):
    for k,v in r.items():
        if isinstance(v,dict):
            for f in IGN: v.pop(f,None)
if "--calls" in sys.argv:
    import difflib
    for l in difflib.unified_diff([json.dumps(x,ensure_ascii=False) for x in a["calls"]],[json.dumps(x,ensure_ascii=False) for x in b["calls"]],lineterm=""): print(l)
for k in a:
    if json.dumps(a[k],ensure_ascii=False,sort_keys=True)!=json.dumps(b.get(k),ensure_ascii=False,sort_keys=True):
        bad+=1;print('DIFF',k,'\n  old:',json.dumps(a[k],ensure_ascii=False)[:400],'\n  new:',json.dumps(b.get(k),ensure_ascii=False)[:400])
print(f'{len(a)-bad}/{len(a)} scenarios identical')
if '-v' in sys.argv:
    for k in a: print(k,json.dumps(a[k],ensure_ascii=False)[:220])
sys.exit(1 if bad else 0)
