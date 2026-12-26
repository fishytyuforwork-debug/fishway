import { useMemo, useState } from "react";
import verifiedFacts from "@/data/verified_programme_facts.json";
import DS from "@/data/data_status.json";
// The overlay is cycle-specific; never display 2027/28 facts in a later cycle.
const VERIFIED = (DS.cycle === 2027 ? verifiedFacts : {}) as Record<string, { name: string; name_zh?: string; requirements: string; fees: string; source: string; verified: string }>;
import { Plus, Search, Trash2 } from "lucide-react";
import {
  applyScenario, checkProgramme, dataTags, fmt, LATEST_SCORE_YEAR, naTags, retakeNote, PROGRAMME_MAP, PROGRAMMES, subjectLink, VERDICT_LABEL,
  type ProgrammeCheck, type Student,
} from "@/lib/pathway/engine";
import { ELECTIVE_OPTIONS, FIELD_LABEL, SUBJECT_LABEL, UNI_LABEL, UNI_ORDER, uniName, type SubjectKey } from "@/lib/pathway/subjects";
import { applyExtra, inUnis, sortChecks, SORTS, type SortKey } from "@/lib/pathway/filters";
import { TIERS, inTier, tierCounts, type Tier } from "@/lib/pathway/tiers";
import TargetPlan from "./TargetPlan";
import { Card, DataTags, ExtLink, FishSays, Seg, StepTitle, VerdictPill } from "./ui";

function ScoreBar({ c }: { c: ProgrammeCheck }) {
  const { score } = c;
  if (c.p.m == null || c.p.l == null) return null;
  const p = { ...c.p, m: c.p.m, l: c.p.l };
  const hi = Math.max(p.q ?? p.m, score ?? 0, p.m) * 1.06;
  const lo = Math.min(p.l, score ?? p.l) * 0.9;
  const pos = (v: number) => `${Math.max(0, Math.min(100, ((v - lo) / (hi - lo)) * 100))}%`;
  return (
    <div className="relative mt-3 h-9">
      <div className="absolute inset-x-0 top-3 h-2 rounded-full bg-[#E0EFF6]" />
      <div className="absolute top-3 h-2 rounded-full bg-[#F4D48A]" style={{ left: pos(p.l), width: `calc(${pos(p.m)} - ${pos(p.l)})` }} />
      <div className="absolute top-3 h-2 rounded-r-full bg-[#BFD9C3]" style={{ left: pos(p.m), right: 0 }} />
      {([["LQ", p.l], ["M", p.m], ...(p.q ? [["UQ", p.q]] : [])] as [string, number][]).map(([k, v]) => (
        <span key={k} className="absolute top-0 -translate-x-1/2 text-center font-mono text-[9px] text-[#6B7C88]" style={{ left: pos(v) }}>
          <i className="mx-auto mt-[11px] block h-3 w-px bg-[#6B7C88]" />{k}
        </span>
      ))}
      {score !== null && <span className="absolute top-[7px] size-4 -translate-x-1/2 rounded-full border-2 border-white bg-[#0E6188] shadow" style={{ left: pos(score) }} title={`你：${fmt(score)}`} />}
    </div>
  );
}

import RETAKE from "@/data/retake.json";
import { breakdownOf } from "@/lib/pathway/breakdown";
import { aplNote, olCounted, olNote } from "@/lib/pathway/extras";
import { officialUrl, sourceInfo } from "@/lib/pathway/source";
const RT_YEAR = RETAKE.year;

