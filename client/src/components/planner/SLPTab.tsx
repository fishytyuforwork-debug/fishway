import { useState } from "react";
import { ChevronDown } from "lucide-react";
import A from "@/data/admissions.json";
import { FIELD_LABEL } from "@/lib/pathway/subjects";
import { ADJECTIVES, adjectivesFor, CLICHES, DIMENSIONS, LEVELS3, LEXICON, MISCONCEPTIONS, MISTAKES, PRINCIPLES, PS_WORDS, SAMPLES, SCENARIOS, SELECT_QS, STARTERS, THREE_QUESTIONS, UPGRADE } from "@/lib/pathway/slp";
import PSPlanner, { type PSPlan } from "./PSPlanner";
import { Card, FishSays, Notice, PageTitle, Seg } from "./ui";

type View = "guide" | "plan" | "samples" | "words";
const slpDue = A.jupas.optional_information_deadlines.find((x) => x.item.startsWith("Student Learning Profile"))?.deadline;
const dueText = slpDue ? `${new Date(slpDue).getDate()}/${new Date(slpDue).getMonth() + 1}/${new Date(slpDue).getFullYear()}` : "以 JUPAS 公布為準";

function H({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-3 text-[20px] font-black tracking-tight text-[#0F2D3B]">{children}</h2>;
}

function Guide({ onPlan }: { onPlan: () => void }) {
  return (
    <div className="space-y-4">
      <Card>
        <H>SLP／自述係咩？</H>
        <p className="text-[14px] leading-7 text-[#1E4A5F]">喺成績以外，俾收生主任、學科主任同面試官見到「立體嘅你」。你唔係單純炫耀自己，亦唔係做簡單自我介紹：你要講你從經歷<b>學到咩</b>、點樣<b>改變咗你</b>、點樣<b>帶你想讀呢科</b>。</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {[
            ["字數", `目標 ${PS_WORDS.min}–${PS_WORDS.max} 字（上限約 ${PS_WORDS.hard}，以 JUPAS 系統為準）。少過 300 字似敷衍。`],
            ["語言", "英文最穩陣（部分課程接受中文）。"],
            ["點交", "直接貼落 JUPAS portal「Additional Information」嘅純文字框，唔好上載錯格。交完 check 清楚有冇成功。"],
            ["死線", `JUPAS SLP 截止：${dueText}。最好喺交第一次 20 個 choice 時已經寫好。`],
            ["其他用途", "E-APP、內地文憑試收生、台灣「自傳」都要類似嘅文：寫好一份，改改就用得。"],
            ["同 OEA 嘅關係", "揀同 10 項 OEA 有關嘅經歷：自述就係 OEA 嘅「幕後故事」。"],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl border border-[#E3EAEF] p-3"><p className="text-[12px] font-bold text-[#1680B0]">{k}</p><p className="mt-0.5 text-[13px] leading-6 text-[#1E4A5F]">{v}</p></div>
          ))}
        </div>
      </Card>

      <Card>
        <H>點解 90% 嘅自述會失敗？</H>
        <p className="text-[14px] leading-7 text-[#1E4A5F]">唔係英文唔好，而係只寫咗「我做過咩」，冇答到收生主任最想知嘅三樣嘢：</p>
        <ol className="mt-2 space-y-1.5">{THREE_QUESTIONS.map((q, i) => <li key={q} className="flex gap-2 text-[14px] text-[#0F2D3B]"><b className="text-[#0E6188]">{i + 1}.</b>{q}</li>)}</ol>
      </Card>

      <div>
        <H>四大維度</H>
        <div className="grid gap-3 sm:grid-cols-2">
          {DIMENSIONS.map((d) => (
            <div key={d.n} className="rounded-2xl border border-[#E3EAEF] bg-white p-4">
              <p className="text-[12px] font-bold text-[#1680B0]">維度{d.n} · {d.en}</p>
              <p className="mt-0.5 text-[17px] font-black text-[#0F2D3B]">{d.zh}</p>
              <p className="mt-1 text-[13px] leading-6 text-[#4E6674]">{d.ask}</p>
            </div>
          ))}
        </div>
        <Card className="mt-3">
          <p className="text-[15px] font-black text-[#0F2D3B]">反思能力：由錯誤學到嘅嘢</p>
          <ul className="mt-2 divide-y divide-[#EEF2F5]">
            {MISTAKES.map(([en, zh, learnt]) => <li key={en} className="flex flex-wrap gap-x-3 py-1.5 text-[13px]"><span className="w-40 shrink-0 font-bold text-[#0F2D3B]">{en}<span className="ml-1 font-normal text-[#6B7C88]">{zh}</span></span><span className="text-[#1E4A5F]">I learnt {learnt}</span></li>)}
          </ul>
        </Card>
      </div>

      <Card>
        <H>Band A 唔同範疇點寫？</H>
        <div className="grid gap-3 sm:grid-cols-2">
          {(["A", "B"] as const).map((k) => <div key={k} className="rounded-xl bg-[#F5F9FC] p-3"><p className="text-[14px] font-black text-[#0F2D3B]">{SCENARIOS[k].title}</p><p className="mt-1 text-[13px] leading-6 text-[#4E6674]">{SCENARIOS[k].how}</p></div>)}
        </div>
      </Card>

      <div>
        <H>三大誤解</H>
        <div className="space-y-2">
          {MISCONCEPTIONS.map((m) => (
            <div key={m.title} className="rounded-2xl border border-[#E3EAEF] bg-white p-4">
              <p className="text-[16px] font-black text-[#0F2D3B]">{m.title}</p>
              <p className="mt-1 text-[13px] text-[#8E3B3B]">✕ {m.wrong}</p>
              <p className="mt-1 text-[13px] leading-6 text-[#2F6B45]">✓ {m.right}</p>
            </div>
          ))}
        </div>
        <Notice className="mt-3"><b>陳腔濫調黑名單</b>（計劃頁會幫你喺初稿搵出嚟）：{CLICHES.map((c) => c.label).join("；")}</Notice>
      </div>

      <Card>
        <H>揀經歷：唔好塞晒落去</H>
        <ul className="space-y-2">{SELECT_QS.map((q) => <li key={q.q}><p className="text-[14px] font-black text-[#0F2D3B]">{q.q}</p><p className="text-[13px] leading-6 text-[#4E6674]">{q.tip}</p></li>)}</ul>
        <p className="mb-2 mt-5 text-[15px] font-black text-[#0F2D3B]">同一件事，三個層次</p>
        <div className="space-y-2">
          {LEVELS3.map((l, i) => (
            <div key={l.lv} className={`rounded-xl border p-3 ${i === 2 ? "border-[#0E6188] bg-[#F5F9FC]" : "border-[#E3EAEF]"}`}>
              <p className="text-[12px] font-black text-[#0E6188]">{l.lv}</p>
              <p className="mt-0.5 text-[13px] italic leading-6 text-[#0F2D3B]">{l.eg}</p>
              <p className="mt-0.5 text-[12px] text-[#5B6F7C]">{l.why}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <H>改稿示範：形容詞冇證據 → 有場景</H>
        <p className="text-[12px] font-bold text-[#8E3B3B]">原稿</p>
        <p className="mt-0.5 text-[13px] italic leading-6 text-[#4E6674]">{UPGRADE.before}</p>
        <p className="mt-2 text-[12px] text-[#5B6F7C]">面試官即刻會問：{UPGRADE.asks.join(" ")}</p>
        <p className="mt-3 text-[12px] font-bold text-[#2F6B45]">升級版</p>
        <p className="mt-0.5 text-[13px] italic leading-6 text-[#0F2D3B]">{UPGRADE.after}</p>
      </Card>

      <Card>
        <H>好自述嘅五個原則</H>
        <ol className="space-y-1.5">{PRINCIPLES.map((p, i) => <li key={p} className="flex gap-2 text-[14px] leading-6 text-[#0F2D3B]"><b className="text-[#0E6188]">{i + 1}.</b>{p}</li>)}</ol>
        <button type="button" onClick={onPlan} className="mt-4 rounded-full bg-[#0E6188] px-5 py-2.5 text-sm font-bold text-white">開始計劃我嘅自述 →</button>
      </Card>

      <FishSays>今年有個學生得 23–24 分，改選時膽粗粗加咗 HKU Nursing。因為自述同護理高度相關、又有真實反思，HKU 主動叫佢面試，最後真係入到。另一個學生分數高佢兩三分，但自述同護理關聯薄弱，最後去咗 HKMU。差別就喺自述。</FishSays>
    </div>
  );
}

function Samples() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="space-y-2">
      <p className="text-[13px] leading-6 text-[#4E6674]">每篇都跟四大維度寫成。讀嘅時候圈出：開場手法、關鍵場景、反思句、同課程嘅連繫。<b>參考結構，唔好抄。</b></p>
      {SAMPLES.map((s) => (
        <div key={s.id} className="rounded-2xl border border-[#E3EAEF] bg-white">
          <button type="button" onClick={() => setOpen(open === s.id ? null : s.id)} className="flex w-full items-start gap-3 p-4 text-left">
            <div className="min-w-0 flex-1">
              <p className="text-[16px] font-black text-[#0F2D3B]">{s.title}</p>
              <p className="mt-1 text-[13px] leading-6 text-[#4E6674]"><b className="text-[#0E6188]">看點：</b>{s.look}</p>
            </div>
            <ChevronDown className={`mt-1 size-4 shrink-0 text-[#8A989D] transition ${open === s.id ? "rotate-180" : ""}`} />
          </button>
          {open === s.id && <div className="space-y-3 border-t border-[#E3EAEF] px-4 pb-5 pt-4 text-[14px] leading-7 text-[#0F2D3B]">{s.text.split("\n\n").map((p, i) => <p key={i}>{p}</p>)}</div>}
        </div>
      ))}
    </div>
  );
}

function Words({ fields }: { fields: string[] }) {
  const [f, setF] = useState<string[]>(fields);
  const list = adjectivesFor(f);
  const block = (title: string, rows: string[][]) => (
    <Card>
      <p className="mb-2 text-[16px] font-black text-[#0F2D3B]">{title}</p>
      <ul className="divide-y divide-[#EEF2F5]">{rows.map(([en, zh]) => <li key={en} className="py-1.5 text-[13px]"><span className="font-semibold text-[#0F2D3B]">{en}</span><span className="ml-2 text-[#6B7C88]">{zh}</span></li>)}</ul>
    </Card>
  );
  return (
    <div className="space-y-4">
      <Card>
        <p className="text-[16px] font-black text-[#0F2D3B]">形容詞 → 相關學科（{list.length}/{ADJECTIVES.length}）</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {Object.entries(FIELD_LABEL).map(([k, v]) => <button key={k} type="button" onClick={() => setF(f.includes(k) ? f.filter((x) => x !== k) : [...f, k])} className={`rounded-full border px-3 py-1 text-[12px] font-bold ${f.includes(k) ? "border-[#0E6188] bg-[#0E6188] text-white" : "border-[#D7E2E9] text-[#3A4A55]"}`}>{v}</button>)}
          {f.length > 0 && <button type="button" onClick={() => setF([])} className="px-2 text-[12px] font-bold text-[#0E6188] underline">全部</button>}
        </div>
        <ul className="mt-3 divide-y divide-[#EEF2F5]">
          {list.map(([en, zh, p]) => <li key={en} className="flex flex-wrap gap-x-3 py-1.5 text-[13px]"><span className="w-44 shrink-0 font-bold text-[#0F2D3B]">{en} <span className="font-normal text-[#6B7C88]">{zh}</span></span><span className="text-[#4E6674]">{p}</span></li>)}
        </ul>
        <p className="mt-2 text-[12px] text-[#5B6F7C]">記住：寫低一個形容詞之後，一定要配一個具體場景去證明。</p>
      </Card>
      <div className="grid gap-3 sm:grid-cols-2">
        {LEXICON.map((g) => <Card key={g.group}><p className="mb-2 text-[14px] font-black text-[#0F2D3B]">{g.group}</p><div className="flex flex-wrap gap-1.5">{g.items.map((i) => <span key={i} className="rounded-full bg-[#F5F9FC] px-2.5 py-1 text-[12px] text-[#1E4A5F]">{i}</span>)}</div></Card>)}
      </div>
      {block("句子框架：開場", STARTERS.opening)}
      {block("句子框架：中段（Situation → Task → Action → Result）", STARTERS.body)}
      {block("句子框架：反思", STARTERS.reflection)}
      {block("句子框架：結尾（Why you + Why this programme + Hopes）", STARTERS.ending)}
      <p className="text-[12px] text-[#5B6F7C]">所有框架之後都要接返你自己嘅具體內容，唔可以就咁交。</p>
    </div>
  );
}

export default function SLPTab({ ps, setPs, list, fields }: { ps: PSPlan; setPs: (p: PSPlan) => void; list: string[]; fields: string[] }) {
  const [view, setView] = useState<View>("guide");
  return (
    <div>
      <PageTitle crumb="魚路 › 自述" title="SLP／自述" sub="Personal Statement 全攻略：搞清楚收生主任想睇咩，再一步步計劃你自己嘅故事。"
        action={<Seg value={view} onChange={setView} options={[{ v: "guide", label: "全攻略" }, { v: "plan", label: "計劃" }, { v: "samples", label: "範例" }, { v: "words", label: "詞庫" }]} />} />
      {view === "guide" && <Guide onPlan={() => { setView("plan"); window.scrollTo({ top: 0 }); }} />}
      {view === "plan" && <PSPlanner ps={ps} setPs={setPs} list={list} fields={fields} />}
      {view === "samples" && <Samples />}
      {view === "words" && <Words fields={fields} />}
      <p className="mt-6 text-[12px] text-[#8A989D]">內容整理自 FishEnglish《SLP の全方位攻略》。</p>
    </div>
  );
}
