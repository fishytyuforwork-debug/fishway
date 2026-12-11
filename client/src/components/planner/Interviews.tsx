import { useMemo, useState } from "react";
import { CalendarPlus, Check, ChevronDown, MapPin, PenLine, Plus, Trash2 } from "lucide-react";
import { naTags, PROGRAMME_MAP } from "@/lib/pathway/engine";
import { uniName } from "@/lib/pathway/subjects";
import { buildIcs } from "@/lib/pathway/ics";
import { saveFile } from "@/lib/pathway/pdf";
import type { EAppChoice } from "@/lib/pathway/eapp";
import { Card, FishSays, Seg } from "./ui";

export type IvMode = "face" | "group" | "online" | "video";
export type IvResult = "wait" | "good" | "offer" | "no";
export type Interview = {
  id: string; src: "jupas" | "eapp" | "other"; code?: string; title: string; inst: string;
  date: string; time?: string; mode: IvMode; place?: string; lang?: string; notes?: string;
  prep: string[]; result?: IvResult;
};

export const IV_MODE: Record<IvMode, string> = { face: "個人面試", group: "小組面試", online: "網上面試", video: "錄影面試" };
const IV_RESULT: { v: IvResult; label: string; cls: string }[] = [
  { v: "wait", label: "等結果", cls: "bg-[#EEF3F6] text-[#4E6674]" },
  { v: "good", label: "感覺唔錯", cls: "bg-[#E3F0FA] text-[#0E6188]" },
  { v: "offer", label: "有 offer", cls: "bg-[#E4F2E7] text-[#2F6B45]" },
  { v: "no", label: "唔成功", cls: "bg-[#F4E6E6] text-[#8E3B3B]" },
];
const LANGS = ["英文", "廣東話", "普通話"];
export const PREP: { id: string; text: string; only?: IvMode[] }[] = [
  { id: "email", text: "睇清楚通知 email：時間、地點、要帶咩、要唔要預先交嘢" },
  { id: "intro", text: "準備 1 分鐘自我介紹（用面試語言講幾次）" },
  { id: "why", text: "答到「點解揀呢科、點解揀我哋大學」" },
  { id: "topics", text: "諗 2–3 個同呢個行業有關嘅時事或者經歷" },
  { id: "group", text: "練習小組討論：開場、回應人、總結", only: ["group"] },
  { id: "tech", text: "測試網絡、鏡頭、咪；搵個靜同光嘅位", only: ["online", "video"] },
  { id: "slp", text: "重讀自己嘅自述（SLP）：面試官好多問題由呢度出" },
  { id: "docs", text: "準備身份證、准考證、作品集或者證書" },
  { id: "route", text: "查好路線，提早 30 分鐘到", only: ["face", "group"] },
  { id: "after", text: "面完即刻寫低問咗咩、自己答成點" },
];
export const prepFor = (m: IvMode) => PREP.filter((p) => !p.only || p.only.includes(m));

const at = (iv: Interview) => new Date(`${iv.date}T${iv.time || "09:00"}:00+08:00`);
const dayDiff = (d: Date, now = new Date()) => Math.round((new Date(d.toDateString()).getTime() - new Date(now.toDateString()).getTime()) / 86400000);
export const whenText = (iv: Interview) => {
  const d = at(iv);
  return `${d.getMonth() + 1} 月 ${d.getDate()} 日（${"日一二三四五六"[d.getDay()]}）${iv.time ? ` ${iv.time}` : ""}`;
};
export function nextInterviews(ivs: Interview[], now = new Date()) {
  return ivs.filter((iv) => dayDiff(at(iv), now) >= 0).sort((a, b) => +at(a) - +at(b));
}
const countdown = (n: number) => (n === 0 ? "今日" : n === 1 ? "聽日" : `${n} 日後`);

function icsFor(ivs: Interview[]) {
  return buildIcs(ivs.map((iv) => ({
    id: `iv-${iv.id}`, title: `面試｜${iv.title}`, start: at(iv), end: new Date(+at(iv) + 60 * 60000),
    note: [`${iv.inst} · ${IV_MODE[iv.mode]}${iv.lang ? `（${iv.lang}）` : ""}`, iv.place && `地點：${iv.place}`, iv.notes].filter(Boolean).join("\n"),
    alarms: ["-P2D", "-P1D", "-PT2H"],
  })));
}

