import { useState, type ReactNode } from "react";
import { FIELD_LABEL } from "@/lib/pathway/subjects";
import { FishwayLogo } from "./Logo";
import { Mascot } from "./ui";
import { inClaudeArtifact } from "@/lib/pathway/pdf";
import { privacyHref } from "@/lib/pathway/privacy";

export type Profile = { name: string; role: "student" | "parent"; year: "F4" | "F5" | "F6" | "repeat" | ""; school: string; fields: string[]; goals: string[] };
export const EMPTY_PROFILE: Profile = { name: "", role: "student", year: "", school: "", fields: [], goals: [] };

export const GOALS: { v: string; label: string }[] = [
  { v: "ugc", label: "資助學士（八大）" }, { v: "sssdp", label: "SSSDP／自資學士" }, { v: "subdeg", label: "副學士／高級文憑" },
  { v: "mainland", label: "內地升學" }, { v: "taiwan", label: "台灣升學" }, { v: "overseas", label: "海外升學" }, { v: "unsure", label: "未決定" },
];

const label = "mb-1.5 block text-sm font-bold text-[#0F2D3B]";
const input = "h-11 w-full rounded-xl border border-[#0E6188]/15 bg-white px-3 text-[16px] text-[#0F2D3B] outline-none focus:border-[#1680B0] focus:ring-4 focus:ring-[#1680B0]/10";

function Choice({ on, children, onClick }: { on: boolean; children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on}
      className={`rounded-full border px-3.5 py-2 text-[13px] font-bold transition ${on ? "border-[#1680B0] bg-[#1680B0] text-white" : "border-[#0E6188]/15 bg-white text-[#0E6188] hover:border-[#1680B0]/50"}`}>
      {children}
    </button>
  );
}

/** 第一次開：登記名、年級、興趣範疇同升學方向（只存喺呢部機） */
export default function Welcome({ initial, onDone, editing }: { initial: Profile; onDone: (p: Profile) => void; editing?: boolean }) {
  const [p, setP] = useState<Profile>(initial);
  const up = <K extends keyof Profile>(k: K, v: Profile[K]) => setP((o) => ({ ...o, [k]: v }));
  const toggle = (k: "fields" | "goals", v: string) => up(k, p[k].includes(v) ? p[k].filter((x) => x !== v) : [...p[k], v]);
  const ok = p.name.trim().length > 0;

  return (
    <div className="min-h-screen bg-[#F3F9FC] px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-[640px]">
        <div className="mb-6 flex justify-center"><FishwayLogo size={52} id="wl" /></div>
        <form onSubmit={(e) => { e.preventDefault(); if (ok) onDone({ ...p, name: p.name.trim() }); }}
          className="rounded-[24px] border border-[#0E6188]/10 bg-white p-5 shadow-[0_12px_32px_rgba(14,97,136,0.08)] sm:p-8">
          <div className="mb-6 text-center">
            <h1 className="text-[26px] font-black text-[#0A2C3A]">{editing ? "更新你嘅資料" : "歡迎嚟到魚路"}</h1>
            <p className="mt-1 text-sm text-[#506878]">填少少資料，Fishway 就會按你嘅方向整好個人升學儀表板。</p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <span className={label}>你嘅名 <span className="text-[#1680B0]">*</span></span>
              <input className={input} value={p.name} onChange={(e) => up("name", e.target.value)} placeholder="例如 Chloe" autoComplete="given-name" />
            </div>
            <div>
              <span className={label}>你係</span>
              <div className="flex gap-2">
                <Choice on={p.role === "student"} onClick={() => up("role", "student")}>學生</Choice>
                <Choice on={p.role === "parent"} onClick={() => up("role", "parent")}>家長</Choice>
              </div>
            </div>
            <div>
              <span className={label}>{p.role === "parent" ? "子女年級" : "年級"}</span>
              <div className="flex flex-wrap gap-2">
                {([["F4", "中四（先睇下）"], ["F5", "中五"], ["F6", "中六"], ["repeat", "重讀／自修"]] as const).map(([v, l]) => <Choice key={v} on={p.year === v} onClick={() => up("year", v)}>{l}</Choice>)}
              </div>
            </div>
            <div className="sm:col-span-2">
              <span className={label}>學校（可留空）</span>
              <input className={input} value={p.school} onChange={(e) => up("school", e.target.value)} placeholder="例如 XX 書院" />
            </div>
            <div className="sm:col-span-2">
              <span className={label}>有興趣嘅範疇（可揀多個）</span>
              <div className="flex flex-wrap gap-2">
                {Object.entries(FIELD_LABEL).map(([v, l]) => <Choice key={v} on={p.fields.includes(v)} onClick={() => toggle("fields", v)}>{l}</Choice>)}
              </div>
            </div>
            <div className="sm:col-span-2">
              <span className={label}>考慮緊嘅升學路（可揀多個）</span>
              <div className="flex flex-wrap gap-2">
                {GOALS.map((g) => <Choice key={g.v} on={p.goals.includes(g.v)} onClick={() => toggle("goals", g.v)}>{g.label}</Choice>)}
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-start gap-3 rounded-2xl bg-[#EAF6FB] p-3 text-[13px] leading-5 text-[#1E4A5F]">
            <Mascot size={40} />
            <p>資料只會儲存喺你部機度，唔會上載，Fish Sir 亦唔會收集。<a href={privacyHref()} target={inClaudeArtifact() ? "_blank" : undefined} rel="noreferrer" className="font-bold text-[#0E6188] underline">私隱政策</a>。未肯定嘅可以之後喺儀表板「改資料」再揀。</p>
          </div>

          <button type="submit" disabled={!ok}
            className="mt-6 w-full rounded-xl bg-[#1680B0] py-3.5 text-[15px] font-bold text-white shadow transition hover:bg-[#0E6188] disabled:opacity-40">
            {editing ? "儲存" : "下一步：入成績 →"}
          </button>
        </form>
      </div>
    </div>
  );
}
