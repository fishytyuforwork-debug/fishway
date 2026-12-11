# 魚路 Fishway — notes for Claude

JUPAS × E-APP pathway dashboard for HKDSE F5–F6 students and their parents, by Fish Sir (FishEnglish). Based on his booklets 《擇路手記 JUPAS Planner 26/27》 and 《DSE放榜急救包》.

## Audience and voice
- Students on phones first (test at 390px wide), parents second.
- All UI text is in **Cantonese**, in the booklet tone: warm, direct, a bit playful ("唔係唱衰自己，係俾自己有底"). Keep English programme names as they are.
- The mascot (Fish Sir) gives tips through `<FishSays>`. Use it sparingly.
- Privacy: the app collects nothing. All student data stays in the browser (localStorage); share links carry data in the `#` part. The policy page is `/privacy` (`client/src/pages/Privacy.tsx`), linked from the footer, the 「更多」 sheet and the welcome screen. **If any change would send or store data anywhere else (analytics, accounts, a server, a new third-party service), update the privacy page in the same PR and tell Fish.**
- Footer wording is fixed: 「資料參考：JUPASCal、FishEnglish《擇路手記》及《DSE 放榜急救包》、JUPAS／Concourse。分數只作參考，唔代表取錄機會。」

## How we work: every change is a PR
Same as Stanza. **Never push to `main` directly**: Vercel deploys `main` to the live site (https://fishway-rho.vercel.app).
1. Branch from `main`: `feat/…`, `fix/…`, `data/…` (yearly data updates) or `chore/…`.
2. Commit, push and open a PR to `main` using `.github/pull_request_template.md`. Keep the sections:
   - **What**: plain-language bullets describing what students and parents will see.
   - **Data / wording**: which data files, scores, dates or fixed wording changed.
   - **Before deploy**: anything Fish must do first.
   - **Tests**.
   Put screenshots (phone 390px and desktop) in `docs/screenshots/<feature>/` and link them.
3. Wait for both checks to go green: CI (`pnpm run build:static`) and the Vercel preview. Open the preview and check the console has no errors.
4. Merge only when Fish says to, or when he asked for the change to go live. The PR history is the changelog.

## Stack
React 19 + Vite 7 + Tailwind v4 + wouter + lucide-react, pnpm. Static site; `server/` is a leftover Express server that Vercel doesn't use.

```bash
pnpm install
pnpm dev                # http://localhost:3000
pnpm run build:static   # what Vercel runs → dist/public
pnpm check              # tsc
pnpm test               # vitest (scoring + data checks)
```
Vercel settings live in `vercel.json`. CI and Vercel both install with `--frozen-lockfile`, so after changing `package.json` run `pnpm install` and commit the updated `pnpm-lock.yaml` in the same PR (use pnpm 10.4.1, the `packageManager` version). `wouter` is pinned to 3.7.1 because `patches/wouter@3.7.1.patch` only applies to that version.

CI (`.github/workflows/ci.yml`) runs build, `pnpm check` (tsc) and `pnpm test` (vitest); all three must pass. Scoring tests live in `client/src/lib/pathway/engine.test.ts` and check the engine against official university figures. After a yearly data update, run `pnpm test`.

## Layout
- `client/src/pages/Planner.tsx`: app shell, state, localStorage (`fish-pathway-planner-v1`), share-link import. Routes `/`, `/planner` and `/calculator` all load it. The E-APP, 日程, 自述 and 升學指南 tabs are `lazy()` chunks (preloaded when idle) so the first screen downloads less; the dashboard's PDF code (`report.ts`) loads on click. Don't import values from those tab files into always-loaded code: put shared types/helpers in `lib/pathway/` (e.g. `eapp.ts`, `psplan.ts`).
- `client/src/components/planner/`: Dashboard, Welcome (registration), GradeInput, JupasTab, BandPlanner, DreamReality (programme search), EAppTab, PlanB (升學指南), PathwayMap, ImportPdf, report.ts (canvas PDF), model.ts (dashboard model), Schedule.tsx (日程 tab: segments 面試 = Interviews.tsx, D-Day = ResultsDay.tsx; students see results day as "D-Day", official event names stay 「DSE 放榜」), SLPTab.tsx (自述 tab: 全攻略／計劃／範例／詞庫) + PSPlanner.tsx (6-step personal statement planner), Interviews.tsx (interview planner: date/time/mode/place, countdown, prep checklist, .ics), ResultsDay.tsx (real results, three plans, deadlines, checklist), WhatIf.tsx (成績 tab: 而家 vs 方案 B／C, shows which JUPAS choices change verdict; saved as `wi`), CalDownload.tsx (shared 加入日曆 .ics button), ui.tsx, Logo.tsx, InstallHint.tsx (home-screen reminder; `client/public/manifest.webmanifest` + `brand/apple-touch-icon.png`).
- `client/src/lib/pathway/`:
  - engine.ts: scoring, verdicts, Sunny/Rainy scenarios, interview tags.
  - subjects.ts: labels.
  - dates.ts: deadlines, `deadlineEvents()` (儀表板「全部死線加入日曆」) and `RESULTS_EVENTS` (results-day timeline), all computed from the admissions JSON.
  - ics.ts: builds `.ics` calendar files with reminders (`buildIcs(events, calName)`).
  - routes.ts: 內地文憑試收生計劃 and 台灣海外聯招 key dates (with sources), shown in 升學指南 › 內地／台灣 with 加入日曆. **Update by hand every year.**
  - pdf.ts: PDF save and import.
  - share.ts: `#plan=` share links.
  - eapp.ts: E-APP choice types, status labels and checklist (no catalogue data). psplan.ts: personal-statement plan type and `EMPTY_PS`.
  - slp.ts: SLP／自述 content from Fish's booklet《SLP の全方位攻略》: dimensions, misconceptions, cliché list, adjectives → fields, lexicon, sentence starters, 9 sample essays. Edit wording here.
  - brand.ts.
- `client/src/data/`: **generated, don't hand-edit.** Rebuild with `pnpm data:update` (`scripts/jupas-data/update_all.py`) from `scripts/jupas-data/raw/`.
  - `programmes.json`: 430 JUPAS programmes (= JUPAS 2027 list) with formulas, LQ/M/UQ, interview info. From JUPASCal (MIT; keep `THIRD_PARTY_NOTICES.md`) plus `raw/scores_overrides.json` (latest published scores: HKU, HKMU, PolyU, HKUST, CUHK, EdUHK, CityU, LingU 2026; HKBU 2025. HKBU's 2026 file only gives grade profiles with unnamed electives plus a weighted mean, so its median/LQ can't be rebuilt reliably; CUHK JS4501/JS4502 use their own scale; LingU JS7123's published LQ is above its median, so it stays on 2025). Programme list changes (new/dropped programmes, 2027 formula changes) live in `raw/programme_changes.json`; dropped codes are copied to `data/dropped_programmes.json` so the JUPAS tab can tell students to remove them. CityU formulas + 2026 reference scores come from `raw/cityu_2027.json` (CityU's own calculator data; CityU re-scores last year's intake with the new formulas), applied in `convert_jupascal.py`.
  - `admissions.json`: JUPAS/E-APP dates and rules (copy of `raw/jupas_eapp.json`). The 放榜 tab and deadlines read everything from here.
  - `eapp_programmes.json`: 448 E-APP programmes (catalogue + VTC/UOW gap-fill).
  - `sssdp_subdegree.json`: SSSDP sub-degrees. `retake.json`: HKU/CUHK retaker rules (JUPASCal retake file; years normalised).
  - `data_status.json`: cycle, update date, latest score year per university (footer shows it).
- `scripts/jupas-data/`: converters, `update_all.py` and `raw/` (fixed file names). Fish's yearly guide: `docs/YEARLY_UPDATE.md`.

## Scoring rules worth knowing
- Verdicts: sunny 較有把握 (≥ median), edge 較為進取 (LQ–median), rainy 風險較高 (≥92% of LQ), danger 危險, blocked 未達要求 (requirements not met), nodata 未有往年分數 (no past scores).
- Each programme has its own formula fields: n, must, w, g, x, cap, bonus, alts. The engine searches subject combinations for the best score. HKUST "better of" rules are expanded into `alts`.
- Rainy Day drops only the subjects the student marks as 冇把握 (`drops`). If none are marked, it drops every subject by one level.
- Scores are reference only. Never write anything that reads like an admission guarantee.

## Brand and design
Editorial look, modelled on the Non JUPAS 資訊頻道 site Fish liked: white page, big bold black titles, thin borders, one accent colour.
- Page background: very light blue `#F3F9FC` (cards, header and `Notice`/`FishSays` are white so they stand out; footer band `#E8F2F9`).
- Colours: accent deep #0E6188 (buttons, active nav, links), ocean #1680B0 (small labels), cyan #3FC1D6, navy #0A2C3A, text #0F2D3B, muted #4E6674/#5B6F7C, borders #E3EAEF (inputs #D7E2E9), tinted panels #F5F9FC.
- Type: Noto Sans TC only (no serif). Page titles use `<PageTitle crumb title sub action>` (30px mobile / 40px desktop, weight 900). Card headings are 17px/900.
- Components in `ui.tsx`:
  - `Card`: white, 1px border, rounded-2xl, no shadow.
  - `Seg`: tinted track, white active tab.
  - `Notice` and `FishSays`: tinted panel with a 3px accent top border.
- Buttons: solid pill `rounded-full bg-[#0E6188]`, or outline pill `border-[#D7E2E9]`.
- Shell: sticky top header with text-link nav on desktop (active link plus a 3px underline), and a full-width tinted footer band. On phones the bottom bar has **5 slots**: 儀表板, JUPAS, E-APP, 日程 (`MOBILE_MAIN` in `Planner.tsx`) plus 「更多」, a sheet with the other tabs, 加到主畫面 and 重新開始. When a 「更多」 tab is open, its name shows in the 5th slot. Keep the bar at 5; add new tabs to 「更多」.
- Home-screen reminder (`InstallHint.tsx`): a bottom sheet that opens the **first time the link is opened on a phone** (also on the welcome screen). 「遲啲先」 snoozes it for 3 days; 「唔再提我」 hides it for good. It never shows on desktop, inside Claude, or when already opened from the home screen.
- Assets are in `client/public/brand/`.
- Offline: `client/public/sw.js` (hand-written service worker, registered by `lib/pathway/offline.ts` only on the live https site, never inside an iframe/Claude). Pages are network-first, `/assets/*` cache-first, fonts and other files stale-while-revalidate. It only caches the site's own files. If you change its caching, bump `VERSION` in `sw.js`. `OfflineNote.tsx` shows a bar when the phone is offline.

## Guide pages (懶人包, /guide)
- Content lives in `client/src/content/guides.json` (hand-written, Cantonese; every guide lists its `sources`, always crediting JUPASCal and/or JUPAS/university scoring pages). `pages/Guide.tsx` renders `/guide` and `/guide/:slug`; linked from the footer and the 「更多」 sheet (`guideHref()` in `lib/pathway/privacy.ts`).
- `scripts/prerender-guides.mjs` runs after `vite build` (inside `build:static`): writes static `guide/<slug>/index.html` (title, description, og tags, body text), `sitemap.xml` and `robots.txt`. Add a new guide by editing the JSON only. Every guide page shows the fixed disclaimer 「此乃根據 2025、2026 年收生分數及 2027 年入學要求自動估算，僅供參考，並非保證——實際取錄機會仍視乎學額、面試及其他申請人的情況。」 (Fish's wording; keep it in `Guide.tsx` and the prerender script). Facts must come from official pages; never write anything that reads like an admission guarantee.

## Data the owner maintains
Fish updates the data himself every year (`docs/YEARLY_UPDATE.md`): he replaces files in `scripts/jupas-data/raw/`, runs `pnpm data:update`, and opens a `data/…` PR with the script's summary pasted in. When he sends new JSON or PDFs, put them into `raw/` in the same format and run the script; don't hand-edit the generated JSON. SSSDP sub-degrees are applied for through E-APP or the institutions, **not** JUPAS.
