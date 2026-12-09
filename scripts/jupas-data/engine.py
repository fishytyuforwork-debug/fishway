import itertools,re
SCALES={'85':{'5**':8.5,'5*':7,'5':5.5,'4':4,'3':3,'2':2,'1':1},
        '7':{'5**':7,'5*':6,'5':5,'4':4,'3':3,'2':2,'1':1}}
CORE={'CHI','ENG','MATH'}
SUBJ=[('mathematics extended part (module 1 or 2)','M1M2'),('mathematics extended part','M1M2'),('maths ext','M1M2'),
 ('m1 or m2','M1M2'),('m1 / m2','M1M2'),('m1/m2','M1M2'),('m1','M1M2'),('m2','M1M2'),
 ('literature in english','ELIT'),('english literature','ELIT'),('chinese literature','CLIT'),('chinese history','CHIST'),
 ('chinese language','CHI'),('chi lang','CHI'),('chinese','CHI'),('chin','CHI'),('chi','CHI'),
 ('english language','ENG'),('eng lang','ENG'),('english','ENG'),('eng','ENG'),
 ('mathematics','MATH'),('maths','MATH'),('math','MATH'),
 ('combined science','CSCI'),('integrated science','ISCI'),('biology','BIO'),('chemistry','CHEM'),('physics','PHY'),
 ('bio','BIO'),('chem','CHEM'),('phy','PHY'),
 ('economics','ECON'),('econ','ECON'),('business, accounting and financial studies','BAFS'),('bafs','BAFS'),
 ('information and communication technology','ICT'),('ict','ICT'),('design and applied technology','DAT'),('dat','DAT'),
 ('geography','GEOG'),('history','HIST'),('visual arts','VA'),('music','MUS'),('physical education','PE'),
 ('tourism and hospitality studies','THS'),('technology and living','TL'),('tech and living','TL'),
 ('health management and social care','HMSC'),('ethics and religious studies','ERS')]
SCI=['BIO','CHEM','PHY']
def subjects_in(text):
  t=' '+text.lower().replace('–','-')+' '
  found=[]
  for name,key in SUBJ:
    pat=r'(?<![a-z])'+re.escape(name)+r'(?![a-z])'
    if re.search(pat,t):
      t=re.sub(pat,' ',t)
      if key not in found: found.append(key)
  return found

def wt(f,s):
  return f.get('w',{}).get(s,1)

def score(f,grades):
  """grades: dict subj->level string. returns (score, chosen list) or (None,reason)"""
  sc=SCALES[f.get('scale','85')]
  pts={s:sc[g] for s,g in grades.items() if g in sc}
  subs=list(pts)
  n=f.get('n',5)
  best=(None,None)
  k=min(n,len(subs))
  for combo in itertools.combinations(subs,k):
    cs=set(combo)
    if f.get('xm') and 'MATH' in cs and 'M1M2' in cs: continue
    ok=True
    for m in f.get('must',[]):
      alts=m['s'] if isinstance(m,dict) else m
      cnt=m.get('k',1) if isinstance(m,dict) else 1
      if len(cs & set(alts))<cnt: ok=False;break
    if not ok: continue
    w={s:wt(f,s) for s in cs}
    # groups: assign group weight to best members (by pts) up to max, if higher than current
    for gs,gw,gmax in f.get('g',[]):
      mem=sorted([s for s in cs if s in gs],key=lambda s:-pts[s])
      used=0
      for s in mem:
        if used>=gmax: break
        if gw>w[s]: w[s]=gw; used+=1
    # cap: only top K weighted electives keep weight (HKUST)
    if f.get('cap') is not None:
      el=sorted([s for s in cs if s not in CORE and w[s]!=1],key=lambda s:-pts[s]*w[s])
      for s in el[f['cap']:]: w[s]=1
    total=sum(pts[s]*w[s] for s in cs)
    rest=sorted([s for s in subs if s not in cs and not (f.get('xm') and ((s=='MATH' and 'M1M2' in cs) or (s=='M1M2' and 'MATH' in cs)))],key=lambda s:-pts[s])
    for xk,xw,xmin in f.get('x',[]):
      for s in rest[:xk]:
        if pts[s]>=xmin: total+=pts[s]*xw
      rest=rest[xk:]
    if f.get('bonus')=='ust' and rest:
      ha=8.5*f['ha_w']
      pct={8.5:.05,7:.0412,5.5:.0324,4:.0235,3:.0176}.get(pts[rest[0]],0)
      total+=pct*ha
    if best[0] is None or total>best[0]: best=(round(total,3),sorted(cs))
  return best
