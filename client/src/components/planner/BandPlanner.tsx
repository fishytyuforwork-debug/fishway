import { useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, Heart } from "lucide-react";
import { applyScenario, naTags, rainyDesc, retakeNote } from "@/lib/pathway/engine";
import { ProgrammeCard } from "./DreamReality";
import Backups from "./Backups";
import { checkProgramme, fmt, PROGRAMME_MAP, VERDICT_LABEL, type Student } from "@/lib/pathway/engine";
import { uniName } from "@/lib/pathway/subjects";
import { Card, CheckMark, DataTags, FishSays, StepTitle, VerdictPill } from "./ui";

export const BANDS = [
  { b: "A", from: 0, to: 3, hint: "約 82–90% 派位喺呢度發生" },
  { b: "B", from: 3, to: 6, hint: "約 5–6%；開始放 SSSDP" },
  { b: "C", from: 6, to: 10, hint: "機會較低，SSSDP 仍有意義" },
  { b: "D", from: 10, to: 15, hint: "每個都要係你願意讀" },
  { b: "E", from: 15, to: 20, hint: "最後安全網，唔係垃圾桶" },
];
export const bandOf = (i: number) => BANDS.find((x) => i >= x.from && i < x.to)?.b ?? "E";
export const bandLabel = (i: number) => { const b = BANDS.find((x) => i >= x.from && i < x.to) ?? BANDS[4]; return `${b.b}${i - b.from + 1}`; };

/** Band A 一句總結（似 JUPASCal 嘅組合分析，加埋 Rainy Day） */
export function bandSummary(st: Student, list: string[]) {
  const rainySt = applyScenario(st, "rainy");
  const A = list.slice(0, 3).map((c) => PROGRAMME_MAP.get(c)).filter(Boolean).map((p) => ({ c: checkProgramme(p!, st), r: checkProgramme(p!, rainySt) }));
  if (!A.length) return null;
  const safe = (v: string) => v === "sunny";
  const ok = (v: string) => v === "sunny" || v === "edge";
  const nSafe = A.filter((x) => safe(x.c.verdict)).length, nOk = A.filter((x) => ok(x.c.verdict)).length;
  const rOk = A.filter((x) => ok(x.r.verdict)).length;
  const blocked = A.filter((x) => x.c.verdict === "blocked");
  let tone: "good" | "warn" | "bad", title: string, body: string;
  if (blocked.length) { tone = "bad"; title = `Band A 有 ${blocked.length} 個未達入學要求`; body = `${blocked.map((x) => x.c.reason).join("；")}。未達要求嘅課程唔會考慮，建議換走或者主攻嗰科。`; }
  else if (nOk === 0) { tone = "bad"; title = "Band A 全部偏高"; body = "三個都低過往年 LQ。放榜後改選嗰陣一定要換最少一個真正有機會嘅選擇，唔好三個都撲空。"; }
  else if (!ok(A[0].c.verdict) && nOk >= 1) { tone = "good"; title = "A1 進取，後備穩妥"; body = "A1 以分數計屬進取之選，但 A2／A3 有把握。JUPAS 會俾你排最前而又夠分嗰個 offer，所以 A1 放夢想科唔會影響 A2、A3。"; }
  else if (nSafe === A.length) { tone = "good"; title = "Band A 全部穩陣"; body = "三個都達到往年 Median。如果有更想讀嘅課程，可以考慮放一個做 A1 衝一衝。"; }
  else { tone = "good"; title = `Band A 有 ${nOk}/${A.length} 個較可行志願`; body = "整體平衡。記住用 Median 睇，唔好因為夠 LQ 就當穩陣。"; }
  const rainy = rOk === 0 ? `☔ Rainy Day（${rainyDesc(st)}）下 Band A 冇一個夠 LQ：記得用 E-APP 報一兩個後備。` : `☔ Rainy Day（${rainyDesc(st)}）下仍有 ${rOk} 個夠 LQ。`;
  return { tone, title, body, rainy };
}

