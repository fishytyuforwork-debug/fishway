import pdfplumber,re,json,sys
sys.path.insert(0,'/home/claude/work')
pdf=pdfplumber.open('/home/claude/data/Useful-Information-for-JUPAS-Applicants-2027.pdf')
recs=[];cur=None
for i in range(1,len(pdf.pages)):
  for t in pdf.pages[i].extract_tables():
    for r in t:
      r=[(c or '').replace('\n',' ').strip() for c in r]
      code=None
      for c in r[:3]:
        m=re.match(r'^(JS\d{4})$',c)
        if m: code=m.group(1)
      if code:
        cur={'code':code,'title':'','req':r[6:25],'rem':'','n':'','w':''}
        # title: first non-empty after code cells
        for c in r[2:7]:
          if c and not re.match(r'^JS\d{4}$',c): cur['title']=c;break
        recs.append(cur)
        for j,c in enumerate(r):
          if re.search(r'(Best \d+ subjects|^\d subjects|Graded|Best \d+)',c) and j>=25 and not cur['n']: cur['n']=c;cur['nj']=j
        tail=[c for j,c in enumerate(r) if j>cur.get('nj',99)]
        cur['w']=' '.join(dict.fromkeys([c for c in tail if c]))
        cur['rem']=' '.join(dict.fromkeys([c for j,c in enumerate(r) if 24<=j<cur.get('nj',28) and c]))
      elif cur:
        tail=[c for j,c in enumerate(r) if j>=29 and c]
        if tail: cur['w']+=' '+' '.join(dict.fromkeys(tail))
        rem=[c for j,c in enumerate(r) if 24<=j<29 and c]
        if rem: cur['rem']+=' '+' '.join(dict.fromkeys(rem))
        # title continuation
        tc=[c for j,c in enumerate(r) if 2<=j<7 and c]
        if tc and len(cur['title'])<120 and not re.search(r'JUPAS|Code',tc[0]): cur['title']+=' '+tc[0]
# dedupe codes (some appear twice due to duplicated cells)
seen={};out=[]
for R in recs:
  if R['code'] in seen: continue
  seen[R['code']]=1; out.append(R)
json.dump(out,open('/home/claude/data/cuhk27_raw.json','w'),ensure_ascii=False,indent=0)
for R in out: print(R['code'],'|',R['title'][:40],'|',R['n'],'|',R['w'][:160])
print(len(out))
