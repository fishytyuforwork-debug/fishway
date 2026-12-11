import { useMemo } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { LEVELS, SUBJECT_LABEL, uniName, type Level, type SubjectKey } from "@/lib/pathway/subjects";
import { PROGRAMME_MAP, VERDICT_LABEL, best5Raw, checkProgramme, fmt, type Grades, type Student, type Verdict } from "@/lib/pathway/engine";
import { Card, DataTags, Notice, VerdictPill } from "./ui";

/** 「如果…會點？」：而家成績 vs 方案 B／C，睇邊個 choice 嘅判斷會變 */
const ORDER: SubjectKey[] = ["CHI", "ENG", "MATH", "M1M2"];
const RANK: Record<Verdict, number> = { sunny: 5, edge: 4, rainy: 3, danger: 2, nodata: 1, blocked: 0 };
const COLS = ["而家", "方案 B", "方案 C"];

const shift = (g: Grades, by: 1 | -1): Grades => {
  const o: Grades = {};
  for (const [s, l] of Object.entries(g) as [SubjectKey, Level][]) {
    const i = LEVELS.indexOf(l) - by; // LEVELS 由高到低排
    o[s] = LEVELS[Math.max(0, Math.min(LEVELS.length - 1, i))];
  }
  return o;
};

type Props = { st: Student; list: string[]; happy: string[]; sets: Grades[]; setSets: (s: Grades[]) => void; onGo: (t: string) => void };