export function bandChecks(st: Student, list: string[], happy: string[]) {
  const cs = list.map((c) => PROGRAMME_MAP.get(c)).filter(Boolean).map((p) => checkProgramme(p!, st));
  const A = cs.slice(0, 3), BC = cs.slice(3, 10);
  const out: { ok: boolean; text: string }[] = [];
  out.push({ ok: list.length >= 10, text: `已排 ${list.length} 個 choice（建議至少排到 Band C，最好填滿 20 個）` });
  out.push({ ok: A.some((c) => c.verdict === "sunny" || c.verdict === "edge"), text: "Band A 起碼有一個夠 LQ 或以上（唔好三個都 aim 過高）" });
  out.push({ ok: A.length === 3 && A[2].verdict === "sunny", text: "A3 係「就算派到都甘心讀」嘅保底，而且夠 Median" });
  out.push({ ok: !cs.slice(3).some((c) => c.p.u === "HKU" || c.p.u === "CUHK"), text: "冇將 HKU／CUHK 放喺 Band B 或之後（佢哋通常唔會收 Band A 以外）" });
  out.push({ ok: BC.some((c) => c.p.ss || c.p.u === "HKMU"), text: "Band B–C 有 SSSDP／HKMU 呢類收分較有彈性嘅選擇" });
  out.push({ ok: list.length > 0 && list.every((c) => happy.includes(c)), text: "每一個 choice 都剔咗「甘心讀」——Band C–E 都唔可以亂填" });
  if (st.retake) {
    const hc = cs.filter((c) => c.p.u === "HKU" || c.p.u === "CUHK");
    if (hc.length) out.push({ ok: false, text: `你係重考生：${hc.length} 個港大／中大 choice 用多屆成績可能扣分（港大重考科扣 10%，中大部分課程會調整）。計分要預留位` });
  }
  const preIv = cs.slice(0, 6).filter((c) => naTags(c.p).some((n) => n.pre));
  if (preIv.length) out.push({ ok: false, text: `Band A–B 有 ${preIv.length} 個課程有放榜前面試／作品集（${preIv.map((c) => c.p.c).join("、")}）：留意 email，及早準備` });
  return { cs, checks: out };
}

