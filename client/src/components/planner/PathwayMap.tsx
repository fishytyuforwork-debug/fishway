import { applyScenario, rainyDesc, best5Raw, pathways, type Scenario, type Student } from "@/lib/pathway/engine";
import { Card, FishSays, PathBadge, StepTitle } from "./ui";

const SCN: { v: Scenario; label: string; icon: string }[] = [
  { v: "rainy", label: "Rainy", icon: "☔" },
  { v: "expected", label: "預期", icon: "⛅" },
  { v: "sunny", label: "Sunny", icon: "☀" },
];
const DOT: Record<string, string> = { open: "bg-[#5E9A6D]", maybe: "bg-[#E0A93B]", closed: "bg-[#D5DAE0]" };

export default function PathwayMap({ st, onGo, embedded }: { st: Student; onGo: (t: string) => void; embedded?: boolean }) {
  const base = pathways(st);
  const rows = SCN.map((s) => ({ ...s, res: pathways(applyScenario(st, s.v)), b5: best5Raw(applyScenario(st, s.v).grades) }));

  return (
    <div>
      {!embedded && <StepTitle no="02" kicker="PATHWAY MAP" title="你而家有邊幾條路？" sub="唔止 JUPAS。同一份成績，副學位、SSSDP、內地、台灣、海外各有門檻——一次過睇晒，同埋睇埋 Rainy Day 會唔會有路行。" />}
      <Card className="mb-4">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[11px] text-[#6B7C88]">
              <th className="pb-2 font-bold">升學路</th>
              {rows.map((r) => <th key={r.v} className="pb-2 text-center font-bold">{r.icon} {r.label}<br /><span className="font-mono text-[10px] font-normal">Best 5 = {r.b5}</span></th>)}
            </tr>
          </thead>
          <tbody>
            {base.map((p, i) => (
              <tr key={p.key} className="border-t border-[#0E6188]/8">
                <td className="py-2.5 pr-2 font-bold text-[#0F2D3B]">{p.title}</td>
                {rows.map((r) => <td key={r.v} className="text-center"><i className={`inline-block size-3.5 rounded-full ${DOT[r.res[i].status]}`} /></td>)}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-[11px] text-[#7A8B96]">Rainy＝{rainyDesc(st)}；Sunny＝每科升一級。● 綠＝門口開咗　● 黃＝有條件／要再查　● 灰＝暫時未夠</p>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2">
        {base.map((p) => (
          <Card key={p.key} className="!p-4">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-bold text-[#0E6188]">{p.title}</h3>
              <PathBadge s={p.status} />
            </div>
            <p className="mt-2 text-sm leading-6 text-[#506878]">{p.detail}</p>
            {p.key === "ugc" && p.status !== "closed" && <button type="button" onClick={() => onGo("jupas")} className="mt-2 text-sm font-bold text-[#1680B0]">→ 計我嘅 Dream Programme</button>}
            {(p.key === "subdeg" || p.key === "sssdp") && <button type="button" onClick={() => onGo("eapp")} className="mt-2 text-sm font-bold text-[#1680B0]">→ 瀏覽 E-APP 課程（部分課程經 JUPAS 或院校報名）</button>}
          </Card>
        ))}
      </div>
      {!embedded && <div className="mt-4">
        <FishSays>Associate Degree／Higher Diploma 唔係「失敗咗先揀」，而係一條可以及早部署嘅 Plan B。E-APP 首輪已經開咗（3/12/2026 至 18/5/2027），早報早面試，當係一面 Shield。</FishSays>
      </div>}
    </div>
  );
}
