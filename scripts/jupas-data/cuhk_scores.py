import re,json
L=open('/home/claude/data/cuhk.txt').read().split('\n')
def tot(l,tag):
  m=re.search(r'\b'+tag+r' (.*)',l)
  if not m: return None
  for tok in m.group(1).split():
    if re.match(r'^\d+(\.\d+)?$',tok) and float(tok)>=10: return float(tok)
  return None
res={};lastUQ=None;pending=None
for l in L:
  if re.search(r'(^|\s)UQ ',l): lastUQ=tot(l,'UQ')
  m=re.search(r'(JS\d{4})',l)
  if m and re.search(r'\bM ',l):
    pending=m.group(1); res[pending]={'uq':lastUQ,'med':tot(l,'M'),'lq':None}
  elif re.search(r'(^|\s)LQ ',l) and pending:
    res[pending]['lq']=tot(l,'LQ'); pending=None
json.dump(res,open('/home/claude/data/cuhk25_scores.json','w'),indent=0)
print(len(res)); [print(k,v) for k,v in list(res.items())[:100]]
