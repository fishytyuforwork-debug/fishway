"""JUPASCal retake_2026.json → client/src/data/retake.json（港大／中大重考生計分安排）
用法：python3 convert_retake.py raw/retake_2026.json ../../client/src/data/retake.json
"""
import json, sys
src, out = sys.argv[1:3]
r = json.load(open(src))
# 年份換成相對位置（今屆／上屆／上上屆），咁每年 JUPASCal 改咗年份都照樣認到
import re
texts = list(r["hku"]["programmes"].values())
Y = max(int(y) for t in texts for y in re.findall(r"20\d\d", t)) if any(re.search(r"20\d\d", t) for t in texts) else 0
def norm(t):
  for k, tag in ((Y, "{Y}"), (Y - 1, "{Y-1}"), (Y - 2, "{Y-2}")):
    t = t.replace(str(k), tag)
  return t
HKU = {
  "Best results in year {Y-1} and {Y}": "只計今屆同上屆嘅最佳成績",
  "Best results in year {Y-2} and {Y}, or, {Y-1} and {Y}": "今屆配前兩屆其中一屆，取最佳成績",
  "Best results in 2 or more sittings of HKDSE": "所有屆別取最佳成績",
  "Best results in the latest 3 sittings of HKDSE": "最近三屆取最佳成績",
  "Best results in year {Y-2}, {Y-1} and {Y}": "最近三屆取最佳成績",
  "Latest results in year {Y-2}, {Y-1} and {Y}": "三屆之內只計最新嗰次成績",
  "Best results in the latest 2 sittings of HKDSE, one of which should include the year of admission ( i.e. {Y})": "最近兩屆取最佳成績（其中一屆要係今屆）",
  "Best results in the latest 2 sittings of HKDSE": "最近兩屆取最佳成績",
  "Best single sitting of HKDSE in {Y-2}, {Y-1} or {Y}": "只計三屆入面最好嗰一屆（唔可以夾科）",
}
miss = sorted({v for v in texts if norm(v) not in HKU})
for m in miss: print("⚠️  未識翻譯（會顯示英文）：", m)
data = {
  "year": Y or None,
  "hku": {"rule": "重考科目分數扣 10%", "prog": {k: HKU.get(norm(v), v) for k, v in r["hku"]["programmes"].items()}},
  "cuhk": {"rule": "用多過一屆成績，部分課程嘅入學分數會調整", "prog": r["cuhk"]["programmes"]},
}
json.dump(data, open(out, "w"), ensure_ascii=False, separators=(",", ":"))
print(len(data["hku"]["prog"]), "HKU;", len(data["cuhk"]["prog"]), "CUHK")
