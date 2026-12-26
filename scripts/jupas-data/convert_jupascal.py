import json,re,sys,collections,os
"""JUPASCal Unified Data → client/src/data/programmes.json
用法：python3 convert_jupascal.py <jupascal_unified.json> <out programmes.json> <cuhk_weights.json> [scores_overrides.json] [cityu_2027.json] [programme_changes.json]
interview_translations.json 要放喺 jupascal_unified.json 同一個資料夾。平時唔使直接行：用 update_all.py。
"""
SRC=sys.argv[1]; OUT=sys.argv[2]; CU27=sys.argv[3]
d=json.load(open(SRC))
NAME=[('combined science','CSCI'),('integrated science','ISCI'),('mathematics extended','M1M2'),('module 1','M1M2'),('module 2','M1M2'),
 ('mathematics','MATH'),('chinese history','CHIST'),('chinese literature','CLIT'),('chinese language','CHI'),('english language','ENG'),
 ('literature in english','ELIT'),('biology','BIO'),('chemistry','CHEM'),('physics','PHY'),('economics','ECON'),
 ('business, accounting','BAFS'),('information and communication','ICT'),('design and applied','DAT'),('geography','GEOG'),
 ('history','HIST'),('visual arts','VA'),('music','MUS'),('physical education','PE'),('tourism and hospitality','THS'),
 ('technology and living','TL'),('health management','HMSC'),('ethics and religious','ERS')]
CATA={k for _,k in NAME}
def key(n):
  l=n.lower()
  if l.startswith('mathematics extended') or 'module 1' in l or 'module 2' in l or l.startswith('m1 (') or l.startswith('m2 ('): return 'M1M2'
  for nm,k in NAME:
    if l.startswith(nm) or l==nm: return k
  return None
def wmap(w):
  out={}
  for n,v in (w or {}).items():
    k=key(n)
    if k and v and float(v)!=1: out[k]=max(float(v),out.get(k,0))
  return out
FIELDS={
 'health':['nurs','medic','pharm','health','physio','occupational','radiograph','optometr','dental','dentist','speech','nutrition','laboratory','veterinary','biomedical','rehabilitat'],
 'eng':['engineer','architect','survey','construct','building','aviation','manufactur','robot','materials','energy','smart cit','logistics','testing','inspection'],
 'biz':['business','bba','accoun','financ','econom','marketing','management','insurance','actuar','risk','supply chain','real estate','commerce','banking'],
 'law':['law','legal','crime'],
 'edu':['education','bed ','bed(','teaching','early childhood'],
 'creative':['design','music','film','animation','creative','fashion','visual art','game','fine art','theatre','acting','screen','arts and technology','digital arts'],
 'social':['social work','social science','psycholog','sociology','counsel','ageing','policy','government','public admin','global studies','urban','international relations','public affairs','social'],
 'it':['computer','computing','data','artificial intelligence',' ai ','cyber','information','fintech','financial technology'],
 'media':['journalism','communication','media','advertising','public relations'],
 'science':['biology','chemistry','physics','mathematic','statistic','biotech','earth','environment'],
 'tourism':['hotel','tourism','hospitality','event','aviation services'],
 'lang':['chinese','english','language','linguistic','translation','history','philosophy','literature','humanities','religio','japanese','anthropology','cultur','theology','diplomacy','china studies'],
 'sport':['sport','physical education','exercise','coaching','recreation','kinesiology','human movement'],
}
def fields(t):
  l=' '+t.lower()+' '
  out=[k for k,ws in FIELDS.items() if any(w in l for w in ws)]
  if not out and 'science' in l: out=['science']
  if not out and ' arts' in l: out=['lang']
  if not out: out=['science'] if 'research' in l else ['social']
  return out
UNI={'CityUHK':'CityU','LingnanU':'LingU'}
def sssdp_uni(name):
  m=re.match(r'Offered by ([^:]+):\s*(.*)',name)
  return (m.group(1).strip(),m.group(2).strip()) if m else ('SSSDP',name)
