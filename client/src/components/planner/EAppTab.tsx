import { useMemo, useState } from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import SD from "@/data/sssdp_subdegree_2027.json";
import EP from "@/data/eapp_programmes.json";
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
type EP = { id: string; i: string; n: string; z?: string; lv: "HD" | "AD" | "BD"; ar: string; c?: string; fee?: string; dur?: string; loc?: string; req?: string; co?: string; u?: string; ss?: number };
const PROGS = EP.programmes as EP[];
const AREAS: { v: string; label: string }[] = [
  { v: "all", label: "全部" }, { v: "health", label: "醫護" }, { v: "bus", label: "商業管理" }, { v: "it", label: "IT／電腦" }, { v: "soc", label: "社會科學" },
  { v: "art", label: "藝術設計" }, { v: "media", label: "傳理媒體" }, { v: "lang", label: "語言" }, { v: "edu", label: "教育" }, { v: "eng", label: "工程" },
  { v: "serv", label: "旅遊酒店運動" }, { v: "sci", label: "科學" }, { v: "hum", label: "人文" }, { v: "law", label: "法律" }, { v: "arch", label: "建築" },
];
const LEVELS: { v: string; label: string }[] = [{ v: "all", label: "全部" }, { v: "HD", label: "高級文憑" }, { v: "AD", label: "副學士" }, { v: "BD", label: "自資學士" }, { v: "ss", label: "SSSDP 資助" }];
const LV_LABEL = { HD: "高級文憑", AD: "副學士", BD: "學士" } as const;
const SHORT: [RegExp, string][] = [
  [/Gratia Christian/, "宏恩基督教學院"], [/HKBU College of International/, "浸大國際學院 CIE"], [/HKCT/, "港專 HKCT"], [/Po Leung Kuk Stanley Ho/, "HKU SPACE 保良局何鴻燊社區書院"],
  [/Adventist/, "香港復臨學院"], [/HKBU School of Continuing/, "浸大持續教育學院 SCE"], [/Chu Hai/, "珠海學院"], [/College of Technology/, "香港專業進修學校"],
  [/Institute of Technology/, "香港科技專上書院 HKIT"], [/Li Ka Shing School|Metropolitan/, "都大李嘉誠專業進修學院"], [/Nang Yan/, "能仁專上學院"], [/Shue Yan/, "樹仁大學"],
  [/Lingnan Institute|Lingnan University - Lingnan/, "嶺大持續進修學院 LIFE"], [/Saint Francis/, "聖方濟各大學"], [/Continuing and Professional Studies/, "中大專業進修學院 CUSCS"],
  [/Hang Seng/, "恒生大學"], [/Hong Kong Community College/, "理大 HKCC"], [/SPEED|Professional Education and Executive/, "理大 SPEED"],
  [/HKU School of Professional/, "港大 HKU SPACE"], [/HKU SPACE Community College/, "HKU SPACE 社區書院"], [/Tung Wah/, "東華學院"], [/UOW/, "UOW College"],
  [/IVE|HKDI|HKIIT/, "VTC IVE／HKDI／HKIIT"], [/THEi/, "VTC 才晉 THEi"], [/Yew Chung/, "耀中幼教學院"],
];
const short = (i: string) => SHORT.find(([r]) => r.test(i))?.[1] ?? i.replace(/\s*\(.*\)$/, "");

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
  const [lv, setLv] = useState("all");
  const [open, setOpen] = useState<string | null>(null);
  const [instF, setInstF] = useState("all");
  const [kw, setKw] = useState("");
  const [view, setView] = useState<"mine" | "browse">(list.length ? "mine" : "browse");
  const [inst, setInst] = useState(EAPP_INSTITUTIONS[0]);
  const [title, setTitle] = useState("");
  const instList = useMemo(() => Array.from(new Set(PROGS.map((p) => short(p.i)))).sort((a, b) => a.localeCompare(b, "zh-Hant")), []);
  const progs = useMemo(() => {
    const q = kw.trim().toLowerCase();
    return PROGS.filter((p) => (area === "all" || p.ar === area) && (instF === "all" || short(p.i) === instF)
      && (lv === "all" || (lv === "ss" ? !!p.ss : p.lv === lv))
      && (!q || `${p.n} ${p.z ?? ""} ${p.c ?? ""}`.toLowerCase().includes(q)));
  }, [area, instF, kw, lv]);
  const [shown, setShown] = useState(40);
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
          {list.length === 0 && <FishSays>未有 E-APP 選擇！E-APP 首輪已經開咗，去「瀏覽課程」揀（有 400 幾個高級文憑、副學士、自資學士，包括 SSSDP 資助課程），搵唔到就喺下面自己加。早報早面試，當係一面 Shield。</FishSays>}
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
          <p className="mb-2 text-sm text-[#506878]">2027/28 E-APP 課程：{PROGS.length} 個（高級文憑、副學士、自資學士，包括 IVE／HKDI／HKIIT），其中 {PROGS.filter((p) => p.ss).length} 個係 SSSDP 資助高級文憑，每年資助 ${SD.subsidy.lab.toLocaleString()}（實驗類）／${SD.subsidy.nonlab.toLocaleString()}（非實驗類）。</p>
          <div className="mb-2 grid gap-2 sm:grid-cols-[1fr_1fr]">
            <input value={kw} onChange={(e) => { setKw(e.target.value); setShown(40); }} placeholder="搵課程名，例如 Nursing、社工、AI"
              className="h-10 rounded-xl border border-[#0E6188]/15 bg-white px-3 text-[16px] text-[#0E6188] outline-none focus:border-[#1680B0] sm:text-sm" />
            <select value={instF} onChange={(e) => { setInstF(e.target.value); setShown(40); }} className="h-10 min-w-0 rounded-xl border border-[#0E6188]/15 bg-white px-2 text-sm text-[#0E6188]">
              <option value="all">所有院校</option>
              {instList.map((i) => <option key={i} value={i}>{i}</option>)}
            </select>
          </div>
          <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1">
            {LEVELS.map((a) => (
              <button key={a.v} type="button" onClick={() => { setLv(a.v); setShown(40); }}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${lv === a.v ? "bg-[#1680B0] text-white" : "bg-[#E0EFF6] text-[#0E6188]"}`}>{a.label}</button>
            ))}
          </div>
          <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1">
            {AREAS.map((a) => (
              <button key={a.v} type="button" onClick={() => { setArea(a.v); setShown(40); }}
                className={`shrink-0 rounded-full border px-3 py-1 text-xs font-bold ${area === a.v ? "border-[#0E6188] bg-[#0E6188] text-white" : "border-[#0E6188]/15 bg-white text-[#0E6188]"}`}>{a.label}</button>
            ))}
          </div>
          <p className="mb-2 text-[12px] text-[#6B7C88]">{progs.length} 個課程</p>
          <div className="grid items-start gap-2 sm:grid-cols-2">
            {progs.length === 0 && <p className="text-sm text-[#6B7C88]">搵唔到，試吓其他院校或者範疇。</p>}
            {progs.slice(0, shown).map((p) => (
              <div key={p.id} className="rounded-2xl border border-[#0E6188]/10 bg-white p-3">
                <div className="flex items-start gap-2">
                  <button type="button" onClick={() => setOpen(open === p.id ? null : p.id)} className="min-w-0 flex-1 text-left">
                    <p className="text-[11px] font-bold text-[#1680B0]">{short(p.i)}</p>
                    <p className="text-sm font-semibold leading-snug text-[#0F2D3B]">{p.z || p.n}</p>
                    {p.z && <p className="text-[11px] leading-4 text-[#6B7C88]">{p.n}</p>}
                    <p className="mt-1 flex flex-wrap items-center gap-1 text-[11px] text-[#6B7C88]">
                      <span className="rounded-full bg-[#EAF5FA] px-1.5 py-0.5 font-bold text-[#0E6188]">{LV_LABEL[p.lv]}</span>
                      {p.ss && <span className="rounded-full bg-[#E7F1E5] px-1.5 py-0.5 font-bold text-[#2F5B3E]">SSSDP {p.ss} 個資助學額</span>}
                      {p.dur && <span>{p.dur}</span>}
                      <ChevronDown className={`ml-auto size-3.5 transition ${open === p.id ? "rotate-180" : ""}`} />
                    </p>
                  </button>
                  <button type="button" disabled={has(p.id)} onClick={() => add({ id: p.id, inst: p.i, title: p.z || p.n, status: "plan", sssdp: !!p.ss })} aria-label="加入"
                    className="rounded-lg border border-[#0E6188]/15 p-1.5 text-[#0E6188] hover:bg-[#E0EFF6] disabled:opacity-30"><Plus className="size-4" /></button>
                </div>
                {open === p.id && (
                  <dl className="mt-2 space-y-1.5 border-t border-[#0E6188]/10 pt-2 text-[12px] leading-5 text-[#1E4A5F]">
                    {p.c && <div><dt className="inline font-bold">課程編號：</dt><dd className="inline">{p.c}</dd></div>}
                    {p.loc && <div><dt className="inline font-bold">上課地點：</dt><dd className="inline">{p.loc}</dd></div>}
                    {p.fee && <div><dt className="inline font-bold">學費：</dt><dd className="inline">{p.fee}</dd></div>}
                    {p.req && <div><dt className="inline font-bold">入學要求：</dt><dd className="inline">{p.req}</dd></div>}
                    {p.co && <div><dt className="inline font-bold">有條件取錄：</dt><dd className="inline">{p.co}</dd></div>}
                    {!p.fee && !p.req && <p className="text-[#8A989D]">目錄未有詳細資料，去院校網頁或 Concourse 查。</p>}
                    {p.u && <p><ExtLink href={p.u}>院校課程網頁</ExtLink></p>}
                  </dl>
                )}
              </div>
            ))}
          </div>
          {progs.length > shown && (
            <button type="button" onClick={() => setShown(shown + 40)} className="mt-3 w-full rounded-xl border border-[#0E6188]/15 bg-white py-2.5 text-sm font-bold text-[#0E6188]">再睇多 {Math.min(40, progs.length - shown)} 個（仲有 {progs.length - shown} 個）</button>
          )}
          <div className="mt-3"><FishSays>IVE／HKDI／HKIIT 同 UOW College 嘅課程係由院校官網補返，學費同要求以院校最新公布為準。UOW 嘅自資學士未有收錄，想報可以喺「我嘅選擇」入面「自己加」。</FishSays></div>
          <p className="mt-3 text-[11px] text-[#8A989D]">資料參考：E-APP 課程目錄（{EP.verified} 核對）、VTC 及 UOW 官網、<ExtLink href={SD.url}>教育局 SSSDP 公布</ExtLink>、各院校網頁。學費、要求以院校最新公布為準。</p>
        </div>
      )}
    </div>
  );
}
