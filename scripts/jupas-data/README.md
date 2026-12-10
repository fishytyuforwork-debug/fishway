# 資料轉換工具

每年更新步驟睇 **`docs/YEARLY_UPDATE.md`**。平時只需要：

```bash
pnpm data:update      # = python3 scripts/jupas-data/update_all.py
```

| 檔案 | 用途 |
|---|---|
| `update_all.py` | 一個指令：檢查 raw 檔 → 全部轉換 → 檢查結果 → 寫 `data_status.json` |
| `convert_jupascal.py` | JUPASCal Unified Data + 中大比重 + `scores_overrides.json` → `programmes.json` |
| `convert_eapp.py` | E-APP 目錄 + SSSDP 名單 + 補充院校 → `eapp_programmes.json` |
| `convert_retake.py` | JUPASCal retake → `retake.json`（港大／中大重考生安排；年份自動對應） |
| `engine.py` | 同 `client/src/lib/pathway/engine.ts` 一樣嘅計分邏輯，用嚟對數 |
| `raw/` | 原始檔（固定檔名，新嘅蓋舊嘅） |
| `legacy/` | 2026 年 12 月改用 JUPASCal 之前嘅舊腳本，參考用 |

輸出（`client/src/data/`）：`programmes.json`、`eapp_programmes.json`、`retake.json`、`admissions.json`、`sssdp_subdegree.json`、`data_status.json`。唔好手改，改 raw 再行指令。

準確度 `k`：`exact`＝官方公式；`est`＝部分加權估算；`profile`＝用收生學生科目等級比較。
JUPASCal 係 MIT 授權，版權聲明見 `client/src/data/THIRD_PARTY_NOTICES.md`（必須保留）。
