import { useState } from "react";
import type { Student } from "@/lib/pathway/engine";
import BandPlanner, { bandChecks, bandSummary } from "./BandPlanner";
import DreamReality from "./DreamReality";
import { Card, Seg } from "./ui";
import ImportPdf from "./ImportPdf";
import { FileUp } from "lucide-react";

export default function JupasTab({ st, interests, list, setList, happy, setHappy }: {
  st: Student; interests: string[]; list: string[]; setList: (l: string[]) => void; happy: string[]; setHappy: (h: string[]) => void;
}) {
  const [view, setView] = useState<"mine" | "find">(list.length ? "mine" : "find");
  const { checks } = bandChecks(st, list, happy);
  const sum = bandSummary(st, list);
  const [imp, setImp] = useState(false);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-[26px] font-semibold text-[#0E6188]">JUPAS：Dream vs Reality</h1>
          <p className="text-sm text-[#506878]">每個課程用佢自己嘅計分方法計，同收生 Median 比（唔好用 LQ，會俾假希望）。</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Seg value={view} onChange={setView} options={[{ v: "mine", label: `我嘅 20 個 choice（${list.length}）` }, { v: "find", label: "搵課程" }]} />
          <button type="button" onClick={() => setImp(true)} className="inline-flex items-center gap-1.5 rounded-xl border border-[#0E6188]/20 bg-white px-3 py-2 text-xs font-bold text-[#0E6188] hover:border-[#1680B0]"><FileUp className="size-4" />匯入 PDF</button>
        </div>
      </div>
      {imp && <ImportPdf list={list} setList={(l) => { setList(l); setView("mine"); }} onClose={() => setImp(false)} />}
      {view === "find" && <DreamReality st={st} list={list} setList={setList} embedded defaultField={interests[0]} />}
      {view === "mine" && (
        <>
          {sum && (
            <div className={`flex gap-3 rounded-[20px] border p-4 ${sum.tone === "good" ? "border-[#9CCBA8] bg-[#EEF8F1]" : "border-[#F0B7A8] bg-[#FDF1EE]"}`}>
              <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl text-lg font-bold text-white ${sum.tone === "good" ? "bg-[#3F8A57]" : "bg-[#C2492F]"}`}>{sum.tone === "good" ? "✓" : "!"}</span>
              <div>
                <p className="text-[17px] font-bold text-[#0F2D3B]">{sum.title}</p>
                <p className="mt-0.5 text-[13px] leading-6 text-[#3F5566]">{sum.body}</p>
                <p className="mt-1 text-[12px] text-[#4E6674]">{sum.rainy}</p>
              </div>
            </div>
          )}
          <Card className="!p-4">
            <ul className="grid gap-1.5 sm:grid-cols-2">
              {checks.map((c) => <li key={c.text} className="flex gap-2 text-[13px] leading-5"><span>{c.ok ? "✅" : "⬜"}</span><span className={c.ok ? "text-[#2F5B3E]" : "text-[#506878]"}>{c.text}</span></li>)}
            </ul>
          </Card>
          <p className="text-[12px] text-[#6B7C88]">撳課程名睇詳細分數；▲▼ 調次序；♥ ＝ 甘心讀。</p>
          <BandPlanner st={st} list={list} setList={setList} happy={happy} setHappy={setHappy} embedded />
        </>
      )}
    </div>
  );
}