# CUHK 2027 changed codes
cu27=json.load(open(CU27))
TR=json.load(open(os.path.join(os.path.dirname(SRC),'interview_translations.json')))
def tr(t):
  return TR.get(t.strip().lower(), t)
import os
OVR=json.load(open(sys.argv[4])) if len(sys.argv)>4 and os.path.exists(sys.argv[4]) else {}
# 城大新一年計分方法（城大 JUPAS 計分機資料），有就取代 JUPASCal 舊公式，並用城大用新方法重計嘅參考分數
C27=json.load(open(sys.argv[5])) if len(sys.argv)>5 and os.path.exists(sys.argv[5]) else {}
def cityu_formula(c):
  f={'scale':'85','n':5}; must=[]
  if c['mode']=='best3plus2': must+=[['CHI'],['ENG'],['MATH']]
  for z in c.get('include',[]):
    k=key(z)
    if k and [k] not in must: must.append([k])
  one=sorted({key(z) for z in c.get('include_one_of',[]) if key(z)})
  if one: must.append(one)
  w={}; g=[]
  for grp in c.get('weights',[]):
    ks=sorted({key(z) for z in grp['subjects'] if key(z)})
    if not ks or grp['w']<=1: continue
    if grp.get('best_one_only'): g.append([ks,grp['w'],1])
    else:
      for k in ks: w[k]=max(w.get(k,1),grp['w'])
  if must: f['must']=must
  if w: f['w']=w
  if g: f['g']=g
  if c.get('maths_as_one'): f['xm']=1
  return f
# 每年課程改動：新課程、停辦課程、計分方法改動（raw/programme_changes.json）
CH=json.load(open(sys.argv[6])) if len(sys.argv)>6 and os.path.exists(sys.argv[6]) else {}
DROP=CH.get('drop',{}); FCH=CH.get('formula',{})
def apply_change(code,f,note):
  c=FCH.get(code)
  if not c: return False
  if c.get('set_w'):
    w=f.setdefault('w',{})
    for name,v in c['set_w'].items():
      k=key(name)
      if not k: raise SystemExit(f'programme_changes.json：{code} 認唔到科目「{name}」')
      if float(v)==1: w.pop(k,None)
      else: w[k]=float(v)
  if c.get('note'): note.append(c['note']); return True
  return False
