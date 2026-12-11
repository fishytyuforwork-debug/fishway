import { Plus, X } from "lucide-react";
import type { Level, SubjectKey } from "@/lib/pathway/subjects";
import { APL_OPTIONS, OL_OPTIONS, type AplGrade } from "@/lib/pathway/extras";
import { ELECTIVE_OPTIONS, LEVELS, SUBJECT_LABEL } from "@/lib/pathway/subjects";
import { best5Raw, type Grades } from "@/lib/pathway/engine";
import ScoreSets from "./ScoreSets";
import type { ScoreData, ScoreSet } from "@/lib/pathway/scoresets";
import { Card, FishSays, GradeChips, Seg, PageTitle } from "./ui";

export type Source = "mock" | "school" | "f5" | "dse";
type Drops = Partial<Record<SubjectKey, 1 | 2>>;
type Props = {
  grades: Grades; csd: boolean; source: Source; drops: Drops;
  onGrades: (g: Grades) => void; onCsd: (v: boolean) => void; onSource: (s: Source) => void; onDrops: (d: Drops) => void;
};

/** 每科「把握」：Rainy Day 只會跌你冇把握嘅科目 */
function Confidence({ s, drops, onDrops }: { s: SubjectKey; drops: Drops; onDrops: (d: Drops) => void }) {
  const v = drops[s] ?? 0;
  const set = (n: 0 | 1 | 2) => { const d = { ...drops }; if (n) d[s] = n; else delete d[s]; onDrops(d); };
  return (
    <div className="mt-1.5 flex items-center gap-1 text-[11px]">
      <span className="mr-1 text-[#6B7C88]">把握：</span>
      {([[0, "穩陣"], [1, "可能跌 1 級"], [2, "可能跌 2 級"]] as const).map(([n, l]) => (
        <button key={n} type="button" onClick={() => set(n)}
          className={`rounded-full px-2 py-0.5 font-bold ${v === n ? (n ? "bg-[#FBEBDD] text-[#A4581F]" : "bg-[#E0EFF6] text-[#0E6188]") : "text-[#9AA7B0] hover:bg-[#EAF5FA]"}`}>{l}</button>
      ))}
    </div>
  );
}

function LevelPicker({ value, onChange }: { value?: Level; onChange: (l: Level) => void }) {
  return (
    <div className="grid grid-cols-8 gap-1">
      {LEVELS.map((l) => (
        <button key={l} type="button" onClick={() => onChange(l)}
          className={`h-9 rounded-lg border text-[12px] font-bold transition ${value === l ? "border-[#0E6188] bg-[#0E6188] text-white" : "border-[#0E6188]/12 bg-white text-[#0E6188] hover:border-[#0E6188]/40"}`}>
          {l}
        </button>
      ))}
    </div>
  );
}

