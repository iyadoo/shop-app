import json,sys
from playwright.sync_api import sync_playwright
src=open('/home/claude/shop-app/dev/tests/screens.py',encoding='utf-8').read(); SETUP=src.split('SETUP = r"""')[1].split('"""')[0]
SNAP=json.load(open('/home/claude/work/data/copy.json',encoding='utf-8'))['data']
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page()
    pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file:') else r.abort())
    pg.goto('file://'+sys.argv[1]); pg.wait_for_timeout(2000); pg.evaluate(SETUP,SNAP)
    t=pg.evaluate("""()=>{const o={};for(const id of ['ui35css','ui35b','ui35c','ui35d','ui35e','ui35f']){const s=document.getElementById(id);const sel=[];const w=(l)=>{for(const r of l){if(r.type==4){sel.push(['@',r.conditionText,r.cssRules.length]);w(r.cssRules)}else sel.push([r.type,r.selectorText||''])}};w(s.sheet.cssRules);o[id]={text:s.textContent,rules:sel}}return o}""")
    json.dump(t,open('texts.json','w'),ensure_ascii=False); b.close()
