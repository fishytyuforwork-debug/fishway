# JUPAS 課程資料更新（每年做一次）

輸出：`client/src/data/programmes.json`（378 個課程：計分公式 `f`、Median `m`、LQ `l`、UQ `q`、年份 `y`、準確度 `k`）。

來源（2026 年 12 月版本）：
- `af_2025_JUPAS.pdf`（JUPAS 9 院校 2025 收生分數）→ CityU、HKU、EdUHK、HKBU、LingU、CUHK 分數
- `Useful-Information-for-JUPAS-Applicants-2027.pdf` → CUHK 2027 計分方法
- `Scores_JUPAS.pdf` → HKMU 2026 分數
- PolyU 2026 分數 + 2027「優先科目」、HKUST 2026 公式：寫死喺 `build3.py`

步驟：`build.py` → `build2.py` → `build3.py`（腳本入面嘅路徑要改返你部機）。`engine.py` 同 `client/src/lib/pathway/engine.ts` 係同一套計分邏輯，可以用嚟對數。

準確度 `k`：`exact`＝官方公式；`est`＝部分加權估算（PolyU、部分 HKUST）；`profile`＝用收生學生科目等級比較（HKBU、LingU，官方表冇列加權）。
明年有新 PDF（例如 af_2026_JUPAS.pdf）放入資料夾就可以重新跑。

## 2026-12 更新：改用 JUPASCal 開源資料

`programmes.json` 而家由 `convert_jupascal.py` 產生：
`python3 convert_jupascal.py <JUPASCal repo>/data/processed/JUPAS_2026_Unified_Data.json client/src/data/programmes.json <舊 programmes.json（攞 PolyU 2026 分數）> <cuhk27_w.json>`
JUPASCal 每年更新後重新跑一次就得。版權聲明見 `client/src/data/THIRD_PARTY_NOTICES.md`（MIT，必須保留）。

## 2026 收生分數（每年自己更新）

`client/src/data/scores_2026_overrides.json` 存放新一年嘅分數，會蓋過 JUPASCal 嘅舊年分數：
`{"JS6456": {"q": 45, "m": 45, "l": 44, "y": 2026, "src": "來源"}, ...}`（q＝UQ，m＝Median，l＝LQ）
加完之後重跑 `convert_jupascal.py`（第 5 個參數係呢個檔案）。現時已有：HKU 55 個、HKMU 28 個 + HKMU 開辦嘅 SSSDP 21 個；PolyU 2026 分數由舊資料帶入。

## E-APP 課程目錄（2027/28）
原始檔放喺 `scripts/jupas-data/raw/`：
- `jupas_eapp_2027_28.json` → 抄去 `client/src/data/admissions_2027.json`（日期、院校名單）
- `eapp_programmes_2027_28.json` → 用下面指令轉做 App 用嘅精簡版：

```bash
cd scripts/jupas-data
python3 convert_eapp.py raw/eapp_programmes_2027_28.json ../../client/src/data/sssdp_subdegree_2027.json ../../client/src/data/eapp_programmes.json raw/eapp_gapfill_vtc_uow_2027_28.json
```
會自動配對 SSSDP 資助課程（顯示資助學額），目錄冇收錄嘅 SSSDP 課程都會補返入去。
目錄冇逐個課程嘅 VTC（112 個高級文憑）同 UOW（22 個副學士／高級文憑）由院校官網補返，放喺 `raw/eapp_gapfill_vtc_uow_2027_28.json`（第四個參數）。每年 VTC 更新課程表時，重新整理呢個檔。UOW 自資學士未收錄。
