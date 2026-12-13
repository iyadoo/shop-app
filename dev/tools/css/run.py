import json,sys
from playwright.sync_api import sync_playwright
from states import states
src=open('/home/claude/shop-app/dev/tests/screens.py',encoding='utf-8').read(); SETUP=src.split('SETUP = r"""')[1].split('"""')[0]
SNAP=json.load(open('/home/claude/work/data/copy.json',encoding='utf-8'))['data']
MODE,HTML=sys.argv[1],sys.argv[2]; JS=open(''+__import__("os").path.dirname(__file__)+'/probe.js').read()
res={}
with sync_playwright() as p:
    b=p.chromium.launch()
    pg=None
    for name,look,tab,w,js in [s for s in states() if __import__("os").environ.get("ONLY","") in s[0]]:
        if pg is None or pg.viewport_size['width']!=w:
            if pg: pg.close()
            pg=b.new_page(viewport={'width':w,'height':820 if w>500 else 844})
            pg.route('**/*', lambda r: r.abort() if not r.request.url.startswith('file:') else r.continue_())
            pg.goto('file://'+HTML); pg.wait_for_timeout(2000); pg.evaluate(SETUP,SNAP)
            pg.evaluate("()=>{Date.now=(n=>()=>n)(Date.now());}")
            if len(sys.argv)>4 and MODE!='pair': pg.evaluate("o=>{for(const k in o)document.getElementById(k).textContent=o[k]}",json.load(open(sys.argv[4])))
        try:
            pg.evaluate("([l,t])=>{document.querySelectorAll('#m').forEach(m=>m.style.display='none');saveUI({look:l});V.li=true;V.admOk=true;V.unlocked=true;V.ret=false;V.pn=false;V.pv=null;A.tab({id:t});render(true);const k=document.getElementById('bkbar');if(k)k.remove()}",[look,tab])
            if js: pg.evaluate("()=>{"+js+"}")
            pg.wait_for_timeout(900)
            if MODE=='pair':
                NEWC=json.load(open(sys.argv[4])); OLD=pg.evaluate("o=>{const r={};for(const k in o)r[k]=document.getElementById(k).textContent;return r}",NEWC)
                pg.wait_for_timeout(600); a=pg.evaluate(JS,'snap'); a2=None
                pg.wait_for_timeout(300); a2=pg.evaluate(JS,'snap')
                pg.evaluate("o=>{for(const k in o)document.getElementById(k).textContent=o[k]}",NEWC); pg.wait_for_timeout(900)
                b_=pg.evaluate(JS,'snap')
                pg.evaluate("o=>{for(const k in o)document.getElementById(k).textContent=o[k]}",OLD); pg.wait_for_timeout(300)
                noise={k for k in a if a.get(k)!=a2.get(k)}
                res[name]={'diff':[k for k in set(a)|set(b_) if a.get(k)!=b_.get(k) and k not in noise],'noise':len(noise)}
            else: res[name]=pg.evaluate(JS,MODE)
        except Exception as x:
            res[name]={'err':str(x)[:200]}
    b.close()
json.dump(res,open(sys.argv[3],'w'),ensure_ascii=False)
print(len(res),'states',sum(1 for v in res.values() if 'err' in v),'errors')
