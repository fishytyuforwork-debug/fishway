import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import SD from "@/data/sssdp_subdegree_2027.json";
import { pathways, type Student } from "@/lib/pathway/engine";
import { EAPP_INSTITUTIONS, EAPP_MAIN_END, fmtDate } from "@/lib/pathway/dates";
import { Card, ExtLink, FishSays, Seg } from "./ui";

export type EAppStatus = "plan" | "applied" | "interview" | "offer" | "deposit";
export type EAppChoice = { id: string; inst: string; title: string; status: EAppStatus; sssdp?: boolean };
export const STATUS: { v: EAppStatus; label: string; cls: string }[] = [
  { v: "plan", label: "想報", cls: "bg-[#ECEFF3] text-[#4E6674]" },
  { v: "applied", label: "已報", cls: "bg-[#DCEEF6] text-[#0E6188]" },
  { v: "interview", label: "面試", cls: "bg-[#FFF4D9] text-[#7A5A12]" },
  { v: "offer", label: "有條件取錄", cls: "bg-[#E7F1E5] text-[#2F5B3E]" },
  { v: "deposit", label: "已留位", cls: "bg-[#0E6188] text-white" },
];
const AREAS: { v: string; label: string }[] = [
  { v: "all", label: "全部" }, { v: "health", label: "護理／醫護" }, { v: "it", label: "IT／AI" }, { v: "sport", label: "運動" },
  { v: "tourism", label: "旅遊酒店" }, { v: "design", label: "設計媒體" }, { v: "testing", label: "食品／檢測" }, { v: "eng", label: "工程" },
];
const short = (i: string) => i.replace(/\s*\(.*\)$/, "").replace("HKU SPACE Po Leung Kuk Stanley Ho Community College", "HKU SPACE 保良局何鴻燊社區書院").replace("Hong Kong Metropolitan University", "都大 HKMU").replace("Saint Francis University", "聖方濟各大學").replace("Tung Wah College", "東華學院").replace("HKCT Institute of Higher Education", "港專 HKCT");

export function eappChecks(st: Student, list: EAppChoice[]) {
  const ad = pathways(st).find((p) => p.key === "subdeg")!.status === "open";
  const hkcc = list.filter((c) => /Community College/.test(c.inst) && /Polytechnic/.test(c.inst)).length;
  const deposits = list.filter((c) => c.status === "deposit").length;
  const out: { ok: boolean; text: string }[] = [
    { ok: list.length > 0, text: "至少揀一兩個 E-APP 課程做 Shield（唔好等放榜先撲）" },
    { ok: list.length === 0 || list.some((c) => c.status !== "plan") || +new Date() > +EAPP_MAIN_END, text: `首輪截止 ${fmtDate(EAPP_MAIN_END)}：早報早面試，院校通常先處理首輪` },
    { ok: ad, text: "成績達到 22222（五科 2 級包括中英）——SSSDP 資助都要求呢個" },
    { ok: hkcc <= 3, text: `HKCC 最多報 3 個（而家 ${hkcc} 個）` },
    { ok: deposits <= 1, text: "留位費每間 $5,000，建議只交一間" },
  ];
  return out;
}

