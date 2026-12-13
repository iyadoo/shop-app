# حالات الفحص: (اسم، look، tab، admin، عرض، JS إضافي)
TABS=['home','pos','inv','ivf','items','buy','stock','stk','rep','acc','box','cl','debt','set','ai','lbl','imp','arv']
EXTRA=[
 ('pos-cart','pos',"const ids=Object.keys(D.items).slice(0,3);ids.forEach(i=>A.add&&A.add({id:i}));render(true)"),
 ('pos-ret','pos',"V.ret=true;render(true)"),
 ('buy-new','buy',"A.pnewi();render(true)"),
 ('buy-view','buy',"A.pvi({id:Object.keys(D.purchases)[0]});render(true)"),
 ('rep-sum','rep',"V.rf=dkey(Date.now()-30*864e5);V.rt=dkey(Date.now());render(true)"),
 ('modal','pos',"ask('تجربة',[['a','الاسم','text','']],()=>{})"),
 ('sure','pos',"sure('عنوان','نص','نعم',()=>{})"),
 ('login','pos',"V.unlocked=false;V.li=false;render(true)"),
]
def states():
    out=[]
    for look in ['','dk']:
        for w in [1366,390]:
            for t in TABS: out.append((f'{look or "day"}-{w}-{t}',look,t,w,''))
            for n,t,js in EXTRA: out.append((f'{look or "day"}-{w}-{n}',look,t,w,js))
    return out
