import json,re,glob
R=json.load(open('rules.json'))
src=''
for f in glob.glob('/home/claude/shop-app/js-*.js')+['/home/claude/shop-app/sales.html']:
    if 'js-13-theme' in f: continue
    src+=open(f,encoding='utf-8').read()
th=open('/home/claude/shop-app/js-13-theme.js',encoding='utf-8').read()
A={}
for st,rules in R.items():
    for k,o in rules.items():
        a=A.setdefault(k,{'s':o.get('s'),'t':o.get('t'),'m':0,'ch':0,'dyn':o.get('dyn'),'bad':0,'act':0})
        if o.get('bad'):a['bad']=1
        if not o.get('inact'): a['act']+=1
        a['m']+=o.get('m',0); a['ch']|=o.get('ch',0)
OKPS=re.compile(r'::?(before|after)\b')
def keep_reason(a):
    s=a['s']
    if a['t']=='other' or s is None: return 'other'
    if a['dyn']: return 'dyn'
    if a['bad']: return 'bad'
    if re.search(r'::?(placeholder|selection|-webkit-|marker|first-|backdrop|view-transition)',s): return 'pseudo'
    if a['ch']: return 'used'
    if a['m']>0: return None   # matched, never changed → overridden
    if a['act']==0: return 'inactive-media'
    # never matched: tokens present in code?
    toks=re.findall(r'[.#]([A-Za-z_][\w-]*)',s)
    if not toks: return 'nomatch-generic'
    if all(t in src or t in re.sub(r'\.'+re.escape(t)+r'\b','',th) for t in toks): return 'nomatch-present'
    return None
cnt={}
rm=[]
for k,a in A.items():
    r=keep_reason(a); cnt[r]=cnt.get(r,0)+1
    if r is None: rm.append(k)
print(cnt, len(A))
json.dump(rm,open('remove.json','w'))
for k in rm[:15]: print(k, A[k]['s'][:90], A[k]['m'])
