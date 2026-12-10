import json,re,sys
sys.path.insert(0,'/home/claude/work')
from engine import subjects_in
D='/home/claude/data/'
DB=json.load(open(D+'db_partial.json'))
L=open(D+'af25.txt').read().split('\n')
G7={'5**':7,'5*':6,'5':5,'4':4,'3':3,'2':2,'1':1}
def gv(t):
  t=t.strip()
  if t in G7: return G7[t]
  try: return float(t)
  except: return None
def add(uni,code,title,f,med,lq,uq=None,year=2025,calc='exact',note='',extra=None):
  d=dict(uni=uni,code=code,title=re.sub(r'\s+',' ',title).strip(),f=f,med=med,lq=lq,uq=uq,year=year,calc=calc,note=note)
  if extra: d.update(extra)
  DB.append(d)
# ---- Lingnan: lines 968..1145
seg=L[967:1145]
recs=[];cur=None;pend=[]
for i,l in enumerate(seg):
  m=re.search(r'Median\s+([\d.]+)\s+(.*)$',l)
  q=re.search(r'Lower\s+([\d.]+)\s+(.*)$',l) or re.search(r'^\s*([\d.]{2,})\s+((?:[\d.]+\s+){3,}[\d.]+)\s*$',l)
  c=re.search(r'(JS7\d{3})',l)
  if m: cur={'med':float(m.group(1)),'mg':[gv(x) for x in m.group(2).split()],'code':None,'t':[]};recs.append(cur)
  if c and cur: cur['code']=c.group(1)
  if cur and not cur.get('lq'):
    q2=None if m else re.search(r'(\d{2}(?:\.\d+)?)\s+((?:[\d.]+\s+){4}[\d.]+)\s*$',l)
    if q2 and not m: cur['lq']=float(q2.group(1)); cur['lg']=[gv(x) for x in q2.group(2).split()]
  tl=re.sub(r'(Median|Lower|Quartile|JS7\d{3})','',l)
  tl=re.sub(r'\s[\d.]+(?=\s|$)','',tl).strip()
  if cur and tl and not re.search(r'FACULTY|Lingnan|JUPAS|Percentile|PROGRAMME|Score|Elective|NOTES|^\d\.|Weighted',tl): cur['t'].append(tl)
n=0
for R in recs:
  if not R['code'] or 'lq' not in R: print('LN skip',R.get('code'),R.get('med')); continue
  pm=sum(x for x in R['mg'] if x); pl=sum(x for x in R['lg'] if x)
  title=' '.join(R['t']); title=re.sub(r'^.*?(Bachelor)',r'\1',title)
  add('LingU',R['code'],title,{'scale':'7','n':5},pm,pl,calc='profile',
      note=f'官方加權分：中位數 {R["med"]} / LQ {R["lq"]}（加權方法未公開於此表，以收生學生科目等級比較）',extra={'wmed':R['med'],'wlq':R['lq']})
  n+=1
print('LingU',n)
# ---- HKBU
s=[i for i,l in enumerate(L) if 'Hong Kong Baptist University – 2025' in l][0]
e=[i for i,l in enumerate(L) if 'Lingnan University – 2025' in l][0]
seg=L[s:e]; cur=None; recs=[]
for l in seg:
  c=re.match(r'^\s*(JS2\d{3})\s+(.*)$',l)
  if c: cur={'code':c.group(1),'title':c.group(2).strip(),'cont':True};recs.append(cur);continue
  if cur and cur.get('cont') and l.strip() and not l.strip().startswith('Score'): cur['title']+=' '+l.strip(); continue
  if cur and l.strip().startswith('Score'): cur['cont']=False; cur['formula']=l.strip()
  m=re.search(r'Median\s+(.*)$',l)
  if m and cur: cur['mg']=[gv(x) for x in m.group(1).replace('Attained','').split()]
  m=re.match(r'^\s*(\d{2}\.\d{2})\s*$',l)
  if m and cur: cur['mean']=float(m.group(1))
  m=re.search(r'Lower Quartile\s+(.*)$',l)
  if m and cur: cur['lg']=[gv(x) for x in m.group(1).replace('Attained','').split()]
def best5(g): g=sorted([x for x in g if x],reverse=True); return sum(g[:5])
n=0
for R in recs:
  if 'mg' not in R or 'lg' not in R: print('BU skip',R['code']);continue
  add('HKBU',R['code'],R['title'],{'scale':'7','n':5},best5(R['mg']),best5(R['lg']),calc='profile',
      note=f'官方平均加權分 {R.get("mean","?")}（以收生中位數/LQ 學生嘅最佳五科等級比較，未計加權）',extra={'wmean':R.get('mean')})
  n+=1
print('HKBU',n)
json.dump(DB,open(D+'db_partial2.json','w'),ensure_ascii=False)
