import { useMemo, useState } from "react";
import { Target } from "lucide-react";
import { fmt, type Programme, type Student } from "@/lib/pathway/engine";
import { SUBJECT_LABEL } from "@/lib/pathway/subjects";
import { gainsPerSubject, targetPlans } from "@/lib/pathway/target";
import { Seg } from "./ui";

/** 「要幾多分先夠？」：最少升幾級先去到 Median／LQ */
export default function TargetPlan({ p, st }: { p: Programme; st: Student }) {
  const [open, setOpen] = useState(false);
  const [goal, setGoal] = useState<"m" | "l">("m");
  const r = useMemo(() => (open ? targetPlans(p, st, goal) : null), [open, goal, p, st]);
  const gains = useMemo(() => (open ? gainsPerSubject(p, st).filter((g) => g.gain > 0).slice(0, 4) : []), [open, p, st]);
  if (p.m == null || p.l == null) return null;
  const goalName = goal === "m" ? "Median" : "LQ";

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-[#D7E2E9] bg-white px-3 py-1.5 text-[13px] font-bold text-[#0E6188] hover:border-[#0E6188]">
        <Target className="size-4" />要幾多分先夠？
      </button>
    );
  }
  return (
    <div className="mt-2 rounded-xl border border-[#E3EAEF] bg-[#F5F9FC] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[14px] font-black text-[#0F2D3B]">🎯 要幾多分先夠？</p>
        <Seg value={goal} onChange={(v) => setGoal(v as "m" | "l")} options={[{ v: "m", label: `夠 Median ${fmt(p.m)}` }, { v: "l", label: `夠 LQ ${fmt(p.l)}` }]} />
      </div>

      {r?.status === "met" && (
        <p className="mt-2 text-[13px] leading-6 text-[#2F5B3E]">你嘅估算分數達到往年 {goalName}（{fmt(r.now)} ≥ {fmt(r.need)}）；實際要求及取錄情況每年可以唔同。</p>
      )}

      {r?.status === "plans" && (
        <>
          <p className="mt-2 text-[13px] leading-6 text-[#3F5566]">最少要升 <b className="text-[#0F2D3B]">{r.plans[0].steps} 級</b>先夠 {goalName}（而家 {fmt(r.now)}，要 {fmt(r.need)}）。可以咁升：</p>
          <ol className="mt-1.5 space-y-1.5">
            {r.plans.map((pl, i) => (
              <li key={i} className="rounded-lg border border-[#E3EAEF] bg-white px-3 py-2">
                <p className="text-[11px] font-bold text-[#1680B0]">方案 {i + 1}</p>
                <div className="mt-0.5 flex flex-wrap gap-1.5">
                  {pl.ups.map((u) => (
                    <span key={u.s} className="rounded-full bg-[#EAF5FA] px-2 py-0.5 text-[13px] font-bold text-[#0E6188]">{SUBJECT_LABEL[u.s]} {u.from} → {u.to}</span>
                  ))}
                </div>
                <p className="mt-1 text-[12px] text-[#4E6674]">計到 <b className="font-mono text-[#0F2D3B]">{fmt(pl.score)}</b> 分</p>
              </li>
            ))}
          </ol>
        </>
      )}

      {r?.status === "far" && (
        <p className="mt-2 text-[13px] leading-6 text-[#7A3E12]">而家 {fmt(r.now)} 分，要升超過 {r.maxSteps} 級先夠 {goalName}（{fmt(r.need)}）。可以當 Dream 擺 Band A，亦可以睇吓相近課程，並比較往年分數、入學要求同其他後備選擇。</p>
      )}

      {gains.length > 0 && (
        <p className="mt-2 text-[12px] leading-5 text-[#4E6674]">每科升一級加幾多分：{gains.map((g) => `${SUBJECT_LABEL[g.s]} +${fmt(g.gain)}`).join("、")}</p>
      )}
      <p className="mt-1.5 text-[11px] leading-5 text-[#8A989D]">只升你已經有嘅科，亦計埋 332A33 同課程入學要求。分數只作參考，唔代表取錄機會。</p>
    </div>
  );
}
