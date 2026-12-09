import json,re,sys
sys.path.insert(0,'/home/claude/work')
from engine import subjects_in,score
D='/home/claude/data/'
DB=json.load(open(D+'db_partial2.json'))
def add(uni,code,title,f,med,lq,uq=None,year=2025,calc='exact',note=''):
  DB.append(dict(uni=uni,code=code,title=title,f=f,med=med,lq=lq,uq=uq,year=year,calc=calc,note=note))
# ---------- PolyU (2026 scores; formula estimated from preferred subjects for 2027) ----------
P="""JS3060|Accounting and Finance - BBA (Hons) Scheme|5|200|195.5|English, Maths
JS3220|Applied Mathematics and Finance Analytics - BSc (Hons) Scheme|5|265|245|English, Maths, M1M2, Biology, Chemistry, Physics, BAFS, Economics, ICT
JS3250|Applied Social Sciences - BA (Hons) Scheme|5|171.5|164.5|
JS3214|Architectural Studies - BSc (Hons)|5b|169.1|164.6|English
JS3140|Aviation Engineering - BEng (Hons) Scheme|5|241|235|English, Maths, M1M2, Chemistry, Physics, ICT
JS3150|Biomedical Engineering - BSc (Hons)|5|239|233|Maths, M1M2, Biology, Chemistry, Physics, DAT, ICT
JS3011|Biotechnology and Chemical Technology - BSc (Hons) Scheme|5|224.5|218.5|English, Maths, Biology, Chemistry, Physics
JS3791|Building Engineering and Management - BSc (Hons)|5b|207.2|205.3|English, Maths, M1M2, Physics
JS3211|Building Sciences and Engineering - BEng (Hons)|5|201.8|200|English, Maths, Physics
JS3003|Business Administration - Bachelor's Degree Scheme|5|195.5|194|English, Maths
JS3320|Chinese History and Culture - BA (Hons)|5b|231|214.8|Chinese, English, Chinese History, Chinese Literature, History
JS3739|Civil Engineering - BEng (Hons)|5|231.3|226.8|English, Maths, M1M2, Chemistry, Physics, Integrated Science
JS3006|Computer and Mathematical Sciences - Bachelor's Degree Scheme|5|247.5|245|English, Maths, M1M2, Biology, Chemistry, Physics, BAFS, Economics, ICT
JS3868|Computing and AI - BSc (Hons) Scheme|5|245|235|English, Maths, M1M2, Biology, Chemistry, Physics, BAFS, Economics, ICT
JS3004|Construction and Environment - Bachelor's Degree Scheme|5b|214|211.4|English, Maths, M1M2, Physics, Geography, Integrated Science
JS3223|Data Science and Artificial Intelligence - BSc (Hons) Scheme|5|245|235|English, Maths, M1M2, Biology, Chemistry, Physics, BAFS, Economics, ICT
JS3569|Design - BA (Hons) Scheme|5|199.3|184.3|Chinese, English, Maths, DAT, ICT, Visual Arts
JS3170|Electrical Engineering - BEng (Hons) Scheme|5|245|245|English, Maths, M1M2, Biology, Chemistry, Physics, ICT
JS3005|Engineering - Bachelor's Degree Scheme|5|235|235|English, Maths, M1M2, Biology, Chemistry, Physics, BAFS, DAT, Economics, ICT
JS3240|English and Applied Linguistics - BA (Hons)|CE|184|182|English
JS3375|Environmental Engineering and Sustainable Development - BEng (Hons)|5b|237.5|235|Chinese, English, Maths, M1M2, Biology, Chemistry, Physics, Economics, Geography, Integrated Science
JS3050|Fashion - BA (Hons) Scheme|5b|179.3|175|Biology, Chemistry, BAFS, Chinese History, Economics, Geography, History, Technology and Living, Visual Arts
JS3255|Food Science and Nutrition - BSc (Hons) Scheme|5|216.5|213.5|English, Maths, Biology, Chemistry
JS3070|Global Business and Logistics, Aviation, Maritime and Supply Chain Management - BBA (Hons) Scheme|5|195.5|194|English, Maths
JS3310|Hotel and Tourism Management - BSc (Hons) Scheme|5|161|157.5|
JS3007|Humanities - Bachelor's Degree Scheme|5b|200.9|198.1|Chinese, English
JS3180|Information and Artificial Intelligence Engineering - BEng (Hons) / BSc (Hons) Scheme|5|233|230|English, Maths, M1M2, Biology, Chemistry, Physics, ICT
JS3237|Intelligent Supply Chain and Engineering Management - BSc (Hons) Scheme|5|215|210.3|English, Maths, M1M2, BAFS, Economics, ICT
JS3243|Language Science and Technology - BSc (Hons)|5b|208.6|205.8|Chinese, English, Maths
JS3080|Management and Marketing - BBA (Hons) Scheme|5|189.5|187.3|English, Maths
JS3741|Mechanical Engineering - BEng (Hons) Scheme|5|235|230|English, Maths, M1M2, Biology, Chemistry, Physics, DAT, ICT
JS3478|Medical Laboratory Science - BSc (Hons)|5b|308.9|295.1|Chinese, English, Maths, M1M2, Biology, Chemistry
JS3337|Mental Health Nursing - BSc (Hons)|5|211|208|Chinese, English, Maths, Biology
JS3648|Nursing - BSc (Hons)|5|218|216.5|Chinese, English, Maths, Biology
JS3624|Occupational Therapy - BSc (Hons)|5|284|275|Chinese, English, Biology, Chemistry, Physics
JS3290|Optometry - BSc (Hons)|5b|277.9|264|Chinese, English, Maths, M1M2, Biology, Chemistry, Physics
JS3030|Physics with a Secondary Major in AIDA / IE - BSc (Hons)|5|240|233.8|English, Maths, M1M2, Biology, Chemistry, Physics, BAFS, Economics, ICT, Integrated Science
JS3636|Physiotherapy - BSc (Hons)|5|320|290|Chinese, English, Maths, M1M2, Biology, Chemistry, Physics, Integrated Science
JS3236|Product Innovation and Smart Manufacturing - BEng (Hons) Scheme|5|220|215|English, Maths, M1M2, Biology, Chemistry, Physics, ICT
JS3612|Radiography - BSc (Hons)|5b|339|328.5|Chinese, English, Maths, Biology, Chemistry, Physics
JS3008|Science - Bachelor's Degree Scheme|5|235|235|English, Maths, M1M2, Biology, Chemistry, Physics, BAFS, Economics, ICT, Integrated Science
JS3130|Spatial Data Science and Smart Cities - BSc (Hons) Scheme|5|216.5|213.5|English, Maths, M1M2, Physics, Geography, ICT, Integrated Science
JS3242|Speech Therapy - BSc (Hons)|5b|259.8|244.8|Chinese, English, Maths
JS3160|Sports Science and Technology - BSc (Hons)|5|226|216.5|Maths, M1M2, Biology, Chemistry, Physics, DAT, ICT
JS3789|Surveying - BSc (Hons)|5b|186.3|180.3|English"""
ALL=['CHI','ENG','MATH','M1M2','PHY','CHEM','BIO','CSCI','ISCI','ECON','BAFS','ICT','GEOG','HIST','CHIST','CLIT','ELIT','VA','MUS','PE','DAT','THS','TL','HMSC','ERS']
for line in P.split('\n'):
  code,title,mech,med,lq,pref=line.split('|')
  ps=subjects_in(pref.replace('M1M2','M1/M2')) if pref else []
  if 'Biology' in pref or 'Chemistry' in pref or 'Physics' in pref: ps+=['CSCI']
  w={}
  for s in ALL:
    if not ps: w[s]=7
    elif s in ps: w[s]=10
    elif s in ('CHI','ENG','MATH'): w[s]=7
    else: w[s]=6
  f={'scale':'85','n':5,'w':w}
  if mech=='CE': f['must']=[['CHI'],['ENG']]
  note='計分用 PolyU 2027「優先科目」(x10) 估算，其他科以 x6–x7 估算'+('；此課程另有第6科加分（未計入）' if 'b' in mech or mech=='CE' else '')
  add('PolyU',code,title,f,float(med),float(lq),year=2026,calc='est',note=note)
