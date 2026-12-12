import { useEffect, useMemo, useState, type ComponentType } from "react";
import { CalendarCheck, Compass, FileText, GraduationCap, LayoutDashboard, LayoutGrid, PenLine, RotateCcw, School, Smartphone, X } from "lucide-react";
import type { Grades, Student } from "@/lib/pathway/engine";
import type { SubjectKey } from "@/lib/pathway/subjects";
import { lazy, Suspense } from "react";
import { clearHash, planInHash, type SharePlan } from "@/lib/pathway/share";
import { isParentLink } from "@/lib/pathway/parent";
import ParentView from "@/components/planner/ParentView";
import Feedback from "@/components/planner/Feedback";
import type { EAppChoice, EAppStatus } from "@/lib/pathway/eapp";
import InstallHint, { canInstallHere, shouldAutoShowInstall } from "@/components/planner/InstallHint";
import { inClaudeArtifact } from "@/lib/pathway/pdf";
import { guideHref, privacyHref } from "@/lib/pathway/privacy";
import { BookOpen, MessageCircle, ShieldCheck } from "lucide-react";
import type { AplGrade } from "@/lib/pathway/extras";
import type { ScoreSet } from "@/lib/pathway/scoresets";
import GradeInput, { type Source } from "@/components/planner/GradeInput";
import Dashboard from "@/components/planner/Dashboard";
import JupasTab from "@/components/planner/JupasTab";
// 唔係一開就要用嘅分頁：撳先載入（E-APP 課程目錄、自述內容等），首頁快啲出
const EAppTab = lazy(() => import("@/components/planner/EAppTab"));
const PlanB = lazy(() => import("@/components/planner/PlanB"));
const Schedule = lazy(() => import("@/components/planner/Schedule"));
const SLPTab = lazy(() => import("@/components/planner/SLPTab"));
/** 首頁出咗之後，趁閒先靜靜雞載入其他分頁，撳落去就唔使等 */
function preloadTabs() {
  const go = () => { void import("@/components/planner/EAppTab"); void import("@/components/planner/Schedule"); void import("@/components/planner/SLPTab"); void import("@/components/planner/PlanB"); };
  const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
  if (w.requestIdleCallback) w.requestIdleCallback(go); else setTimeout(go, 1500);
}
function TabLoading() {
  return <div className="flex items-center justify-center gap-2 py-16 text-[14px] text-[#5B6F7C]" role="status"><span className="size-4 animate-spin rounded-full border-2 border-[#D7E2E9] border-t-[#0E6188]" />載入緊…</div>;
}
import WhatIf from "@/components/planner/WhatIf";
import { EMPTY_PS, type PSPlan } from "@/lib/pathway/psplan";
import type { Interview } from "@/components/planner/Interviews";
import { RESULTS_DAY, RESULTS_EVENTS } from "@/lib/pathway/dates";
import DS from "@/data/data_status.json";
import Welcome, { EMPTY_PROFILE, type Profile } from "@/components/planner/Welcome";
import { FishwayMark } from "@/components/planner/Logo";
import { FishSays } from "@/components/planner/ui";

type Tab = "home" | "grades" | "jupas" | "eapp" | "schedule" | "slp" | "guide";
const TABS: { v: Tab; label: string; short?: string; Icon: ComponentType<{ className?: string }> }[] = [
  { v: "home", label: "儀表板", Icon: LayoutDashboard },
  { v: "grades", label: "成績", Icon: PenLine },
  { v: "jupas", label: "JUPAS", Icon: GraduationCap },
  { v: "eapp", label: "E-APP", Icon: School },
  { v: "schedule", label: "日程", Icon: CalendarCheck },
  { v: "slp", label: "自述", Icon: FileText },
  { v: "guide", label: "升學指南", short: "指南", Icon: Compass },
];
const KEY = "fish-pathway-planner-v1";
/** 手機底部直接顯示嘅 tab；其他喺「更多」 */
const MOBILE_MAIN: Tab[] = ["home", "jupas", "eapp", "schedule"];

