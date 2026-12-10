import { useMemo, useState } from "react";
import { Check, Copy, Plus, Star, Trash2 } from "lucide-react";
import { PROGRAMME_MAP } from "@/lib/pathway/engine";
import { FIELD_LABEL, uniName } from "@/lib/pathway/subjects";
import { ADJECTIVES, adjectivesFor, CLICHES, DIRECTIONS, FINAL_CHECK, OPENINGS, PS_WORDS, SCENARIOS, STARTERS, wordCount } from "@/lib/pathway/slp";
import { Card, Notice } from "./ui";

export type PSExp = { id: string; title: string; q: [boolean, boolean, boolean] };
export type PSPlan = {
  target?: string; traits: string[]; proofs: Record<string, string>; exps: PSExp[]; main?: string;
  story: { like?: string; situation?: string; action?: string; result?: string; change?: string; future?: string };
  opening?: string; openText?: string; ending?: string; draft?: string; checks: string[];
};
export const EMPTY_PS: PSPlan = { traits: [], proofs: {}, exps: [], story: {}, checks: [] };

const input = "w-full min-w-0 rounded-xl border border-[#D7E2E9] bg-white px-3 py-2.5 text-[15px] leading-6 text-[#0F2D3B] outline-none placeholder:text-[#9AA7B0] focus:border-[#0E6188] sm:text-sm";
const lab = "mb-1 block text-[13px] font-bold text-[#0F2D3B]";
const hint = "mt-1 text-[12px] leading-5 text-[#5B6F7C]";

function Step({ n, title, done, children, sub }: { n: number; title: string; done: boolean; sub?: string; children: React.ReactNode }) {
  return (
    <Card>
      <div className="mb-4 flex items-start gap-3">
        <span className={`grid size-8 shrink-0 place-items-center rounded-full text-[14px] font-black ${done ? "bg-[#0E6188] text-white" : "bg-[#EEF4F8] text-[#0E6188]"}`}>{done ? <Check className="size-4" /> : n}</span>
        <div><h2 className="text-[19px] font-black tracking-tight text-[#0F2D3B]">{title}</h2>{sub && <p className="mt-0.5 text-[13px] leading-5 text-[#5B6F7C]">{sub}</p>}</div>
      </div>
      {children}
    </Card>
  );
}