out=[];stats=collections.Counter()
for x in d:
  inst=x['institution']; code=x['jupas_code']
  if code in DROP: stats['dropped']+=1; continue
  title=x['name_en']; zh=x.get('name_zh') or ''
  ss=0; prov=None
  if inst=='SSSDP':
    prov,title=sssdp_uni(title); zh=re.sub(r'^由[^：:]+開辦[：:]','',zh); ss=1; u='SSSDP'
  else: u=UNI.get(inst,inst)
  fid=x['formula_2026_id']; n={'best4':4,'best5':5,'best6':6}[fid]
  conv=(x.get('score_conversion_table') or {}).get('category_a',{})
  scale='85' if conv.get('5**',8.5)==8.5 else '7'
  f={'scale':scale,'n':n}
  w=wmap(x.get('subject_weights_2026'))
  if w: f['w']=w
  note=[];calc='exact'
  for c in x.get('calculation_constraints') or []:
    t=c['type']
    if t=='compulsory_subjects':
      for s in c['subjects']:
        k=key(s)
        if k: f.setdefault('must',[]).append([k])
    elif t=='compulsory_subject_pool':
      ks=sorted({key(s) for s in c['subjects'] if key(s)})
      f.setdefault('must',[]).append({'s':ks,'k':c.get('count',1)} if c.get('count',1)>1 else ks)
    elif t=='maths_m1m2_as_one': f['xm']=1
    elif t=='max_weighted_subjects': f['cap']=c['limit']
    elif t in ('bonus_6th','bonus_7th'): f['x']=[[1,c['multiplier'],0]]
    elif t=='additional_bonus_6th': note.append('另有第6科（Level 3 或以上）加分，未計入'); calc='est' if calc=='exact' else calc
    elif t=='m1m2_half_replacement': f['nom']=['M1M2']; note.append('M1/M2 特別計法（半分取代最弱科），未計入')
    elif t=='hkmu_flexible_admission': note.append('彈性收生：中/英 Level 2 + 另一科 5* 或以上可獲考慮（須 Band A + 面試）')
    elif t=='lingu_flexible_admission': note.append('有彈性收生安排（詳見嶺大官網）')
  for b in x.get('best_of_weights_2026') or []:
    if 'subjects' in b:
      ks=sorted({key(s) for s in b['subjects'] if key(s)})
      if ks: f.setdefault('g',[]).append([ks,float(b['weight']),int(b.get('count',1))])
  steps=x.get('hkust_formula_steps')
  if steps:
    def conv(s):
      if s['type']=='required':
        k=key(s['subject'].replace('Mathematics Compulsory Part','Mathematics (Compulsory Part)')); return {'p':[k],'w':{k:float(s['weight'])}}
      pool=sorted({key(z) for z in s.get('subject_filter') or [] if key(z)}) or None
      ws={}
      for g in s.get('weights') or []:
        for z in g['subjects']:
          k=key(z)
          if k: ws[k]=float(g['weight'])
      sl={'w':ws}
      if pool: sl['p']=pool
      return sl
    alts=[[]]
    for s in steps:
      if s['type']=='better_of':
        alts=[a+[conv(o) for o in opt] for a in alts for opt in s['options']]
      else:
        alts=[a+[conv(s)] for a in alts]
    f={'scale':'85','alts':alts,'bonus':'ust'}
    ha=x.get('max_achievable_score')
    if ha: f['ha_w']=round(ha/1.05/8.5,4)
  sc=x['scores_2025']; m,l,q=sc.get('median'),sc.get('lq'),sc.get('uq'); year=2025
  if u=='CityU' and code in C27:
    c27=C27[code]; f=cityu_formula(c27); calc='exact'; stats['cityu27']+=1
    r=c27.get('ref_2026') or {}
    if r.get('median') is not None and r.get('lq') is not None: m,l,q,year=r['median'],r['lq'],None,2026
    else: m=l=q=None
    note.append('2027 城大新計分方法；分數係 2026 收生用新方法重計')
  if code in OVR:
    o=OVR[code]; m,l,q,year=o['m'],o['l'],o.get('q'),o.get('y',2026)
  if apply_change(code,f,note): calc='est'
  if u=='HKBU': calc='profile'; note.append(f"官方平均加權分 {sc.get('mean')}；Median／LQ 由收生學生科目等級推算")
  if u=='CUHK' and code in ('JS4070','JS4100','JS4109','JS4903'): note.append('⚠ 2027 計分方法有改動，分數只作粗略參考'); calc='est'
  if ss and x.get('tuition_fee_first_year'): note.append(f"SSSDP 資助課程 · 首年學費 {x['tuition_fee_first_year']}")
  mr=x.get('min_requirements_2026') or {}
  rq={}
  for kk,src in (('CHI','chi'),('ENG','eng'),('MATH','math')):
    try:
      v=int(str(mr.get(src,'')).strip()[0])
      if v>{'CHI':3,'ENG':3,'MATH':2}[kk]: rq[kk]=v
    except: pass
  el=[]
  for ek in ('elect1','elect2'):
    e=mr.get(ek)
    if not isinstance(e,dict): continue
    subs=[] if (e.get('subjects') in (None,[]) or 'Any' in e.get('subjects',[])) else sorted({key(z) for z in e['subjects'] if key(z)})
    try: g=int(str(e.get('grade','3'))[0])
    except: g=3
    if subs or g>3: el.append({'s':subs,'g':g})
  if el: rq['el']=el
  # Current-cycle programme-specific corrections, sourced in programme_changes.json.
  override=FCH.get(code, {})
  for subject, minimum in override.get('req_override', {}).items():
    if subject not in ('CHI','ENG','MATH') or not isinstance(minimum, int):
      raise ValueError(f'Invalid requirement override for {code}: {subject}')
    if minimum > {'CHI':3,'ENG':3,'MATH':2}[subject]: rq[subject]=minimum
    else: rq.pop(subject, None)
  if 'elective_override' in override:
    rq['el']=override['elective_override']
  fd=fields(title)
  na=[]
  for it in x.get('non_academic') or []:
    e={'t':it.get('type'),'tm':it.get('timing')}
    if it.get('before'): e['b']=tr(it['before'])[:140]
    if it.get('after'): e['a']=tr(it['after'])[:140]
    na.append({k:v for k,v in e.items() if v})
  rec={'u':u,'c':code,'t':title,'z':zh,'f':f,'m':m,'l':l,'q':q,'y':year,'k':calc,'rq':rq or None,'fd':fd or None,'na':na or None}
  if prov: rec['pv']=prov
  if ss: rec['ss']=1
  if note: rec['n']='；'.join(note)
  out.append({k:v for k,v in rec.items() if v not in (None,'')})
  stats[u]+=1
