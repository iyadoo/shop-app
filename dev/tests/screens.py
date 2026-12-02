"""اختبار الشاشات (Golden master)
بيفتح كل شاشة بالبرنامج ببيانات المحل الحقيقية وبوقت ثابت، وبيحفظ بصمة لكل شاشة.
  تسجيل المرجع:  python tests/screens.py record sales.html data.json
  المقارنة:      python tests/screens.py check  sales.html data.json
أي فرق بأي شاشة بعد إعادة الترتيب = الاختبار بيفشل، وبيطبع وين الفرق.
"""
import sys, json, hashlib, pathlib, re, difflib
from playwright.sync_api import sync_playwright

MODE, HTML, DATA = sys.argv[1], pathlib.Path(sys.argv[2]).resolve(), sys.argv[3]
REF = pathlib.Path(__file__).parent / 'screens_ref.json'
SNAP = json.load(open(DATA, encoding='utf-8'))['data']
FIXED = '2026-11-30T18:00:00+03:00'

SETUP = r"""(snap)=>{V.quiet=true;for(const c of Object.keys(snap)){D[c]=D[c]||{};for(const k of Object.keys(D[c]))delete D[c][k];Object.assign(D[c],JSON.parse(JSON.stringify(snap[c])))}
V.quiet=false;V.li=true;V.lgm='';V.pend=false;V.unlocked=true;V.admOk=true;V.staff=null;window.__kp=null;
const s=Object.entries(D.shifts).find(([,x])=>!x.close);if(!s)D.shifts.open1={open:Date.now()-3600e3,oa:20};return Object.keys(D.invs).length}"""

# كل حالة: اسم + كود بيجهّز الشاشة
STATES = r"""()=>{const out=[];const ids=Object.keys(D.invs).sort((a,b)=>D.invs[b].ts-D.invs[a].ts);const it=Object.keys(D.items)[5];
const S=[];for(const t of T)S.push(['tab:'+t[0],()=>{V.tab=t[0]}]);
S.push(['pos+cart',()=>{V.tab='pos';V.cart=[];A.add({id:it});A.add({id:it});A.add({id:Object.keys(D.items)[9]})}]);
S.push(['pos+return',()=>{V.tab='pos';V.cart=[];V.ret=true;A.add({id:it})}]);
S.push(['inv:detail',()=>{V.tab='inv';V.inv=ids[0]}]);
S.push(['inv:return',()=>{V.tab='inv';V.inv=ids.find(i=>D.invs[i].ret)}]);
S.push(['items:newlabels',()=>{V.tab='items';V.nwon=true;V.nwl=5}]);
S.push(['items:cat',()=>{V.tab='items';V.cat=Object.keys(D.cats)[0]}]);
return S.map(x=>x[0])}"""

def norm(h):
    h = re.sub(r'\s+', ' ', h)
    h = re.sub(r'(id|for|data-id)="?[a-z0-9]{10,16}"?', r'\1=X', h)  # معرّفات عشوائية
    return h.strip()

def capture(pg, name):
    return pg.evaluate("""(name)=>{try{V.ret=false;V.inv=null;V.nwon=false;V.nwl=0;V.cat='';V.F=null;
      const ids=Object.keys(D.invs).sort((a,b)=>D.invs[b].ts-D.invs[a].ts);const it=Object.keys(D.items)[5];
      const [k,v]=name.split(':');
      if(name.startsWith('tab:'))V.tab=v;
      else if(name=='pos+cart'){V.tab='pos';V.cart=[];A.add({id:it});A.add({id:it});A.add({id:Object.keys(D.items)[9]})}
      else if(name=='pos+return'){V.tab='pos';V.cart=[];V.ret=true;A.add({id:it})}
      else if(name=='inv:detail'){V.tab='inv';V.inv=ids[0]}
      else if(name=='inv:return'){V.tab='inv';V.inv=ids.find(i=>D.invs[i].ret)}
      else if(name=='items:newlabels'){V.tab='items';V.nwon=true;V.nwl=5}
      else if(name=='items:cat'){V.tab='items';V.cat=Object.keys(D.cats)[0]}
      render(true);const m=document.getElementById('main');const h=(m?m.innerHTML:'');V.cart=[];V.ret=false;return h}catch(e){return 'ERROR: '+e.message}}""", name)

def run():
    with sync_playwright() as p:
        b = p.chromium.launch(); ctx = b.new_context(locale='en-GB', timezone_id='Asia/Amman'); pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.route('**/*', lambda r: r.abort() if not r.request.url.startswith('file:') else r.continue_())
        pg.clock.install(time=FIXED)
        pg.goto('file://' + str(HTML)); pg.clock.run_for(3000)
        n = pg.evaluate(SETUP, SNAP)
        names = pg.evaluate(STATES)
        out = {}
        for nm in names:
            h = capture(pg, nm); out[nm] = {'len': len(h), 'sha': hashlib.sha256(norm(h).encode()).hexdigest()[:16], 'html': norm(h)}
        b.close()
        return n, out, errs

n, out, errs = run()
if MODE == 'record':
    REF.write_text(json.dumps(out, ensure_ascii=False), encoding='utf-8')
    for k, v in out.items(): print(f"{v['len']:>7}  {k}  {'(ERROR)' if v['html'].startswith('ERROR') else ''}")
    print(f'recorded {len(out)} screens, invoices={n}, page errors={len(errs)}', errs[:2])
else:
    ref = json.loads(REF.read_text(encoding='utf-8')); bad = 0
    for k in sorted(set(ref) | set(out)):
        a, c = ref.get(k), out.get(k)
        if not a or not c or a['sha'] != c['sha']:
            bad += 1; print('DIFF', k)
            if a and c:
                for l in list(difflib.unified_diff(a['html'].split('><'), c['html'].split('><'), lineterm='', n=0))[2:8]: print('   ', l[:160])
    print(f"{len(out)-bad}/{len(out)} screens identical, page errors={len(errs)}", errs[:2])
    sys.exit(1 if bad or errs else 0)
