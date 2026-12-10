import json,re,sys,pdfplumber
sys.path.insert(0,'/home/claude/work')
from engine import subjects_in,score,SCI
D='/home/claude/data/'
T=json.load(open(D+'af25_tables.json'))
DB=[]
def num(s):
  try: return float(str(s).strip())
  except: return None
def add(uni,code,title,f,med,lq,uq=None,year=2025,calc='exact',note='',profile=None):
  DB.append(dict(uni=uni,code=code,title=re.sub(r'\s+',' ',title).strip(),f=f,med=med,lq=lq,uq=uq,year=year,calc=calc,note=note,profile=profile))

def xparse(text,f):
  """parse '(x N)' bullet style weights into f"""
  text=text.replace('Specified ApL subject(s)','').replace('Specified ApL subjects','')
  for seg in re.split(r'•',text):
    for m in re.finditer(r'([^()]*?)\(x\s*([\d.]+)\)',seg):
      body=m.group(1); w=float(m.group(2))
      subs=subjects_in(body)
      if not subs: continue
      low=body.lower()
      if 'best two' in low: f.setdefault('g',[]).append([subs,w,2])
      elif 'best one' in low or (' or ' in low and len(subs)>1): f.setdefault('g',[]).append([subs,w,1])
      else:
        for s in subs: f.setdefault('w',{})[s]=w
  return f
def must_parse(text,f):
  m=re.search(r'\(i\.e\.\s*([^)]*)\)',text)
  if not m: return f
  for part in m.group(1).split('+'):
    p=part.strip()
    if p.lower().startswith('best') and 'of' not in p.lower(): continue
    subs=subjects_in(p)
    if subs: f.setdefault('must',[]).append(subs)
  return f

# ---------------- CityU ----------------
cr=json.load(open(D+'cityu_raw.json'))
for R in cr:
  f={'scale':'85','n':5}
  t=R['f']
  m=re.search(r'Best (\d) subjects',t)
  if m: f['n']=int(m.group(1))
  if '3 core + 2 elective' in t: f['must']=[['CHI'],['ENG'],['MATH']]
  inc=re.search(r'\(include ([^)]*)\)',t)
  if inc:
    s=inc.group(1)
    if 'one subject from' in s:
      f.setdefault('must',[]).append(SCI); s=s.split('one subject from')[0]
    for k in subjects_in(s): f.setdefault('must',[]).append([k])
  if 'only one subject' in t: f['xm']=1
  w=R['w'].strip()
  if w and w!='1':
    for m in re.finditer(r'(\d+(?:\.\d+)?):\s*(.*?)(?=\s\d+(?:\.\d+)?:|$)',w):
      wv=float(m.group(1)); body=m.group(2)
      if wv==1: continue
      for part in re.split(r'(?<=Elective)',body):
        subs=subjects_in(part)
        if not subs: continue
        if 'Elective' in part: f.setdefault('g',[]).append([subs,wv,1])
        else:
          for s in subs: f.setdefault('w',{})[s]=max(wv,f.get('w',{}).get(s,0))
  med=num(R['med']); lq=num(R['lq'])
  if med is None: continue
  add('CityU',R['code'],R['title'],f,med,lq)

