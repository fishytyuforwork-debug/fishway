import { useMemo, useState } from "react";
import { CalendarPlus, Check, Plus } from "lucide-react";
import type { Level, SubjectKey } from "@/lib/pathway/subjects";
import { LEVELS, SUBJECT_LABEL } from "@/lib/pathway/subjects";
import { best5Raw, checkProgramme, fmt, pathways, PROGRAMME_MAP, PROGRAMMES, retakeNote, VERDICT_LABEL, type Grades, type Student } from "@/lib/pathway/engine";
import { uniName } from "@/lib/pathway/subjects";
import { fmtDateTime, RESULTS_DAY, RESULTS_EVENTS } from "@/lib/pathway/dates";
import { buildIcs } from "@/lib/pathway/ics";
import { saveFile } from "@/lib/pathway/pdf";
import { bandLabel } from "./BandPlanner";
import { STATUS, type EAppChoice } from "@/lib/pathway/eapp";
import { Card, FishSays, PathBadge, VerdictPill } from "./ui";
import A from "@/data/admissions.json";
import { activeGroup, daysToResults, WEEK_CHECKS, WEEK_GROUPS } from "@/lib/pathway/weekcheck";

const POST = A.jupas.programme_choices.post_results_modification_period;
const RANK = { sunny: 0, edge: 1, rainy: 2, danger: 3, nodata: 4, blocked: 5 } as const;

export const RD_CHECKS: { id: string; when: string; text: string }[] = [
  { id: "night", when: "放榜前一晚", text: "手機叉滿電；身份證、准考證、JUPAS 同 E-APP 登入資料準備好" },
  { id: "plan", when: "放榜前一晚", text: "喺下面「三大選擇」睇定自己嘅 Plan A／B／C，唔好臨場先諗" },
  { id: "enter", when: "攞成績後", text: "冷靜啲，入真成績落魚路，睇吓邊啲 choice 仲穩陣" },
  { id: "jupas", when: "下晝 3 點後", text: `JUPAS 改 choice：一次免費，最多加入或取代 ${POST.maximum_programmes_added_or_replaced} 個` },
  { id: "eapp", when: "放榜當日起", text: "留意 E-APP／院校 email 同 SMS，有 offer 按指示接受" },
  { id: "deposit", when: "交留位費前", text: "留位費唔退：諗清楚先交，建議副學位只交一間" },
  { id: "remark", when: "放榜後幾日", text: "差少少就上一級嘅科目，考慮覆核／覆評（以考評局公布嘅截止日為準）" },
  { id: "talk", when: "隨時", text: "撳儀表板「分享連結」，send 俾 Fish Sir 或者屋企人一齊睇" },
];

function LevelRow({ s, value, onChange }: { s: SubjectKey; value?: Level; onChange: (l?: Level) => void }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-12 shrink-0 text-[12px] font-bold text-[#0E6188]">{SUBJECT_LABEL[s]}</span>
      <div className="grid flex-1 grid-cols-8 gap-1">
        {LEVELS.map((l) => (
          <button key={l} type="button" onClick={() => onChange(value === l ? undefined : l)}
            className={`h-8 rounded-md border text-[11px] font-bold ${value === l ? "border-[#0E6188] bg-[#0E6188] text-white" : "border-[#0E6188]/12 bg-white text-[#0E6188]"}`}>{l}</button>
        ))}
      </div>
    </div>
  );
}