import copy
BY={r['c']:r for r in out}
for a in CH.get('add',[]):
  code=a['code']
  if code in BY: raise SystemExit(f'programme_changes.json：{code} 已經喺 JUPASCal 資料入面，唔使 add')
  note=[]; m=l=None; year=2026
  src=a.get('formula_from')
  if src=='cityu_2027.json':
    f=cityu_formula(C27[code]); r=C27[code].get('ref_2026') or {}
    if r.get('median') is not None and r.get('lq') is not None: m,l=r['median'],r['lq']
  elif src:
    f=copy.deepcopy(BY[src]['f'])
  else:
    f={'scale':a.get('scale','85'),'n':5}
    w={}
    for name,v in (a.get('weights') or {}).items():
      k=key(name)
      if not k: raise SystemExit(f'programme_changes.json：{code} 認唔到科目「{name}」')
      if float(v)!=1: w[k]=max(float(v),w.get(k,0))
    if w: f['w']=w
    for name in a.get('must') or []: f.setdefault('must',[]).append([key(name)])
  rq={}
  req=a.get('req') or {}
  for kk in ('CHI','ENG','MATH'):
    if req.get(kk) and req[kk]>{'CHI':3,'ENG':3,'MATH':2}[kk]: rq[kk]=req[kk]
  if req.get('one_of'):
    names,g=req['one_of']; rq['el']=[{'s':sorted({key(z) for z in names if key(z)}),'g':g}]
  note.append(a.get('catalogue_note', '2027 新課程，未有往年分數'))
  if a.get('note'): note.append(a['note'])
  apply_change(code,f,note)
  rec={'u':a['u'],'c':code,'t':a['en'],'z':a.get('zh',''),'f':f,'m':m,'l':l,'y':year,'k':'est' if a.get('note') or a.get('unverified_formula') else 'exact','rq':rq or None,'fd':fields(a['en']) or None,'n':'；'.join(note)}
  if a.get('provider'): rec['pv']=a['provider']
  if a.get('sssdp'): rec['ss']=1
  out.append({k:v for k,v in rec.items() if v not in (None,'')}); stats[a['u']]+=1; stats['added']+=1
out.sort(key=lambda r:r['c'])
missing_drop=[c for c in DROP if c not in {x['jupas_code'] for x in d}]
if missing_drop: print('  ⚠ drop 入面有啲 code 本身唔喺 JUPASCal 資料：',missing_drop)
json.dump(out,open(OUT,'w'),ensure_ascii=False,separators=(',',':'))
print(stats,len(out),sum(1 for x in out if 'm' not in x),'without scores')
print(collections.Counter(x.get('pv') for x in out if x['u']=='SSSDP'))
