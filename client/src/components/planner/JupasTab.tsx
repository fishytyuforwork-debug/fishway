import { useState } from "react";
import { PROGRAMME_MAP, type Student } from "@/lib/pathway/engine";
import DROPPED from "@/data/dropped_programmes.json";
import BandPlanner, { bandChecks, bandSummary } from "./BandPlanner";
import DreamReality from "./DreamReality";
import Compare from "./Compare";
import { Card, CheckMark, ExtLink, Notice, Seg, PageTitle } from "./ui";
import ImportPdf from "./ImportPdf";
import { FileUp } from "lucide-react";

export default function JupasTab({ st, interests, list, setList, happy, setHappy }: {
  st: Student; interests: string[]; list: string[]; setList: (l: string[]) => void; happy: string[]; setHappy: (h: string[]) => void;
}) {
  const [view, setView] = useState<"mine" | "find" | "compare">(list.length ? "mine" : "find");
  const { checks } = bandChecks(st, list, happy);
  const sum = bandSummary(st, list);
  const [imp, setImp] = useState(false);
  // 舊清單入面今年冇開（或者改咗 Code）嘅課程
  const gone = list.filter((c) => !PROGRAMME_MAP.has(c));
  const why = DROPPED as Record<string, string>;
  return (
    <div className="space-y-4">
      <PageTitle crumb="魚路 › JUPAS" title="JUPAS：Dream vs Reality" sub="參考課程計分方法及往年收生資料；部分資料未核實，請以院校最新公布為準。" />
      <p className="text-[12px] leading-5 text-[#506878]">魚路清單只供計劃，唔會自動提交或更改 JUPAS 選擇。請到 <ExtLink href="https://www.jupas.edu.hk/tc/">JUPAS 官網</ExtLink> 按時提交，並確認選擇已記錄喺「My CONFIRMED Programme Choices」。</p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Seg value={view} onChange={setView} options={[{ v: "mine", label: `我嘅 20 個 choice（${list.length}）` }, { v: "find", label: "搵課程" }, { v: "compare", label: "比較" }]} />
          <button type="button" onClick={() => setImp(true)} className="inline-flex items-center gap-1.5 rounded-full border border-[#D7E2E9] bg-white px-4 py-2 text-[13px] font-bold text-[#0E6188] hover:border-[#0E6188]"><FileUp className="size-4" />匯入 PDF</button>
        </div>
      </div>
      {imp && <ImportPdf list={list} setList={(l) => { setList(l); setView("mine"); }} onClose={() => setImp(false)} />}
      {view === "find" && <DreamReality st={st} list={list} setList={setList} embedded defaultField={interests[0]} />}
      {view === "compare" && <Compare st={st} list={list} />}
      {view === "mine" && (
        <>
          {gone.length > 0 && (
            <Notice>
              <p className="text-[14px] font-bold text-[#0F2D3B]">你清單入面有 {gone.length} 個課程唔喺魚路目錄</p>
              <ul className="mt-1 space-y-0.5 text-[13px] leading-6 text-[#3F5566]">
                {gone.map((c) => <li key={c}><b className="font-mono">{c}</b>：{why[c] ?? "魚路暫時搵唔到呢個課程；可能改咗 Code 或目錄未更新，請核對 JUPAS 官網"}</li>)}
              </ul>
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" onClick={() => setList(list.filter((c) => PROGRAMME_MAP.has(c)))} className="rounded-full bg-[#0E6188] px-4 py-1.5 text-[13px] font-bold text-white">移除呢 {gone.length} 個</button>
                <button type="button" onClick={() => setView("find")} className="rounded-full border border-[#D7E2E9] bg-white px-4 py-1.5 text-[13px] font-bold text-[#0E6188]">去搵新課程</button>
              </div>
            </Notice>
          )}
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
              {checks.map((c) => <li key={c.text} className="flex gap-2 text-[13px] leading-5"><CheckMark ok={c.ok} /><span className={c.ok ? "text-[#2F5B3E]" : "text-[#506878]"}>{c.text}</span></li>)}
            </ul>
          </Card>
          <p className="text-[12px] text-[#6B7C88]">撳課程名睇詳細分數；▲▼ 調次序；♥ ＝ 甘心讀。</p>
          <BandPlanner st={st} list={list} setList={setList} happy={happy} setHappy={setHappy} embedded />
        </>
      )}
    </div>
  );
}
