# 每年更新資料（俾 Fish）

一年做幾次，每次都係：**換 `raw/` 入面嘅檔 → 行一個指令 → 開 PR**。App 嘅 code 唔使改。

所有原始檔放喺 `scripts/jupas-data/raw/`，用固定檔名（新嘅蓋舊嘅就得）。

## 幾時換咩

| 大約時間 | 換邊個檔 | 由邊度嚟 |
|---|---|---|
| 9–10 月（JUPAS 開報名前） | `jupas_eapp.json` | 你自己整嘅 JUPAS／E-APP 日期 JSON（格式跟舊嗰個） |
| 9–10 月 | `jupascal_unified.json`、`interview_translations.json` | JUPASCal GitHub：`data/processed/JUPAS_<年>_Unified_Data.json` 同 `interview_translations.json` |
| 9–10 月（中大公布新計法時） | `cuhk_weights.json` | 中大新一年計分比重；冇改就唔使理 |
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

### `cityu_2027.json`（城大）
城大每年會將上年收生分數用**新一年**計分方法重新計，所以公式同分數要一齊換。資料嚟自城大官網 JUPAS 計分機（`cityu.edu.hk/admo/_static_json/_api_json/get-dse-calc-info/…`），每個課程一格：
```json
{ "JS1211": { "mode": "best5", "include": [], "include_one_of": [],
  "weights": [ { "w": 1.5, "best_one_only": false, "subjects": ["English Language"] },
               { "w": 1.5, "best_one_only": true, "subjects": ["Mathematics (Compulsory Part)", "M1 (Calculus and Statistics)", "M2 (Algebra and Calculus)"] } ],
  "ref_2026": { "formula": "Best 5 subjects", "median": 32.5, "lq": 31.5 } } }
```
`mode`：`best5` 或 `best3plus2`（中英數＋兩科選修）；`include`＝一定要計嘅科；`include_one_of`＝最少計其中一科；`best_one_only`＝呢組只有最好嗰科有加權。叫 Claude 幫你由城大計分機重新拎就得。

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