export default function PSPlanner({ ps, setPs, list, fields }: { ps: PSPlan; setPs: (p: PSPlan) => void; list: string[]; fields: string[] }) {
  const up = <K extends keyof PSPlan>(k: K, v: PSPlan[K]) => setPs({ ...ps, [k]: v });
  const story = (k: keyof PSPlan["story"], v: string) => setPs({ ...ps, story: { ...ps.story, [k]: v } });
  const [newExp, setNewExp] = useState("");
  const [copied, setCopied] = useState(false);
  const [showAllAdj, setShowAllAdj] = useState(false);

  const bandA = list.slice(0, 3).map((c) => PROGRAMME_MAP.get(c)).filter(Boolean);
  const target = ps.target ? PROGRAMME_MAP.get(ps.target) : undefined;
  const targetName = target ? (target.z || target.t) : ps.target ?? "";
  // Band A 同唔同範疇：有共同 field 就係 Scenario A
  const scenario = useMemo(() => {
    if (bandA.length < 2) return null;
    const sets = bandA.map((p) => new Set(p!.fd ?? []));
    const common = [...sets[0]].filter((f) => sets.every((s) => s.has(f)));
    return common.length ? "A" : "B";
  }, [list]);
  const tFields = target?.fd?.length ? target.fd : fields;
  const adjs = showAllAdj ? ADJECTIVES : adjectivesFor(tFields);
  const ranked = [...ps.exps].sort((a, b) => b.q.filter(Boolean).length - a.q.filter(Boolean).length);
  const main = ps.exps.find((e) => e.id === ps.main) ?? ranked[0];

  const draft = ps.draft ?? "";
  const words = wordCount(draft);
  const cliches = CLICHES.filter((c) => c.re.test(draft));
  const wordTone = words === 0 ? "text-[#8A989D]" : words < 300 ? "text-[#B3261E]" : words < PS_WORDS.min ? "text-[#A4581F]" : words <= PS_WORDS.max ? "text-[#2F6B45]" : "text-[#A4581F]";

  const outline = [
    { p: "開場（約 60–80 字）", body: [ps.openText || (ps.opening ? OPENINGS.find((o) => o.v === ps.opening)?.label : "未揀開場"), ps.traits.length ? `帶出特質：${ps.traits.join("、")}` : ""].filter(Boolean) },
    { p: "主故事（約 180–220 字）", body: [main ? `經歷：${main.title}` : "未揀主經歷", ps.story.situation && `情境：${ps.story.situation}`, ps.story.action && `我做咗：${ps.story.action}`, ps.story.result && `結果：${ps.story.result}`].filter(Boolean) as string[] },
    { p: "改變同反思（約 80–100 字）", body: [ps.story.change || "未寫：呢件事點樣改變咗你？", ...ps.traits.filter((t) => ps.proofs[t]).map((t) => `${t}：${ps.proofs[t]}`)] },
    { p: "點解呢科＋將來（約 70–90 字）", body: [targetName ? `目標課程：${targetName}` : "未揀目標課程", ps.story.like && `我鍾意：${ps.story.like}`, ps.story.future || "未寫：將來想用學到嘅嘢做咩？", ps.ending].filter(Boolean) as string[] },
  ];
  const outlineText = outline.map((o) => `【${o.p}】\n${o.body.map((b) => `- ${b}`).join("\n")}`).join("\n\n");
  const copyOutline = async () => { try { await navigator.clipboard.writeText(`我嘅自述大綱${targetName ? `（${targetName}）` : ""}\n\n${outlineText}`); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* ignore */ } };

  const done = [!!ps.target, ps.traits.length >= 2 && ps.traits.every((t) => (ps.proofs[t] ?? "").length > 20), !!main, !!(ps.story.action && ps.story.change), !!(ps.openText && (ps.story.future || ps.ending)), words >= PS_WORDS.min];
  const progress = done.filter(Boolean).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 rounded-2xl border border-[#E3EAEF] bg-white p-4">
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-bold text-[#0F2D3B]">計劃進度 {progress}/6</p>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#EEF4F8]"><div className="h-full rounded-full bg-[#0E6188] transition-all" style={{ width: `${(progress / 6) * 100}%` }} /></div>
        </div>
        <p className="text-[12px] text-[#5B6F7C]">自動儲存喺你部機</p>
      </div>

      <Step n={1} title="揀目標：寫俾邊個課程睇？" done={done[0]} sub="以 Band A 第一志願為主。自述只有一份，所有 choice 都睇同一份。">
        <div className="flex flex-wrap gap-2">
          {bandA.map((p, i) => (
            <button key={p!.c} type="button" onClick={() => up("target", p!.c)} className={`rounded-xl border px-3 py-2 text-left text-[13px] ${ps.target === p!.c ? "border-[#0E6188] bg-[#0E6188] text-white" : "border-[#D7E2E9] bg-white text-[#0F2D3B]"}`}>
              <b className="mr-1">A{i + 1}</b>{p!.z || p!.t}<span className={`block text-[11px] ${ps.target === p!.c ? "text-white/75" : "text-[#6B7C88]"}`}>{uniName(p!)} · {p!.c}</span>
            </button>
          ))}
        </div>
        {!bandA.length && <p className={hint}>未排 JUPAS choice：可以喺下面直接寫目標課程，或者先去 JUPAS 版揀。</p>}
        <input value={target ? "" : ps.target ?? ""} onChange={(e) => up("target", e.target.value || undefined)} placeholder="或者自己寫，例如 Nursing / Business Administration" className={`${input} mt-3`} />
        {scenario && <Notice className="mt-3 !p-3 text-[13px]"><b>{SCENARIOS[scenario].title}</b><br />{SCENARIOS[scenario].how}</Notice>}
      </Step>

      <Step n={2} title="揀 2–3 個特質，每個配一個場景" done={done[1]} sub="寫咗一個形容詞，就要證明。唔好寫 hardworking，寫你做過咩令人知道你 hardworking。">
        <p className="mb-2 text-[12px] font-bold text-[#5B6F7C]">{showAllAdj ? "全部特質" : `啱「${tFields.map((f) => FIELD_LABEL[f] ?? f).join("、") || "你嘅範疇"}」嘅特質`}
          <button type="button" onClick={() => setShowAllAdj(!showAllAdj)} className="ml-2 text-[#0E6188] underline">{showAllAdj ? "只睇相關" : "睇全部"}</button></p>
        <div className="flex flex-wrap gap-1.5">
          {adjs.map(([en, zh]) => { const on = ps.traits.includes(en); return (
            <button key={en} type="button" disabled={!on && ps.traits.length >= 3} onClick={() => up("traits", on ? ps.traits.filter((t) => t !== en) : [...ps.traits, en])}
              className={`rounded-full border px-3 py-1.5 text-[13px] font-bold disabled:opacity-35 ${on ? "border-[#0E6188] bg-[#0E6188] text-white" : "border-[#D7E2E9] bg-white text-[#3A4A55]"}`}>{en} <span className="font-normal opacity-75">{zh}</span></button>
          ); })}
        </div>
        <div className="mt-4 space-y-3">
          {ps.traits.map((t) => (
            <label key={t} className="block"><span className={lab}>{t}：用一個場景證明</span>
              <textarea rows={3} value={ps.proofs[t] ?? ""} onChange={(e) => up("proofs", { ...ps.proofs, [t]: e.target.value })} className={input}
                placeholder="例如：In Form 4, a new classmate spoke little Cantonese and ate lunch alone every day. I started sitting with him each lunchtime…" />
              {(ps.proofs[t] ?? "").length > 0 && (ps.proofs[t] ?? "").length <= 20 && <p className={hint}>再具體啲：邊個？幾時？你做咗咩？</p>}
            </label>
          ))}
        </div>
      </Step>

      <Step n={3} title="篩選經歷：揀 1–2 個寫，唔好塞晒" done={done[2]} sub="將你嘅 OEA、活動、比賽、義工、興趣都寫低，用三條問題篩。分數最高嘅放最前。">
        <div className="flex gap-2">
          <input value={newExp} onChange={(e) => setNewExp(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && newExp.trim()) { up("exps", [...ps.exps, { id: `x${Date.now().toString(36)}`, title: newExp.trim(), q: [false, false, false] }]); setNewExp(""); } }}
            placeholder="例如：紅十字會急救隊（中三至中六）" className={input} />
          <button type="button" disabled={!newExp.trim()} onClick={() => { up("exps", [...ps.exps, { id: `x${Date.now().toString(36)}`, title: newExp.trim(), q: [false, false, false] }]); setNewExp(""); }} aria-label="加入經歷"
            className="shrink-0 rounded-xl bg-[#0E6188] px-3 text-white disabled:opacity-30"><Plus className="size-5" /></button>
        </div>
        <details className="mt-2 text-[12px] text-[#5B6F7C]"><summary className="cursor-pointer font-bold text-[#0E6188]">唔知寫咩？十個方向</summary>
          <ul className="mt-1.5 grid gap-1 sm:grid-cols-2">{DIRECTIONS.map(([en, zh]) => <li key={en}>• <b>{en}</b> {zh}</li>)}</ul></details>
        <ul className="mt-3 space-y-2">
          {ranked.map((x) => { const sc = x.q.filter(Boolean).length; const isMain = (ps.main ?? ranked[0]?.id) === x.id; return (
            <li key={x.id} className={`rounded-xl border p-3 ${isMain ? "border-[#0E6188] bg-[#F5F9FC]" : "border-[#E3EAEF]"}`}>
              <div className="flex items-start gap-2">
                <button type="button" onClick={() => up("main", x.id)} aria-label="設為主故事" className={isMain ? "text-[#E0A93B]" : "text-[#C9D3DA]"}><Star className="size-5" fill={isMain ? "currentColor" : "none"} /></button>
                <p className="min-w-0 flex-1 text-[14px] font-bold text-[#0F2D3B]">{x.title}{isMain && <span className="ml-2 text-[11px] font-bold text-[#0E6188]">主故事</span>}</p>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-black ${sc === 3 ? "bg-[#E4F2E7] text-[#2F6B45]" : sc === 2 ? "bg-[#FFF4D9] text-[#7A5A12]" : "bg-[#EEF3F6] text-[#5B6F7C]"}`}>{sc}/3</span>
                <button type="button" onClick={() => up("exps", ps.exps.filter((e) => e.id !== x.id))} aria-label="刪除" className="text-[#9AA7B0]"><Trash2 className="size-4" /></button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5 pl-7">
                {["同學科相關", "證明到特質", "有故事／反思"].map((q, i) => (
                  <button key={q} type="button" onClick={() => up("exps", ps.exps.map((e) => (e.id === x.id ? { ...e, q: e.q.map((v, j) => (j === i ? !v : v)) as PSExp["q"] } : e)))}
                    className={`rounded-full border px-2.5 py-1 text-[12px] font-bold ${x.q[i] ? "border-[#0E6188] bg-white text-[#0E6188]" : "border-[#E3EAEF] text-[#9AA7B0]"}`}>{x.q[i] ? "✓ " : ""}{q}</button>
                ))}
              </div>
            </li>
          ); })}
        </ul>
        {ps.exps.length > 2 && <p className={hint}>寫 3/3 嘅一至兩個就夠，其他留俾 OEA。</p>}
      </Step>

      <Step n={4} title="寫主故事：由「做咗咩」到「點樣改變咗你」" done={done[3]} sub={main ? `主故事：${main.title}` : "先喺第 3 步揀一個主故事（⭐）"}>
        <div className="space-y-3">
          <label className="block"><span className={lab}>你鍾意呢科嘅咩？（What you like）</span><textarea rows={2} value={ps.story.like ?? ""} onChange={(e) => story("like", e.target.value)} className={input} placeholder="唔係「我好鍾意」，係具體鍾意佢嘅咩部分" /></label>
          <label className="block"><span className={lab}>情境同任務（I once… / My task was to…）</span><textarea rows={2} value={ps.story.situation ?? ""} onChange={(e) => story("situation", e.target.value)} className={input} placeholder="幾時、喺邊、發生咩事、你要做咩" /></label>
          <label className="block"><span className={lab}>你具體做咗咩（I chose to / I had to…）</span><textarea rows={3} value={ps.story.action ?? ""} onChange={(e) => story("action", e.target.value)} className={input} placeholder="有畫面：你講咗咩、做咗咩、點樣面對困難" /></label>
          <label className="block"><span className={lab}>結果（As a result…）</span><textarea rows={2} value={ps.story.result ?? ""} onChange={(e) => story("result", e.target.value)} className={input} placeholder="唔成功都寫得：However, there is a silver lining…" /></label>
          <label className="block"><span className={lab}>點樣改變咗你（反思）</span><textarea rows={3} value={ps.story.change ?? ""} onChange={(e) => story("change", e.target.value)} className={input} placeholder="This experience taught me that… / Looking back, I realise that…" />
            <div className="mt-1.5 flex flex-wrap gap-1">{STARTERS.reflection.map(([en]) => <button key={en} type="button" onClick={() => story("change", `${ps.story.change ? ps.story.change + " " : ""}${en.replace(" ______.", " ")}`)} className="rounded-full bg-[#EEF4F8] px-2.5 py-1 text-[11px] font-bold text-[#0E6188]">{en.replace(" ______.", "…")}</button>)}</div></label>
        </div>
        <Notice className="mt-3 !p-3 text-[13px]">Weak：<i>I was the treasurer of the Student Union.</i> → Good：有場景（贊助商退出）、有行動（連夜重新分配預算）、有反思（leadership means making tough calls）。</Notice>
      </Step>

      <Step n={5} title="開場同結尾" done={done[4]} sub="開場一針見血；結尾答「點解係你、點解係呢科、你嘅目標」。">
        <div className="flex flex-wrap gap-1.5">
          {OPENINGS.map((o) => <button key={o.v} type="button" onClick={() => up("opening", o.v)} className={`rounded-full border px-3 py-1.5 text-[13px] font-bold ${ps.opening === o.v ? "border-[#0E6188] bg-[#0E6188] text-white" : "border-[#D7E2E9] bg-white text-[#3A4A55]"}`}>{o.label}</button>)}
        </div>
        {ps.opening && <p className="mt-2 rounded-xl bg-[#F5F9FC] px-3 py-2 text-[13px] italic leading-6 text-[#1E4A5F]">{OPENINGS.find((o) => o.v === ps.opening)!.eg}</p>}
        <label className="mt-3 block"><span className={lab}>你嘅開場句</span><textarea rows={3} value={ps.openText ?? ""} onChange={(e) => up("openText", e.target.value)} className={input} placeholder={STARTERS.opening[0][0]} /></label>
        <label className="mt-3 block"><span className={lab}>將來想做咩？（具體目標，唔係「回饋社會」）</span><textarea rows={2} value={ps.story.future ?? ""} onChange={(e) => story("future", e.target.value)} className={input} placeholder="十年後你喺邊？想解決咩問題？" /></label>
        <label className="mt-3 block"><span className={lab}>結尾句</span><textarea rows={2} value={ps.ending ?? ""} onChange={(e) => up("ending", e.target.value)} className={input} placeholder={`This is why I want to study ${targetName || "______"}.`} /></label>
      </Step>

      <Step n={6} title="大綱同初稿" done={done[5]} sub={`目標 ${PS_WORDS.min}–${PS_WORDS.max} 字（少過 300 字似敷衍，多過 ${PS_WORDS.hard} 字太長）。直接貼落 JUPAS「Additional Information」純文字框。`}>
        <ol className="space-y-2">
          {outline.map((o) => (
            <li key={o.p} className="rounded-xl border border-[#E3EAEF] p-3">
              <p className="text-[13px] font-black text-[#0E6188]">{o.p}</p>
              <ul className="mt-1 space-y-0.5 text-[13px] leading-5 text-[#1E4A5F]">{o.body.map((b, i) => <li key={i}>• {b}</li>)}</ul>
            </li>
          ))}
        </ol>
        <button type="button" onClick={copyOutline} className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#D7E2E9] px-4 py-2 text-[13px] font-bold text-[#0E6188]">{copied ? <Check className="size-4" /> : <Copy className="size-4" />}{copied ? "已複製" : "複製大綱"}</button>

        <label className="mt-5 block"><span className={lab}>初稿（英文）</span>
          <textarea rows={12} value={draft} onChange={(e) => up("draft", e.target.value)} className={`${input} font-[450]`} placeholder="跟住上面嘅大綱寫。寫完再睇下面嘅檢查。" /></label>
        <div className="mt-2 flex flex-wrap items-center gap-3 text-[13px]">
          <span className={`font-black ${wordTone}`}>{words} 字</span>
          <span className="text-[#5B6F7C]">{words === 0 ? "" : words < 300 ? "太短，似敷衍" : words < PS_WORDS.min ? `仲差 ${PS_WORDS.min - words} 字` : words <= PS_WORDS.max ? "啱啱好" : words <= PS_WORDS.hard ? "有啲長，可以刪" : "太長，JUPAS 有機會截斷"}</span>
        </div>
        {cliches.length > 0 && (
          <Notice className="mt-3 !border-t-[#B4532A] !p-3 text-[13px]"><b className="text-[#8A3A16]">搵到陳腔濫調：</b>{cliches.map((c) => c.label).join("；")}。面試官一眼睇穿，改用具體行動。</Notice>
        )}
        <div className="mt-4">
          <p className="mb-1.5 text-[13px] font-black text-[#0F2D3B]">交之前檢查</p>
          <ul className="space-y-1">
            {FINAL_CHECK.map((c) => { const on = ps.checks.includes(c.id); return (
              <li key={c.id}><button type="button" onClick={() => up("checks", on ? ps.checks.filter((x) => x !== c.id) : [...ps.checks, c.id])} className="flex w-full items-start gap-2 rounded-lg px-1 py-1 text-left hover:bg-[#F5F9FC]">
                <span className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded border ${on ? "border-[#0E6188] bg-[#0E6188] text-white" : "border-[#B9C9D3]"}`}>{on && <Check className="size-3" />}</span>
                <span className={`text-[13px] leading-5 ${on ? "text-[#8A989D] line-through" : "text-[#1E4A5F]"}`}>{c.text}</span>
              </button></li>
            ); })}
          </ul>
        </div>
      </Step>
    </div>
  );
}
