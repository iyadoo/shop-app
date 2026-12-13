import json
def parse(css):
    """returns list of nodes: ('rule', text) | ('at', prelude, [children], text_open, text_close) | ('atstmt', text). Keeps original text."""
    i=0;n=len(css)
    def skip_ws(i):
        while i<n:
            if css[i].isspace(): i+=1
            elif css.startswith('/*',i): i=css.index('*/',i)+2
            else: break
        return i
    def read_until(i,chars):
        depth=0;q=None
        while i<n:
            c=css[i]
            if q:
                if c=='\\': i+=2;continue
                if c==q: q=None
            elif c in '"\'': q=c
            elif css.startswith('/*',i): i=css.index('*/',i)+2;continue
            elif c in '([': depth+=1
            elif c in ')]': depth-=1
            elif depth==0 and c in chars: return i
            i+=1
        return i
    def block(i):
        nodes=[]
        while True:
            i=skip_ws(i)
            if i>=n or css[i]=='}': return nodes,i
            st=i
            j=read_until(i,'{;')
            if j<n and css[j]==';': nodes.append(('atstmt',css[st:j+1]));i=j+1;continue
            pre=css[st:j].strip()
            if pre.startswith('@media') or pre.startswith('@supports') or pre.startswith('@layer') or pre.startswith('@container'):
                kids,k=block(j+1); nodes.append(('at',pre,kids)); i=k+1
            else:
                # rule or @keyframes/@font-face: read matching brace
                d=0;k=j
                while k<n:
                    c=css[k]
                    if c in '"\'':
                        q=c;k+=1
                        while css[k]!=q: k+= 2 if css[k]=='\\' else 1
                    elif css.startswith('/*',k): k=css.index('*/',k)+1
                    elif c=='{': d+=1
                    elif c=='}':
                        d-=1
                        if d==0: break
                    k+=1
                nodes.append(('rule' if not pre.startswith('@') else 'atblock',css[st:k+1])); i=k+1
    nodes,_=block(0); return nodes
def flat(nodes,out,pref=''):
    for nd in nodes:
        if nd[0]=='at': out.append(('@',nd[1])); flat(nd[2],out)
        else: out.append((nd[0],nd[1]))
    return out
if __name__=='__main__':
    T=json.load(open('texts.json'))
    for id,v in T.items():
        f=flat(parse(v['text']),[])
        print(id,len(f),len(v['rules']))