export default function GradeInput({ grades, csd, source, drops, onGrades, onCsd, onSource, onDrops, ol, apl, onOl, onApl, sets, activeSet, onSets, onActiveSet, onLoadSet }: Props & { ol?: string; apl?: AplGrade; onOl: (v?: string) => void; onApl: (v?: AplGrade) => void; sets: ScoreSet[]; activeSet?: string; onSets: (s: ScoreSet[]) => void; onActiveSet: (id?: string) => void; onLoadSet: (d: ScoreData) => void }) {
  const electives = (Object.keys(grades) as SubjectKey[]).filter((s) => !["CHI", "ENG", "MATH", "M1M2"].includes(s));
  const unused = ELECTIVE_OPTIONS.filter((s) => !(s in grades));
  const set = (s: SubjectKey, l: Level) => onGrades({ ...grades, [s]: l });
  const remove = (s: SubjectKey) => { const g = { ...grades }; delete g[s]; onGrades(g); };

  return (
    <div>
      <PageTitle crumb="魚路 › 成績" title="我嘅成績" sub="用 Mock／校內考試／F5 成績都得，最緊要誠實。放榜後入返真實成績再計一次。" />
      <div className="mb-3"><GradeChips grades={grades} csd={csd} /></div>
      <ScoreSets cur={{ grades, csd, drops, source, ol, apl }} sets={sets} setSets={onSets} active={activeSet} setActive={onActiveSet} load={onLoadSet} />
      <Card>
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <span className="text-sm font-bold text-[#0F2D3B]">成績來源</span>
          <Seg value={source} onChange={onSource} options={[
            { v: "mock", label: "Mock" }, { v: "school", label: "校內試" }, { v: "f5", label: "中五成績" }, { v: "dse", label: "DSE 真實成績" },
          ]} />
        </div>

        <div className="space-y-4">
          {(["CHI", "ENG", "MATH"] as SubjectKey[]).map((s) => (
            <div key={s}>
              <p className="mb-1.5 text-sm font-bold text-[#0F2D3B]">{SUBJECT_LABEL[s]}</p>
              <LevelPicker value={grades[s]} onChange={(l) => set(s, l)} />
              <Confidence s={s} drops={drops} onDrops={onDrops} />
            </div>
          ))}
          <div>
            <p className="mb-1.5 text-sm font-bold text-[#0F2D3B]">公民與社會發展</p>
            <Seg value={csd ? "a" : "n"} onChange={(v) => onCsd(v === "a")} options={[{ v: "a", label: "達標" }, { v: "n", label: "未達標／未肯定" }]} />
          </div>
          <div className="border-t border-[#0E6188]/10 pt-4">
            <div className="mb-1.5 flex items-center justify-between">
              <p className="text-sm font-bold text-[#0F2D3B]">M1／M2（冇讀可以留空）</p>
              {grades.M1M2 && <button type="button" onClick={() => remove("M1M2")} className="text-xs font-bold text-[#8A989D] hover:text-[#1680B0]">清除</button>}
            </div>
            <LevelPicker value={grades.M1M2} onChange={(l) => set("M1M2", l)} />
            {grades.M1M2 && <Confidence s="M1M2" drops={drops} onDrops={onDrops} />}
          </div>
          {electives.map((s) => (
            <div key={s} className="border-t border-[#0E6188]/10 pt-4">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <select value={s} onChange={(e) => { const g = { ...grades }; const lv = g[s]; delete g[s]; g[e.target.value as SubjectKey] = lv; onGrades(g); }}
                  className="h-9 rounded-lg border border-[#0E6188]/15 bg-white px-2 text-sm font-bold text-[#0E6188]">
                  <option value={s}>{SUBJECT_LABEL[s]}</option>
                  {unused.map((u) => <option key={u} value={u}>{SUBJECT_LABEL[u]}</option>)}
                </select>
                <button type="button" onClick={() => remove(s)} aria-label="移除" className="rounded-lg p-1.5 text-[#8A989D] hover:bg-[#FFF0E9] hover:text-[#A24527]"><X className="size-4" /></button>
              </div>
              <LevelPicker value={grades[s]} onChange={(l) => set(s, l)} />
              <Confidence s={s} drops={drops} onDrops={onDrops} />
            </div>
          ))}
          {electives.length < 4 && (
            <button type="button" onClick={() => unused[0] && set(unused[0], "3")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-[#0E6188]/30 px-4 py-2.5 text-sm font-bold text-[#0E6188] hover:bg-[#E5F2F8]">
              <Plus className="size-4" /> 加一科選修
            </button>
          )}
        </div>


        <div className="mt-6 rounded-2xl border border-[#E3EAEF] bg-[#F5F9FC] p-4">
          <p className="text-sm font-bold text-[#0F2D3B]">其他成績（選填）</p>
          <p className="mt-1 text-[12px] leading-5 text-[#5B6F7C]">有考其他語言（Category C）或應用學習（ApL）先需要填。每間大學換算唔同（例如日文 N1，城大同中大計 7 分，港大計 8.5 分），魚路按各自官方表計；科大、理大未核對，暫時唔計入。</p>
          <label className="mt-3 block text-[13px] font-bold text-[#0F2D3B]">其他語言（計入城大、中大、港大）
            <select value={ol ?? ""} onChange={(e) => onOl(e.target.value || undefined)} aria-label="其他語言成績" className="mt-1 block w-full rounded-xl border border-[#D7E2E9] bg-white px-3 py-2 text-sm font-normal">
              <option value="">冇</option>
              {OL_OPTIONS.map((o) => <option key={o.k} value={o.k}>{o.label}</option>)}
            </select>
          </label>
          <label className="mt-3 block text-[13px] font-bold text-[#0F2D3B]">應用學習（只顯示大學規則，唔計入分數）
            <select value={apl ?? ""} onChange={(e) => onApl((e.target.value || undefined) as AplGrade | undefined)} aria-label="應用學習成績" className="mt-1 block w-full rounded-xl border border-[#D7E2E9] bg-white px-3 py-2 text-sm font-normal">
              <option value="">冇</option>
              {APL_OPTIONS.map((o) => <option key={o.k} value={o.k}>{o.label}</option>)}
            </select>
          </label>
        </div>

        <div className="mt-6 flex items-center justify-between rounded-2xl bg-[#0E6188] px-5 py-4 text-white">
          <span className="text-sm text-white/75">HKEAA 最佳五科（7 分制，未計加權）</span>
          <strong className="font-mono text-3xl">{best5Raw(grades)}</strong>
        </div>
      </Card>
      {source !== "dse" && (
        <div className="mt-4">
          <FishSays>校內／Mock 成績唔等於 DSE 成績，有啲學校平均分偏高。所以每個結果都會俾你睇埋「Rainy Day」會點。喺每科下面揀「把握」：揀咗「可能跌 1／2 級」嘅科目，Rainy Day 就只跌嗰幾科；全部揀「穩陣」就當每科跌一級。唔係唱衰自己，係俾自己有底。</FishSays>
        </div>
      )}
    </div>
  );
}
