# 每年更新資料（俾 Fish）

一年做幾次，每次都係：**換 `raw/` 入面嘅檔 → 行一個指令 → 開 PR**。App 嘅 code 唔使改。

所有原始檔放喺 `scripts/jupas-data/raw/`，用固定檔名（新嘅蓋舊嘅就得）。

## 幾時換咩

| 大約時間 | 換邊個檔 | 由邊度嚟 |
|---|---|---|
| 9–10 月（JUPAS 開報名前） | `jupas_eapp.json` | 你自己整嘅 JUPAS／E-APP 日期 JSON（格式跟舊嗰個） |
| 9–10 月 | `jupascal_unified.json`、`interview_translations.json` | JUPASCal GitHub：`data/processed/JUPAS_<年>_Unified_Data.json` 同 `interview_translations.json` |
| 9–10 月（中大公布新計法時） | `cuhk_weights.json` | 中大新一年計分比重；冇改就唔使理 |
| 10–11 月（JUPAS 目錄出咗之後） | `programme_changes.json` | 新課程（add）、今年冇開嘅課程（drop）、計分方法改動（formula）。對住 JUPAS 網站各院校課程表同大學公布嘅新計分方法（見下面） |
| 11 月（城大公布新一年計分方法時） | `cityu_2027.json` | 城大計分方法＋用新方法重計嘅上年分數（見下面）。下年改名唔使，直接換內容 |
| 7–11 月（各大學陸續公布） | `scores_overrides.json` | 大學公布嘅上年收生分數，逐個課程加（格式見下面） |
| 11 月 | `sssdp_subdegree.json` | 教育局 SSSDP 副學位新聞稿 |
| 12 月（E-APP 開始） | `eapp_programmes.json` | E-APP 課程目錄 |
| 12 月 | `eapp_gapfill.json` | 目錄冇嘅院校（例如 VTC、UOW），由院校官網整理 |
| 3–4 月 | `retake.json` | JUPASCal：`data/raw/retake_<年>.json`（港大／中大重考生安排） |

唔係每樣都要同時換：換咗邊個就行一次指令。

### `scores_overrides.json` 格式
```json
{ "JS6456": { "q": 46, "m": 45, "l": 44, "y": 2027, "src": "HKU 2027 JUPAS Admissions Scores" } }
```
`q`＝UQ、`m`＝Median、`l`＝LQ、`y`＝年份、`src`＝來源。呢度嘅分數會蓋過 JUPASCal 嘅（亦會蓋過 `cityu_2027.json` 嘅參考分數）。

### `programme_changes.json`（每年課程改動）
三部分，全部用科目英文全名：
```json
{
 "drop": { "JS2020": "2027 年併入 JS2010" },
 "add": [ { "code": "JS6365", "u": "HKU", "en": "Bachelor of Engineering in Robotics Engineering", "zh": "工學學士(機器人工程學)",
            "scale": "85", "must": ["English Language", "Mathematics (Compulsory Part)"],
            "weights": { "Physics": 1.5 }, "req": { "ENG": 4, "MATH": 4, "one_of": [["Biology", "Chemistry", "Physics"], 3] } } ],
 "formula": { "JS8012": { "set_w": { "Geography": 1.75 } },
              "JS6298": { "note": "⚠ 2027 計分方法有改動，分數只作粗略參考" } }
}
```
- `drop`：JUPAS 今年冇嘅課程。學生舊清單有呢啲 code 會見到提示同移除掣，後面嗰句會顯示俾學生睇。
- `add`：JUPASCal 未有嘅新課程。`scale` 用 `"85"`（5**=8.5）或 `"7"`（5**=7）。可以用 `"formula_from": "JS5812"` 抄另一個課程嘅公式，或者 `"formula_from": "cityu_2027.json"`（城大）。
- `formula`：`set_w` 改比重（大學已經用新比重重計分數先用）；`note` 加警告（新計法但分數係舊計法嘅時候用）。
- 新一年 JUPASCal 資料出咗之後，`add` 入面已經有嘅課程要刪走（script 會話你知）。

### `cityu_2027.json`（城大）
城大每年會將上年收生分數用**新一年**計分方法重新計，所以公式同分數要一齊換。資料嚟自城大官網 JUPAS 計分機（`cityu.edu.hk/admo/_static_json/_api_json/get-dse-calc-info/…`），每個課程一格：
```json
{ "JS1211": { "mode": "best5", "include": [], "include_one_of": [],
  "weights": [ { "w": 1.5, "best_one_only": false, "subjects": ["English Language"] },
               { "w": 1.5, "best_one_only": true, "subjects": ["Mathematics (Compulsory Part)", "M1 (Calculus and Statistics)", "M2 (Algebra and Calculus)"] } ],
  "ref_2026": { "formula": "Best 5 subjects", "median": 32.5, "lq": 31.5 } } }
```
`mode`：`best5` 或 `best3plus2`（中英數＋兩科選修）；`include`＝一定要計嘅科；`include_one_of`＝最少計其中一科；`best_one_only`＝呢組只有最好嗰科有加權。叫 Claude 幫你由城大計分機重新拎就得。

## 已核對課程資料

`client/src/data/verified_programme_facts.json` 係人手維護嘅 2027/28 資料，**唔會**由更新指令自動核對或更新。每年逐項對照 JUPAS 同院校最新網頁，更新課程名稱、要求、學費、來源及核對日期；以院校公布為準。介面只會喺 2027 招生年度顯示呢批資料。要支援新年度，先完成新年度逐項核實、更新資料及介面年度判斷，並執行測試；不可直接沿用舊數據。進度及未完成事項見 `docs/ADMISSIONS_AUDIT_2027.md`。

## 行指令

喺 repo 最頂：
```bash
pnpm data:update
```
（冇裝 pnpm 就用 `python3 scripts/jupas-data/update_all.py`）

佢會：
1. 檢查 `raw/` 啲檔齊唔齊，欠咩會講你知去邊度攞
2. 轉換成 App 用嘅檔（`client/src/data/`）
3. 列出每間大學嘅分數係邊一年、E-APP 有幾多課程、放榜日係邊日
4. 有問題會出 ⚠️，例如「CityU 最新分數係 2025 年，舊過兩年」或者「放榜日已經過咗」
5. 更新 App 頁尾嘅「資料年度」

## 開 PR

```bash
git checkout -b data/2028-jupas-dates
git add -A
git commit -m "data: 2028 JUPAS dates"
git push -u origin data/2028-jupas-dates
```
然後喺 GitHub 開 PR，PR 入面貼埋 `pnpm data:update` 嘅結果。CI 同 Vercel preview 綠色、開 preview 睇過冇問題，先 merge。

或者直接叫 Claude Code：「我換咗 raw/ 入面嘅 XXX，幫我行 data:update 同開 PR」。
