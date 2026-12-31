# Heuristic checks for the HLPC of this project. Advice, not proof: HLPC has no parser and no formal grammar.
import re, sys, collections
OK=set('''MODULE DEFINE TYPE EXTERNAL LIFETIME PER CONST STATE LET SET DERIVE COMPUTE READ ACTION SYNC ASYNC EVENT STREAM EMIT WHEN CHANGES BECOMES START AWAIT CANCEL FINISHES FINALLY ATOMIC IF OTHERWISE MATCH WHILE UNTIL FOR EACH STOP CONTINUE RETURN RETURNS BEFORE AFTER EVERY REQUIRE GUARANTEE INVARIANT FORBID VIBE ASSUME PREFER UNSPECIFIED UNRESOLVED NOT GUARANTEED CONSEQUENCE OPTIMIZE AND OR ANY ALL OF NONE FIRST WHERE AS TAKES USING CARRIES SENDS RECEIVES BINDS WITH FROM TO ON ONLY UNLESS OPEN WITHIN OVER HLPC'''.split())
files=sys.argv[1:]; bad=[]; decl=collections.defaultdict(list); kind={}; arche={}; texts={}
def say(f,n,t): bad.append(f'{f.split("/")[-1]}:{n}: {t}')
for f in files:
    raw=open(f).read().split('\n'); vibe=None; out=[]
    for n,l in enumerate(raw,1):
        ind=len(l)-len(l.lstrip()); s=l.strip()
        if vibe is not None and s and ind<=vibe: vibe=None
        if s.startswith('VIBE'): vibe=ind; out.append((n,ind,'VIBE')); continue
        if vibe is not None or not s: continue
        if l.rstrip()!=l: say(f,n,'space at the end')
        if '\t' in l: say(f,n,'tab')
        if len(l)>120: say(f,n,'longer than 120')
        code=re.sub(r'\s*#.*$','',re.sub(r'"[^"]*"','""',l)) if not s.startswith('#') else ''
        if not code.strip(): continue
        out.append((n,ind,code.rstrip()))
    texts[f]=out
for f,out in texts.items():
    for k,(n,ind,c) in enumerate(out):
        s=c.strip()
        m=re.match(r'(?:SYNC |ASYNC )?(COMPUTE|READ|ACTION) ([\w-]+)',s)
        if m: decl[m[2]].append((f,n)); kind[m[2]]=(m[1],s.split()[0])
        m=re.match(r'(?:OPEN )?(TYPE|CONST|STATE|EVENT|DERIVE|MODULE) ([\w-]+)',s)
        if m and ind==0: decl[m[2]].append((f,n)); kind.setdefault(m[2],(m[1],''))
        m=re.match(r'DEFINE (\w+) AS',s)
        if m: arche[m[1]]=(f,n)
        for w in re.findall(r'\b[A-Z]{2,}\b',c):
            if w not in OK: say(f,n,f'unknown capitals {w}')
        for a,b in (('(',')'),('[',']'),('{','}')): pass
for name,l in decl.items():
    if len(l)>1 and kind[name][0]!='STATE': say(l[1][0],l[1][1],f'{name} is declared twice')
for f,out in texts.items():
    op=None; opind=0; depth=0
    for k,(n,ind,c) in enumerate(out):
        s=c.strip(); m=re.match(r'(SYNC|ASYNC) (COMPUTE|READ|ACTION) ([\w-]+)',s)
        if ind==0: op=None
        if m: op=(m[1],m[2],m[3]); continue
        m=re.match(r'([A-Z][a-z]\w+) ([\w-]+)$',s)
        if ind==0 and m and m[1] not in arche and m[1]!='Scenario': say(f,n,f'{m[1]} has no DEFINE')
        if ind==0 and m and m[1] in arche: decl[m[2]].append((f,n)); kind[m[2]]=('ENTRY',m[1])
        for call in re.findall(r'(?<![\w.-])([a-z][\w-]*)\(',c):
            if call not in decl: say(f,n,f'call of unknown {call}()')
            elif op and op[1]=='COMPUTE' and kind[call][0]=='ACTION': say(f,n,f'{op[2]} is a COMPUTE and calls the action {call}')
            elif kind[call]==('ACTION','ASYNC') and not re.search(r'(AWAIT|START) '+re.escape(call),c): say(f,n,f'{call} is asynchronous: START or AWAIT?')
        for q in re.findall(r'START ([\w-]+)\(',c):
            if kind.get(q,('',''))[1]=='SYNC': say(f,n,f'START of {q}, which is SYNC')
        if op and op[1]=='COMPUTE' and re.search(r'\b(EMIT|AWAIT|START)\b',s): say(f,n,f'effect inside COMPUTE {op[2]}')
        if op and op[0]=='SYNC' and re.search(r'\bAWAIT\b',s): say(f,n,f'AWAIT inside SYNC {op[2]}')
        depth+=c.count('(')-c.count(')')
        if ind==0 and not s.startswith((')','OR')) and depth and re.match(r'(SYNC|ASYNC|TYPE|CONST|GUARANTEE)',s) and c.count('(')==0: say(f,n,'bracket still open'); depth=0
    if depth: say(f,0,f'brackets do not balance ({depth})')
# archetype fields
for f,out in texts.items():
    fields={}; cur=None
    for n,ind,c in out:
        s=c.strip(); m=re.match(r'DEFINE (\w+) AS',s)
        if ind==0: cur=None
        if m: cur=('def',m[1]); fields[m[1]]=[]; continue
        if cur and cur[0]=='def' and s.startswith('CONST'): fields[cur[1]].append(s.split()[1])
    cur=None; have=[]
    def close():
        if cur and set(fields[cur[0]])-set(have): say(f,cur[2],f'{cur[0]} {cur[1]} lacks {set(fields[cur[0]])-set(have)}')
    for n,ind,c in out:
        s=c.strip()
        if ind==0:
            close(); cur=None; m=re.match(r'([A-Z]\w+) ([\w-]+)$',s)
            if m and m[1] in fields: cur=(m[1],m[2],n); have=[]
        elif cur and ind==4 and '=' in s: have.append(s.split()[0]); 
    close()
skills={k for k,v in kind.items() if v==('ENTRY','Skill')}
for f,out in texts.items():
    for n,ind,c in out:
        m=re.match(r'skills = \((.*)\)',c.strip())
        if m:
            for q in m[1].split(', '):
                if q not in skills: say(f,n,f'unknown skill {q}')
print(*bad,sep='\n'); print(len(bad),'remarks,',sum(len(o) for o in texts.values()),'lines,',len(decl),'names')
