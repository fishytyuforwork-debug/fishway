import { useEffect, useMemo, useState, type ReactElement } from "react";
import { CalendarCheck, Compass, GraduationCap, LayoutDashboard, PenLine, RotateCcw, School } from "lucide-react";
import type { Grades, Student } from "@/lib/pathway/engine";
import type { SubjectKey } from "@/lib/pathway/subjects";
import { clearHash, planInHash, type SharePlan } from "@/lib/pathway/share";
import type { EAppStatus } from "@/components/planner/EAppTab";
import InstallHint from "@/components/planner/InstallHint";
import { inClaudeArtifact } from "@/lib/pathway/pdf";
import GradeInput, { type Source } from "@/components/planner/GradeInput";
import Dashboard from "@/components/planner/Dashboard";
import JupasTab from "@/components/planner/JupasTab";
import EAppTab, { type EAppChoice } from "@/components/planner/EAppTab";
import PlanB from "@/components/planner/PlanB";
import ResultsDay from "@/components/planner/ResultsDay";
import { RESULTS_DAY, RESULTS_EVENTS } from "@/lib/pathway/dates";
import DS from "@/data/data_status.json";
import Welcome, { EMPTY_PROFILE, type Profile } from "@/components/planner/Welcome";
import { FishwayLogo, FishwayMark } from "@/components/planner/Logo";
import { FishSays } from "@/components/planner/ui";

type Tab = "home" | "grades" | "jupas" | "eapp" | "results" | "guide";
const TABS: { v: Tab; label: string; Icon: (p: { className?: string }) => ReactElement }[] = [
  { v: "home", label: "儀表板", Icon: LayoutDashboard },
  { v: "grades", label: "成績", Icon: PenLine },
  { v: "jupas", label: "JUPAS", Icon: GraduationCap },
  { v: "eapp", label: "E-APP", Icon: School },
  { v: "results", label: "放榜", Icon: CalendarCheck },
  { v: "guide", label: "升學指南", Icon: Compass },
];
const KEY = "fish-pathway-planner-v1";

type State = { grades: Grades; csd: boolean; drops: Partial<Record<SubjectKey, 1 | 2>>; source: Source; list: string[]; happy: string[]; eapp: EAppChoice[]; profile: Profile; registered: boolean; onboarded: boolean; actual?: Grades; rdDone: string[] };
const DEFAULT: State = {
  grades: { CHI: "3", ENG: "4", MATH: "4", ECON: "4", BAFS: "3" },
  csd: true, drops: {}, source: "mock", list: [], happy: [], eapp: [], profile: EMPTY_PROFILE, registered: false, onboarded: false, rdDone: [],
};
function load(): State {
  try {
    const s = localStorage.getItem(KEY);
    if (s) {
      const o = JSON.parse(s);
      // 舊版本：name／role 放喺最外層
      const profile: Profile = { ...EMPTY_PROFILE, ...(o.profile ?? {}), ...(o.name && !o.profile ? { name: o.name, role: o.role ?? "student" } : {}) };
      return { ...DEFAULT, onboarded: true, ...o, profile, registered: o.registered ?? !!profile.name };
    }
  } catch { /* storage unavailable */ }
  return DEFAULT;
}

function fromPlan(p: SharePlan): State {
  return {
    ...DEFAULT, grades: p.g, csd: p.c, drops: p.d ?? {}, source: (p.src as Source) ?? "mock", list: p.l, happy: p.h ?? [],
    eapp: (p.e ?? []).map((e, i) => ({ id: `share-${i}`, inst: e.i, title: e.t, status: e.st as EAppStatus, sssdp: !!e.s })),
    profile: { ...EMPTY_PROFILE, name: p.n, year: (p.y as Profile["year"]) ?? "", school: p.s ?? "", fields: p.f ?? [], goals: p.o ?? [] },
    registered: true, onboarded: true,
  };
}