export function ProgrammeCard({ c, rainy, onRemove, retake, st }: { c: ProgrammeCheck; rainy: ProgrammeCheck; onRemove?: () => void; retake?: boolean; st?: Student }) {
  const { p } = c;
  const verified = VERIFIED[p.c];
  const rt = retake ? retakeNote(p) : null;
  const bd = breakdownOf(c, st?.grades ?? ({} as never), st?.ol);
  const src = sourceInfo(p);
  const extraNotes = [
    olCounted(p, st?.ol) ? `已將你嘅其他語言成績計入（按${uniName(p)}嘅官方換算表）` : olNote(p, st?.ol),
    aplNote(p, st?.apl),
  ].filter((x): x is string => !!x);
  const url = officialUrl(p);
  return (
    <Card className="!p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-bold tracking-wide text-[#1680B0]">{uniName(p)} · {p.c}{p.ss ? " · SSSDP" : ""} <DataTags p={p} className="ml-1 font-sans" /></p>
          <h3 className="mt-0.5 font-bold leading-snug text-[#0E6188]">{verified?.name_zh || p.z || verified?.name || p.t}</h3>
          {(verified?.name_zh || p.z) && <p className="text-[12px] text-[#6B7C88]">{verified?.name || p.t}</p>}
        </div>
        {onRemove && <button type="button" onClick={onRemove} aria-label="移除" className="rounded-lg p-1.5 text-[#8A989D] hover:bg-[#FFF0E9] hover:text-[#A24527]"><Trash2 className="size-4" /></button>}
      </div>
      {verified && <div className="mt-3 rounded-xl bg-[#F5F9FC] p-3 text-[12px] leading-5 text-[#1E4A5F]"><p className="font-bold">2027/28 已核對資料（一般要求及首年學費）</p><p>入學要求：{verified.requirements}</p><p>學費：{verified.fees}</p><p>核對日期：{verified.verified} · <ExtLink href={verified.source}>JUPAS 課程資料</ExtLink></p><p>資料可能更新；資格、完整要求及計分方法以院校最新公布為準。</p></div>}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <VerdictPill v={c.verdict} label={c.verdict === "blocked" ? `✕ ${c.reason}` : VERDICT_LABEL[c.verdict]} />
        <span className="text-[11px] text-[#6B7C88]">Rainy Day：</span>
        <VerdictPill v={rainy.verdict} label={VERDICT_LABEL[rainy.verdict]} />
      </div>
      <div className="mt-3 grid grid-cols-4 gap-2 text-center">
        {[["你嘅分", c.score], ["LQ", p.l], ["Median", p.m], ["UQ", p.q]].map(([k, v]) => (
          <div key={k as string} className={`rounded-xl py-2 ${k === "你嘅分" ? "bg-[#0E6188] text-white" : "bg-[#EAF5FA] text-[#0E6188]"}`}>
            <p className="text-[10px] opacity-75">{k}</p>
            <p className="font-mono text-base font-bold">{fmt(v as number | null)}</p>
          </div>
        ))}
      </div>
      <p className="mt-2 text-[11px] text-[#506878]">{p.m == null ? "未有往年中位數資料" : `往年收生分數：${p.y} 年${p.k !== "exact" ? "（估算或成績組合，未必可直接比較）" : ""}`}。計算只作參考，請核對院校最新要求及計分方法。</p>
      {c.verdict === "nodata" && c.reason && <p className="mt-1 text-[12px] text-[#A24527]">{c.reason}；請到院校官網核實。</p>}
      <ScoreBar c={c} />
      {bd && (
        <details className="mt-2 rounded-xl border border-[#E3EAEF] bg-white">
          <summary className="cursor-pointer px-3 py-2 text-[13px] font-bold text-[#0E6188]">點樣計出 {fmt(c.score)} 分？</summary>
          <div className="overflow-x-auto px-3 pb-3">
            <table className="w-full min-w-[300px] border-collapse text-left text-[12px] leading-5 text-[#0F2D3B]">
              <thead><tr className="text-[#5B6F7C]"><th className="py-1 font-bold">科目</th><th className="py-1 font-bold">等級</th><th className="py-1 text-right font-bold">分</th><th className="py-1 text-right font-bold">加權</th><th className="py-1 text-right font-bold">小計</th></tr></thead>
              <tbody>
                {bd.rows.map((r) => (
                  <tr key={r.label + (r.extra ? "x" : "")} className="border-t border-[#EEF2F5]">
                    <td className="py-1">{r.label}{r.extra && <span className="ml-1 text-[10px] text-[#8A6A2A]">額外</span>}</td><td className="py-1">{r.level}</td>
                    <td className="py-1 text-right font-mono">{fmt(r.pts)}</td><td className="py-1 text-right font-mono">×{r.w}</td><td className="py-1 text-right font-mono font-bold">{fmt(r.sub)}</td>
                  </tr>
                ))}
                {bd.bonus > 0 && <tr className="border-t border-[#EEF2F5]"><td className="py-1" colSpan={4}>第六科額外分（科大）</td><td className="py-1 text-right font-mono font-bold">{fmt(bd.bonus)}</td></tr>}
                <tr className="border-t-2 border-[#0E6188]/30"><td className="py-1.5 font-black" colSpan={4}>總分（課程用呢個同 Median 比）</td><td className="py-1.5 text-right font-mono font-black text-[#0E6188]">{fmt(bd.total)}</td></tr>
              </tbody>
            </table>
            <p className="mt-1 text-[11px] leading-5 text-[#6B7C88]">魚路會試晒你嘅科目組合，揀對你最高分嗰個計法，同大學「取最佳科目」嘅做法一樣。計分方法以大學公布為準。</p>
          </div>
        </details>
      )}
      {(extraNotes.length > 0) && <ul className="mt-2 space-y-1 text-[12px] leading-5 text-[#6B7C88]">{extraNotes.map((n) => <li key={n}>ⓘ {n}</li>)}</ul>}
      <div className="mt-2 space-y-1.5 text-[13px] leading-6 text-[#506878]">
        {c.score !== null && c.verdict !== "nodata" && (
          <p>{c.gapMedian > 0 ? <>距離 Median 仲差 <b className="text-[#A24527]">{fmt(c.gapMedian)}</b> 分</> : <>高過 Median <b className="text-[#2F5B3E]">{fmt(-c.gapMedian)}</b> 分</>}
            {c.used.length > 0 && <> · 計分用咗：{c.used.map((s) => SUBJECT_LABEL[s]).join("、")}</>}</p>
        )}
        {dataTags(p).map((d) => <p key={d.label} className="rounded-xl bg-[#FFF8E8] px-3 py-2 text-[12px] leading-5 text-[#7A5A12]"><b>{d.label}</b>：{d.hint}</p>)}
        {rt && <p className="rounded-xl bg-[#FBEBDD] px-3 py-2 text-[12px] leading-5 text-[#7A3E12]"><b>🔁 重考生注意</b>：{rt.detail}<span className="text-[#A0785A]">（{RT_YEAR} 年安排，以大學最新公布為準）</span></p>}
        {naTags(p).map((n) => (
          <p key={n.label} className="rounded-xl bg-[#EAF5FA] px-3 py-2 text-[12px] leading-5 text-[#1E4A5F]"><b className="text-[#0E6188]">🎤 {n.label}</b>{n.detail && <>：{n.detail}</>}<span className="text-[#8A989D]">（上年安排）</span></p>
        ))}
        {c.upgrade && c.gapMedian > 0 && <p>📈 最抵追：<b>{SUBJECT_LABEL[c.upgrade.s]}</b> 升一級 = +{fmt(c.upgrade.gain)} 分</p>}
        {st && (c.verdict === "edge" || c.verdict === "rainy" || c.verdict === "danger") && <TargetPlan p={p} st={st} />}
        {!verified && p.k !== "exact" && <p className="text-[12px] text-[#8A6A2A]">⚠ 估算：{p.n ?? "計分方法未完全公開"}</p>}
        {!verified && p.k === "exact" && p.n && <p className="text-[12px] text-[#6B7C88]">ℹ {p.n}</p>}
        <div className="rounded-xl border border-[#E3EAEF] bg-[#F8FBFD] px-3 py-2 text-[11px] leading-5 text-[#6B7C88]">
          <p className="font-bold text-[#4E6674]">資料來源</p>
          <p>分數：{src.scores}</p>
          <p>{src.formula}（整理自 <ExtLink href="https://jupascal.com">JUPASCal</ExtLink>）</p>
          {url && <p><ExtLink href={url}>官方 JUPAS 課程頁</ExtLink>：入學要求、收生資料以大學公布為準</p>}
          <p>魚路資料更新：{DS.updated}</p>
          <p>此乃根據 2025、2026 年收生分數及 2027 年入學要求自動估算，僅供參考，並非保證——實際取錄機會仍視乎學額、面試及其他申請人的情況。</p>
        </div>
      </div>
    </Card>
  );
}