export default function WhatIf({ st, list, happy, sets, setSets, onGo }: Props) {
  const base = st.grades;
  // 方案 B／C 只保留而家有嘅科目；未改過就跟住而家成績
  const plans = [0, 1].map((i) => { const p = sets[i] ?? {}; const o: Grades = {}; for (const s of Object.keys(base) as SubjectKey[]) o[s] = p[s] ?? base[s]; return o; });
  const all = [base, ...plans];
  const subjects = [...ORDER.filter((s) => s in base), ...(Object.keys(base) as SubjectKey[]).filter((s) => !ORDER.includes(s))];
  const setPlan = (i: number, g: Grades) => { const n = [...plans]; n[i] = g; setSets(n); };

  const codes = (list.length ? list : happy).filter((c) => PROGRAMME_MAP.has(c)).slice(0, 20);
  const rows = useMemo(() => codes.map((c) => {
    const p = PROGRAMME_MAP.get(c)!;
    const r = all.map((g) => checkProgramme(p, { ...st, grades: g }));
    return { c, p, r, changed: r.some((x) => x.verdict !== r[0].verdict) };
  }), [codes.join(), JSON.stringify(all), st.csd, st.retake]); // eslint-disable-line react-hooks/exhaustive-deps
  const moved = [1, 2].map((k) => rows.filter((x) => x.r[k].verdict !== x.r[0].verdict));
  const ups = [1, 2].map((k) => moved[k - 1].filter((x) => RANK[x.r[k].verdict] > RANK[x.r[0].verdict]).length);

  return (
    <Card className="mt-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[12px] font-bold text-[#1680B0]">WHAT-IF</p>
          <h2 className="text-[17px] font-black text-[#0F2D3B]">如果…會點？</h2>
          <p className="mt-1 text-[13px] leading-6 text-[#4E6674]">改兩套「如果」成績，即刻睇你 JUPAS 次序入面邊個 choice 會變。唔係唱衰自己，係俾自己有底。</p>
        </div>
      </div>

      {/* 成績對照 */}
      <div className="mt-4 max-w-[560px] overflow-hidden rounded-xl border border-[#E3EAEF]">
        <div className="grid grid-cols-[minmax(0,1fr)_64px_76px_76px] items-center gap-1 bg-[#F5F9FC] px-3 py-2 text-[12px] font-bold text-[#4E6674]">
          <span>科目</span>{COLS.map((c) => <span key={c} className="text-center">{c}</span>)}
        </div>
        {subjects.map((s) => (
          <div key={s} className="grid grid-cols-[minmax(0,1fr)_64px_76px_76px] items-center gap-1 border-t border-[#EEF2F5] px-3 py-1.5">
            <span className="truncate text-[13px] font-bold text-[#0F2D3B]">{SUBJECT_LABEL[s]}</span>
            <span className="text-center font-mono text-[14px] font-bold text-[#0F2D3B]">{base[s]}</span>
            {plans.map((g, i) => (
              <select key={i} aria-label={`${COLS[i + 1]} ${SUBJECT_LABEL[s]}`} value={g[s]} onChange={(e) => setPlan(i, { ...g, [s]: e.target.value as Level })}
                className={`h-8 w-full rounded-lg border px-1 text-center font-mono text-[14px] font-bold ${g[s] !== base[s] ? "border-[#0E6188] bg-[#EAF5FA] text-[#0E6188]" : "border-[#D7E2E9] bg-white text-[#0F2D3B]"}`}>
                {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            ))}
          </div>
        ))}
        <div className="grid grid-cols-[minmax(0,1fr)_64px_76px_76px] items-center gap-1 border-t border-[#E3EAEF] bg-[#F5F9FC] px-3 py-2">
          <span className="text-[12px] text-[#4E6674]">最佳五科（7 分制）</span>
          {all.map((g, i) => <span key={i} className="text-center font-mono text-[15px] font-black text-[#0E6188]">{best5Raw(g)}</span>)}
        </div>
      </div>

      <div className="mt-2 space-y-1.5">
        {plans.map((_, i) => (
          <div key={i} className="flex flex-wrap items-center gap-1.5 text-[12px]">
            <span className="w-14 font-bold text-[#4E6674]">{COLS[i + 1]}</span>
            <button type="button" onClick={() => setPlan(i, shift(base, 1))} className="rounded-full border border-[#D7E2E9] px-2.5 py-1 font-bold text-[#0E6188]">全部升一級</button>
            <button type="button" onClick={() => setPlan(i, shift(base, -1))} className="rounded-full border border-[#D7E2E9] px-2.5 py-1 font-bold text-[#A4581F]">全部跌一級</button>
            <button type="button" onClick={() => setPlan(i, { ...base })} className="inline-flex items-center gap-1 rounded-full border border-[#D7E2E9] px-2.5 py-1 font-bold text-[#5B6F7C]"><RotateCcw className="size-3" />重設</button>
          </div>
        ))}
      </div>

      {/* 課程對照 */}
      {codes.length === 0 ? (
        <Notice className="mt-4">
          <p className="text-[13px] leading-6">你未揀 JUPAS choice。<button type="button" onClick={() => onGo("jupas")} className="font-bold text-[#0E6188] underline">去 JUPAS 排次序 <ArrowRight className="inline size-3.5" /></button> 之後返嚟比較。</p>
        </Notice>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {[0, 1].map((i) => (
              <div key={i} className="rounded-xl border border-[#E3EAEF] bg-[#F5F9FC] px-3 py-2.5">
                <p className="text-[12px] font-bold text-[#4E6674]">{COLS[i + 1]}</p>
                <p className="text-[14px] font-black text-[#0F2D3B]">{moved[i].length ? `${moved[i].length} 個 choice 會變` : "冇 choice 會變"}</p>
                {moved[i].length > 0 && <p className="text-[12px] text-[#4E6674]">{ups[i]} 個好咗、{moved[i].length - ups[i]} 個差咗</p>}
              </div>
            ))}
          </div>
          <ul className="mt-3 divide-y divide-[#EEF2F5] rounded-xl border border-[#E3EAEF]">
            {rows.map(({ c, p, r, changed }, idx) => (
              <li key={c} className={`px-3 py-2.5 ${changed ? "bg-[#FFFBF3]" : ""}`}>
                <p className="text-[13px] leading-5 text-[#0F2D3B]"><span className="mr-1 font-mono text-[11px] text-[#8A989D]">{list.length ? `#${idx + 1}` : ""} {c}</span><b>{p.t}</b> <span className="text-[12px] text-[#4E6674]">· {uniName(p)}</span> <DataTags p={p} /></p>
                <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                  {r.map((x, k) => (
                    <div key={k} className={`min-w-0 rounded-lg px-1.5 py-1 text-center ${k > 0 && x.verdict !== r[0].verdict ? "ring-2 ring-[#E8A04A]" : ""}`}>
                      <p className="text-[10px] text-[#8A989D]">{COLS[k]}</p>
                      <VerdictPill v={x.verdict} label={VERDICT_LABEL[x.verdict]} />
                      <p className="mt-0.5 font-mono text-[11px] text-[#4E6674]">{x.score == null ? "—" : fmt(x.score)}</p>
                    </div>
                  ))}
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[12px] leading-5 text-[#5B6F7C]">橙框＝同而家唔同。分數用每個課程自己嘅計分方法計，只作參考，唔代表取錄機會。</p>
        </>
      )}
    </Card>
  );
}