# ---------- HKUST ----------
def ust(w,must=('ENG','MATH'),cap=2,g=None,extra=None):
  f={'scale':'85','n':5,'w':w,'must':[[m] for m in must],'cap':cap,'bonus':'ust'}
  if g: f['g']=g
  return f
SCIA=dict(ENG=1.5,PHY=2,M1M2=2,BIO=1.5,CHEM=1.5)
SCIB=dict(ENG=1.5,PHY=1.5,M1M2=1.5,BIO=2,CHEM=2)
ENGR=lambda **kw: dict(ENG=2,MATH=2,**kw)
BUS=dict(ENG=2,MATH=2)
U=[('JS5101','International Research Enrichment',{'scale':'85','n':5,'bonus':'ust'},38.25,37.88,'exact'),
 ('JS5102','Science (Group A)',ust(SCIA),33.13,32.63,'est'),
 ('JS5103','Science (Group B)',ust(SCIB),33.38,32.75,'est'),
 ('JS5118','BSc in Biomedical and Health Sciences',ust(SCIB),43.13,40.50,'est'),
 ('JS5181','Science (Group A) with Extended Major in Artificial Intelligence',ust(SCIA),37.50,36.00,'est'),
 ('JS5212','BEng in Computer Engineering',ust(ENGR(PHY=2,ICT=1.5,M1M2=2)),46,44,'est'),
 ('JS5220','Department of Chemical & Biological Engineering',ust(ENGR(BIO=2,CHEM=2,PHY=2,ICT=1.5),cap=3),47,44,'est'),
 ('JS5230','Department of Civil & Environmental Engineering',ust(ENGR(CHEM=2,PHY=2,ICT=1.5)),41,39,'est'),
 ('JS5240','Department of Computer Science & Engineering',ust(ENGR(PHY=2,ICT=1.5,M1M2=2)),50,48,'est'),
 ('JS5250','Department of Electronic & Computer Engineering',ust(ENGR(PHY=2,ICT=1.5,M1M2=2)),44,42,'est'),
 ('JS5260','Department of Industrial Engineering & Decision Analytics',ust(ENGR(PHY=2,M1M2=2,BIO=1.5,CHEM=1.5,ICT=1.5)),37,36,'est'),
 ('JS5270','Department of Mechanical & Aerospace Engineering',ust(ENGR(M1M2=1.5),g=[[['BIO','CHEM','PHY'],2,1]]),41,40,'est'),
 ('JS5282','Engineering with Extended Major in Artificial Intelligence',ust(ENGR(ICT=1.5,M1M2=1.5),g=[[['BIO','CHEM','PHY'],2,1]]),49,46,'est'),
 ('JS5300','Business & Management',ust(BUS),35.00,33.90,'exact'),
 ('JS5311','BBA in Economics',ust(BUS),36.55,35.40,'exact'),
 ('JS5312','BBA in Finance',ust(BUS,g=[[['CHEM','ECON','PHY','M1M2'],1.5,1]]),43.31,41.81,'exact'),
 ('JS5313','BBA in Global Business',ust(BUS),52.43,50.40,'exact'),
 ('JS5314','BBA in Information Systems',ust(BUS),35.93,35.40,'exact'),
 ('JS5315','BBA in Management',ust(BUS),33.90,33.90,'exact'),
 ('JS5316','BBA in Marketing',ust(BUS),32.55,32.40,'exact'),
 ('JS5317','BBA in Operations Management',ust(BUS),32.40,32.05,'exact'),
 ('JS5318','BBA in Professional Accounting',ust(BUS),34.05,33.55,'exact'),
 ('JS5331','BSc in Economics and Finance',ust(BUS,g=[[['CHEM','ECON','PHY','M1M2'],1.5,1]]),48.19,46.50,'exact'),
 ('JS5332','BSc in Quantitative Finance',ust(BUS,g=[[['CHEM','ECON','PHY','M1M2'],1.5,1]]),58.13,56.06,'est'),
 ('JS5411','BSc in Global China Studies',ust(dict(ENG=2,CHI=1.5),must=('ENG','CHI')),29.23,28.80,'exact'),
 ('JS5412','BSc in Quantitative Social Analysis',ust(dict(BUS,M1M2=1.5)),33.00,32.50,'exact'),
 ('JS5711','BSc in Innovation, Design and Technology',ust(ENGR(BIO=1.5,CHEM=1.5,M1M2=1.5),g=[[['PHY','DAT','ICT'],2,1]]),36.36,34.72,'est'),
 ('JS5811','BSc in Biotechnology and Business',ust(BUS,g=[[['BIO','CHEM'],1.5,1]]),38.63,36.56,'exact'),
 ('JS5812','BSc in Environmental Management and Technology',ust(BUS),32.50,31.05,'exact'),
 ('JS5813','BSc in Mathematics and Economics',ust(dict(BUS,M1M2=2),g=[[['BIO','CHEM','PHY','ECON'],1.5,1]],cap=1),44.10,39.20,'est'),
 ('JS5814','BSc in Risk Management and Business Intelligence',ust(dict(BUS,M1M2=1.5)),44.25,43.50,'exact'),
 ('JS5822','BSc in Sustainable and Green Finance',ust(BUS,g=[[['CHEM','ECON','PHY','M1M2'],1.5,1]]),37.88,37.13,'exact'),
 ('JS5901','BEng/BSc & BBA Dual Degree Program in Technology and Management',ust(ENGR(M1M2=1.5),g=[[['BIO','CHEM','PHY'],2,1]]),62.48,60.23,'est')]
