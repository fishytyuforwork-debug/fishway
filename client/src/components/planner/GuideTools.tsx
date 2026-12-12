import { useState } from "react";
import { LEVELS, type Level } from "@/lib/pathway/subjects";
import { appealAdvice, bandCheck, check22222, check332, combineCert, gapVerdict, GAP_TEXT, mathPick, topSum, type BandPick } from "@/lib/pathway/guidetools";
import { levelNum } from "@/lib/pathway/engine";
import { RESULTS_DAY, RESULTS_EVENTS, fmtDateTime } from "@/lib/pathway/dates";

/** 懶人包入面嘅小工具：全部喺瀏覽器計，唔會儲存或者上載任何嘢 */

const box = "mt-6 rounded-2xl border border-[#E3EAEF] border-t-[3px] border-t-[#0E6188] bg-white p-5";
const sel = "rounded-lg border border-[#D7E2E9] bg-white px-2 py-1.5 text-[14px] font-bold text-[#0F2D3B]";
const num = "w-24 rounded-lg border border-[#D7E2E9] bg-white px-2 py-1.5 text-[14px] font-bold text-[#0F2D3B]";

function Frame({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <section className={box} aria-label={title}>
      <p className="text-[11px] font-bold text-[#1680B0]">小工具</p>
      <h2 className="text-[17px] font-black text-[#0F2D3B]">{title}</h2>
      <p className="mt-1 text-[12px] leading-5 text-[#5B6F7C]">{hint}</p>
      <div className="mt-3">{children}</div>
    </section>
  );
}
function LevelSel({ label, value, onChange }: { label: string; value: Level | ""; onChange: (v: Level | "") => void }) {
  return (
    <label className="flex items-center justify-between gap-2 text-[14px] font-bold text-[#0F2D3B]">
      {label}
      <select className={sel} value={value} onChange={(e) => onChange(e.target.value as Level | "")}>
        <option value="">未入</option>
        {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
      </select>
    </label>
  );
}
const Result = ({ tone, children }: { tone: "ok" | "warn" | "bad" | "neutral"; children: React.ReactNode }) => (
  <p className={`mt-3 rounded-xl px-3 py-2 text-[14px] leading-6 ${tone === "ok" ? "bg-[#EAF6EE] text-[#1F5C38]" : tone === "warn" ? "bg-[#FFF8E6] text-[#7A5A12]" : tone === "bad" ? "bg-[#FDECEC] text-[#8A2B2B]" : "bg-[#F5F9FC] text-[#3F5566]"}`}>{children}</p>
);
const v = (s: string) => (s === "" ? undefined : (s as Level));

function Gap() {
  const [score, setScore] = useState(""); const [lq, setLq] = useState(""); const [med, setMed] = useState("");
  const ok = [score, lq, med].every((x) => x !== "" && !isNaN(+x)) && +lq <= +med;
  const r = ok ? gapVerdict(+score, +lq, +med) : null;
  return (
    <Frame title="差幾多分到 Median？" hint="輸入你嘅分數同課程嘅 LQ、Median（同一個計分制，例如 JUPASCal 或課程卡上面嘅數字）。">
      <div className="flex flex-wrap gap-3 text-[13px] font-bold text-[#4E6674]">
        <label>我嘅分數<br /><input inputMode="decimal" className={num} value={score} onChange={(e) => setScore(e.target.value)} /></label>
        <label>LQ<br /><input inputMode="decimal" className={num} value={lq} onChange={(e) => setLq(e.target.value)} /></label>
        <label>Median<br /><input inputMode="decimal" className={num} value={med} onChange={(e) => setMed(e.target.value)} /></label>
      </div>
      {r && <Result tone={r.verdict === "sunny" ? "ok" : r.verdict === "edge" ? "warn" : "bad"}>
        {r.gap > 0 ? `仲差 ${r.gap} 分到 Median。` : `高過 Median ${Math.abs(r.gap)} 分。`}{GAP_TEXT[r.verdict]}
      </Result>}
      {!r && score !== "" && lq !== "" && med !== "" && <Result tone="neutral">LQ 應該細過或者等於 Median，再check一次數字。</Result>}
    </Frame>
  );
}

function Check332() {
  const [l, setL] = useState<Record<string, Level | "">>({}); const [csd, setCsd] = useState(true);
  const set = (k: string) => (x: Level | "") => setL({ ...l, [k]: x });
  const r = check332({ chi: v(l.chi ?? ""), eng: v(l.eng ?? ""), math: v(l.math ?? ""), e1: v(l.e1 ?? ""), e2: v(l.e2 ?? "") }, csd);
  const filled = ["chi", "eng", "math", "e1", "e2"].every((k) => l[k]);
  return (
    <Frame title="332A33 基本門檻 check" hint="中 3、英 3、數 2、公民與社會發展達標、兩科選修 3。個別課程可能要求更高。">
      <div className="grid gap-2 sm:grid-cols-2">
        <LevelSel label="中文" value={l.chi ?? ""} onChange={set("chi")} />
        <LevelSel label="英文" value={l.eng ?? ""} onChange={set("eng")} />
        <LevelSel label="數學" value={l.math ?? ""} onChange={set("math")} />
        <LevelSel label="選修 1" value={l.e1 ?? ""} onChange={set("e1")} />
        <LevelSel label="選修 2" value={l.e2 ?? ""} onChange={set("e2")} />
        <label className="flex items-center justify-between gap-2 text-[14px] font-bold">公民與社會發展達標<input type="checkbox" className="size-5 accent-[#0E6188]" checked={csd} onChange={(e) => setCsd(e.target.checked)} /></label>
      </div>
      {filled && (r.ok ? <Result tone="ok">達到 332A33 基本門檻。仲要睇返課程自己嘅要求同加權。</Result> : <Result tone="warn">未達：{r.missing.join("、")}。有啲大學有彈性收生安排，但通常要放 Band A 同其他科目優異。</Result>)}
    </Frame>
  );
}

const PICKS: { v: BandPick; label: string }[] = [
  { v: "sunny", label: "夠 Median" }, { v: "edge", label: "LQ–Median" }, { v: "rainy", label: "低過 LQ（92% 內）" }, { v: "danger", label: "遠低過 LQ" }, { v: "blocked", label: "未達要求" },
];
function Band() {
  const [a, setA] = useState<BandPick[]>(["", "", ""]);
  const r = bandCheck(a[0], a[1], a[2]);
  return (
    <Frame title="Band A 三個志願檢查" hint="每個志願揀你而家嘅位置（可以用魚路課程卡嘅判斷）。">
      <div className="space-y-2">
        {["A1", "A2", "A3"].map((n, i) => (
          <label key={n} className="flex items-center justify-between gap-2 text-[14px] font-bold">{n}
            <select className={sel} value={a[i]} onChange={(e) => setA(a.map((x, j) => (j === i ? (e.target.value as BandPick) : x)))}>
              <option value="">未揀</option>{PICKS.map((p) => <option key={p.v} value={p.v}>{p.label}</option>)}
            </select>
          </label>
        ))}
      </div>
      {a.every(Boolean) ? <Result tone={r.ok ? "ok" : "warn"}>{r.notes.join(" ")}</Result> : <Result tone="neutral">{r.notes[0]}</Result>}
    </Frame>
  );
}

function Best5() {
  const [ls, setLs] = useState<(Level | "")[]>(["", "", "", "", "", ""]);
  const r = topSum(ls.map(v), 5);
  const names = ["中文", "英文", "數學", "選修 1", "選修 2", "選修 3"];
  return (
    <Frame title="Best 5 原始分速算" hint="5**＝7、5*＝6、5＝5 … 呢個係最簡單嘅原始分，唔係各大學嘅換算分，亦未計加權。課程真正分數請睇課程卡。">
      <div className="grid gap-2 sm:grid-cols-2">
        {names.map((n, i) => <LevelSel key={n} label={n} value={ls[i]} onChange={(x) => setLs(ls.map((y, j) => (j === i ? x : y)))} />)}
      </div>
      {r.used.length > 0 && <Result tone="neutral">最高 {r.used.length} 科：{r.used.join("、")}，原始分共 {r.sum}。</Result>}
    </Frame>
  );
}

function M1M2() {
  const [m, setM] = useState<Level | "">(""); const [x, setX] = useState<Level | "">("");
  const r = mathPick(v(m), v(x));
  return (
    <Frame title="數學必修 vs M1／M2，邊科會計？" hint="如果課程規定兩科只計其中一科，一般會用較高嗰科。">
      <div className="grid gap-2 sm:grid-cols-2">
        <LevelSel label="數學必修" value={m} onChange={setM} />
        <LevelSel label="M1／M2" value={x} onChange={setX} />
      </div>
      {r.use && <Result tone="neutral">{r.use === "MATH" ? "計數學必修" : "計 M1／M2"}（{r.level}）。{m && x && m === x ? "兩科一樣，計邊科都一樣。" : ""}要睇返課程係咪真係「取其一」。</Result>}
    </Frame>
  );
}

function Appeal() {
  const [a, setA] = useState({ border: false, subjective: false, shortOfCutoff: false, canAfford: true, onlyLowerThanExpected: false });
  const r = appealAdvice(a);
  const items: [keyof typeof a, string][] = [
    ["border", "分數啱啱好踩喺 Level 交界"], ["subjective", "係主觀評分科目（作文、口試、論述題）"],
    ["shortOfCutoff", "差少少就達到心儀課程嘅收生分數"], ["canAfford", "經濟上可以承擔覆核費（唔會退還）"],
    ["onlyLowerThanExpected", "我淨係覺得「成績比預期低」"],
  ];
  return (
    <Frame title="覆核值唔值得？" hint="跟 Fish 嘅五個情境。只係參考，唔代表覆核一定會上調。">
      <div className="space-y-2">
        {items.map(([k, t]) => (
          <label key={k} className="flex items-start gap-2 text-[14px] leading-6 text-[#0F2D3B]">
            <input type="checkbox" className="mt-1 size-5 accent-[#0E6188]" checked={a[k]} onChange={(e) => setA({ ...a, [k]: e.target.checked })} />{t}
          </label>
        ))}
      </div>
      <Result tone={r.tone === "good" ? "ok" : r.tone === "maybe" ? "warn" : "neutral"}>
        {r.tone === "good" ? "值得考慮一試。" : r.tone === "maybe" ? "有啲理由，但要諗清楚。" : "暫時理由唔夠強。"}建議揀：{r.method}。{r.notes.join(" ")}
      </Result>
    </Frame>
  );
}

const SUBJ = ["CHI", "ENG", "MATH"] as const;
const SN: Record<string, string> = { CHI: "中文", ENG: "英文", MATH: "數學" };
function Combine() {
  const [a, setA] = useState<Record<string, Level | "">>({}); const [b, setB] = useState<Record<string, Level | "">>({});
  const clean = (o: Record<string, Level | "">) => Object.fromEntries(Object.entries(o).filter(([, x]) => x)) as Record<string, Level>;
  const r = combineCert(clean(a), clean(b));
  return (
    <Frame title="Combine Cert 合併成績" hint="兩次考試每科取最好嗰次。入你兩屆嘅成績（未考就留空）。呢個只係簡單合併，各大學會有自己嘅扣分或接納安排。">
      <div className="grid grid-cols-[1fr_auto_auto] items-center gap-x-3 gap-y-2 text-[14px] font-bold">
        <span /><span className="text-[12px] text-[#5B6F7C]">第一年</span><span className="text-[12px] text-[#5B6F7C]">第二年</span>
        {SUBJ.map((k) => (
          <div key={k} className="contents">
            <span>{SN[k]}</span>
            <select className={sel} aria-label={`${SN[k]} 第一年`} value={a[k] ?? ""} onChange={(e) => setA({ ...a, [k]: e.target.value as Level | "" })}><option value="">–</option>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select>
            <select className={sel} aria-label={`${SN[k]} 第二年`} value={b[k] ?? ""} onChange={(e) => setB({ ...b, [k]: e.target.value as Level | "" })}><option value="">–</option>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select>
          </div>
        ))}
      </div>
      {Object.keys(r).length > 0 && <Result tone="neutral">合併後：{SUBJ.filter((k) => r[k]).map((k) => `${SN[k]} ${r[k]}`).join("、")}。</Result>}
    </Frame>
  );
}

function A22222() {
  const [ls, setLs] = useState<(Level | "")[]>(["", "", "", "", ""]);
  const names = ["中文", "英文", "科目 3", "科目 4", "科目 5"];
  const done = ls.every(Boolean);
  const ok = check22222(ls.filter(Boolean) as Level[]);
  const ce = levelNum(v(ls[0])) >= 2 && levelNum(v(ls[1])) >= 2;
  return (
    <Frame title="22222 副學位基本門檻 check" hint="五科（包括中英文）Level 2 或以上。個別院校同課程會要求更高，例如英文 Level 3。">
      <div className="grid gap-2 sm:grid-cols-2">{names.map((n, i) => <LevelSel key={n} label={n} value={ls[i]} onChange={(x) => setLs(ls.map((y, j) => (j === i ? x : y)))} />)}</div>
      {done && (ok && ce ? <Result tone="ok">達到 22222 基本門檻，仲要睇個別課程要求。</Result> : <Result tone="warn">未達 22222。可以問院校有冇同等學歷考慮，或者睇應用教育文憑（DFS）呢類銜接路，但要確認院校接唔接受。</Result>)}
    </Frame>
  );
}

function Timeline() {
  const days = Math.ceil((+RESULTS_DAY - Date.now()) / 86400000);
  return (
    <Frame title="放榜期時間表" hint="全部由魚路嘅 JUPAS 2027 日程資料計出。準確時間以 JUPAS 官方為準。">
      <p className="text-[14px] font-bold text-[#0E6188]">{days > 0 ? `距離 DSE 放榜仲有 ${days} 日` : days === 0 ? "今日放榜" : "放榜日已過"}</p>
      <ul className="mt-2 divide-y divide-[#E3EAEF]">
        {RESULTS_EVENTS.map((e) => (
          <li key={e.id} className="py-2 text-[14px] leading-6">
            <span className="font-bold text-[#0F2D3B]">{fmtDateTime(e.start)}{e.end ? ` – ${fmtDateTime(e.end)}` : ""}</span>
            <span className="ml-2 rounded bg-[#EAF5FA] px-1.5 py-0.5 text-[11px] font-bold text-[#0E6188]">{e.tag}</span>
            <span className="ml-2 text-[#3F5566]">{e.title}</span>
          </li>
        ))}
      </ul>
    </Frame>
  );
}

const TOOLS: Record<string, () => React.ReactElement> = { gap: Gap, check332: Check332, band: Band, best5: Best5, m1m2: M1M2, appeal: Appeal, combine: Combine, a22222: A22222, timeline: Timeline };
export function GuideTool({ name }: { name?: string }) {
  const T = name ? TOOLS[name] : undefined;
  return T ? <T /> : null;
}
export const GUIDE_TOOL_NAMES = Object.keys(TOOLS);
