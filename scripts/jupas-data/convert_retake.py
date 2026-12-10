"""JUPASCal retake_2026.json → client/src/data/retake.json（港大／中大重考生計分安排）
用法：python3 convert_retake.py raw/retake_2026.json ../../client/src/data/retake.json
"""
import json, sys
src, out = sys.argv[1:3]
r = json.load(open(src))
HKU = {
  "Best results in year 2025 and 2026": "只計今屆同上屆嘅最佳成績",
  "Best results in year 2024 and 2026, or, 2025 and 2026": "今屆配前兩屆其中一屆，取最佳成績",
  "Best results in 2 or more sittings of HKDSE": "所有屆別取最佳成績",
  "Best results in the latest 3 sittings of HKDSE": "最近三屆取最佳成績",
  "Best results in year 2024, 2025 and 2026": "最近三屆取最佳成績",
  "Latest results in year 2024, 2025 and 2026": "三屆之內只計最新嗰次成績",
  "Best results in the latest 2 sittings of HKDSE, one of which should include the year of admission ( i.e. 2026)": "最近兩屆取最佳成績（其中一屆要係今屆）",
  "Best results in the latest 2 sittings of HKDSE": "最近兩屆取最佳成績",
  "Best single sitting of HKDSE in 2024, 2025 or 2026": "只計三屆入面最好嗰一屆（唔可以夾科）",
}
miss = [v for v in r["hku"]["programmes"].values() if v not in HKU]
assert not miss, miss
data = {
  "year": 2026,
  "hku": {"rule": "重考科目分數扣 10%", "prog": {k: HKU[v] for k, v in r["hku"]["programmes"].items()}},
  "cuhk": {"rule": "用多過一屆成績，部分課程嘅入學分數會調整", "prog": r["cuhk"]["programmes"]},
}
json.dump(data, open(out, "w"), ensure_ascii=False, separators=(",", ":"))
print(len(data["hku"]["prog"]), "HKU;", len(data["cuhk"]["prog"]), "CUHK")