export default function Planner() {
  const [s, setS] = useState<State>(load);
  const [tab, setTab] = useState<Tab>(s.onboarded ? "home" : "grades");
  const [editProfile, setEditProfile] = useState(false);
  const [incoming, setIncoming] = useState<SharePlan | null>(() => planInHash());
  const [viewing, setViewing] = useState<{ name: string; own: State } | null>(null);
  // 睇緊人哋嘅計劃時唔好蓋咗自己嘅資料
  useEffect(() => { if (viewing) return; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ } }, [s, viewing]);
  const openPlan = (p: SharePlan) => { setViewing((v) => ({ name: p.n, own: v ? v.own : s })); setS(fromPlan(p)); setIncoming(null); clearHash(); setTab("home"); };
  const [showInstall, setShowInstall] = useState(false);
  // 放榜前兩星期至重新遴選完：儀表板頂顯示放榜模式入口
  const resultsSeason = useMemo(() => { const n = Date.now(); return n >= +RESULTS_DAY - 14 * 86400000 && n <= +RESULTS_EVENTS[RESULTS_EVENTS.length - 1].start + 86400000; }, []);
  const keepPlan = () => { setViewing(null); };
  const backToMine = () => { if (viewing) setS(viewing.own); setViewing(null); setTab("home"); };
  useEffect(() => { window.scrollTo({ top: 0 }); }, [tab]);
  const up = <K extends keyof State>(k: K, v: State[K]) => setS((o) => ({ ...o, [k]: v }));
  const st: Student = useMemo(() => ({ grades: s.grades, csd: s.csd, drops: s.drops, retake: s.profile.year === "repeat" }), [s.grades, s.csd, s.drops, s.profile.year]);
  const go = (t: string) => setTab(t as Tab);

  if (incoming) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F3F9FC] p-5 text-[#0F2D3B]">
        <div className="w-full max-w-sm rounded-[22px] bg-white p-6 text-center shadow-[0_10px_40px_rgba(14,97,136,0.12)]">
          <div className="flex justify-center"><FishwayMark size={56} id="fwshare" /></div>
          <h1 className="mt-3 text-lg font-extrabold">收到 {incoming.n || "同學"} 嘅升學計劃</h1>
          <p className="mt-1.5 text-sm leading-6 text-[#5A6D78]">成績、JUPAS 次序同 E-APP 都喺入面。打開嚟睇唔會改到你自己嘅資料。</p>
          <button type="button" onClick={() => openPlan(incoming)} className="mt-5 w-full rounded-2xl bg-[#1680B0] py-3 text-sm font-bold text-white">打開睇</button>
          <button type="button" onClick={() => { setIncoming(null); clearHash(); }} className="mt-2 w-full rounded-2xl py-2.5 text-sm font-bold text-[#0E6188]">唔使，返去我自己嘅</button>
        </div>
      </div>
    );
  }
  if (!s.registered || editProfile) {
    return <Welcome initial={s.profile} editing={editProfile} onDone={(p) => { setS((o) => ({ ...o, profile: p, registered: true })); setEditProfile(false); if (!s.registered) setTab("grades"); }} />;
  }
  const name = s.profile.name;

  return (
    <div className="min-h-screen bg-[#F3F9FC] text-[#0F2D3B] lg:flex">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-[#0E6188]/10 bg-white px-4 py-6 lg:flex print:hidden">
        <div className="mb-8"><FishwayLogo size={44} id="sb" /></div>
        <nav className="space-y-1">
          {TABS.map(({ v, label, Icon }) => (
            <button key={v} type="button" onClick={() => setTab(v)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition ${tab === v ? "bg-[#0E6188] text-white" : "text-[#4E6674] hover:bg-white"}`}>
              <Icon className="size-4" />{label}
            </button>
          ))}
        </nav>
        <button type="button" onClick={() => { if (window.confirm("清除所有輸入？")) { setS(DEFAULT); setTab("grades"); } }} className="mt-auto inline-flex items-center gap-1.5 text-xs text-[#8A989D] hover:text-[#1680B0]"><RotateCcw className="size-3.5" /> 重新開始</button>
      </aside>

      <div className="min-w-0 flex-1 pb-24 lg:pb-10">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-40 flex h-12 items-center justify-between border-b border-[#0E6188]/10 bg-[#F3F9FC]/92 px-4 backdrop-blur-xl lg:hidden print:hidden">
          <span className="flex items-center gap-2"><FishwayMark size={28} id="mh" /><span className="text-[15px] font-black text-[#0A2C3A]">魚路 <span className="text-[#1680B0]">Fishway</span></span></span>
          <button type="button" onClick={() => { if (window.confirm("清除所有輸入？")) { setS(DEFAULT); setTab("grades"); } }} aria-label="重設" className="text-[#8A989D]"><RotateCcw className="size-4" /></button>
        </header>

        <main className="mx-auto max-w-[1080px] px-4 pt-5 lg:px-8 lg:pt-8">
          {viewing && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#F0C9A4] bg-[#FFF6EC] px-4 py-3 text-sm print:hidden">
              <p className="text-[#8A4B17]">👀 你而家睇緊 <b>{viewing.name || "同學"}</b> 分享嘅計劃（改動唔會儲存）</p>
              <div className="flex gap-2">
                <button type="button" onClick={() => { if (confirm("用呢份計劃取代你自己嘅資料？")) keepPlan(); }} className="rounded-full bg-[#1680B0] px-3 py-1.5 text-xs font-bold text-white shadow-sm">用呢份做我自己嘅計劃</button>
                <button type="button" onClick={backToMine} className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[#0E6188] shadow-sm">返回我自己嘅 →</button>
              </div>
            </div>
          )}
          {!s.onboarded && tab === "grades" && (
            <div className="mb-5"><FishSays>{name}，你好！先入你最近嘅成績（Mock／校內試都得），撳最底「完成」就會見到你嘅儀表板。</FishSays></div>
          )}

          {tab === "home" && resultsSeason && (
            <button type="button" onClick={() => setTab("results")} className="mb-4 flex w-full items-center gap-3 rounded-2xl bg-[#0A2C3A] p-4 text-left text-white shadow print:hidden">
              <CalendarCheck className="size-6 shrink-0 text-[#9FE6F2]" />
              <span className="min-w-0 flex-1"><b className="block text-[15px]">放榜模式已經開咗</b><span className="text-[12px] text-white/75">入真成績、睇三大選擇、跟死線做嘢 →</span></span>
            </button>
          )}
          {tab === "home" && !viewing && (showInstall ? <InstallHint force onClose={() => setShowInstall(false)} /> : <InstallHint />)}
          {tab === "home" && <Dashboard st={st} name={name} profile={s.profile} source={s.source} list={s.list} happy={s.happy} eapp={s.eapp} onGo={go} onEditProfile={() => setEditProfile(true)} onOpenPlan={openPlan} viewing={!!viewing} />}
          {tab === "grades" && (
            <>
              <GradeInput grades={s.grades} csd={s.csd} source={s.source} drops={s.drops} onGrades={(g) => up("grades", g)} onCsd={(v) => up("csd", v)} onSource={(v) => up("source", v)} onDrops={(d) => up("drops", d)} />
              <button type="button" onClick={() => { up("onboarded", true); setTab("home"); }}
                className="mt-4 w-full rounded-2xl bg-[#1680B0] py-3.5 text-sm font-bold text-white shadow hover:bg-[#0E6188]">{s.onboarded ? "更新我嘅儀表板 →" : "完成，睇我嘅儀表板 →"}</button>
            </>
          )}
          {tab === "jupas" && <JupasTab st={st} interests={s.profile.fields} list={s.list} setList={(l) => up("list", l)} happy={s.happy} setHappy={(h) => up("happy", h)} />}
          {tab === "eapp" && <EAppTab st={st} list={s.eapp} setList={(l) => up("eapp", l)} />}
          {tab === "results" && <ResultsDay st={st} actual={s.actual} setActual={(g) => up("actual", g)} onUseActual={() => { if (s.actual) { up("grades", { ...s.actual }); up("source", "dse"); } }}
            list={s.list} setList={(l) => up("list", l)} eapp={s.eapp} interests={s.profile.fields} done={s.rdDone ?? []} setDone={(d) => up("rdDone", d)} onGo={go} />}
          {tab === "guide" && <PlanB st={st} onGo={go} />}

          <p className="mt-8 text-[11px] leading-5 text-[#8A989D]">資料參考：<a href="https://jupascal.com" target="_blank" rel="noreferrer" className="underline">JUPASCal</a>、FishEnglish《擇路手記》及《DSE 放榜急救包》、<a href="https://www.jupas.edu.hk" target="_blank" rel="noreferrer" className="underline">JUPAS</a>／<a href="https://www.cspe.edu.hk" target="_blank" rel="noreferrer" className="underline">Concourse</a>。分數只作參考，唔代表取錄機會。<br />資料年度：{DS.academic_year}（{DS.updated.slice(0, 7).replace("-", " 年 ")} 月更新）</p>
          {!inClaudeArtifact() && <button type="button" onClick={() => { setTab("home"); setShowInstall(true); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="mt-2 text-[11px] font-bold text-[#1680B0] underline print:hidden">📱 點樣加到主畫面？</button>}
        </main>
      </div>

      {/* Mobile bottom tabs */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 border-t border-[#0E6188]/10 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden print:hidden">
        {TABS.map(({ v, label, Icon }) => (
          <button key={v} type="button" onClick={() => setTab(v)} className={`flex flex-col items-center gap-0.5 py-2 text-[10px] font-bold ${tab === v ? "text-[#0E6188]" : "text-[#9AA7B0]"}`}>
            <Icon className="size-5" />{label}
            <i className={`mt-0.5 h-0.5 w-5 rounded-full ${tab === v ? "bg-[#1680B0]" : "bg-transparent"}`} />
          </button>
        ))}
      </nav>
    </div>
  );
}