# ---------------- HKU (manual) ----------------
W1={'CHI':1.5}; W2=dict.fromkeys(['BIO','CHEM','PHY','ECON','ICT','M1M2'],1.5)
W4=dict.fromkeys(['BIO','CHEM','PHY','M1M2'],1.5); W7=dict.fromkeys(['BIO','CHEM','PHY','ICT'],1.5)
W9=dict.fromkeys(['BIO','CHEM','PHY','CSCI','ISCI','DAT','TL','ICT','M1M2'],2)
hku_f={
 'B5':{'n':5},'B6':{'n':6},
 '2E4':{'n':5,'must':[['ENG']],'w':{'ENG':2}},
 '2E4W1':{'n':5,'must':[['ENG']],'w':{'ENG':2,'CHI':1.5}},
 '6298':{'n':5,'must':[['ENG'],['MATH']],'w':{'ENG':2,'MATH':1.5},'g':[[list(W2),1.5,2]]},
 'BUS3':{'n':5,'must':[['ENG'],['MATH']],'w':{'ENG':1.5,'MATH':1.5},'x':[[1,0.2,0]]},
 'BUS4':{'n':6,'must':[['ENG'],['MATH']],'w':{'ENG':1.5,'MATH':1.5},'x':[[1,0.2,0]]},
 '6884':{'n':6,'must':[['ENG'],['MATH'],['M1M2']],'w':{'ENG':1.5,'MATH':1.25,'M1M2':1.25},'x':[[1,0.2,0]]},
 '6107':{'n':6,'must':[['BIO','CHEM']],'g':[[['BIO','CHEM'],1.3,1]]},
 '1.5E4':{'n':5,'must':[['ENG']],'w':{'ENG':1.5}},
 '1.5C4':{'n':5,'must':[['CHI']],'w':{'CHI':1.5}},
 '6119':{'n':5,'must':[['ENG'],['MATH'],SCI],'w':dict(W4,MATH=1.5)},
 'EM3':{'n':5,'must':[['ENG'],['MATH']]},
 'E5':{'n':6,'must':[['ENG']]},
 'B5h':{'n':5,'x':[[1,0.5,0]]},
 '6688':{'n':5,'must':[['ENG'],['MATH'],{'s':['BIO','CHEM','PHY','M1M2'],'k':2}],'w':dict.fromkeys(['BIO','CHEM','PHY','M1M2'],1.2)},
 '6858':{'n':6,'must':[['ENG'],['MATH','M1M2'],SCI],'w':{'ENG':2},'g':[[['MATH','M1M2'],2,1],[SCI,2,1]]},
 '6901':{'n':5,'must':[['ENG'],['MATH'],SCI],'w':dict(W4,MATH=1.5)},
 '6224':{'n':5,'must':[['ENG'],['MATH'],['M1M2']],'w':dict(W7,ENG=2,MATH=2,M1M2=2)},
 '6729':{'n':5,'must':[['ENG'],['MATH'],['M1M2']],'w':{'ENG':1.2,'MATH':1.2,'M1M2':1.2}},
 '6779':{'n':5,'must':[['MATH']],'w':{'MATH':1.5}},
 '6999':{'n':5,'must':[['ENG'],['MATH']],'w':{'MATH':1.5},'g':[[list(W2),1.5,2]]},
 '6602':{'n':6,'must':[['ENG'],['MATH']],'w':{'ENG':2,'MATH':2},'g':[[list(W9),2,4]],'_o':1.5},
}
def hku_key(code,txt):
  if code in hku_f: return code
  t=txt
  if t.startswith('Best 5 Subjects a + 0.5'): return 'B5h'
  if t.startswith('Best 5'): return 'B5'
  if t.startswith('Best 6'): return 'B6'
  if '2 x Eng + Best 4' in t: return '2E4W1' if 'Weighting 1' in t else '2E4'
  if 'Best 3 Subjects + 0.2' in t: return 'BUS3'
  if 'Best 4 Subjects + 0.2' in t: return 'BUS4'
  if t.startswith('1.5 x Eng + Best 4'): return '1.5E4'
  if t.startswith('1.5 x Chin'): return '1.5C4'
  if t.startswith('Eng + Math + Best 3'): return 'EM3'
  if t.startswith('Eng + Best 5'): return 'E5'
  return None
