import { useState, type ComponentProps } from "react";
import Interviews, { nextInterviews, type Interview } from "./Interviews";
import ResultsDay from "./ResultsDay";
import { PageTitle, Seg } from "./ui";

type View = "iv" | "results";

/** 日程：面試（全年）＋ D-Day 放榜模式（七月） */
export default function Schedule({ initial, ivs, setIvs, results }: {
  initial: View; ivs: Interview[]; setIvs: (l: Interview[]) => void; results: ComponentProps<typeof ResultsDay>;
}) {
  const [view, setView] = useState<View>(initial);
  const n = nextInterviews(ivs).length;
  return (
    <div>
      <PageTitle crumb="魚路 › 日程" title="我嘅日程"
        sub={view === "iv" ? "面試日期、時間、地點全部記低，倒數同準備清單幫你唔會漏。" : "D-Day（DSE 放榜日）點做：入真成績、睇三大選擇、跟死線行。"}
        action={<Seg value={view} onChange={setView} options={[{ v: "iv", label: `面試${n ? ` ${n}` : ""}` }, { v: "results", label: "D-Day" }]} />} />
      {view === "iv" ? <Interviews ivs={ivs} setIvs={setIvs} list={results.list} eapp={results.eapp} /> : <ResultsDay {...results} />}
    </div>
  );
}
