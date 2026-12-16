"""صور شاشات للتجربة — بيانات وهمية (dev/demo-data.json)، بدون إنترنت."""
import sys, json, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(sys.argv[1]).resolve(); out = pathlib.Path(sys.argv[2]); tag = sys.argv[3]; out.mkdir(parents=True, exist_ok=True)
URL = 'file://' + str(root / 'sales.html')
demo = json.loads((root / 'dev/demo-data.json').read_text(encoding='utf-8'))
LOAD = """d=>{V.quiet=true;for(const c of ['items','invs','shifts','purchases','expenses','custs','clients','cats','holds']){if(!d[c])continue;D[c]=D[c]||{};for(const k of Object.keys(D[c]))delete D[c][k];Object.assign(D[c],d[c])}
  if(d.meta&&d.meta.staff)D.meta.staff=d.meta.staff;V.quiet=false;V.li=true;V.staff={id:'demo',name:'user',role:'manager'};V.admOk=true;V.unlocked=true;
  if(!Object.values(D.shifts).some(s=>!s.close))D.shifts.sx={open:Date.now(),oa:50};saveUI({look:'sf',pri:'#f2793d',th3:1});return true}"""
def shots(pg, pre):
    def go(js, name, wait=700):
        try:
            pg.evaluate(js); pg.wait_for_timeout(wait); pg.screenshot(path=str(out / f'{tag}-{pre}-{name}.png'))
        except Exception as e:
            print('fail', pre, name, str(e)[:200])
    ids = list(demo['items'].keys())
    pg.evaluate("ids=>{V.ret=false;A.tab({id:'pos'});V.cart=[];A.add({id:ids[0]});A.add({id:ids[3]});A.add({id:ids[7]});A.add({id:ids[3]});render(true)}", ids[:10]); pg.wait_for_timeout(1200)
    pg.screenshot(path=str(out / f'{tag}-{pre}-sales.png'))
    go("()=>{const q=document.querySelector('#q');q.value='قميص';q.dispatchEvent(new Event('input',{bubbles:true}))}", 'search')
    go("()=>{const q=document.querySelector('#q');q.value='';q.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('[data-a=disc]')&&document.querySelector('[data-a=disc]').click()}", 'modal')
    go("()=>{document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));A.tab({id:'home'})}", 'home', 1200)
    go("()=>{A.tab({id:'inv'})}", 'invoices')
    go("()=>{A.tab({id:'items'})}", 'items')
    go("()=>{A.tab({id:'set'})}", 'settings')
    go("()=>{A.tab({id:'pos'});A.snt&&A.snt()}", 'menu', 900)
    go("()=>{A.snc&&A.snc();snSet&&snSet(false);V.li=false;V.lgm='';render(true)}", 'login', 1200)
    go("()=>{V.li=true;saveUI({look:'dk'});A.tab({id:'pos'});render(true)}", 'night-sales', 1200)
    go("()=>{V.li=true;saveUI({look:''});A.tab({id:'pos'});render(true)}", 'day-sales', 1200)
    pg.evaluate("()=>{saveUI({look:'sf'})}")
with sync_playwright() as p:
    b = p.chromium.launch()
    for pre, kw in [('desk', dict(viewport={'width': 1366, 'height': 860})), ('phone', dict(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True))]:
        ctx = b.new_context(**kw); pg = ctx.new_page()
        pg.on('pageerror', lambda e: print('pageerror', str(e)[:200]))
        pg.route('**/*', lambda r: r.abort() if not r.request.url.startswith('file:') else r.continue_())
        pg.goto(URL); pg.wait_for_timeout(2500); pg.evaluate(LOAD, demo)
        shots(pg, pre); ctx.close()
    b.close()
print('done', sorted(x.name for x in out.iterdir()))