type State = { sets?: ScoreSet[]; activeSet?: string; ol?: string; apl?: AplGrade; grades: Grades; csd: boolean; drops: Partial<Record<SubjectKey, 1 | 2>>; source: Source; list: string[]; happy: string[]; eapp: EAppChoice[]; profile: Profile; registered: boolean; onboarded: boolean; actual?: Grades; rdDone: string[]; ivs: Interview[]; ps: PSPlan; wi?: Grades[] };
const DEFAULT: State = {
  grades: { CHI: "3", ENG: "4", MATH: "4", ECON: "4", BAFS: "3" },
  csd: true, drops: {}, source: "mock", list: [], happy: [], eapp: [], profile: EMPTY_PROFILE, registered: false, onboarded: false, rdDone: [], ivs: [], ps: EMPTY_PS,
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
    ...DEFAULT, grades: p.g, csd: p.c, drops: p.d ?? {}, ol: p.ol, apl: p.ap, source: (p.src as Source) ?? "mock", list: p.l, happy: p.h ?? [],
    eapp: (p.e ?? []).map((e, i) => ({ id: `share-${i}`, inst: e.i, title: e.t, status: e.st as EAppStatus, sssdp: !!e.s })),
    ivs: (p.iv ?? []).map((x, i) => ({ id: `share-iv-${i}`, src: "other" as const, title: x.t, inst: x.i, date: x.d, time: x.tm, mode: (x.m as Interview["mode"]) ?? "face", place: x.p, prep: [] })),
    profile: { ...EMPTY_PROFILE, name: p.n, year: (p.y as Profile["year"]) ?? "", school: p.s ?? "", fields: p.f ?? [], goals: p.o ?? [] },
    registered: true, onboarded: true,
  };
}