export default function EAppTab({ st, list, setList }: { st: Student; list: EAppChoice[]; setList: (l: EAppChoice[]) => void }) {
  const [area, setArea] = useState("all");
  const [instF, setInstF] = useState("all");
  const [kw, setKw] = useState("");
  const [view, setView] = useState<"mine" | "browse">(list.length ? "mine" : "browse");
  const [inst, setInst] = useState(EAPP_INSTITUTIONS[0]);
  const [title, setTitle] = useState("");
  const instList = useMemo(() => Array.from(new Set(SD.programmes.map((p) => p.i))), []);
  const progs = useMemo(() => SD.programmes.filter((p) => (area === "all" || p.area === area) && (instF === "all" || p.i === instF) && (!kw.trim() || p.t.toLowerCase().includes(kw.trim().toLowerCase()))), [area, instF, kw]);
  const has = (id: string) => list.some((c) => c.id === id);
  const add = (c: EAppChoice) => !has(c.id) && setList([...list, c]);
  const checks = eappChecks(st, list);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-[26px] font-semibold text-[#0E6188]">E-APP 副學位／自資課程</h1>
          <p className="text-sm text-[#506878]">一個 account 報 JUPAS 以外嘅 460+ 個課程。冇數量限制，每間院校報名費約 $150–250。</p>
        </div>
        <Seg value={view} onChange={setView} options={[{ v: "mine", label: `我嘅選擇 ${list.length}` }, { v: "browse", label: "瀏覽課程" }]} />
      </div>

      <Card className="!p-4">
        <ul className="grid gap-1.5 sm:grid-cols-2">
          {checks.map((c) => <li key={c.text} className="flex gap-2 text-[13px] leading-5"><span>{c.ok ? "✅" : "⬜"}</span><span className={c.ok ? "text-[#2F5B3E]" : "text-[#506878]"}>{c.text}</span></li>)}
        </ul>
      </Card>

      {view === "mine" && (
        <div className="space-y-2">
          {list.length === 0 && <FishSays>未有 E-APP 選擇！E-APP 首輪已經開咗，去「瀏覽課程」加入 SSSDP 資助課程，或者喺下面自己加（例如 HKCC、HKU SPACE、CIE 嘅副學士）。早報早面試，當係一面 Shield。</FishSays>}
          {list.map((c) => (
            <div key={c.id} className="rounded-2xl border border-[#0E6188]/10 bg-white p-3">
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold text-[#1680B0]">{short(c.inst)}{c.sssdp ? " · SSSDP 資助" : ""}</p>
                  <p className="text-sm font-semibold leading-snug text-[#0F2D3B]">{c.title}</p>
                </div>
                <button type="button" onClick={() => setList(list.filter((x) => x.id !== c.id))} aria-label="移除" className="rounded-lg p-1.5 text-[#8A989D] hover:text-[#A24527]"><Trash2 className="size-4" /></button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {STATUS.map((s) => (
                  <button key={s.v} type="button" onClick={() => setList(list.map((x) => (x.id === c.id ? { ...x, status: s.v } : x)))}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${c.status === s.v ? s.cls : "bg-transparent text-[#9AA7B0] hover:bg-[#EAF5FA]"}`}>{s.label}</button>
                ))}
              </div>
            </div>
          ))}
          <Card className="!p-4">
            <p className="mb-2 text-sm font-bold text-[#0F2D3B]">自己加一個 E-APP 課程</p>
            <div className="grid gap-2 sm:grid-cols-[1fr_1.3fr_auto]">
              <select value={inst} onChange={(e) => setInst(e.target.value)} className="h-10 min-w-0 rounded-lg border border-[#0E6188]/15 bg-white px-2 text-sm text-[#0E6188]">
                {EAPP_INSTITUTIONS.map((i) => <option key={i} value={i}>{i}</option>)}
              </select>
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="課程名，例如 Associate of Health Studies"
                className="h-10 rounded-lg border border-[#0E6188]/15 bg-white px-3 text-sm text-[#0E6188]" />
              <button type="button" disabled={!title.trim()} onClick={() => { add({ id: `C${Date.now()}`, inst, title: title.trim(), status: "plan" }); setTitle(""); }}
                className="h-10 rounded-lg bg-[#0E6188] px-4 text-sm font-bold text-white disabled:opacity-30">加入</button>
            </div>
            <p className="mt-2 text-[11px] text-[#8A989D]">課程名可以喺 <ExtLink href="https://www.cspe.edu.hk">Concourse</ExtLink> 或 <ExtLink href="https://www.eapp.gov.hk/en/">E-APP</ExtLink> 查。</p>
          </Card>
        </div>
      )}

      {view === "browse" && (
        <div>
          <p className="mb-2 text-sm text-[#506878]">2027/28 SSSDP 資助高級文憑：{SD.programmes.length} 個課程、{SD.programmes.reduce((a, p) => a + p.places, 0).toLocaleString()} 個資助學額。每年資助 ${SD.subsidy.lab.toLocaleString()}（實驗類）／${SD.subsidy.nonlab.toLocaleString()}（非實驗類），學費直接扣減。</p>
          <div className="mb-2 grid gap-2 sm:grid-cols-[1fr_1fr]">
            <input value={kw} onChange={(e) => setKw(e.target.value)} placeholder="搵課程名，例如 Nursing、Sport、AI"
              className="h-10 rounded-xl border border-[#0E6188]/15 bg-white px-3 text-[16px] text-[#0E6188] outline-none focus:border-[#1680B0] sm:text-sm" />
            <select value={instF} onChange={(e) => setInstF(e.target.value)} className="h-10 min-w-0 rounded-xl border border-[#0E6188]/15 bg-white px-2 text-sm text-[#0E6188]">
              <option value="all">所有院校</option>
              {instList.map((i) => <option key={i} value={i}>{short(i)}</option>)}
            </select>
          </div>
          <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1">
            {AREAS.map((a) => (
              <button key={a.v} type="button" onClick={() => setArea(a.v)}
                className={`shrink-0 rounded-full border px-3 py-1 text-xs font-bold ${area === a.v ? "border-[#0E6188] bg-[#0E6188] text-white" : "border-[#0E6188]/15 bg-white text-[#0E6188]"}`}>{a.label}</button>
            ))}
          </div>
          <p className="mb-2 text-[12px] text-[#6B7C88]">{progs.length} 個課程</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {progs.length === 0 && <p className="text-sm text-[#6B7C88]">搵唔到，試吓其他院校或者範疇。</p>}
            {progs.map((p) => (
              <div key={p.id} className="flex items-center gap-3 rounded-2xl border border-[#0E6188]/10 bg-white p-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold text-[#1680B0]">{short(p.i)}</p>
                  <p className="text-sm font-semibold leading-snug text-[#0F2D3B]">{p.t.replace("Higher Diploma in ", "HD ")}</p>
                  <p className="text-[11px] text-[#6B7C88]">{p.places} 個資助學額</p>
                </div>
                <button type="button" disabled={has(p.id)} onClick={() => add({ id: p.id, inst: p.i, title: p.t, status: "plan", sssdp: true })} aria-label="加入"
                  className="rounded-lg border border-[#0E6188]/15 p-1.5 text-[#0E6188] hover:bg-[#E0EFF6] disabled:opacity-30"><Plus className="size-4" /></button>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-[#8A989D]">來源：<ExtLink href={SD.url}>教育局 19/11/2026 公布</ExtLink>。其他副學士／高級文憑（HKCC、HKU SPACE、CIE、CUSCS、LiFE 等）用「我嘅選擇」入面嘅「自己加」。</p>
        </div>
      )}
    </div>
  );
}
