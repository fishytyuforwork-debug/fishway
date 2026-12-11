import { useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { applyScenario, checkProgramme, fmt, naTags, unmetReq, PROGRAMME_MAP, VERDICT_LABEL, type Student } from "@/lib/pathway/engine";
import { SUBJECT_LABEL, uniName, type SubjectKey } from "@/lib/pathway/subjects";
import { Card, FishSays, VerdictPill } from "./ui";
import { compareData, compareHtml, compareText } from "@/lib/pathway/comparedata";
import { inClaudeArtifact } from "@/lib/pathway/pdf";

const MAX = 6;

/** 揀 2–6 個課程並排比較，可以複製文字或列印／存成 PDF */
export default function Compare({ st, list }: { st: Student; list: string[] }) {
  const valid = list.filter((c) => PROGRAMME_MAP.has(c));
  const [pick, setPick] = useState<string[]>(() => valid.slice(0, 2));
  const chosen = pick.filter((c) => valid.includes(c));
  const [msg, setMsg] = useState("");
  const copy = async () => {
    try { await navigator.clipboard.writeText(compareText(compareData(st, chosen))); setMsg("已複製，可以貼去 WhatsApp"); } catch { setMsg("複製唔到，請用列印"); }
    setTimeout(() => setMsg(""), 3000);
  };
  const print = () => {
    const w = window.open("", "_blank");
    if (!w) { setMsg("瀏覽器擋咗新視窗，請容許後再試"); setTimeout(() => setMsg(""), 3000); return; }
    w.document.write(compareHtml(compareData(st, chosen))); w.document.close(); w.focus(); setTimeout(() => w.print(), 300);
  };
  const toggle = (c: string) => setPick(chosen.includes(c) ? chosen.filter((x) => x !== c) : chosen.length < MAX ? [...chosen, c] : chosen);

  if (valid.length < 2) {
    return <Card><p className="text-[14px] text-[#4E6674]">清單要有至少 2 個課程先可以比較。去「搵課程」加多幾個啦。</p></Card>;
  }

  const rainySt = applyScenario(st, "rainy");
  const cols = chosen.map((code) => {
    const p = PROGRAMME_MAP.get(code)!;
    return { p, c: checkProgramme(p, st), r: checkProgramme(p, rainySt) };
  });

  const rows: [string, (x: (typeof cols)[number]) => ReactNode][] = [
    ["你嘅分", ({ c }) => <b className="font-mono text-[20px] text-[#0E6188]">{fmt(c.score)}</b>],
    ["LQ／Median／UQ", ({ p }) => <span className="font-mono">{fmt(p.l)}／<b>{fmt(p.m)}</b>／{fmt(p.q)}</span>],
    ["判斷", ({ c }) => <VerdictPill v={c.verdict} label={VERDICT_LABEL[c.verdict]} />],
    ["Rainy Day", ({ r }) => <VerdictPill v={r.verdict} label={VERDICT_LABEL[r.verdict]} />],
    ["距離 Median", ({ c }) => c.gapMedian === 99 ? "—" : c.gapMedian <= 0 ? <span className="text-[#2F5B3E]">夠（多 {fmt(-c.gapMedian)}）</span> : <span className="text-[#B0452A]">差 {fmt(c.gapMedian)}</span>],
    ["計分用咗", ({ c }) => c.used.length ? c.used.map((s) => `${SUBJECT_LABEL[s]} ${st.grades[s] ?? ""}`).join("、") : "—"],
    ["加權", ({ p }) => {
      // 理大等用 10／7／5 呢類分級，所以同「最常見嘅加權」比，只列加重咗嘅科
      const ws = Object.entries(p.f.w ?? {}).filter(([, v]) => v != null) as [SubjectKey, number][];
      const freq = new Map<number, number>(); ws.forEach(([, v]) => freq.set(v, (freq.get(v) ?? 0) + 1));
      const base = ws.length > 4 ? [...freq.entries()].sort((a, b) => b[1] - a[1])[0][0] : 1;
      const heavy = ws.filter(([, v]) => v > base).sort((a, b) => b[1] - a[1]);
      if (!heavy.length) return "冇";
      const names = heavy.slice(0, 5).map(([s, v]) => base === 1 ? `${SUBJECT_LABEL[s]} ×${v}` : SUBJECT_LABEL[s]).join("、");
      return `${names}${heavy.length > 5 ? " 等" : ""}${base === 1 ? "" : "（計分較重）"}`;
    }],
    ["入學要求", ({ p }) => {
      const miss = unmetReq(p, st.grades);
      return miss.length ? <span className="text-[#B0452A]">未達：{miss.join("、")}</span> : <span className="text-[#2F5B3E]">✓ 達到</span>;
    }],
    ["面試／作品集", ({ p }) => naTags(p).map((n) => n.label).join("、") || "冇"],
    ["最抵追", ({ c }) => c.upgrade && c.gapMedian > 0 ? `${SUBJECT_LABEL[c.upgrade.s]} 升一級 +${fmt(c.upgrade.gain)}` : "—"],
    ["分數年份", ({ p }) => p.m == null ? "未有" : `${p.y} 年`],
  ];

  return (
    <div className="space-y-3">
      <Card className="!p-4">
        <p className="text-[14px] font-bold text-[#0F2D3B]">揀 2–{MAX} 個課程比較（{chosen.length}/{MAX}）</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {valid.map((code) => {
            const p = PROGRAMME_MAP.get(code)!; const on = chosen.includes(code);
            return (
              <button key={code} type="button" onClick={() => toggle(code)} disabled={!on && chosen.length >= MAX} aria-pressed={on}
                className={`max-w-full truncate rounded-full border px-3 py-1 text-[12px] font-bold disabled:opacity-40 ${on ? "border-[#0E6188] bg-[#0E6188] text-white" : "border-[#D7E2E9] bg-white text-[#0E6188]"}`}>
                {code} {p.z || p.t}
              </button>
            );
          })}
        </div>
      </Card>

      {cols.length < 2 ? (
        <Card><p className="text-[14px] text-[#4E6674]">再揀多 {2 - cols.length} 個課程。</p></Card>
      ) : (
        <Card className="!p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-left text-[13px] leading-5 text-[#0F2D3B]">
              <thead>
                <tr>
                  <th className="sticky left-0 z-10 w-[76px] bg-white p-2" />
                  {cols.map(({ p }) => (
                    <th key={p.c} className="min-w-[132px] border-l border-[#E3EAEF] p-3 align-top font-normal">
                      <div className="flex items-start justify-between gap-1">
                        <p className="font-mono text-[11px] font-bold text-[#1680B0]">{uniName(p)} · {p.c}</p>
                        <button type="button" onClick={() => toggle(p.c)} aria-label="唔比較呢個" className="text-[#8A989D] hover:text-[#0E6188]"><X className="size-4" /></button>
                      </div>
                      <p className="mt-0.5 text-[14px] font-black leading-5">{p.z || p.t}</p>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, cell]) => (
                  <tr key={label} className="border-t border-[#E3EAEF]">
                    <th scope="row" className="sticky left-0 z-10 bg-[#F5F9FC] p-2.5 align-top text-[12px] font-bold text-[#4E6674]">{label}</th>
                    {cols.map((x) => <td key={x.p.c} className="border-l border-[#E3EAEF] p-3 align-top">{cell(x)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
      {cols.length >= 2 && (
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={copy} className="rounded-full border border-[#D7E2E9] bg-white px-4 py-2 text-[13px] font-bold text-[#0E6188]">複製比較（文字）</button>
          {!inClaudeArtifact() && <button type="button" onClick={print} className="rounded-full bg-[#0E6188] px-4 py-2 text-[13px] font-bold text-white">列印／存成 PDF</button>}
          {msg && <span role="status" className="text-[12px] text-[#4E6674]">{msg}</span>}
        </div>
      )}
      <p className="text-[12px] text-[#6B7C88]">分數只作參考，唔代表取錄機會。各課程計分方法唔同，「你嘅分」唔可以直接互相比高低，要同各自嘅 Median 比。</p>
      <FishSays>兩個課程分數差唔多，就睇你邊個讀得落去：課程內容、出路、面試準唔準備到。分數係門檻，唔係答案。</FishSays>
    </div>
  );
}