export default function Planner() {
  const [s, setS] = useState<State>(load);
  const [tab, setTab] = useState<Tab>(s.onboarded ? "home" : "grades");
  const [editProfile, setEditProfile] = useState(false);
  const [incoming, setIncoming] = useState<SharePlan | null>(() => planInHash());
  const [parentMode, setParentMode] = useState(() => typeof location !== "undefined" && isParentLink(location.hash));
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [viewing, setViewing] = useState<{ name: string; own: State } | null>(null);
  // 睇緊人哋嘅計劃時唔好蓋咗自己嘅資料
  useEffect(() => { if (viewing) return; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ } }, [s, viewing]);
  const openPlan = (p: SharePlan) => { setViewing((v) => ({ name: p.n, own: v ? v.own : s })); setS(fromPlan(p)); setIncoming(null); clearHash(); setTab("home"); };
  // 第一次喺手機開連結就彈出「加到主畫面」
  const [showInstall, setShowInstall] = useState(() => shouldAutoShowInstall());
  const [moreOpen, setMoreOpen] = useState(false);
  const [schedView, setSchedView] = useState<"iv" | "results">("iv");
  // 放榜前兩星期至重新遴選完：儀表板頂顯示放榜模式入口
  const resultsSeason = useMemo(() => { const n = Date.now(); return n >= +RESULTS_DAY - 14 * 86400000 && n <= +RESULTS_EVENTS[RESULTS_EVENTS.length - 1].start + 86400000; }, []);
  const keepPlan = () => { setViewing(null); };
  const backToMine = () => { if (viewing) setS(viewing.own); setViewing(null); setTab("home"); };
  useEffect(() => { window.scrollTo({ top: 0 }); }, [tab]);
  useEffect(() => { const id = setTimeout(preloadTabs, 2000); return () => clearTimeout(id); }, []);
  const up = <K extends keyof State>(k: K, v: State[K]) => setS((o) => ({ ...o, [k]: v }));
  const st: Student = useMemo(() => ({ grades: s.grades, csd: s.csd, drops: s.drops, retake: s.profile.year === "repeat", ol: s.ol, apl: s.apl }), [s.grades, s.csd, s.drops, s.profile.year, s.ol, s.apl]);
  const go = (t: string) => { if (t === "results" || t === "interviews") { setSchedView(t === "results" ? "results" : "iv"); setTab("schedule"); } else setTab(t as Tab); };

  const installSheet = <InstallHint open={showInstall && !incoming} onClose={() => setShowInstall(false)} registered={s.registered} />;
  if (incoming && parentMode) {
    return <ParentView plan={incoming} onOpenFull={() => { setParentMode(false); openPlan(incoming); }} onClose={() => { setIncoming(null); setParentMode(false); clearHash(); }} />;
  }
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
    return <>{installSheet}<Welcome initial={s.profile} editing={editProfile} onDone={(p) => { setS((o) => ({ ...o, profile: p, registered: true })); setEditProfile(false); if (!s.registered) setTab("grades"); }} /></>;
  }
  const name = s.profile.name;

  return (
    <div className="min-h-screen bg-[#F3F9FC] text-[#0F2D3B]">
      {/* Top bar：手機淨係 logo；電腦有文字導覽（參考編輯式網站） */}
      <header className="sticky top-0 z-40 border-b border-[#E3EAEF] bg-white/95 backdrop-blur print:hidden">
        <div className="mx-auto flex h-14 max-w-[1120px] items-center justify-between gap-4 px-4 lg:h-[72px] lg:px-8">
          <button type="button" onClick={() => setTab("home")} className="flex items-center gap-2">
            <FishwayMark size={30} id="hd" />
            <span className="text-[18px] font-black tracking-tight text-[#0E6188] lg:text-[20px]">魚路 Fishway</span>
          </button>
          <nav className="hidden items-center gap-6 lg:flex">
            {TABS.map(({ v, label }) => (
              <button key={v} type="button" onClick={() => setTab(v)}
                className={`relative py-2 text-[15px] font-bold transition ${tab === v ? "text-[#0E6188]" : "text-[#3A4A55] hover:text-[#0E6188]"}`}>
                {label}
                <i className={`absolute inset-x-0 -bottom-[17px] h-[3px] rounded-full ${tab === v ? "bg-[#0E6188]" : "bg-transparent"}`} />
              </button>
            ))}
            <button type="button" onClick={() => { if (window.confirm("清除所有輸入？")) { setS(DEFAULT); setTab("grades"); } }} aria-label="重新開始" title="重新開始" className="text-[#8A989D] hover:text-[#0E6188]"><RotateCcw className="size-4" /></button>
          </nav>
          {canInstallHere() && <button type="button" onClick={() => setShowInstall(true)} aria-label="加到主畫面" className="text-[#8A989D] lg:hidden"><Smartphone className="size-5" /></button>}
        </div>
      </header>

      <div className="pb-24 lg:pb-0">
        <main className="mx-auto max-w-[1120px] px-4 pt-6 lg:px-8 lg:pt-10">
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
            <button type="button" onClick={() => { setSchedView("results"); setTab("schedule"); }} className="mb-5 flex w-full items-center gap-3 rounded-2xl border border-[#E3EAEF] border-t-[3px] border-t-[#0E6188] bg-white p-4 text-left print:hidden">
              <CalendarCheck className="size-6 shrink-0 text-[#0E6188]" />
              <span className="min-w-0 flex-1"><b className="block text-[15px] text-[#0F2D3B]">D-Day 模式已經開咗</b><span className="text-[13px] text-[#4E6674]">入真成績、睇三大選擇、跟死線做嘢 →</span></span>
            </button>
          )}
          {tab === "home" && <Dashboard st={st} name={name} profile={s.profile} source={s.source} list={s.list} happy={s.happy} eapp={s.eapp} ivs={s.ivs ?? []} onGo={go} onEditProfile={() => setEditProfile(true)} onOpenPlan={openPlan} viewing={!!viewing} />}
          {tab === "grades" && (
            <>
              <GradeInput grades={s.grades} csd={s.csd} source={s.source} drops={s.drops} onGrades={(g) => up("grades", g)} onCsd={(v) => up("csd", v)} onSource={(v) => up("source", v)} onDrops={(d) => up("drops", d)} ol={s.ol} apl={s.apl} onOl={(v) => up("ol", v)} onApl={(v) => up("apl", v)} sets={s.sets ?? []} activeSet={s.activeSet} onSets={(v) => up("sets", v)} onActiveSet={(v) => up("activeSet", v)} onLoadSet={(d) => setS((o) => ({ ...o, grades: d.grades, csd: d.csd, drops: d.drops, source: d.source as Source, ol: d.ol, apl: d.apl }))} />
              <button type="button" onClick={() => { up("onboarded", true); setTab("home"); }}
                className="mt-5 w-full rounded-full bg-[#0E6188] py-3.5 text-[15px] font-bold text-white hover:bg-[#0A4E6E]">{s.onboarded ? "更新我嘅儀表板 →" : "完成，睇我嘅儀表板 →"}</button>
              {s.onboarded && <WhatIf st={st} list={s.list} happy={s.happy} sets={s.wi ?? []} setSets={(w) => up("wi", w)} onGo={go} />}
            </>
          )}
          {tab === "jupas" && <JupasTab st={st} interests={s.profile.fields} list={s.list} setList={(l) => up("list", l)} happy={s.happy} setHappy={(h) => up("happy", h)} />}
          <Suspense fallback={<TabLoading />}>
          {tab === "eapp" && <EAppTab st={st} list={s.eapp} setList={(l) => up("eapp", l)} />}
          {tab === "schedule" && <Schedule key={schedView} initial={schedView} ivs={s.ivs ?? []} setIvs={(l) => up("ivs", l)}
            results={{ st, actual: s.actual, setActual: (g) => up("actual", g), onUseActual: () => { if (s.actual) { up("grades", { ...s.actual }); up("source", "dse"); } },
              list: s.list, setList: (l) => up("list", l), eapp: s.eapp, interests: s.profile.fields, done: s.rdDone ?? [], setDone: (d) => up("rdDone", d), onGo: go }} />}
          {tab === "slp" && <SLPTab ps={{ ...EMPTY_PS, ...(s.ps ?? {}) }} setPs={(p) => up("ps", p)} list={s.list} fields={s.profile.fields} />}
          {tab === "guide" && <PlanB st={st} onGo={go} />}
          </Suspense>

        </main>

        <footer className="mt-14 border-t border-[#DCE9F1] bg-[#E8F2F9] print:hidden">
          <div className="mx-auto max-w-[1120px] px-4 py-8 lg:px-8">
            <nav className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-[#4E6674]">
              <a href="https://www.jupas.edu.hk" target="_blank" rel="noreferrer" className="hover:text-[#0E6188]">JUPAS</a>
              <a href="https://www.eapp.gov.hk" target="_blank" rel="noreferrer" className="hover:text-[#0E6188]">E-APP</a>
              <a href="https://www.cspe.edu.hk" target="_blank" rel="noreferrer" className="hover:text-[#0E6188]">Concourse</a>
              <a href="https://jupascal.com" target="_blank" rel="noreferrer" className="hover:text-[#0E6188]">JUPASCal</a>
              <a href="https://www.instagram.com/fishsirenglish/" target="_blank" rel="noreferrer" className="hover:text-[#0E6188]">FishEnglish</a>
              <a href={guideHref()} target={inClaudeArtifact() ? "_blank" : undefined} rel="noreferrer" className="hover:text-[#0E6188]">JUPAS 懶人包</a>
              <a href={privacyHref()} target={inClaudeArtifact() ? "_blank" : undefined} rel="noreferrer" className="hover:text-[#0E6188]">私隱政策</a>
              <button type="button" onClick={() => setFeedbackOpen(true)} className="inline-flex items-center gap-1 hover:text-[#0E6188]"><MessageCircle className="size-3.5" />畀意見</button>
              {canInstallHere() && <button type="button" onClick={() => setShowInstall(true)} className="inline-flex items-center gap-1 hover:text-[#0E6188]"><Smartphone className="size-3.5" />加到主畫面</button>}
            </nav>
            <p className="mt-4 text-[12px] leading-6 text-[#5B6F7C]">資料參考：JUPASCal、FishEnglish《擇路手記》及《DSE 放榜急救包》、JUPAS／Concourse。分數只作參考，唔代表取錄機會。</p>
            <p className="mt-1 text-[12px] leading-6 text-[#5B6F7C]">你入嘅資料只儲喺你部機，Fish Sir 唔會收集任何資料。</p>
            <p className="mt-1 text-[12px] text-[#8A989D]">資料年度：{DS.academic_year}（{DS.updated.slice(0, 7).replace("-", " 年 ")} 月更新）· © {new Date().getFullYear()} 魚路 Fishway by FishEnglish</p>
          </div>
        </footer>
      </div>

      {/* Mobile bottom tabs：5 個位，其餘放「更多」 */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[#E3EAEF] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden print:hidden">
        {TABS.filter((t) => MOBILE_MAIN.includes(t.v)).map(({ v, label, Icon }) => (
          <button key={v} type="button" onClick={() => { setMoreOpen(false); setTab(v); }} className={`flex flex-col items-center gap-0.5 pb-1.5 pt-2 text-[11px] font-bold ${tab === v && !moreOpen ? "text-[#0E6188]" : "text-[#8A989D]"}`}>
            <Icon className="size-[22px]" />{label}
            <i className={`mt-0.5 h-0.5 w-5 rounded-full ${tab === v && !moreOpen ? "bg-[#0E6188]" : "bg-transparent"}`} />
          </button>
        ))}
        {(() => { const inMore = !MOBILE_MAIN.includes(tab); const cur = TABS.find((t) => t.v === tab); return (
          <button type="button" onClick={() => setMoreOpen(!moreOpen)} aria-expanded={moreOpen} className={`flex flex-col items-center gap-0.5 pb-1.5 pt-2 text-[11px] font-bold ${inMore || moreOpen ? "text-[#0E6188]" : "text-[#8A989D]"}`}>
            {inMore && cur && !moreOpen ? <cur.Icon className="size-[22px]" /> : <LayoutGrid className="size-[22px]" />}{inMore && cur && !moreOpen ? (cur.short ?? cur.label) : "更多"}
            <i className={`mt-0.5 h-0.5 w-5 rounded-full ${inMore || moreOpen ? "bg-[#0E6188]" : "bg-transparent"}`} />
          </button>
        ); })()}
      </nav>

      {moreOpen && (
        <div className="fixed inset-0 z-30 bg-[#0A2C3A]/35 lg:hidden print:hidden" onClick={() => setMoreOpen(false)}>
          <div className="absolute inset-x-0 rounded-t-3xl bg-white p-4 shadow-2xl" style={{ bottom: "calc(58px + env(safe-area-inset-bottom))" }} onClick={(e) => e.stopPropagation()}>
            <div className="mb-2 flex items-center justify-between px-1"><p className="text-[15px] font-black text-[#0F2D3B]">更多</p><button type="button" onClick={() => setMoreOpen(false)} aria-label="關閉" className="p-1 text-[#8A989D]"><X className="size-5" /></button></div>
            <div className="grid grid-cols-3 gap-2">
              {TABS.filter((t) => !MOBILE_MAIN.includes(t.v)).map(({ v, label, Icon }) => (
                <button key={v} type="button" onClick={() => { setTab(v); setMoreOpen(false); window.scrollTo({ top: 0 }); }}
                  className={`flex flex-col items-center gap-1.5 rounded-2xl border py-4 text-[14px] font-bold ${tab === v ? "border-[#0E6188] bg-[#F5F9FC] text-[#0E6188]" : "border-[#E3EAEF] text-[#0F2D3B]"}`}>
                  <Icon className="size-6" />{label}
                </button>
              ))}
            </div>
            <div className="mt-3 divide-y divide-[#EEF2F5] rounded-2xl border border-[#E3EAEF]">
              {canInstallHere() && <button type="button" onClick={() => { setMoreOpen(false); setShowInstall(true); }} className="flex w-full items-center gap-3 px-4 py-3 text-left text-[14px] font-bold text-[#0F2D3B]"><Smartphone className="size-5 text-[#0E6188]" />加到主畫面</button>}
              <a href={guideHref()} target={inClaudeArtifact() ? "_blank" : undefined} rel="noreferrer" onClick={() => setMoreOpen(false)} className="flex w-full items-center gap-3 px-4 py-3 text-left text-[14px] font-bold text-[#0F2D3B]"><BookOpen className="size-5 text-[#0E6188]" />JUPAS 懶人包</a>
              <a href={privacyHref()} target={inClaudeArtifact() ? "_blank" : undefined} rel="noreferrer" onClick={() => setMoreOpen(false)} className="flex w-full items-center gap-3 px-4 py-3 text-left text-[14px] font-bold text-[#0F2D3B]"><ShieldCheck className="size-5 text-[#0E6188]" />私隱政策（資料只儲喺你部機）</a>
              <button type="button" onClick={() => { setMoreOpen(false); setFeedbackOpen(true); }} className="flex w-full items-center gap-3 px-4 py-3 text-left text-[14px] font-bold text-[#0F2D3B]"><MessageCircle className="size-5 text-[#0E6188]" />畀意見 Fish Sir</button>
              <button type="button" onClick={() => { setMoreOpen(false); if (window.confirm("清除所有輸入？")) { setS(DEFAULT); setTab("grades"); } }} className="flex w-full items-center gap-3 px-4 py-3 text-left text-[14px] font-bold text-[#8E3B3B]"><RotateCcw className="size-5" />重新開始（清除資料）</button>
            </div>
          </div>
        </div>
      )}
      {installSheet}
      <Feedback open={feedbackOpen} onClose={() => setFeedbackOpen(false)} page={TABS.find((t) => t.v === tab)?.label ?? tab} />
    </div>
  );
}
