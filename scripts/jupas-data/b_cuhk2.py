import re,json
L=open('/home/claude/data/cu27.txt').read().split('\n')
codes=[(i,re.match(r'^(JS\d{4})',l).group(1)) for i,l in enumerate(L) if re.match(r'^JS\d{4}\s',l)]
out={}
for idx,(i,code) in enumerate(codes):
  end=codes[idx+1][0] if idx+1<len(codes) else len(L)
  blk=L[i:end]
  for k,l in enumerate(blk):
    if l.startswith('Remarks') or l.startswith('Note '): blk=blk[:k];break
  m=re.search(r'(Best \d subjects|\d subjects|6 graded)',blk[0])
  col=m.start() if m else None
  if col is None:
    for l in blk[:3]:
      m=re.search(r'(Best \d subjects|\d subjects|6 graded)',l)
      if m: col=m.start();break
  nsel=m.group(1) if m else ''
  wcol=None
  for l in blk:
    p=l.find('•',(col or 120)+5)
    if p>0: wcol=p if wcol is None else min(wcol,p)
  wtxt=' '.join(l[wcol:].strip() for l in blk if wcol and len(l)>wcol) if wcol else ''
  out[code]={'n':nsel,'w':re.sub(r'\s+',' ',wtxt)}
json.dump(out,open('/home/claude/data/cuhk27_w.json','w'),ensure_ascii=False,indent=0)
for c,v in out.items(): print(c,'|',v['n'],'|',v['w'][:230])
