"""魚路 Fishway：每年更新資料，一個指令搞掂。

用法（喺 repo 最頂）：
    pnpm data:update            # 或者 python3 scripts/jupas-data/update_all.py

做嘅嘢：
1. 檢查 scripts/jupas-data/raw/ 入面啲原始檔齊唔齊
2. 逐個轉換成 App 用嘅檔案（client/src/data/）
3. 檢查結果（數量、年份、日期），有問題會 ⚠️ 提你
4. 寫低 client/src/data/data_status.json（App 頁尾會顯示「資料更新日期」）

詳細步驟睇 docs/YEARLY_UPDATE.md。
"""
import datetime as dt
import json
import os
import shutil
import subprocess
import sys
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, "raw")
DATA = os.path.normpath(os.path.join(HERE, "..", "..", "client", "src", "data"))

# 原始檔：名 → 由邊度嚟（找唔到嘅時候會印出嚟提你）
RAW_FILES = {
    "jupas_eapp.json": "JUPAS／E-APP 日期同規則（你自己整嘅 JSON，同今年格式一樣）",
    "jupascal_unified.json": "JUPASCal：data/processed/JUPAS_<年>_Unified_Data.json",
    "interview_translations.json": "JUPASCal：data/processed/interview_translations.json",
    "cuhk_weights.json": "中大新一年計分比重（冇改就用返舊）",
    "scores_overrides.json": "各大學最新公布嘅收生分數（你自己加）",
    "cityu_2027.json": "城大新一年計分方法＋用新方法重計嘅參考分數（城大 JUPAS 計分機資料）",
    "programme_changes.json": "今年新課程、停辦課程、計分方法改動（對住 JUPAS 目錄同各大學公布）",
    "sssdp_subdegree.json": "教育局 SSSDP 副學位名單（新聞稿）",
    "eapp_programmes.json": "E-APP 課程目錄",
    "eapp_gapfill.json": "目錄冇嘅院校（VTC、UOW），由院校官網整理",
    "retake.json": "JUPASCal：data/raw/retake_<年>.json（港大／中大重考生安排）",
}

warnings: list[str] = []
def warn(msg: str) -> None:
    warnings.append(msg)
    print("  ⚠️ ", msg)

def run(script: str, *args: str) -> None:
    cmd = [sys.executable, "-I", os.path.join(HERE, script), *args]
    r = subprocess.run(cmd, capture_output=True, text=True)
    out = (r.stdout + r.stderr).strip()
    if r.returncode != 0:
        print(out)
        sys.exit(f"\n❌ {script} 出錯，停低咗。上面係錯誤訊息。")
    for line in out.splitlines():
        if "⚠️" in line: warn(line.replace("⚠️", "").strip())
        else: print("   ", line[:160])

def load(name: str, folder: str = DATA):
    with open(os.path.join(folder, name), encoding="utf-8") as f:
        return json.load(f)

