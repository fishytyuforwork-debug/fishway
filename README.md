# 魚路 Fishway

JUPAS × E-APP 升學儀表板，俾 F5–F6 學生同家長用。由 FishEnglish《擇路手記》同《DSE 放榜急救包》改編，課程資料參考 JUPASCal（MIT，見 `client/src/data/THIRD_PARTY_NOTICES.md`）。

## 本機開
```bash
pnpm install
pnpm dev          # http://localhost:3000
```

## 上 Vercel
1. 推上 GitHub（`.gitignore` 已經排除 node_modules／dist）。
2. Vercel → New Project → 揀個 repo。設定已經寫咗喺 `vercel.json`（build：`pnpm run build:static`，output：`dist/public`），唔使改。
3. 冇附 `pnpm-lock.yaml`：第一次 `pnpm install` 會自動整一個新嘅，之後可以 commit 返入 repo。

## 改嘢嘅流程
每個改動開一個 branch，再開 PR 去 `main`（範本：`.github/pull_request_template.md`）。GitHub 會自動 build 一次（CI），Vercel 會整一個 preview 網址。兩個都綠色先 merge，merge 咗就自動上 https://fishway-rho.vercel.app。PR 紀錄就係更新紀錄。

## 更新分數
睇 `scripts/jupas-data/README.md`。最快：將新一年嘅分數寫入 `client/src/data/scores_2026_overrides.json`，再行 `convert_jupascal.py`。

## 結構
- `client/src/pages/Planner.tsx` — 主程式（`/`，舊連結 `/planner`、`/calculator` 一樣用得）
- `client/src/components/planner/` — 儀表板、成績、JUPAS、E-APP、升學指南
- `client/src/lib/pathway/` — 計分引擎、日期、PDF、分享連結
- `client/src/data/` — 課程、日期、SSSDP 資料
- `docs/manus-notes/` — Manus 時期嘅筆記（參考用）