for p in T[36:40]:
  for t in p['tables']:
    for r in t:
      if len(r)>=6 and re.match(r'^\d{4}$',r[0] or ''):
        k=hku_key(r[0],r[2])
        uq,med,lq=num(r[3]),num(r[4]),num(r[5])
        if med is None or k is None:
          print('HKU skip',r[0],r[2],r[3:]); continue
        f=dict(hku_f[k]); f['scale']='85'
        if r[0]=='6602':  # other subjects x1.5 inside best4
          f={'n':6,'must':[['ENG'],['MATH']],'w':dict(dict.fromkeys(['CHI','ECON','BAFS','GEOG','HIST','CHIST','CLIT','ELIT','VA','MUS','PE','THS','HMSC','ERS'],1.5),ENG=2,MATH=2,**W9),'scale':'85'}
        add('HKU','JS'+r[0],r[1],f,med,lq,uq)

# ---------------- CUHK (2027 formula, 2025 scores) ----------------
cw=json.load(open(D+'cuhk27_w.json')); cs=json.load(open(D+'cuhk25_scores.json'))
craw={R['code']:R for R in json.load(open(D+'cuhk27_raw.json'))}
for code,v in cw.items():
  if code not in cs or cs[code]['med'] is None: continue
  f={'scale':'85','n':6 if '6' in v['n'] else 5}
  xparse(v['w'],f); must_parse(v['w'],f)
  if 'A maximum of 3' in v['w']: f['cap']=3
  if code in ('JS4501','JS4502'):
    f={'scale':'7','n':6,'must':[['CHI'],['ENG'],['MATH'],['BIO','CHEM']],'nom':['M1M2']}
  if code=='JS4361': f['must']=[['MATH'],['M1M2']]
  title=craw.get(code,{}).get('title','')
  title=re.sub(r'[†#@]|Note \d|Programme Core.*','',title)
  add('CUHK',code,title,f,cs[code]['med'],cs[code]['lq'],cs[code]['uq'],note='2027 計分方法 + 2025 收生分數')

# ---------------- EdUHK ----------------
for p in T[22:26]:
  for t in p['tables']:
    for r in t:
      if r and re.match(r'^JS8\d{3}$',r[0] or ''):
        f={'scale':'7','n':5}
        xparse(r[2],f)
        lq,med=num(r[4]),num(r[5])
        if med is None: continue
        add('EdUHK',r[0],r[1],f,med,lq)

# ---------------- HKMU (2026 scores) ----------------
pdf=pdfplumber.open(D+'Scores_JUPAS.pdf'); cur=None
for i in range(1,len(pdf.pages)):
  for t in pdf.pages[i].extract_tables():
    for r in t:
      r=[(c or '').replace('\n',' ').strip() for c in r]
      m=re.match(r'^(JS[A-Z0-9]{4})(\^?)$',r[0]) if r else None
      if m:
        nums=[num(c) for c in r[1:] if num(c) is not None]
        title=' '.join(c for c in r[1:4] if c and num(c) is None and '(x' not in c and c!='-')
        wt=' '.join(c for c in r if '(x' in c)
        cur={'code':m.group(1),'sssdp_flex':bool(m.group(2)),'title':title,'nums':nums,'w':wt}
        DB.append(cur)
      elif cur and r and not r[0]:
        tc=' '.join(c for c in r[1:5] if c and num(c) is None and '(x' not in c)
        if tc and 'heavier' not in tc and 'programmes' not in tc: cur['title']+=' '+tc
        cur['w']+=' '+' '.join(c for c in r if '(x' in c)
# convert hkmu raw
tmp=[];
for R in list(DB):
  if 'nums' in R:
    DB.remove(R)
    if len(R['nums'])<2: print('HKMU skip',R['code']); continue
    f={'scale':'7','n':5}; xparse(R['w'],f)
    tmp.append(R)
    add('HKMU',R['code'],R['title'],f,R['nums'][0],R['nums'][1],year=2026,note='彈性收生：中/英 Level 2 + 另一科 5* 可獲考慮（須 Band A + 面試）' if R['sssdp_flex'] else '')
json.dump(DB,open(D+'db_partial.json','w'),ensure_ascii=False)
from collections import Counter
print(Counter(d['uni'] for d in DB))