export default function ResultsDay({ st, actual, setActual, onUseActual, list, setList, eapp, interests, done, setDone, onGo }: {
  st: Student; actual?: Grades; setActual: (g?: Grades) => void; onUseActual: () => void;
  list: string[]; setList: (l: string[]) => void; eapp: EAppChoice[]; interests: string[];
  done: string[]; setDone: (d: string[]) => void; onGo: (t: string) => void;
}) {
  const [editing, setEditing] = useState(!actual);
  const [msg, setMsg] = useState("");
  const now = new Date();
  const days = Math.ceil((+RESULTS_DAY - +now) / 86400000);
  const subjects = Object.keys(st.grades) as SubjectKey[];
  const real: Student = useMemo(() => ({ ...st, grades: actual ?? st.grades, drops: undefined }), [st, actual]);
  const usingMock = !actual;

  const rows = useMemo(() => list.map((c) => PROGRAMME_MAP.get(c)).filter(Boolean).map((p) => ({ now: checkProgramme(p!, real), was: checkProgramme(p!, st) })), [list, real, st]);
  const bandA = rows.slice(0, 3);
  const safeA = bandA.filter((r) => r.now.verdict === "sunny").length;
  const okAll = rows.filter((r) => r.now.verdict === "sunny" || r.now.verdict === "edge").length;
  // 建議：先揀你範疇入面「較有把握」，唔夠就加「較為進取」，再唔夠就其他範疇「較有把握」
  const ideas = useMemo(() => {
    const inList = new Set(list);
    const all = PROGRAMMES.filter((p) => !inList.has(p.c) && p.m).map((p) => checkProgramme(p, real));
    const mine = (c: (typeof all)[number]) => !interests.length || (c.p.fd ?? []).some((f) => interests.includes(f));
    const byM = (a: (typeof all)[number], b: (typeof all)[number]) => (b.p.m ?? 0) - (a.p.m ?? 0);
    const pick = [
      ...all.filter((c) => mine(c) && c.verdict === "sunny").sort(byM).map((c) => ({ c, tag: "" })),
      ...all.filter((c) => mine(c) && c.verdict === "edge").sort(byM).map((c) => ({ c, tag: "進取" })),
    ];
    if (pick.length < 3) pick.push(...all.filter((c) => !mine(c) && c.verdict === "sunny").sort(byM).map((c) => ({ c, tag: "其他範疇" })));
    return pick.slice(0, 5);
  }, [list, real, interests]);
  const paths = pathways(real);
  const P = (k: string) => paths.find((x) => x.key === k)!;

  const addCal = async (ids?: string[]) => {
    const ev = RESULTS_EVENTS.filter((e) => !ids || ids.includes(e.id)).map((e) => ({
      id: e.id, title: `${e.tag === "DSE" ? "" : e.tag + "｜"}${e.title}`, start: e.start, end: e.end, note: e.note,
      alarms: e.id === "jupas-modify" ? ["-P1D", "-PT1H"] : ["-P1D", "-PT2H"],
    }));
    const r = await saveFile(ids ? `Fishway-${ids[0]}.ics` : "Fishway-D-Day提醒.ics", new TextEncoder().encode(buildIcs(ev)), "text/calendar");
    setMsg(r === "saved" ? "已下載，打開個檔就加到日曆 ✓" : r === "declined" ? "" : "下載唔到，試吓用 Safari／Chrome 開");
    setTimeout(() => setMsg(""), 3500);
  };
  const wkDays = daysToResults(now, RESULTS_DAY);
  const nowGroup = activeGroup(wkDays);
  const addWeekCal = async () => {
    const d = (n: number, h: number, m = 0) => new Date(RESULTS_DAY.getFullYear(), RESULTS_DAY.getMonth(), RESULTS_DAY.getDate() - n, h, m);
    const ev = [
      { id: "wk-7", title: "魚路｜放榜前一星期：開始預備", start: d(7, 19), end: d(7, 19, 30), note: "打開魚路 D-Day 頁，睇「放榜前一星期」清單。", alarms: ["-PT1H"] },
      { id: "wk-1", title: "魚路｜放榜前一晚：最後檢查", start: d(1, 20), end: d(1, 20, 30), note: "手機叉電、文件、現金、Plan A／B／C。", alarms: ["-PT1H"] },
    ];
    const r = await saveFile("Fishway-放榜前提醒.ics", new TextEncoder().encode(buildIcs(ev)), "text/calendar");
    setMsg(r === "saved" ? "已下載，打開個檔就加到日曆 ✓" : r === "declined" ? "" : "下載唔到，試吓用 Safari／Chrome 開");
    setTimeout(() => setMsg(""), 3500);
  };
  const toggle = (id: string) => setDone(done.includes(id) ? done.filter((x) => x !== id) : [...done, id]);

  return (
    <div className="space-y-4">
      {/* Countdown */}
      <section className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#E3EAEF] bg-white p-5">
        <div className="grid min-w-[88px] place-items-center rounded-2xl bg-[#0E6188] px-3 py-3 text-white">
          <span className="text-[11px] font-bold text-white/75">{days > 0 ? "仲有" : days === 0 ? "就係" : "已過"}</span>
          <span className="text-[38px] font-black leading-none">{days === 0 ? "今日" : Math.abs(days)}</span>
          {days !== 0 && <span className="text-[11px] font-bold text-white/75">日</span>}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-bold text-[#1680B0]">DSE 放榜 · {RESULTS_DAY.getFullYear()} 年 {RESULTS_DAY.getMonth() + 1} 月 {RESULTS_DAY.getDate()} 日</p>
          <p className="mt-1 text-[14px] leading-6 text-[#4E6674]">{days > 0 ? "而家可以用預估成績預演一次，到時一入真成績就知點做。" : "一步一步嚟：入成績 → 睇三大選擇 → 跟死線做嘢。"}</p>
          <button type="button" onClick={() => addCal()} className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#0E6188] px-4 py-2 text-[13px] font-bold text-white"><CalendarPlus className="size-4" />全部死線加入日曆</button>
          {msg && <p className="mt-2 text-[12px] text-[#2F6B45]">{msg}</p>}
        </div>
      </section>

      {/* Step 1: real results */}
      <Card className="!p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[17px] font-black text-[#0F2D3B]">① 真成績 {actual && <span className="ml-1 text-[12px] font-semibold text-[#6B7C88]">Best 5：{best5Raw(actual)}（預估 {best5Raw(st.grades)}）</span>}</p>
          {actual && !editing && <button type="button" onClick={() => setEditing(true)} className="text-[12px] font-bold text-[#1680B0]">改</button>}
        </div>
        {editing ? (
          <div className="mt-3 space-y-2">
            {subjects.map((s) => (
              <LevelRow key={s} s={s} value={(actual ?? {})[s]} onChange={(l) => { const g = { ...(actual ?? {}) }; if (l) g[s] = l; else delete g[s]; setActual(Object.keys(g).length ? g : undefined); }} />
            ))}
            <div className="flex flex-wrap gap-2 pt-1">
              <button type="button" onClick={() => setEditing(false)} disabled={!actual} className="rounded-xl bg-[#0E6188] px-4 py-2 text-sm font-bold text-white disabled:opacity-30">用呢份成績計</button>
              <button type="button" onClick={() => setActual({ ...st.grades })} className="rounded-xl border border-[#0E6188]/15 px-3 py-2 text-sm font-bold text-[#0E6188]">由預估成績開始改</button>
            </div>
            <p className="text-[11px] text-[#8A989D]">科目跟「成績」版；未入嘅科目當冇。真成績只會喺呢版用，唔會蓋咗你嘅預估。</p>
          </div>
        ) : (
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {subjects.map((s) => <span key={s} className="rounded-lg bg-[#EAF5FA] px-2 py-1 text-[12px] font-bold text-[#0E6188]">{SUBJECT_LABEL[s]} {(actual ?? {})[s] ?? "–"}</span>)}
            <button type="button" onClick={onUseActual} className="ml-auto text-[12px] font-bold text-[#1680B0] underline">設為我嘅成績（成個魚路用）</button>
          </div>
        )}
        {usingMock && <p className="mt-2 rounded-lg bg-[#FFF8E6] px-3 py-2 text-[12px] text-[#7A5A12]">未入真成績：下面暫時用你嘅預估成績預演。</p>}
      </Card>

      {/* Step 2: three choices */}
      <div>
        <h2 className="mb-3 text-[20px] font-black tracking-tight text-[#0F2D3B]">② 三大選擇</h2>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-3">
          {/* JUPAS */}
          <Card className="min-w-0 !p-4">
            <p className="text-[11px] font-bold text-[#1680B0]">Plan A · 衝 JUPAS</p>
            <p className="mt-0.5 text-[17px] font-black text-[#0F2D3B]">改 choice（{fmtDateTime(new Date(POST.start))} – {fmtDateTime(new Date(POST.end))}）</p>
            <p className="mt-1 text-[12px] text-[#506878]">{rows.length ? `${rows.length} 個 choice 入面，${okAll} 個仍然夠 LQ 或以上；Band A 有 ${safeA} 個較有把握。` : "未排 JUPAS choice。"}</p>
            <ul className="mt-2 divide-y divide-[#0E6188]/8">
              {rows.slice(0, 6).map((r, i) => {
                const moved = RANK[r.now.verdict] - RANK[r.was.verdict];
                return (
                  <li key={r.now.p.c} className="flex items-center gap-2 py-1.5">
                    <span className="w-6 font-mono text-[11px] font-bold text-[#1680B0]">{bandLabel(i)}</span>
                    <div className="min-w-0 flex-1"><p className="truncate text-[13px] font-semibold text-[#0F2D3B]">{r.now.p.z || r.now.p.t}</p><p className="text-[11px] text-[#6B7C88]">{uniName(r.now.p)} · {fmt(r.now.score)} vs M {fmt(r.now.p.m)}{st.retake && retakeNote(r.now.p) ? " · 🔁未計扣分" : ""}</p></div>
                    {!usingMock && moved !== 0 && <span className={`text-[11px] font-bold ${moved < 0 ? "text-[#2F7A4B]" : "text-[#B4532A]"}`}>{moved < 0 ? "▲" : "▼"}</span>}
                    <VerdictPill v={r.now.verdict} label={VERDICT_LABEL[r.now.verdict].split(" ")[0]} />
                  </li>
                );
              })}
            </ul>
            {rows.length > 6 && <button type="button" onClick={() => onGo("jupas")} className="mt-1 text-[12px] font-bold text-[#1680B0]">睇晒 {rows.length} 個 →</button>}
            {P("ugc").status !== "open" && <p className="mt-2 rounded-lg bg-[#FFF8E6] px-3 py-2 text-[12px] leading-5 text-[#7A5A12]"><b>{P("ugc").status === "maybe" ? "要靠彈性收生：" : "未達資助學士門檻："}</b>{P("ugc").detail}{P("ugc").status === "closed" && " 呢個時候 Plan B 同 Plan C 更加重要。"}</p>}
            {rows.length > 0 && safeA === 0 && P("ugc").status === "open" && <p className="mt-2 rounded-lg bg-[#FBEBDD] px-3 py-2 text-[12px] leading-5 text-[#7A3E12]">Band A 冇一個「較有把握」。可以考慮將一個夠 Median 嘅課程放入 A3，或者加入下面嘅建議。</p>}
            {ideas.length > 0 && (
              <div className="mt-3">
                <p className="text-[12px] font-bold text-[#0F2D3B]">可以考慮加入嘅課程</p>
                <ul className="mt-1 space-y-1">
                  {ideas.map(({ c, tag }) => (
                    <li key={c.p.c} className="flex items-center gap-2 rounded-lg bg-[#F3F9FC] px-2 py-1.5">
                      <div className="min-w-0 flex-1"><p className="truncate text-[12px] font-semibold text-[#0F2D3B]">{c.p.z || c.p.t}</p><p className="text-[11px] text-[#6B7C88]">{uniName(c.p)} · {c.p.c} · {fmt(c.score)} vs M {fmt(c.p.m)}{tag && <span className="ml-1 rounded bg-white px-1 font-bold text-[#A4581F]">{tag}</span>}</p></div>
                      <button type="button" disabled={list.length >= POST.maximum_total_choices} onClick={() => setList([...list, c.p.c])} aria-label="加入 JUPAS" className="rounded-md border border-[#0E6188]/15 p-1 text-[#0E6188] disabled:opacity-30"><Plus className="size-3.5" /></button>
                    </li>
                  ))}
                </ul>
                <p className="mt-1 text-[11px] text-[#8A989D]">加咗會排喺最尾，去 JUPAS 版調次序。記住改選期最多加入或取代 {POST.maximum_programmes_added_or_replaced} 個。</p>
              </div>
            )}
          </Card>

          {/* E-APP */}
          <Card className="min-w-0 !p-4">
            <p className="text-[11px] font-bold text-[#1680B0]">Plan B · 穩 E-APP／副學位</p>
            <p className="mt-0.5 text-[17px] font-black text-[#0F2D3B]">接 offer、交留位費</p>
            <div className="mt-1 flex items-center gap-2 text-[12px] text-[#506878]"><PathBadge s={P("subdeg").status} />{P("subdeg").title}</div>
            <ul className="mt-2 space-y-1">
              {eapp.length === 0 && <li className="text-[12px] text-[#6B7C88]">未有 E-APP 選擇。放榜後好多院校仲有位，可以直接向院校報名。</li>}
              {eapp.map((c) => { const s = STATUS.find((x) => x.v === c.status)!; return (
                <li key={c.id} className="flex items-center gap-2"><p className="min-w-0 flex-1 truncate text-[13px] text-[#0F2D3B]">{c.title}</p><span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${s.cls}`}>{s.label}</span></li>
              ); })}
            </ul>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-[12px] leading-5 text-[#506878]">
              <li>E-APP 會自動將成績傳俾院校，留意 email／SMS。</li>
              <li>有條件取錄變正式 offer 之後，按院校指示接受。</li>
              <li>留位費通常唔退：如果 JUPAS 仲有機會，諗清楚先交，建議只交一間。</li>
            </ul>
            <button type="button" onClick={() => onGo("eapp")} className="mt-2 text-[12px] font-bold text-[#1680B0]">更新 E-APP 狀態 →</button>
          </Card>

          {/* Other routes */}
          <Card className="min-w-0 !p-4">
            <p className="text-[11px] font-bold text-[#1680B0]">Plan C · 其他出路</p>
            <p className="mt-0.5 text-[17px] font-black text-[#0F2D3B]">內地、台灣、海外、重讀</p>
            <ul className="mt-2 space-y-2">
              {(["mainland", "taiwan", "overseas", "dfs"] as const).map((k) => (
                <li key={k} className="text-[12px] leading-5"><div className="flex items-center gap-2"><PathBadge s={P(k).status} /><b className="text-[#0F2D3B]">{P(k).title}</b></div><p className="mt-0.5 text-[#506878]">{P(k).detail}</p></li>
              ))}
              <li className="text-[12px] leading-5"><b className="text-[#0F2D3B]">重讀／自修</b><p className="mt-0.5 text-[#506878]">差少少就夠心儀課程？重讀係一個選擇，但要計埋時間同壓力{st.retake ? "；你已經係重考生，港大／中大夾分可能扣分" : "；港大／中大用多屆成績可能扣分"}。</p></li>
            </ul>
            <button type="button" onClick={() => onGo("guide")} className="mt-2 text-[12px] font-bold text-[#1680B0]">去升學指南睇詳情 →</button>
          </Card>
        </div>
      </div>

      {/* Step 3: deadlines */}
      <Card className="!p-4">
        <p className="text-[17px] font-black text-[#0F2D3B]">③ D-Day 死線</p>
        <ul className="mt-2 space-y-2">
          {RESULTS_EVENTS.map((e) => {
            const past = +(e.end ?? e.start) < +now;
            return (
              <li key={e.id} className={`flex items-start gap-3 rounded-xl px-3 py-2 ${past ? "opacity-45" : "bg-[#F3F9FC]"}`}>
                <div className="w-[76px] shrink-0 text-[12px] font-bold leading-4 text-[#0E6188]">{fmtDateTime(e.start)}{e.end && <><br /><span className="font-semibold text-[#6B7C88]">至 {fmtDateTime(e.end)}</span></>}</div>
                <div className="min-w-0 flex-1"><p className="text-[13px] font-bold text-[#0F2D3B]"><span className="mr-1 rounded bg-white px-1 text-[10px] text-[#1680B0]">{e.tag}</span>{e.title}</p><p className="text-[12px] leading-5 text-[#506878]">{e.note}</p></div>
                {!past && <button type="button" onClick={() => addCal([e.id])} aria-label="加入日曆" className="rounded-lg p-1.5 text-[#1680B0] hover:bg-white"><CalendarPlus className="size-4" /></button>}
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-[11px] text-[#8A989D]">日期跟 JUPAS／E-APP {A.dataset.academic_year} 公布；覆核／覆評截止以考評局公布為準。撳 📅 會下載日曆檔，iPhone 打開就可以加入「日曆」，前一日同幾個鐘前會提你。</p>
      </Card>

      {/* 放榜前一星期 */}
      <Card className="!p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[17px] font-black text-[#0F2D3B]">放榜前一星期 <span className="text-[12px] font-semibold text-[#6B7C88]">{WEEK_CHECKS.filter((c) => done.includes(c.id)).length}/{WEEK_CHECKS.length}</span></p>
          <button type="button" onClick={addWeekCal} className="inline-flex items-center gap-1 rounded-full border border-[#D7E2E9] px-3 py-1.5 text-[12px] font-bold text-[#0E6188]"><CalendarPlus className="size-3.5" />加提醒（前 7 日、前一晚）</button>
        </div>
        <p className="mt-1 text-[12px] leading-5 text-[#5B6F7C]">跟 Fish《DSE 放榜急救包》嘅準備清單改編。{wkDays > 7 ? `而家距離放榜仲有 ${wkDays} 日，可以慢慢預備。` : wkDays > 0 ? "而家就係準備期，逐樣打剔。" : ""}</p>
        <div className="mt-2 space-y-3">
          {WEEK_GROUPS.map((g) => (
            <div key={g.key}>
              <p className={`text-[12px] font-black ${g.key === nowGroup && wkDays <= 7 && wkDays > 0 ? "text-[#0E6188]" : "text-[#6B7C88]"}`}>{g.label}{g.key === nowGroup && wkDays <= 7 && wkDays > 0 ? "（而家）" : ""}</p>
              <ul className="mt-1 space-y-1">
                {WEEK_CHECKS.filter((c) => c.group === g.key).map((c) => (
                  <li key={c.id}>
                    <button type="button" onClick={() => toggle(c.id)} className="flex w-full items-start gap-2 rounded-lg px-1 py-1 text-left hover:bg-[#F3F9FC]">
                      <span className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded border ${done.includes(c.id) ? "border-[#0E6188] bg-[#0E6188] text-white" : "border-[#0E6188]/30"}`}>{done.includes(c.id) && <Check className="size-3" />}</span>
                      <span className={`text-[13px] leading-5 ${done.includes(c.id) ? "text-[#8A989D] line-through" : "text-[#1E4A5F]"}`}>{c.text}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {msg && <p className="mt-2 text-[12px] text-[#2F6B45]">{msg}</p>}
        <p className="mt-2 text-[11px] text-[#8A989D]">只係準備提示，唔係官方要求。金額同日子以 JUPAS、院校同考評局公布為準。</p>
      </Card>

      {/* Checklist */}
      <Card className="!p-4">
        <p className="text-[17px] font-black text-[#0F2D3B]">D-Day 清單 <span className="text-[12px] font-semibold text-[#6B7C88]">{done.length}/{RD_CHECKS.length}</span></p>
        <ul className="mt-2 space-y-1">
          {RD_CHECKS.map((c) => (
            <li key={c.id}>
              <button type="button" onClick={() => toggle(c.id)} className="flex w-full items-start gap-2 rounded-lg px-1 py-1 text-left hover:bg-[#F3F9FC]">
                <span className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded border ${done.includes(c.id) ? "border-[#0E6188] bg-[#0E6188] text-white" : "border-[#0E6188]/30"}`}>{done.includes(c.id) && <Check className="size-3" />}</span>
                <span className={`text-[13px] leading-5 ${done.includes(c.id) ? "text-[#8A989D] line-through" : "text-[#1E4A5F]"}`}><b className="mr-1 text-[#1680B0]">{c.when}</b>{c.text}</span>
              </button>
            </li>
          ))}
        </ul>
      </Card>

      <FishSays>D-Day 唔係考試完結，係揀路開始。三條路都有人行得好好，最緊要係揀一條自己甘心行嘅。有咩唔肯定，send 條連結俾我一齊睇。</FishSays>
    </div>
  );
}