const newId = () => `iv${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
const EMPTY = (): Interview => ({ id: newId(), src: "jupas", title: "", inst: "", date: "", mode: "face", prep: [] });

function Editor({ init, list, eapp, onSave, onCancel }: { init: Interview; list: string[]; eapp: EAppChoice[]; onSave: (iv: Interview) => void; onCancel: () => void }) {
  const [iv, setIv] = useState(init);
  const set = <K extends keyof Interview>(k: K, v: Interview[K]) => setIv((o) => ({ ...o, [k]: v }));
  const jupas = list.map((c) => PROGRAMME_MAP.get(c)).filter(Boolean);
  const pickJupas = (code: string) => { const p = PROGRAMME_MAP.get(code); if (p) setIv((o) => ({ ...o, code, title: p.z || p.t, inst: uniName(p) })); };
  const pickEapp = (id: string) => { const c = eapp.find((x) => x.id === id); if (c) setIv((o) => ({ ...o, code: id, title: c.title, inst: c.inst })); };
  const ok = iv.title.trim() && iv.date;
  const input = "h-11 w-full min-w-0 rounded-xl border border-[#D7E2E9] bg-white px-3 text-[15px] text-[#0F2D3B] outline-none focus:border-[#0E6188] sm:text-sm";
  const label = "mb-1 block text-[12px] font-bold text-[#4E6674]";
  return (
    <Card className="border-[#0E6188]/30">
      <p className="mb-3 text-[15px] font-black text-[#0F2D3B]">{init.title ? "改面試資料" : "加一個面試"}</p>
      <div className="space-y-3">
        <Seg value={iv.src} onChange={(v) => setIv((o) => ({ ...o, src: v, code: undefined, title: v === o.src ? o.title : "", inst: v === o.src ? o.inst : "" }))}
          options={[{ v: "jupas", label: "JUPAS 課程" }, { v: "eapp", label: "E-APP 課程" }, { v: "other", label: "其他" }]} />
        {iv.src === "jupas" && (
          <div><span className={label}>邊個課程</span>
            <select value={iv.code ?? ""} onChange={(e) => pickJupas(e.target.value)} className={input}>
              <option value="">{jupas.length ? "揀我嘅 JUPAS choice" : "未有 JUPAS choice：去 JUPAS 版加先，或者揀「其他」"}</option>
              {jupas.map((p) => <option key={p!.c} value={p!.c}>{p!.c} {p!.z || p!.t}{naTags(p!).length ? " 🎤" : ""}</option>)}
            </select>
          </div>
        )}
        {iv.src === "eapp" && (
          <div><span className={label}>邊個課程</span>
            <select value={iv.code ?? ""} onChange={(e) => pickEapp(e.target.value)} className={input}>
              <option value="">{eapp.length ? "揀我嘅 E-APP 選擇" : "未有 E-APP 選擇：去 E-APP 版加先，或者揀「其他」"}</option>
              {eapp.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>
        )}
        {iv.src === "other" && (
          <div className="grid gap-3 sm:grid-cols-2">
            <label><span className={label}>課程／面試名稱</span><input value={iv.title} onChange={(e) => set("title", e.target.value)} placeholder="例如 HKU SPACE 副學士面試" className={input} /></label>
            <label><span className={label}>院校</span><input value={iv.inst} onChange={(e) => set("inst", e.target.value)} placeholder="例如 HKU SPACE" className={input} /></label>
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <label><span className={label}>日期</span><input type="date" value={iv.date} onChange={(e) => set("date", e.target.value)} className={input} /></label>
          <label><span className={label}>時間</span><input type="time" value={iv.time ?? ""} onChange={(e) => set("time", e.target.value || undefined)} className={input} /></label>
        </div>
        <div><span className={label}>形式</span>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(IV_MODE) as IvMode[]).map((m) => (
              <button key={m} type="button" onClick={() => set("mode", m)} className={`rounded-full border px-3 py-1.5 text-[13px] font-bold ${iv.mode === m ? "border-[#0E6188] bg-[#0E6188] text-white" : "border-[#D7E2E9] bg-white text-[#4E6674]"}`}>{IV_MODE[m]}</button>
            ))}
          </div>
        </div>
        <div><span className={label}>語言</span>
          <div className="flex flex-wrap gap-1.5">
            {LANGS.map((l) => (
              <button key={l} type="button" onClick={() => set("lang", iv.lang === l ? undefined : l)} className={`rounded-full border px-3 py-1.5 text-[13px] font-bold ${iv.lang === l ? "border-[#0E6188] bg-[#0E6188] text-white" : "border-[#D7E2E9] bg-white text-[#4E6674]"}`}>{l}</button>
            ))}
          </div>
        </div>
        <label className="block"><span className={label}>{iv.mode === "online" || iv.mode === "video" ? "連結／平台" : "地點"}</span>
          <input value={iv.place ?? ""} onChange={(e) => set("place", e.target.value || undefined)} placeholder={iv.mode === "online" ? "例如 Zoom（連結睇 email）" : "例如 理大 Y 座 Y302"} className={input} /></label>
        <label className="block"><span className={label}>備註</span>
          <textarea value={iv.notes ?? ""} onChange={(e) => set("notes", e.target.value || undefined)} rows={2} placeholder="例如 要帶作品集；英文小組討論 4 人；面試編號 B12" className="w-full rounded-xl border border-[#D7E2E9] bg-white px-3 py-2 text-[15px] text-[#0F2D3B] outline-none focus:border-[#0E6188] sm:text-sm" /></label>
        <div className="flex gap-2 pt-1">
          <button type="button" disabled={!ok} onClick={() => onSave({ ...iv, title: iv.title.trim() })} className="flex-1 rounded-full bg-[#0E6188] py-3 text-sm font-bold text-white disabled:opacity-30">儲存</button>
          <button type="button" onClick={onCancel} className="rounded-full border border-[#D7E2E9] px-5 py-3 text-sm font-bold text-[#4E6674]">取消</button>
        </div>
      </div>
    </Card>
  );
}

export default function Interviews({ ivs, setIvs, list, eapp }: { ivs: Interview[]; setIvs: (l: Interview[]) => void; list: string[]; eapp: EAppChoice[] }) {
  const [edit, setEdit] = useState<Interview | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const now = new Date();
  const upcoming = useMemo(() => nextInterviews(ivs, now), [ivs]);
  const past = useMemo(() => ivs.filter((iv) => !upcoming.includes(iv)).sort((a, b) => +at(b) - +at(a)), [ivs, upcoming]);
  const next = upcoming[0];

  // 揀咗但未入日期、上年有面試嘅課程：提學生入日期
  const missing = useMemo(() => {
    const have = new Set(ivs.map((i) => i.code));
    return list.slice(0, 10).map((c) => PROGRAMME_MAP.get(c)).filter((p) => p && naTags(p).length && !have.has(p.c)).slice(0, 4);
  }, [ivs, list]);
  const eappIv = eapp.filter((c) => c.status === "interview" && !ivs.some((i) => i.code === c.id));

  const save = (iv: Interview) => { setIvs(ivs.some((x) => x.id === iv.id) ? ivs.map((x) => (x.id === iv.id ? iv : x)) : [...ivs, iv]); setEdit(null); setOpen(iv.id); };
  const patch = (id: string, p: Partial<Interview>) => setIvs(ivs.map((x) => (x.id === id ? { ...x, ...p } : x)));
  const cal = async (list: Interview[]) => {
    const r = await saveFile(list.length === 1 ? `面試-${list[0].title.slice(0, 20)}.ics` : "Fishway-面試.ics", new TextEncoder().encode(icsFor(list)), "text/calendar");
    setMsg(r === "saved" ? "已下載：打開個檔就加入日曆（前兩日、前一日、兩個鐘前會提你）" : r === "failed" ? "下載唔到，試吓用 Safari／Chrome 開" : "");
    setTimeout(() => setMsg(""), 4000);
  };

  const Row = ({ iv, isPast }: { iv: Interview; isPast?: boolean }) => {
    const d = dayDiff(at(iv), now);
    const steps = prepFor(iv.mode);
    const done = steps.filter((s) => iv.prep.includes(s.id)).length;
    const res = IV_RESULT.find((r) => r.v === (iv.result ?? "wait"))!;
    return (
      <li className={`rounded-2xl border border-[#E3EAEF] bg-white ${isPast ? "opacity-80" : ""}`}>
        <button type="button" onClick={() => setOpen(open === iv.id ? null : iv.id)} className="flex w-full items-start gap-3 p-4 text-left">
          <div className={`grid w-14 shrink-0 place-items-center rounded-xl py-2 ${isPast ? "bg-[#F1F4F6] text-[#8A989D]" : d <= 3 ? "bg-[#0E6188] text-white" : "bg-[#EEF5F9] text-[#0E6188]"}`}>
            <span className="text-[11px] font-bold leading-none">{at(iv).getMonth() + 1} 月</span>
            <span className="text-[22px] font-black leading-tight">{at(iv).getDate()}</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-bold text-[#1680B0]">{iv.inst}{!isPast && <span className="ml-2 text-[#0F2D3B]">{countdown(d)}</span>}</p>
            <p className="text-[15px] font-bold leading-snug text-[#0F2D3B]">{iv.title}</p>
            <p className="mt-0.5 text-[12px] text-[#6B7C88]">{whenText(iv)} · {IV_MODE[iv.mode]}{iv.lang ? ` · ${iv.lang}` : ""}</p>
            <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
              {isPast ? <span className={`rounded-full px-2 py-0.5 font-bold ${res.cls}`}>{res.label}</span>
                : <span className="rounded-full bg-[#EEF5F9] px-2 py-0.5 font-bold text-[#0E6188]">準備 {done}/{steps.length}</span>}
              {iv.place && <span className="inline-flex items-center gap-0.5 text-[#6B7C88]"><MapPin className="size-3" />{iv.place}</span>}
            </p>
          </div>
          <ChevronDown className={`mt-1 size-4 shrink-0 text-[#8A989D] transition ${open === iv.id ? "rotate-180" : ""}`} />
        </button>
        {open === iv.id && (
          <div className="border-t border-[#E3EAEF] px-4 pb-4 pt-3">
            {iv.notes && <p className="mb-3 rounded-xl bg-[#F5F9FC] px-3 py-2 text-[13px] leading-5 text-[#1E4A5F]">{iv.notes}</p>}
            {isPast ? (
              <div className="mb-3"><p className="mb-1.5 text-[12px] font-bold text-[#4E6674]">結果</p>
                <div className="flex flex-wrap gap-1.5">{IV_RESULT.map((r) => <button key={r.v} type="button" onClick={() => patch(iv.id, { result: r.v })} className={`rounded-full px-3 py-1 text-[12px] font-bold ${(iv.result ?? "wait") === r.v ? r.cls : "text-[#9AA7B0] hover:bg-[#F5F9FC]"}`}>{r.label}</button>)}</div>
              </div>
            ) : (
              <ul className="mb-3 space-y-1">
                {steps.map((s) => { const on = iv.prep.includes(s.id); return (
                  <li key={s.id}><button type="button" onClick={() => patch(iv.id, { prep: on ? iv.prep.filter((x) => x !== s.id) : [...iv.prep, s.id] })} className="flex w-full items-start gap-2 rounded-lg px-1 py-1 text-left hover:bg-[#F5F9FC]">
                    <span className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded border ${on ? "border-[#0E6188] bg-[#0E6188] text-white" : "border-[#B9C9D3]"}`}>{on && <Check className="size-3" />}</span>
                    <span className={`text-[13px] leading-5 ${on ? "text-[#8A989D] line-through" : "text-[#1E4A5F]"}`}>{s.text}</span>
                  </button></li>
                ); })}
              </ul>
            )}
            <div className="flex flex-wrap gap-2">
              {!isPast && <button type="button" onClick={() => cal([iv])} className="inline-flex items-center gap-1.5 rounded-full border border-[#D7E2E9] px-3 py-1.5 text-[12px] font-bold text-[#0E6188]"><CalendarPlus className="size-3.5" />加入日曆</button>}
              <button type="button" onClick={() => setEdit(iv)} className="inline-flex items-center gap-1.5 rounded-full border border-[#D7E2E9] px-3 py-1.5 text-[12px] font-bold text-[#0E6188]"><PenLine className="size-3.5" />改</button>
              <button type="button" onClick={() => { if (confirm(`刪除「${iv.title}」嘅面試？`)) setIvs(ivs.filter((x) => x.id !== iv.id)); }} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-bold text-[#8E3B3B]"><Trash2 className="size-3.5" />刪除</button>
            </div>
          </div>
        )}
      </li>
    );
  };

  return (
    <div className="space-y-5">
      {edit ? <Editor init={edit} list={list} eapp={eapp} onSave={save} onCancel={() => setEdit(null)} /> : (
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setEdit(EMPTY())} className="inline-flex items-center gap-1.5 rounded-full bg-[#0E6188] px-5 py-2.5 text-sm font-bold text-white"><Plus className="size-4" />加面試</button>
          {upcoming.length > 1 && <button type="button" onClick={() => cal(upcoming)} className="inline-flex items-center gap-1.5 rounded-full border border-[#D7E2E9] bg-white px-4 py-2.5 text-sm font-bold text-[#0E6188]"><CalendarPlus className="size-4" />全部加入日曆</button>}
        </div>
      )}
      {msg && <p className="text-[12px] text-[#2F6B45]">{msg}</p>}

      {(missing.length > 0 || eappIv.length > 0) && !edit && (
        <div className="rounded-2xl border-t-[3px] border-[#0E6188] bg-[#F5F9FC] p-4">
          <p className="text-[13px] font-bold text-[#0F2D3B]">呢啲 choice 可能要面試，收到通知就入日期：</p>
          <ul className="mt-2 space-y-1.5">
            {missing.map((p) => (
              <li key={p!.c} className="flex items-center gap-2">
                <div className="min-w-0 flex-1"><p className="truncate text-[13px] font-semibold text-[#0F2D3B]">{p!.z || p!.t}</p><p className="truncate text-[11px] text-[#6B7C88]">{uniName(p!)} · 上年：{naTags(p!).map((n) => n.label).join("／")}</p></div>
                <button type="button" onClick={() => setEdit({ ...EMPTY(), src: "jupas", code: p!.c, title: p!.z || p!.t, inst: uniName(p!), mode: naTags(p!).some((n) => /小組|group/i.test(n.detail)) ? "group" : "face" })} className="shrink-0 rounded-full border border-[#0E6188]/25 bg-white px-3 py-1 text-[12px] font-bold text-[#0E6188]">入日期</button>
              </li>
            ))}
            {eappIv.map((c) => (
              <li key={c.id} className="flex items-center gap-2">
                <div className="min-w-0 flex-1"><p className="truncate text-[13px] font-semibold text-[#0F2D3B]">{c.title}</p><p className="truncate text-[11px] text-[#6B7C88]">E-APP · 狀態：面試</p></div>
                <button type="button" onClick={() => setEdit({ ...EMPTY(), src: "eapp", code: c.id, title: c.title, inst: c.inst })} className="shrink-0 rounded-full border border-[#0E6188]/25 bg-white px-3 py-1 text-[12px] font-bold text-[#0E6188]">入日期</button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {next && !edit && (() => { const d = dayDiff(at(next), now); const st = prepFor(next.mode); const dn = st.filter((s) => next.prep.includes(s.id)).length; return (
        <section className="rounded-2xl bg-[#0A2C3A] p-5 text-white">
          <p className="text-[12px] font-bold text-[#9FE6F2]">下一個面試 · {countdown(d)}</p>
          <p className="mt-1 text-[22px] font-black leading-tight">{next.title}</p>
          <p className="mt-1 text-[13px] text-white/80">{next.inst} · {whenText(next)} · {IV_MODE[next.mode]}{next.lang ? `（${next.lang}）` : ""}</p>
          {next.place && <p className="mt-0.5 inline-flex items-center gap-1 text-[13px] text-white/80"><MapPin className="size-3.5" />{next.place}</p>}
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-[#3FC1D6]" style={{ width: `${(dn / st.length) * 100}%` }} /></div>
          <p className="mt-1 text-[12px] text-white/70">準備清單 {dn}/{st.length}</p>
        </section>
      ); })()}

      {ivs.length === 0 && !edit && <FishSays>收到面試通知，第一時間入落嚟：日期、時間、地點、要帶咩。魚路會幫你倒數、列準備清單，仲可以加入手機日曆提你。</FishSays>}

      {upcoming.length > 0 && <div><p className="mb-2 text-[13px] font-bold text-[#4E6674]">就嚟（{upcoming.length}）</p><ul className="space-y-2">{upcoming.map((iv) => <Row key={iv.id} iv={iv} />)}</ul></div>}
      {past.length > 0 && <div><p className="mb-2 text-[13px] font-bold text-[#4E6674]">面完（{past.length}）：記低結果</p><ul className="space-y-2">{past.map((iv) => <Row key={iv.id} iv={iv} isPast />)}</ul></div>}
      {!edit && ivs.length > 0 && <p className="text-[11px] text-[#8A989D]">資料只會儲存喺你部機。分享連結會連埋面試日期一齊俾 Fish Sir 睇。</p>}
    </div>
  );
}