def main() -> None:
    print("① 檢查原始檔")
    missing = [f for f in RAW_FILES if not os.path.exists(os.path.join(RAW, f))]
    for f in missing:
        print(f"  ❌ 欠 raw/{f}：{RAW_FILES[f]}")
    if missing:
        sys.exit("\n放齊上面啲檔先再行。")
    adm = load("jupas_eapp.json", RAW)
    cycle = int(adm["dataset"]["cycle"])
    print(f"  ✅ 齊晒。今次係 {cycle} 年 JUPAS（{adm['dataset']['academic_year']} 學年）")

    print("\n② 轉換")
    shutil.copyfile(os.path.join(RAW, "jupas_eapp.json"), os.path.join(DATA, "admissions.json"))
    print("    admissions.json ← jupas_eapp.json")
    shutil.copyfile(os.path.join(RAW, "sssdp_subdegree.json"), os.path.join(DATA, "sssdp_subdegree.json"))
    print("    sssdp_subdegree.json ← sssdp_subdegree.json")
    run("convert_jupascal.py", os.path.join(RAW, "jupascal_unified.json"), os.path.join(DATA, "programmes.json"),
        os.path.join(RAW, "cuhk_weights.json"), os.path.join(RAW, "scores_overrides.json"), os.path.join(RAW, "cityu_2027.json"),
        os.path.join(RAW, "programme_changes.json"))
    ch = load("programme_changes.json", RAW)
    with open(os.path.join(DATA, "dropped_programmes.json"), "w", encoding="utf-8") as f:
        json.dump(ch.get("drop", {}), f, ensure_ascii=False, indent=1)
    print("    dropped_programmes.json ← programme_changes.json（今年冇開嘅課程，提學生移除）")
    run("convert_eapp.py", os.path.join(RAW, "eapp_programmes.json"), os.path.join(DATA, "sssdp_subdegree.json"),
        os.path.join(DATA, "eapp_programmes.json"), os.path.join(RAW, "eapp_gapfill.json"))
    run("convert_retake.py", os.path.join(RAW, "retake.json"), os.path.join(DATA, "retake.json"))

    print("\n③ 檢查結果")
    progs = load("programmes.json")
    years: dict[str, Counter] = {}
    for p in progs:
        years.setdefault(p["u"], Counter())[p.get("y") if p.get("m") is not None else None] += 1
    no_score = sum(1 for p in progs if p.get("m") is None)
    print(f"  JUPAS 課程：{len(progs)} 個（{no_score} 個未有往年分數）")
    latest: dict[str, int] = {}
    for u, c in sorted(years.items()):
        ys = [y for y in c if y]
        latest[u] = max(ys) if ys else 0
        detail = "、".join((f"{y} 年 {n} 個" if y else f"未有分數 {n} 個") for y, n in sorted(c.items(), key=lambda kv: (kv[0] or 0)))
        print(f"    {u:6} 分數：{detail}")
        if u != "SSSDP" and latest[u] and latest[u] < cycle - 2:
            warn(f"{u} 最新分數係 {latest[u]} 年，舊過兩年：記得加入 scores_overrides.json")
    eapp = load("eapp_programmes.json")
    print(f"  E-APP 課程：{len(eapp['programmes'])} 個（SSSDP {sum(1 for p in eapp['programmes'] if 'ss' in p)} 個）")
    for g in eapp.get("gaps", []):
        warn(f"E-APP 目錄缺咗 {g['i']}（約 {g['reported']} 個課程）：可以加入 eapp_gapfill.json")
    rt = load("retake.json")
    print(f"  重考生安排：港大 {len(rt['hku']['prog'])} 個、中大 {len(rt['cuhk']['prog'])} 個（{rt['year']} 年版本）")
    if rt["year"] and rt["year"] < cycle - 1:
        warn(f"重考生安排係 {rt['year']} 年，可能過時：搵 JUPASCal 新嘅 retake 檔")
    kd = {k["id"]: k for k in adm["jupas"]["key_dates"]}
    results = kd["hkdse_results"]["date"]
    print(f"  DSE 放榜：{results}")
    if not results.startswith(str(cycle)):
        warn(f"放榜日 {results} 唔係 {cycle} 年：檢查 jupas_eapp.json")
    if dt.date.fromisoformat(results[:10]) < dt.date.today():
        warn("放榜日已經過咗：係咪未換新一年嘅 jupas_eapp.json？")

    status = {
        "cycle": cycle,
        "academic_year": adm["dataset"]["academic_year"],
        "updated": dt.date.today().isoformat(),
        "programmes": len(progs),
        "eapp_programmes": len(eapp["programmes"]),
        "score_years": {u: latest[u] for u in sorted(latest)},
        "retake_year": rt["year"],
    }
    with open(os.path.join(DATA, "data_status.json"), "w", encoding="utf-8") as f:
        json.dump(status, f, ensure_ascii=False, indent=1)
    print("\n④ 寫低 data_status.json")
    print(f"\n{'⚠️  有 ' + str(len(warnings)) + ' 樣嘢要睇睇（上面）' if warnings else '✅ 冇問題'}。下一步：開 branch（例如 data/{cycle + 1}），開 PR（睇 docs/YEARLY_UPDATE.md）。")

if __name__ == "__main__":
    main()
