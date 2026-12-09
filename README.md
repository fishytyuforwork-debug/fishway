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
3. 第一次 install 會更新 `pnpm-lock.yaml`（已經拎走咗 Manus 嘅 plugin），之後可以將新 lockfile commit 返。

## 更新分數
睇 `scripts/jupas-data/README.md`。最快：將新一年嘅分數寫入 `client/src/data/scores_2026_overrides.json`，再行 `convert_jupascal.py`。

## 結構
- `client/src/pages/Planner.tsx` — 主程式（`/`，舊連結 `/planner`、`/calculator` 一樣用得）
- `client/src/components/planner/` — 儀表板、成績、JUPAS、E-APP、升學指南
- `client/src/lib/pathway/` — 計分引擎、日期、PDF、分享連結
- `client/src/data/` — 課程、日期、SSSDP 資料
- `docs/manus-notes/` — Manus 時期嘅筆記（參考用）