for code,title,f,med,lq,calc in U:
  # highest attainable weight sum
  top={s:'5**' for s in ['CHI','ENG','MATH','M1M2','PHY','CHEM','BIO','ICT','ECON','DAT']}
  ff=dict(f); ff['bonus']=None
  ha5=score(ff,top)[0]/8.5
  f['ha_w']=ha5
  add('HKUST',code,title,f,med,lq,calc=calc,note=('工程學院用 2026 新公式模擬分數；' if code[:4]=='JS52' else '')+('部分加權細節按官方「最高可得分」推算' if calc=='est' else '')+'；另有第6科加分（已計入）')
  print(code,round(score(f,top)[0],2))
# ---------- titles & names ----------
UNI={'HKU':'港大 HKU','CUHK':'中大 CUHK','HKUST':'科大 HKUST','PolyU':'理大 PolyU','CityU':'城大 CityU','HKBU':'浸大 HKBU','LingU':'嶺大 LingU','EdUHK':'教大 EdUHK','HKMU':'都大 HKMU'}
for d in DB:
  t=d['title']
  t=re.sub(r'\s*(SCHOOL OF|FACULTY OF|Programme Core).*$','',t)
  t=re.sub(r'[†#@^]','',t); t=re.sub(r'\s+',' ',t).strip()
  d['title']=t
json.dump(DB,open(D+'programmes_raw.json','w'),ensure_ascii=False)
from collections import Counter; print(Counter(d['uni'] for d in DB), len(DB))
for d in DB:
  if d['code'] in ('JS4070','JS4100','JS4109','JS4903'):
    d['note']='⚠ 2027 計分方法同 2025 唔同，2025 分數只作粗略參考'; d['calc']='est'
# compact export
out=[]
for d in DB:
  out.append({k:v for k,v in dict(u=d['uni'],c=d['code'],t=d['title'],f=d['f'],m=d['med'],l=d['lq'],q=d.get('uq'),y=d['year'],k=d['calc'],n=d['note'],wm=d.get('wmed') or d.get('wmean'),wl=d.get('wlq')).items() if v not in (None,'')})
json.dump(out,open(D+'programmes.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(out))