export default function DreamReality({ st, list, setList, embedded, defaultField }: { st: Student; list: string[]; setList: (l: string[]) => void; embedded?: boolean; defaultField?: string }) {
  const [q, setQ] = useState("");
  const [unis, setUnis] = useState<string[]>([]);
  const [latestOnly, setLatestOnly] = useState(false);
  const [noInterview, setNoInterview] = useState(false);
  const [sort, setSort] = useState<SortKey>("default");
  const [mode, setMode] = useState<"search" | "suggest">("search");
  const [field, setField] = useState(defaultField ?? "ALL");
  const [subj, setSubj] = useState<SubjectKey | "">("");
  const rainySt = applyScenario(st, "rainy");

  const [tier, setTier] = useState<Tier>("ALL");
  // 先按搜尋／院校／範疇篩，再逐個計；數字係成個篩選結果，唔係淨係顯示嗰 60 個
  const checked = useMemo(() => {
    const kw = q.trim().toLowerCase();
    // 打咗課程名／Code 就搵晒所有範疇，唔好俾預設興趣範疇收埋課程
    const fld = kw ? "ALL" : field;
    const ps = PROGRAMMES.filter((p) => inUnis(p.u, unis) && (fld === "ALL" || p.fd?.includes(fld)) && (!subj || subjectLink(p, subj)) && (!kw || p.t.toLowerCase().includes(kw) || (VERIFIED[p.c]?.name.toLowerCase().includes(kw) ?? false) || p.c.toLowerCase().includes(kw) || (p.z ?? "").includes(q.trim()) || (VERIFIED[p.c]?.name_zh ?? "").includes(q.trim())));
    return applyExtra(ps.map((p) => checkProgramme(p, st)), { latestOnly, noInterview });
  }, [q, unis, st, field, subj, latestOnly, noInterview]);
  const counts = useMemo(() => tierCounts(checked), [checked]);

  const results = useMemo(() => {
    if (mode === "suggest") {
      return checked.filter((c) => c.verdict === "sunny" || c.verdict === "edge")
        .sort((a, b) => (a.verdict === b.verdict ? a.gapMedian - b.gapMedian : a.verdict === "sunny" ? -1 : 1)).slice(0, 40);
    }
    return sortChecks(checked.filter((c) => inTier(c, tier)), sort).slice(0, 60);
  }, [checked, mode, tier, sort]);

  const mine = list.map((c) => PROGRAMME_MAP.get(c)).filter(Boolean).map((p) => ({ c: checkProgramme(p!, st), r: checkProgramme(p!, rainySt) }));
  const add = (code: string) => !list.includes(code) && list.length < 20 && setList([...list, code]);

  return (
    <div>
      {!embedded && <StepTitle no="03" kicker="DREAM VS REALITY" title="你嘅 Dream Programme 差幾多分？" sub={<>每個課程用返佢自己嘅計分方法（加權、指定科目）計，再同收生 LQ／Median／UQ 比。Fish 建議：<b>用 Median 睇，唔好用 LQ</b>，LQ 每年郁得好大，會俾假希望。</>} />}

      <Card className="mb-4">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Seg value={mode} onChange={setMode} options={[{ v: "search", label: "搵課程" }, { v: "suggest", label: "幫我搵：我夠分嘅課程" }]} />
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#8A989D]" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="課程名（中／英）或 JUPAS Code，例如 護理 / Nursing / JS3648"
            className="h-11 w-full rounded-xl border border-[#0E6188]/15 bg-white pl-9 pr-3 text-sm text-[#0E6188] outline-none focus:border-[#1680B0] focus:ring-4 focus:ring-[#1680B0]/10" />
        </div>
        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
          <button type="button" onClick={() => setUnis([])}
            className={`shrink-0 rounded-full border px-3 py-1 text-xs font-bold ${unis.length === 0 ? "border-[#0E6188] bg-[#0E6188] text-white" : "border-[#0E6188]/15 bg-white text-[#0E6188]"}`}>全部</button>
          {UNI_ORDER.map((u) => (
            <button key={u} type="button" aria-pressed={unis.includes(u)} onClick={() => setUnis(unis.includes(u) ? unis.filter((x) => x !== u) : [...unis, u])}
              className={`shrink-0 rounded-full border px-3 py-1 text-xs font-bold ${unis.includes(u) ? "border-[#0E6188] bg-[#0E6188] text-white" : "border-[#0E6188]/15 bg-white text-[#0E6188]"}`}>
              {UNI_LABEL[u]}
            </button>
          ))}
        </div>
        {q.trim() && field !== "ALL" && <p className="mt-2 text-[12px] text-[#4E6674]">搜尋緊所有範疇（打咗字就唔會用「{FIELD_LABEL[field]}」篩選）</p>}
        <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1">
          {["ALL", ...Object.keys(FIELD_LABEL)].map((f) => (
            <button key={f} type="button" onClick={() => setField(f)}
              className={`shrink-0 rounded-full border px-3 py-1 text-xs font-bold ${field === f ? "border-[#1680B0] bg-[#DCEEF6] text-[#1D4E89]" : "border-[#1680B0]/15 bg-white text-[#4E6674]"}`}>
              {f === "ALL" ? "所有範疇" : FIELD_LABEL[f]}
            </button>
          ))}
        </div>
        <label className="mt-2 flex flex-wrap items-center gap-2 text-xs font-bold text-[#4E6674]">
          同呢科有關（入學要求／計分加重）：
          <select value={subj} onChange={(e) => setSubj(e.target.value as SubjectKey | "")} className="h-9 rounded-lg border border-[#1680B0]/20 bg-white px-2 text-sm text-[#1D4E89]">
            <option value="">不限</option>
            {(["M1M2", ...ELECTIVE_OPTIONS, "CHI", "ENG", "MATH"] as SubjectKey[]).map((k) => <option key={k} value={k}>{SUBJECT_LABEL[k]}</option>)}
          </select>
          <span className="font-normal text-[#8A989D]">{mode === "search" ? <>{counts.n[tier]} 個課程{results.length < counts.n[tier] ? `（頭 ${results.length} 個）` : ""}</> : <>{results.length} 個課程</>}</span>
        </label>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-bold text-[#4E6674]">
          <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={latestOnly} onChange={(e) => setLatestOnly(e.target.checked)} className="size-4 accent-[#0E6188]" />只睇 {LATEST_SCORE_YEAR} 年分數</label>
          <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={noInterview} onChange={(e) => setNoInterview(e.target.checked)} className="size-4 accent-[#0E6188]" />排除已記錄面試／作品集（未記錄不代表無要求）</label>
          {mode === "search" && <label className="inline-flex items-center gap-1.5">排序：
            <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label="排序" className="h-8 rounded-lg border border-[#1680B0]/20 bg-white px-2 text-xs text-[#1D4E89]">
              {SORTS.map((s) => <option key={s.v} value={s.v}>{s.label}</option>)}
            </select></label>}
        </div>
        {mode === "search" && st.grades && (
          <div className="mt-3">
            <div className="flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label="按你嘅分數篩選">
              {TIERS.map((x) => (
                <button key={x.v} type="button" aria-pressed={tier === x.v} onClick={() => setTier(x.v)} disabled={x.v !== "ALL" && counts.n[x.v] === 0}
                  className={`shrink-0 rounded-full border px-3 py-1 text-xs font-bold disabled:opacity-40 ${tier === x.v ? "border-[#0E6188] bg-[#0E6188] text-white" : "border-[#D7E2E9] bg-white text-[#0E6188]"}`}>
                  {x.label} <span className="font-mono">{counts.n[x.v]}</span>
                </button>
              ))}
            </div>
            {counts.uq > 0 && <p className="mt-1 text-[11px] text-[#6B7C88]">其中 {counts.uq} 個你已經高過 UQ。數字按目前嘅院校／範疇／關鍵字計，分數只作參考，唔代表取錄機會。</p>}
          </div>
        )}
        <ul className="mt-3 max-h-[420px] divide-y divide-[#0E6188]/8 overflow-y-auto">
          {results.map((c) => (
            <li key={c.p.c} className="flex items-center gap-3 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[10px] text-[#1680B0]">{uniName(c.p)} · {c.p.c} <DataTags p={c.p} className="ml-1 font-sans" /></p>
                <p className="truncate text-sm font-semibold text-[#0F2D3B]">{VERIFIED[c.p.c]?.name_zh || c.p.z || VERIFIED[c.p.c]?.name || c.p.t}</p>
                {(VERIFIED[c.p.c]?.name_zh || c.p.z) && <p className="truncate text-[11px] text-[#506878]">{VERIFIED[c.p.c]?.name || c.p.t}</p>}
                <p className="text-[11px] text-[#6B7C88]">你 {fmt(c.score)} · Median {fmt(c.p.m)}{c.p.k !== "exact" ? " · 估算" : ""}{subj && subjectLink(c.p, subj) ? ` · ${SUBJECT_LABEL[subj]}${subjectLink(c.p, subj) === "req" ? "：入學要求" : "：計分加重"}` : ""}{naTags(c.p).length ? ` · 🎤 ${naTags(c.p).map((n) => n.label).join("／")}` : ""}{st.retake && retakeNote(c.p) ? ` · 🔁 ${retakeNote(c.p)!.short}` : ""}</p>
              </div>
              <VerdictPill v={c.verdict} label={VERDICT_LABEL[c.verdict].split(" ")[0]} />
              <button type="button" disabled={list.includes(c.p.c)} onClick={() => add(c.p.c)} aria-label="加入"
                className="rounded-lg border border-[#0E6188]/15 p-1.5 text-[#0E6188] hover:bg-[#E0EFF6] disabled:opacity-30"><Plus className="size-4" /></button>
            </li>
          ))}
          {results.length === 0 && <li className="py-6 text-center text-sm text-[#6B7C88]">{mode === "suggest" ? "以而家嘅成績未搵到夠 LQ 嘅課程——去 Step 5 睇睇副學位／SSSDP／其他路。" : "搵唔到，試吓其他關鍵字。"}</li>}
        </ul>
      </Card>

      {!embedded && (<>
      <h3 className="mb-2 text-xl font-black tracking-tight text-[#0F2D3B]">我嘅清單（{list.length}/20）</h3>
      {mine.length === 0 && <Card><p className="text-sm text-[#6B7C88]">撳上面嘅「＋」加入你心儀嘅課程，最多 20 個（即係 JUPAS 20 個 choice）。</p></Card>}
      <div className="grid gap-3 lg:grid-cols-2">
        {mine.map(({ c, r }) => <ProgrammeCard key={c.p.c} c={c} rainy={r} retake={st.retake} st={st} onRemove={() => setList(list.filter((x) => x !== c.p.c))} />)}
      </div>
      <div className="mt-4">
        <FishSays>Sunny Day 唔代表可以鬆懈；Rainy Day 都唔代表冇得救。睇清楚「最抵追」嗰科——好多時候一科升一級，已經可以由 LQ 跳上 Median。但如果全部科都想衝，壓力會好大，揀一兩科主攻就夠。</FishSays>
      </div>
      </>)}
    </div>
  );
}
