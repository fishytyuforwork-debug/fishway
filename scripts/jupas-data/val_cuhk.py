import json,re,sys
sys.path.insert(0,'/home/claude/work')
from engine import score
DB={d['code']:d for d in json.load(open('/home/claude/data/programmes_raw.json')) if d['uni']=='CUHK'}
L=open('/home/claude/data/cuhk.txt').read().split('\n')
ok=bad=0
for l in L:
  m=re.search(r'(JS\d{4}).*?\bM ((?:(?:5\*\*|5\*|\d|A)\s+)+)(\d+(?:\.\d+)?)',l)
  if not m or m.group(1) not in DB: continue
  d=DB[m.group(1)]; f=d['f']
  toks=m.group(2).split()
  if len(toks)<4 or toks[3]!='A': continue
  # only check if weights/groups/must touch only core subjects
  keys=set(f.get('w',{}))|{s for g in f.get('g',[]) for s in g[0]}|{s for mm in f.get('must',[]) for s in (mm if isinstance(mm,list) else mm['s'])}
  if keys-{'CHI','ENG','MATH'}: continue
  g={'CHI':toks[0],'ENG':toks[1],'MATH':toks[2]}
  for i,e in enumerate(toks[4:]): g['E%d'%i]=e
  sc=score(f,g)[0]; exp=float(m.group(3))
  if abs(sc-exp)<0.01: ok+=1
  else: bad+=1; print('MISMATCH',m.group(1),toks,sc,exp,f)
print('ok',ok,'bad',bad)
