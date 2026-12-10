# 魚路 Fishway — notes for Claude

JUPAS × E-APP pathway dashboard for HKDSE F5–F6 students and their parents, by Fish Sir (FishEnglish). Based on his booklets 《擇路手記 JUPAS Planner 26/27》 and 《DSE放榜急救包》.

## Audience and voice
- Students on phones first (test at 390px wide), parents second.
- All UI text is in **Cantonese**, in the booklet tone: warm, direct, a bit playful ("唔係唱衰自己，係俾自己有底"). Keep English programme names as they are.
- The mascot (Fish Sir) gives tips through `<FishSays>`. Use it sparingly.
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
```
Vercel settings live in `vercel.json`. There is no `pnpm-lock.yaml` yet: commit the one the first successful install creates. `wouter` is pinned to 3.7.1 because `patches/wouter@3.7.1.patch` only applies to that version.

## Layout
- `client/src/pages/Planner.tsx`: app shell, state, localStorage (`fish-pathway-planner-v1`), share-link import. Routes `/`, `/planner` and `/calculator` all load it.
- `client/src/components/planner/`: Dashboard, Welcome (registration), GradeInput, JupasTab, BandPlanner, DreamReality (programme search), EAppTab, PlanB (升學指南), PathwayMap, ImportPdf, report.ts (canvas PDF), model.ts (dashboard model), ResultsDay.tsx (放榜 tab: real results, three plans, deadlines, checklist), ui.tsx, Logo.tsx, InstallHint.tsx (home-screen reminder; `client/public/manifest.webmanifest` + `brand/apple-touch-icon.png`).
- `client/src/lib/pathway/`:
  - engine.ts: scoring, verdicts, Sunny/Rainy scenarios, interview tags.
  - subjects.ts: labels.
  - dates.ts: deadlines and `RESULTS_EVENTS` (results-day timeline), all computed from the admissions JSON.
  - ics.ts: builds `.ics` calendar files with reminders.
  - pdf.ts: PDF save and import.
  - share.ts: `#plan=` share links.
  - brand.ts.
- `client/src/data/`:
  - `programmes.json`: 422 JUPAS programmes with formulas, LQ/M/UQ and interview info. Built from JUPASCal (MIT; keep `THIRD_PARTY_NOTICES.md`).
  - `scores_2026_overrides.json`: 2026 scores for HKU, HKMU and PolyU. The other universities still use 2025 scores.
  - `admissions_2027.json`: 2027 JUPAS and E-APP dates and rules.
  - `eapp_programmes.json`: 448 E-APP programmes: the E-APP catalogue plus VTC (112) and UOW sub-degrees (22) from `raw/eapp_gapfill_vtc_uow_2027_28.json`. UOW Year-1 bachelors are not included yet.
  - `sssdp_subdegree_2027.json`: 35 SSSDP-funded higher diplomas.
  - `retake.json`: HKU/CUHK rules for retakers using combined results (2026 arrangement, from JUPASCal `retake_2026.json`). Built by `convert_retake.py`. It's shown when the profile year is 重讀／自修 (`Student.retake`); the scores themselves don't include the deduction.
- `scripts/jupas-data/`: converters and raw source files. The README has the yearly update steps.

## Scoring rules worth knowing
- Verdicts: sunny 較有把握 (≥ median), edge 較為進取 (LQ–median), rainy 風險較高 (≥92% of LQ), danger 危險, blocked 未達要求 (requirements not met), nodata 未有往年分數 (no past scores).
- Each programme has its own formula fields: n, must, w, g, x, cap, bonus, alts. The engine searches subject combinations for the best score. HKUST "better of" rules are expanded into `alts`.
- Rainy Day drops only the subjects the student marks as 冇把握 (`drops`). If none are marked, it drops every subject by one level.
- Scores are reference only. Never write anything that reads like an admission guarantee.

## Brand
Ocean #1680B0, deep #0E6188, cyan #3FC1D6, navy #0A2C3A, text #0F2D3B, page background #F3F9FC. Assets are in `client/public/brand/`.

## Data the owner maintains
Fish updates the data himself every year. When he sends new JSON or PDFs, convert them with the scripts in `scripts/jupas-data/`; don't hand-edit the big JSON files. SSSDP sub-degrees are applied for through E-APP or the institutions, **not** JUPAS.
