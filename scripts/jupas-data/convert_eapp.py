"""E-APP 課程目錄 → client/src/data/eapp_programmes.json（精簡版）
用法：python3 convert_eapp.py raw/eapp_programmes_2027_28.json ../../client/src/data/sssdp_subdegree_2027.json ../../client/src/data/eapp_programmes.json [raw/eapp_gapfill_vtc_uow_2027_28.json]
第四個（可選）係補漏檔：E-APP 目錄冇收錄嘅院校（例如 VTC、UOW），格式見 raw/ 入面個檔。
"""
import json, re, sys
SRC, SD, OUT = sys.argv[1:4]
GAP = sys.argv[4] if len(sys.argv) > 4 else None
e = json.load(open(SRC)); sd = json.load(open(SD))

AREA = {
  "Architecture and Town Planning": "arch", "Arts, Design and Performing Arts": "art", "Business and Management": "bus",
  "Computer Science and Information Technology": "it", "Education": "edu", "Engineering and Technology": "eng",
  "Engineering & Technology": "eng", "Humanities": "hum", "Arts & Humanities": "hum", "Languages and Related Studies": "lang",
  "Humanities; Languages and Related Studies": "lang", "English": "lang", "Law": "law",
  "Mass Media and Communications, Journalism and Public Relations": "media", "Medicine, Dentistry and Health Sciences": "health",
  "Sciences": "sci", "Mathematics & Science": "sci", "Services": "serv", "Social Sciences": "soc", "Economics & Business": "bus",
}
KW = [("health", r"nurs|health|medic|therap|pharm|dental|chinese medicine"), ("it", r"comput|information tech|data|\bai\b|artificial|software|cyber|game"),
      ("eng", r"engineer|building|construction|surveying"), ("art", r"design|art|music|film|animation|performing"),
      ("media", r"media|journal|communication|public relation|advertis"), ("serv", r"tourism|hotel|hospitality|event|aviation|sport|culinary|beauty"),
      ("edu", r"education|teach|early childhood"), ("law", r"\blaw\b|legal"), ("lang", r"english|language|translation|chinese"),
      ("soc", r"social|psycholog|counsel|criminolog|public admin|policy"), ("sci", r"science|chemi|biolog|food|testing"), ("bus", r"business|account|financ|marketing|logistic|management|econom")]
def area(p):
  a = AREA.get(p["area_of_study"] or "")
  if a: return a
  t = (p["name_en"] or "").lower()
  return next((k for k, r in KW if re.search(r, t)), "bus")
LV = {"Bachelor's Degree": "BD", "Higher Diploma": "HD", "Associate Degree": "AD"}
def cut(s, n):
  if not s: return None
  s = re.sub(r"\s+", " ", s).strip()
  # Preserve complete source text; programme requirements and fees can be safety-critical.
  return s
def norm(s): return re.sub(r"[^a-z0-9]", "", (s or "").lower())
def inst_key(s): return norm(re.sub(r"\(.*?\)", "", s))[:18]

sd_idx = {(inst_key(p["i"]), norm(p["t"])): p for p in sd["programmes"]}
out, seen_sd = [], set()
for ins in e["institutions"]:
  for k, p in enumerate(ins["programmes"]):
    m = sd_idx.get((inst_key(ins["institution"]), norm(p["name_en"])))
    if not m:  # 寬鬆：同院校、標題互相包含
      m = next((v for (ik, t), v in sd_idx.items() if ik == inst_key(ins["institution"]) and t and (t in norm(p["name_en"]) or norm(p["name_en"]) in t)), None)
    rec = {
      "id": m["id"] if m else (p["code"] or f'{ins["id"]}-{k}'),
      "i": ins["institution"], "n": p["name_en"], "z": p["name_zh_hant"], "lv": LV.get(p["level"], "HD"), "ar": area(p),
      "c": p["code"], "fee": cut(p["tuition_fee"], 90), "dur": p["duration"], "req": cut(p["entry_requirements"], 300),
      "co": cut(p["conditional_offer_notes"], 220), "u": p["programme_url"] or (p["source_urls"] or [None])[0],
    }
    if m: rec["ss"] = m["places"]; seen_sd.add(m["id"])
    out.append({k2: v for k2, v in rec.items() if v not in (None, "")})
# 補漏檔（VTC、UOW 等）
filled = set()
if GAP:
  g = json.load(open(GAP))
  for ins in g["institutions"]:
    filled.add(ins["institution"])
    for k, p in enumerate(ins["programmes"]):
      rec = {"id": p.get("code") or f'{inst_key(ins["institution"])}-{k}', "i": ins["institution"], "n": p["name_en"], "z": p.get("name_zh_hant"),
             "lv": LV.get(p["level"], "HD"), "ar": p.get("area") or area({"area_of_study": None, "name_en": p["name_en"]}), "c": p.get("code"),
             "fee": ins.get("tuition_note"), "dur": p.get("duration"), "req": ins.get("general_requirement"), "loc": p.get("campus"), "u": ins.get("url")}
      out.append({k2: v for k2, v in rec.items() if v not in (None, "")})
# 目錄冇收錄嘅 SSSDP 課程都加埋
SDA = {"health": "health", "it": "it", "sport": "serv", "tourism": "serv", "design": "art", "testing": "sci", "eng": "eng"}
for p in sd["programmes"]:
  if p["id"] not in seen_sd:
    rec = {"id": p["id"], "i": p["i"], "n": p["t"], "lv": "HD", "ar": SDA.get(p["area"], "bus"), "ss": p["places"], "u": p.get("url"), "route": p.get("application_route")}
    out.append({k: v for k, v in rec.items() if v is not None})
# 補充：VTC／UOW 等目錄缺口
filled = set()
if len(sys.argv) > 4:
  g = json.load(open(sys.argv[4]))
  for ins in g["institutions"]:
    filled.add(ins["institution"])
    for k, p in enumerate(ins["programmes"]):
      rec = {"id": p.get("code") or f'{inst_key(ins["institution"])[:8]}-{k}', "i": ins["institution"], "n": p["name_en"], "z": p.get("name_zh_hant"),
             "lv": LV.get(p["level"], "HD"), "ar": p["area"], "c": p.get("code"), "dur": p.get("duration"), "loc": p.get("campus"),
             "fee": ins.get("tuition_note"), "req": ins.get("general_requirement"), "u": ins.get("url")}
      out.append({k2: v for k2, v in rec.items() if v not in (None, "")})
# 去重（同院校同名）
uniq, keys = [], set()
for r in out:
  k = (inst_key(r["i"]), norm(r["n"]))
  if k in keys: continue
  keys.add(k); uniq.append(r)
# 唯一 id；共用嘅課程編號唔顯示
import collections
cc = collections.Counter(r.get("c") for r in uniq)
ids = set()
for r in uniq:
  if r.get("c") and cc[r["c"]] > 1: del r["c"]
  base, n = r["id"], 2
  while r["id"] in ids: r["id"] = f"{base}-{n}"; n += 1
  ids.add(r["id"])
gaps = [{"i": i["institution"], "reported": i["programme_count"]} for i in e["institutions"] if not i["programmes"] and i["institution"] not in filled]
json.dump({"verified": e["dataset"]["last_verified"], "gaps": gaps, "programmes": uniq}, open(OUT, "w"), ensure_ascii=False, separators=(",", ":"))
print(len(uniq), "programmes;", sum(1 for r in uniq if "ss" in r), "SSSDP;", len(seen_sd), "matched; gaps", gaps)