export default function BandPlanner({ st, list, setList, happy, setHappy, embedded }: {
  st: Student; list: string[]; setList: (l: string[]) => void; happy: string[]; setHappy: (h: string[]) => void; embedded?: boolean;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(list.length <= 3 || !embedded);
  const rainy = applyScenario(st, "rainy");
  const { cs, checks } = bandChecks(st, list, happy);
  const move = (i: number, d: number) => {
    const j = i + d; if (j < 0 || j >= list.length) return;
    const l = list.slice(); [l[i], l[j]] = [l[j], l[i]]; setList(l);
  };
  const toggle = (c: string) => setHappy(happy.includes(c) ? happy.filter((x) => x !== c) : [...happy, c]);

  return (
    <div>
      {!embedded && <StepTitle no="04" kicker="BAND A–E" title="排你嘅 20 個 Choice" sub="JUPAS 由 A1 開始逐個睇，夠分就派，所以最想讀嘅放前面唔會「浪費」機會。重點係 20 個入面有冇夠多真正有機會、你又甘心讀嘅選擇。" />}
      {!embedded && <Card className="mb-4">
        <h3 className="mb-2 text-sm font-bold text-[#0F2D3B]">Fish 嘅 Checklist</h3>
        <ul className="space-y-1.5">
          {checks.map((c) => (
            <li key={c.text} className="flex gap-2 text-sm leading-6"><CheckMark ok={c.ok} /><span className={c.ok ? "text-[#2F5B3E]" : "text-[#506878]"}>{c.text}</span></li>
          ))}
        </ul>
      </Card>}
      {list.length === 0 && <FishSays>未有課程喎！撳上面「搵課程」或者「匯入 PDF」，加入你心儀嘅課程（最多 20 個）。</FishSays>}
      {BANDS.map((b) => {
        const items = cs.slice(b.from, b.to);
        if (!items.length) return null;
        if (b.b !== "A" && !showAll) return b.b === "B" ? (
          <button key="more" type="button" onClick={() => setShowAll(true)} className="mb-3 rounded-full border border-[#0E6188]/15 bg-white px-4 py-2 text-sm font-bold text-[#0E6188]">顯示 Band B 及以下（{cs.length - 3}）⌄</button>
        ) : null;
        return (
          <div key={b.b} className="mb-3">
            <p className="mb-1.5 flex items-baseline gap-2"><b className="text-lg font-black text-[#0F2D3B]">Band {b.b}</b><span className="text-[11px] text-[#6B7C88]">{b.hint}</span></p>
            <div className="space-y-2">
              {items.map((c, k) => {
                const i = b.from + k;
                return (
                  <div key={c.p.c}>
                  <div className="flex items-center gap-2 rounded-2xl border border-[#0E6188]/10 bg-white px-3 py-2.5">
                    <span className="w-7 font-mono text-xs font-bold text-[#1680B0]">{b.b}{i - b.from + 1}</span>
                    <button type="button" onClick={() => setOpen(open === c.p.c ? null : c.p.c)} className="min-w-0 flex-1 text-left">
                      <p className="flex items-center gap-1 text-sm font-semibold text-[#0F2D3B]"><span className="truncate">{c.p.z || c.p.t}</span><ChevronDown className={`size-3.5 shrink-0 text-[#8A989D] transition ${open === c.p.c ? "rotate-180" : ""}`} /></p>
                      <p className="text-[11px] text-[#6B7C88]">{uniName(c.p)} · {c.p.c} · 你 {fmt(c.score)} / M {fmt(c.p.m)}<DataTags p={c.p} className="ml-1.5" />{naTags(c.p).length > 0 && <span className="ml-1.5 inline-block whitespace-nowrap rounded-full bg-[#E0EFF6] px-1.5 py-0.5 font-bold text-[#0E6188]">🎤 {naTags(c.p)[0].label}</span>}{st.retake && retakeNote(c.p) && <span className="ml-1.5 inline-block whitespace-nowrap rounded-full bg-[#FBEBDD] px-1.5 py-0.5 font-bold text-[#A4581F]">🔁 {retakeNote(c.p)!.short}</span>}</p>
                    </button>
                    <VerdictPill v={c.verdict} label={VERDICT_LABEL[c.verdict].split(" ")[0]} />
                    <button type="button" onClick={() => toggle(c.p.c)} aria-label="甘心讀" title="甘心讀"
                      className={`rounded-lg p-1.5 ${happy.includes(c.p.c) ? "text-[#1680B0]" : "text-[#C3CAD1]"}`}><Heart className="size-4" fill={happy.includes(c.p.c) ? "currentColor" : "none"} /></button>
                    <div className="flex flex-col">
                      <button type="button" onClick={() => move(i, -1)} aria-label="上移" className="text-[#8A989D] hover:text-[#0E6188]"><ArrowUp className="size-4" /></button>
                      <button type="button" onClick={() => move(i, 1)} aria-label="下移" className="text-[#8A989D] hover:text-[#0E6188]"><ArrowDown className="size-4" /></button>
                    </div>
                  </div>
                  {open === c.p.c && <div className="mt-2"><ProgrammeCard c={c} rainy={checkProgramme(c.p, rainy)} retake={st.retake} st={st} onRemove={() => { setList(list.filter((x) => x !== c.p.c)); setOpen(null); }} /><Backups st={st} c={c} list={list} setList={(l) => { setList(l); setOpen(null); }} /></div>}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
      {!embedded && <FishSays>一個 Risky 小小嘅建議：A1 可以衝最想讀嘅科／大學，A2、A3 保守啲。放榜後免費改選得 48 小時（2027 年 14/7 下午 3 時至 16/7 下午 3 時，最多新增／替換 5 個課程），到時要用真實分數，將 Band A 調做真正有機會嘅選擇。</FishSays>}
    </div>
  );
}
