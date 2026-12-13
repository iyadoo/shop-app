import json
from parse import parse
T=json.load(open('texts.json')); RM=set(json.load(open('remove.json')))
out={}; removed=0
for id,v in T.items():
    nodes=parse(v['text'])
    def emit(nodes,key,ind):
        global removed
        lines=[]
        for i,nd in enumerate(nodes):
            k=key+'/'+str(i)
            if nd[0]=='at':
                k2=k+'@'+nd[1][len('@media'):].strip() if nd[1].startswith('@media') else k
                # key in rules.json uses conditionText; match by prefix k+'@'
                kids=emit(nd[2],[x for x in [k] ][0]+'@*',ind+1)
                if kids: lines.append(nd[1]+'{'); lines+=kids; lines.append('}')
            else:
                if any(r==k or r.startswith(k+'@') and False for r in RM): pass
                if k in RMN: removed+=1; continue
                lines.append(' '.join(x.strip() for x in nd[1].split('\n')) if nd[0]=='rule' else nd[1])
        return lines
    # normalise remove keys: replace "@condition" segments with "@*"
    import re
    RMN={re.sub(r'@[^/]*','@*',r) for r in RM if r.startswith(id+'/')}
    out[id]='\n'.join(emit(nodes,id,0))
json.dump(out,open('newcss.json','w'),ensure_ascii=False)
print('removed',removed,'of',len(RM),{k:(len(T[k]['text']),len(v)) for k,v in out.items()})
