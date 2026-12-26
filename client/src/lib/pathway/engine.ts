/**
 * 升學計算引擎：JUPAS 計分（每間院校／課程自己嘅公式）、基本門檻檢查、Sunny / Rainy Day 情景。
 * 公式資料來自 JUPAS 2025 收生分數（9 院校）、CUHK 2027 計分方法、HKMU 2026、PolyU 2026、HKUST 2026。
 */
import type { Level, SubjectKey } from "./subjects";
import { LEVELS, SUBJECT_LABEL as SUBJECT_SHORT } from "./subjects";
import programmesRaw from "@/data/programmes.json";
import OFFICIAL_UPDATES from "@/data/jupas_official_updates.json";
import DATA_STATUS from "@/data/data_status.json";

export type Grades = Partial<Record<SubjectKey, Level>>;
/** drops：學生自己估「可能跌幾多級」嘅科目；冇填就當每科跌一級 */
/** retake：重讀／自修生（用多過一屆成績） */
export type Student = { grades: Grades; csd: boolean; drops?: Partial<Record<SubjectKey, 1 | 2>>; retake?: boolean; ol?: string; apl?: "d2" | "d1" | "at" };

type Must = SubjectKey[] | { s: SubjectKey[]; k: number };
export type Formula = {
  scale?: "85" | "7";
  n?: number;
  must?: Must[];
  w?: Partial<Record<SubjectKey, number>>;
  g?: [SubjectKey[], number, number][]; // [科目, 加權, 最多幾科]
  x?: [number, number, number][]; // 額外科目：[科數, 乘數, 最低分]
  cap?: number; // 最多幾科選修享有加權（科大）
  xm?: number; // 數學同 M1/M2 只計一科
  nom?: SubjectKey[]; // 唔計嘅科目
  bonus?: "ust";
  ha_w?: number;
  alts?: { p?: SubjectKey[]; w: Partial<Record<SubjectKey, number>> }[][]; // 科大：逐格揀科（可以有幾套揀較高）
};
export type Programme = {
  u: string; c: string; t: string; z?: string; pv?: string; f: Formula;
  m?: number; l?: number; q?: number; y: number;
  k: "exact" | "est" | "profile"; n?: string; ss?: number; wm?: number; wl?: number;
  na?: { t: string; tm?: string; b?: string; a?: string }[]; // 面試／作品集等（參考上年安排）
  rq?: { CHI?: number; ENG?: number; MATH?: number; el?: { s: SubjectKey[]; g: number }[] }; // 課程額外入學要求
  fd?: string[]; // 範疇
};

/** 課程指定入學要求（例如英文要 5、要一科理科 3 級）；回傳未達到嘅項目 */
export function unmetReq(p: Programme, grades: Grades): string[] {
  const out: string[] = [];
  const rq = p.rq; if (!rq) return out;
  (["CHI", "ENG", "MATH"] as const).forEach((k) => { if (rq[k] && levelNum(grades[k]) < rq[k]!) out.push(`${({ CHI: "中文", ENG: "英文", MATH: "數學" })[k]}要 ${rq[k]} 級`); });
  if (rq.el?.length) {
    const used = new Set<SubjectKey>();
    const els = (Object.keys(grades) as SubjectKey[]).filter((s) => !CORE.has(s));
    [...rq.el].sort((a, b) => (b.s.length ? 1 : 0) - (a.s.length ? 1 : 0)).forEach((r) => {
      const ok = els.filter((s) => !used.has(s) && (!r.s.length || r.s.includes(s)) && levelNum(grades[s]) >= r.g).sort((a, b) => levelNum(grades[a]) - levelNum(grades[b]))[0];
      if (ok) used.add(ok);
      else out.push(r.s.length ? `要 ${r.s.map((x) => SUBJECT_SHORT[x] ?? x).join("／")} 其中一科 ${r.g} 級` : `要多一科選修 ${r.g} 級`);
    });
  }
  return out;
}

export const PROGRAMMES = programmesRaw as Programme[];
export const PROGRAMME_MAP = new Map(PROGRAMMES.map((p) => [p.c, p]));
/** 最新收生分數年份（例如 2026） */
export const LATEST_SCORE_YEAR = Math.max(...PROGRAMMES.filter((p) => p.m != null).map((p) => p.y));
export type DataTag = { label: string; tone: "new" | "old" | "warn"; hint: string };
/** 課程卡上面嘅提示：新課程、舊年分數、計分方法改咗 */
export function dataTags(p: Programme): DataTag[] {
  const out: DataTag[] = [];
  if (p.n?.includes("2027 新課程")) out.push({ label: "2027 新課程", tone: "new", hint: "今年新開，未有往年收生分數" });
  else if (p.m != null && p.y < LATEST_SCORE_YEAR) out.push({ label: `${p.y} 年分數`, tone: "old", hint: `魚路目前使用 ${p.y} 年數字；請查看院校有否較新公布。` });
  if (p.n?.includes("計分方法有改動")) out.push({ label: "計分有改動", tone: "warn", hint: "2027 計分方法改咗，往年分數只作粗略參考" });
  const markedUpdated = DATA_STATUS.cycle === OFFICIAL_UPDATES.cycle && Object.values(OFFICIAL_UPDATES.groups).some((codes: string[]) => codes.includes(p.c));
  if (markedUpdated) out.push({ label: "JUPAS 資料已更新", tone: "warn", hint: `JUPAS 課程清單於 ${OFFICIAL_UPDATES.checked} 標示此課程資料有更新；更新項目不一定是計分，請核對官方課程網頁。` });
  return out;
}

const SCALE: Record<"85" | "7", Record<string, number>> = {
  "85": { "5**": 8.5, "5*": 7, "5": 5.5, "4": 4, "3": 3, "2": 2, "1": 1 },
  "7": { "5**": 7, "5*": 6, "5": 5, "4": 4, "3": 3, "2": 2, "1": 1 },
};
export const HKEAA_POINTS: Record<string, number> = { "5**": 7, "5*": 6, "5": 5, "4": 4, "3": 3, "2": 2, "1": 1, U: 0 };
const CORE = new Set<SubjectKey>(["CHI", "ENG", "MATH"]);

export const levelNum = (l?: Level) => (l ? HKEAA_POINTS[l] ?? 0 : 0);
export const atLeast = (l: Level | undefined, n: number) => levelNum(l) >= n;

function combos<T>(arr: T[], k: number): T[][] {
  const out: T[][] = [];
  const rec = (start: number, acc: T[]) => {
    if (acc.length === k) { out.push(acc.slice()); return; }
    for (let i = start; i < arr.length; i++) { acc.push(arr[i]); rec(i + 1, acc); acc.pop(); }
  };
  rec(0, []);
  return out;
}

export type ScorePart = { s: SubjectKey; pts: number; w: number; extra?: boolean };
/** detail：每科「分 × 加權」，加上科大第六科 bonus（只有普通公式有，科大「揀較高」公式冇） */
export type ScoreResult = { score: number; used: SubjectKey[]; detail?: { parts: ScorePart[]; bonus: number } } | null;

const UST_PCT: Record<number, number> = { 8.5: 0.05, 7: 0.0412, 5.5: 0.0324, 4: 0.0235, 3: 0.0176 };
/** 科大：每格由指定科目池揀一科，各有加權，再加第 6 科 bonus */
function scoreSlots(f: Formula, grades: Grades): ScoreResult {
  let top: ScoreResult = null;
  for (const slots of f.alts!) { const r = scoreSlotSet(f, slots, grades); if (r && (!top || r.score > top.score)) top = r; }
  return top;
}
function scoreSlotSet(f: Formula, slots: NonNullable<Formula["alts"]>[number], grades: Grades): ScoreResult {
  const pts: Partial<Record<SubjectKey, number>> = {};
  (Object.keys(grades) as SubjectKey[]).forEach((s) => { const g = grades[s]; if (g && SCALE["85"][g] !== undefined) pts[s] = SCALE["85"][g]; });
  const subs = Object.keys(pts) as SubjectKey[];
  let best: ScoreResult = null;
  const rec = (i: number, used: SubjectKey[], total: number) => {
    if (i === slots.length) {
      const rest = subs.filter((s) => !used.includes(s)).sort((a, b) => pts[b]! - pts[a]!);
      let t = total;
      if (rest.length && f.ha_w) t += (UST_PCT[pts[rest[0]]!] ?? 0) * 8.5 * f.ha_w;
      t = Math.round(t * 100) / 100;
      if (!best || t > best.score) best = { score: t, used: used.filter(Boolean) };
      return;
    }
    const sl = slots[i];
    const cands = subs.filter((s) => !used.includes(s) && (!sl.p || sl.p.includes(s)));
    // Every required slot must be filled; skipping one produces a partial total.
    if (!cands.length) return;
    for (const s of cands) rec(i + 1, [...used, s], total + pts[s]! * (sl.w[s] ?? 1));
  };
  rec(0, [], 0);
  return best;
}

/** 按課程公式計分：試晒所有科目組合，攞最高分（大學都係咁計） */
export function scoreFor(f: Formula, grades: Grades): ScoreResult {
  if (f.alts) return scoreSlots(f, grades);
  const sc = SCALE[f.scale ?? "85"];
  const pts: Partial<Record<SubjectKey, number>> = {};
  (Object.keys(grades) as SubjectKey[]).forEach((s) => {
    const g = grades[s];
    if (g && sc[g] !== undefined && !(f.nom ?? []).includes(s)) pts[s] = sc[g];
  });
  const subs = Object.keys(pts) as SubjectKey[];
  const n = Math.min(f.n ?? 5, subs.length);
  if (n === 0) return null;
  let best: ScoreResult = null;
  for (const combo of combos(subs, n)) {
    const cs = new Set(combo);
    if (f.xm && cs.has("MATH") && cs.has("M1M2")) continue;
    let ok = true;
    for (const m of f.must ?? []) {
      const alts = Array.isArray(m) ? m : m.s;
      const need = Array.isArray(m) ? 1 : m.k;
      if (alts.filter((a) => cs.has(a)).length < need) { ok = false; break; }
    }
    if (!ok) continue;
    const w: Partial<Record<SubjectKey, number>> = {};
    combo.forEach((s) => (w[s] = f.w?.[s] ?? 1));
    for (const [gs, gw, gmax] of f.g ?? []) {
      const mem = combo.filter((s) => gs.includes(s)).sort((a, b) => pts[b]! * Math.max(0, gw - (w[b] ?? 1)) - pts[a]! * Math.max(0, gw - (w[a] ?? 1)));
      let used = 0;
      for (const s of mem) {
        if (used >= gmax) break;
        if (gw > (w[s] ?? 1)) { w[s] = gw; used++; }
      }
    }
    if (f.cap !== undefined) {
      const el = combo.filter((s) => !CORE.has(s) && w[s] !== 1).sort((a, b) => pts[b]! * (w[b]! - 1) - pts[a]! * (w[a]! - 1));
      el.slice(f.cap).forEach((s) => (w[s] = 1));
    }
    const parts: ScorePart[] = combo.map((s) => ({ s, pts: pts[s]!, w: w[s] ?? 1 }));
    let total = combo.reduce((sum, s) => sum + pts[s]! * (w[s] ?? 1), 0);
    let rest = subs
      .filter((s) => !cs.has(s) && !(f.xm && ((s === "MATH" && cs.has("M1M2")) || (s === "M1M2" && cs.has("MATH")))))
      .sort((a, b) => pts[b]! - pts[a]!);
    for (const [xk, xw, xmin] of f.x ?? []) {
      rest.slice(0, xk).forEach((s) => { if (pts[s]! >= xmin) { total += pts[s]! * xw; parts.push({ s, pts: pts[s]!, w: xw, extra: true }); } });
      rest = rest.slice(xk);
    }
    let bonus = 0;
    if (f.bonus === "ust" && rest.length && f.ha_w) { bonus = (UST_PCT[pts[rest[0]]!] ?? 0) * 8.5 * f.ha_w; total += bonus; }
    total = Math.round(total * 100) / 100;
    if (!best || total > best.score) best = { score: total, used: combo, detail: { parts, bonus: Math.round(bonus * 100) / 100 } };
  }
  return best;
}

/** HKEAA 7 分制最佳五科（唔計公民） */
export function best5Raw(grades: Grades): number {
  return (Object.keys(grades) as SubjectKey[])
    .map((s) => levelNum(grades[s]))
    .sort((a, b) => b - a)
    .slice(0, 5)
    .reduce((a, b) => a + b, 0);
}

export type Verdict = "sunny" | "edge" | "rainy" | "danger" | "blocked" | "nodata";
export type ProgrammeCheck = {
  p: Programme; score: number | null; used: SubjectKey[]; detail?: { parts: ScorePart[]; bonus: number };
  verdict: Verdict; gapMedian: number; gapLQ: number; reason?: string; upgrade?: { s: SubjectKey; gain: number } | null;
};

/** 大學基本入學要求 332A33（M1/M2 可當一科選修） */
export function meets332A33(st: Student) {
  const g = st.grades;
  const electives = (Object.keys(g) as SubjectKey[]).filter((s) => !CORE.has(s)).map((s) => levelNum(g[s])).sort((a, b) => b - a);
  return atLeast(g.CHI, 3) && atLeast(g.ENG, 3) && atLeast(g.MATH, 2) && st.csd && (electives[0] ?? 0) >= 3 && (electives[1] ?? 0) >= 3;
}

export function checkProgramme(p: Programme, st: Student): ProgrammeCheck {
  // 其他語言：只喺有核實換算表嘅大學計分（見 extras.ts）
  const grades: Grades = st.grades;
  // SSSDP formulas in the catalogue include generic placeholders; do not present them as verified scores.
  const scorableSubjects = (Object.keys(grades) as SubjectKey[]).filter((s) => grades[s] && SCALE[p.f.scale ?? "85"][grades[s]!] !== undefined && !(p.f.nom ?? []).includes(s)).length;
  const insufficientSubjects = !p.f.alts && scorableSubjects < (p.f.n ?? 5);
  const r = p.u === "SSSDP" || insufficientSubjects || st.retake ? null : scoreFor(p.f, grades);
  const score = r?.score ?? null;
  const used = r?.used ?? [];
  const hasData = p.m != null && p.l != null;
  const gapMedian = score === null || !hasData ? 99 : Math.round((p.m! - score) * 100) / 100;
  const gapLQ = score === null || !hasData ? 99 : Math.round((p.l! - score) * 100) / 100;
  // 低過 LQ 但喺 LQ 嘅 92% 以內＝風險較高；再低＝危險
  let verdict: Verdict = score === null ? "blocked" : !hasData ? "nodata" : score >= p.m! ? "sunny" : score >= p.l! ? "edge" : score >= p.l! * 0.92 ? "rainy" : "danger";
  let reason: string | undefined;
  if (score === null) { verdict = "nodata"; reason = "未能填滿計分公式所需科目，請核對已輸入成績及課程要求"; }
  const basic332A22 = atLeast(grades.CHI, 3) && atLeast(grades.ENG, 3) && atLeast(grades.MATH, 2) && st.csd && (Object.keys(grades) as SubjectKey[]).filter((s) => !CORE.has(s) && atLeast(grades[s], 2)).length >= 2;
  // Lingnan, EdUHK and HKMU publish 332A22 as their general entrance requirement for 2027.
  const institutionBasic = (p.u === "LingU" || p.u === "EdUHK" || p.u === "HKMU" || p.pv === "HKMU") && DATA_STATUS.cycle === 2027 && basic332A22;
  const basic = meets332A33(st) || institutionBasic;
  if (!basic) {
    const flexOk = (p.u === "HKMU" || p.pv === "HKMU") && p.n?.includes("彈性") && atLeast(grades.CHI, 2) && atLeast(grades.ENG, 2) && st.csd &&
      (Object.keys(grades) as SubjectKey[]).some((s) => levelNum(grades[s]) >= 6);
    if (!flexOk && p.u === "SSSDP" && p.pv !== "HKMU") { verdict = "nodata"; reason = "院校一般入學要求需要核實"; }
    else if (!flexOk) { verdict = "blocked"; reason = "未達已檢查嘅一般要求，彈性收生及其他資格請向院校核實"; }
  }
  if (p.u === "SSSDP" && p.pv !== "HKMU" && verdict !== "blocked") {
    verdict = "nodata"; reason = "院校一般入學要求需要核實";
  }
  const miss = unmetReq(p, grades);
  // Lingnan Data Science specifies Mathematics Level 3 in the 2027 JUPAS catalogue.
  if (DATA_STATUS.cycle === 2027 && p.c === "JS7225" && grades.MATH && !atLeast(grades.MATH, 3) && !miss.some((x) => x.includes("數學"))) miss.push("數學要 3 級");
  // HKU BA & BEng AI and Data Science specifies English Level 4 for 2027.
  if (DATA_STATUS.cycle === 2027 && p.c === "JS6298" && grades.ENG && !atLeast(grades.ENG, 4) && !miss.some((x) => x.includes("英文"))) miss.push("英文要 4 級");
  if (miss.length && verdict !== "blocked") { verdict = "blocked"; reason = `課程要求：${miss.join("、")}`; }
  if (p.u === "SSSDP") { verdict = "nodata"; reason = "課程計分方法及完整入學要求未經逐項核實，請向院校查詢"; }
  if (insufficientSubjects && p.u !== "SSSDP") { verdict = "nodata"; reason = "可計分科目資料不足，未能計算完整分數，請核對課程計分規則"; }
  if (!grades.CHI || !grades.ENG || !grades.MATH) { verdict = "nodata"; reason = "中、英或數學成績未填，暫時不能判斷入學要求"; }
  if (!st.csd) { verdict = "nodata"; reason = "公民科標示為未達標或未肯定；其他認可資格及入學安排請向院校核實"; }
  if (st.retake) { verdict = "nodata"; reason = "多屆成績計分及調整因院校及課程而異；魚路未能計算，請向院校核實"; }
  if (st.ol || st.apl) { verdict = "nodata"; reason = "其他語言或應用學習未計入，資格及分數請向院校核實"; }
  // These programmes have requirements that the general degree checker cannot represent.
  if (DATA_STATUS.cycle === 2027 && p.c === "JS1202") {
    verdict = "nodata"; reason = "化學及第二選修科要求視乎數學成績，請查閱城大官方入學要求";
  }
  if (DATA_STATUS.cycle === 2027 && p.c === "JS8507") {
    verdict = "nodata"; reason = "高級文憑入學要求與學士學位不同，請查閱教大官方要求";
  }
  // 邊科升一級最有用
  let upgrade: ProgrammeCheck["upgrade"] = null;
  if (score !== null) {
    (Object.keys(grades) as SubjectKey[]).forEach((s) => {
      if (s === "OL") return;
      const lv = grades[s]!;
      const idx = LEVELS.indexOf(lv);
      if (idx <= 0) return;
      const up = { ...grades, [s]: LEVELS[idx - 1] };
      const r2 = scoreFor(p.f, up);
      const gain = r2 ? Math.round((r2.score - score) * 100) / 100 : 0;
      if (gain > 0 && (!upgrade || gain > upgrade.gain)) upgrade = { s, gain };
    });
  }
  return { p, score, used, detail: r?.detail, verdict, gapMedian, gapLQ, reason, upgrade };
}

export type Scenario = "expected" | "sunny" | "rainy";
/**
 * Sunny：每科升一級。
 * Rainy：如果學生有標記「冇把握」嘅科目，就只跌嗰幾科（1 或 2 級）；否則每科跌一級。
 * （Fish 個案：中文由 5 跌到 3，其他科照舊——所以俾學生逐科揀。）
 */
export function applyScenario(st: Student, sc: Scenario): Student {
  if (sc === "expected") return st;
  const custom = sc === "rainy" && st.drops && Object.keys(st.drops).length > 0;
  const grades: Grades = {};
  (Object.keys(st.grades) as SubjectKey[]).forEach((s) => {
    const lv = st.grades[s]!;
    const idx = LEVELS.indexOf(lv);
    const step = sc === "sunny" ? -1 : custom ? (st.drops![s] ?? 0) : 1;
    grades[s] = LEVELS[Math.max(0, Math.min(LEVELS.length - 1, idx + step))];
  });
  return { ...st, grades };
}

/** Rainy Day 點樣計（顯示用） */
export function rainyDesc(st: Student): string {
  const d = st.drops ?? {};
  const ks = Object.keys(d) as SubjectKey[];
  if (!ks.length) return "每科跌一級";
  return ks.map((k) => `${SUBJECT_SHORT[k]}跌${d[k]}級`).join("、");
}

/** 重考生：港大／中大用多屆成績嘅扣分安排（參考上年，見 data/retake.json） */
export function retakeNote(p: Programme): { short: string; detail: string } | null {
  if (p.u === "HKU") return { short: "港大：多屆成績需核實", detail: "港大不同課程對多屆成績的安排可能不同，請查閱課程最新規則；魚路未計算多屆調整。" };
  if (p.u === "CUHK") return { short: "中大：多屆成績需核實", detail: "2027 入學以最近三次應考中各科最佳成績計分；部分課程可能調整多屆成績，請核對中大最新資料。" };
  return null;
}

const NA_TYPE: Record<string, string> = { interview: "面試", portfolio: "作品集", audition: "試音／試演", "practical-test": "術科試", "aptitude-test": "能力測試" };
const NA_TIME: Record<string, string> = { "pre-results": "放榜前", "post-results": "放榜後", both: "放榜前後" };
/** 成績以外嘅要求（面試、作品集…），按上年安排 */
export function naTags(p: Programme): { label: string; pre: boolean; detail: string }[] {
  return (p.na ?? []).map((n) => ({
    label: `${n.tm ? NA_TIME[n.tm] ?? "" : ""}${NA_TYPE[n.t] ?? n.t}`,
    pre: n.tm === "pre-results" || n.tm === "both",
    detail: [n.b && `放榜前：${n.b}`, n.a && `放榜後：${n.a}`].filter(Boolean).join("；"),
  }));
}

export type PathStatus = "open" | "maybe" | "closed";
export type PathResult = { key: string; title: string; status: PathStatus; detail: string };

/** 各條升學路嘅基本門檻 */
export function pathways(st: Student): PathResult[] {
  const g = st.grades;
  const all = (Object.keys(g) as SubjectKey[]).map((s) => ({ s, v: levelNum(g[s]) }));
  const electives = all.filter((x) => !CORE.has(x.s)).map((x) => x.v).sort((a, b) => b - a);
  const chi = levelNum(g.CHI), eng = levelNum(g.ENG), math = levelNum(g.MATH);
  const res: PathResult[] = [];

  // 1. 資助學士
  const ugc = meets332A33(st);
  const ugcFlex = !ugc && st.csd && math >= 2 && electives[0] >= 3 && electives[1] >= 3 && ((chi === 2 && eng >= 3) || (eng === 2 && chi >= 3));
  const lingnanGeneral = DATA_STATUS.cycle === 2027 && st.csd && chi >= 3 && eng >= 3 && math >= 2 && (electives[0] ?? 0) >= 2 && (electives[1] ?? 0) >= 2;
  res.push({
    key: "ugc", title: "資助學士（JUPAS 八大）",
    status: !st.csd ? "maybe" : ugc ? "open" : (ugcFlex || lingnanGeneral) ? "maybe" : "closed",
    detail: !st.csd ? "公民科狀態未達標或未肯定；如有通識科等其他資格，請向院校核實，魚路未能確認資格。" : ugc ? "達到 332A33 基本門檻，下一步係睇每個課程嘅計分同 Median。"
      : lingnanGeneral ? "嶺南大學及教大一般要求為 332A22；部分課程有額外要求，請核對院校資料。" : ugcFlex ? "中／英其中一科得 2：部分大學有「彈性收生」（例如 HKU、CityU、EdUHK、HKMU），通常要放 Band A + 其他科特別好。"
      : "未達 332A33（中3 英3 數2 公民達標 + 兩科選修 3）。唔代表冇路，睇埋下面其他選擇。",
  });
  // 2. 自資學士 / SSSDP 學士：各課程要求不同，不能用單一門檻排除整條路
  const sf = chi >= 3 && eng >= 3 && math >= 2 && st.csd && (electives[0] ?? 0) >= 2;
  res.push({
    key: "sssdp", title: "SSSDP／自資學士",
    status: "maybe",
    detail: sf ? "部分課程列出 332A2 作一般要求；個別課程可能要求更多選修或指定科目，請核對院校資料。"
      : "院校及課程要求不同，部分設有彈性收生或接受其他資格；請逐個核實，唔好只靠單一門檻排除選擇。",
  });
  // 3. 副學士 / 高級文憑
  const five2 = all.filter((x) => x.v >= 2).length + (st.csd ? 1 : 0);
  const ad = chi >= 2 && eng >= 2 && five2 >= 5;
  res.push({
    key: "subdeg", title: "副學士／高級文憑（E-APP）",
    status: "maybe",
    detail: ad ? "已輸入成績符合五科 2 級（包括中英）呢項參考；院校對公民科、其他資格及個別課程有不同規則，請向院校核實。"
      : "未符合魚路嘅五科 2 級參考；院校可能接受其他資格，請核實要求，亦可了解基礎文憑及其他銜接路徑。",
  });
  // 4. DFS / 應用教育文憑
  res.push({
    key: "dfs", title: "基礎文憑 DFS／應用教育文憑",
    status: ad ? "maybe" : "open",
    detail: "一年制，讀完可銜接副學士／高級文憑。⚠ 部分院校嘅 DFS 唔保證合乎所有 AD 入學要求，報之前要問清楚。",
  });
  // 5. 內地
  const ml = chi >= 3 && eng >= 3 && math >= 2 && st.csd;
  const mlArt = chi >= 2 && eng >= 2 && math >= 1 && st.csd;
  res.push({
    key: "mainland", title: "內地升學（文憑試收生計劃）",
    status: !st.csd ? "maybe" : ml ? "open" : mlArt ? "maybe" : "closed",
    detail: !st.csd ? "公民科狀態未達標或未肯定；其他資格及個別院校要求請向官方核實。" : ml ? "達到 332A 基本門檻。頂尖名校通常要 443A 以上；暨大、華僑對港生最友好。"
      : mlArt ? "藝術／體育類專業最低 221A。校長推薦：三科核心總分 ≥ 8、每科 ≥ 2。" : "未達基本門檻（332A／藝體 221A）。",
  });
  // 6. 台灣
  res.push({
    key: "taiwan", title: "台灣升學（海外聯招）",
    status: chi >= 2 && eng >= 2 ? "maybe" : "closed",
    detail: "個人申請睇校內成績 + 學習歷程；聯合分發用 DSE 成績排位。各校系自訂要求，近年門檻有上升，以海外聯招會公布為準。",
  });
  // 7. 海外
  res.push({
    key: "overseas", title: "海外升學（英國／澳洲等）",
    status: eng >= 4 ? "open" : eng >= 3 ? "maybe" : "closed",
    detail: eng >= 4 ? "英文底子夠，仲要準備 IELTS、Personal Statement，中五就要開始睇要求。"
      : eng >= 3 ? "可以考慮，但大多要 IELTS 6.0–6.5 或讀 Foundation。" : "英文要先追上，或者先讀 Foundation／語言課程。",
  });
  return res;
}

export const VERDICT_LABEL: Record<Verdict, string> = {
  sunny: "達往年中位數", edge: "介乎往年下四分位與中位數", rainy: "低於往年下四分位", danger: "低於往年下四分位", blocked: "未達已檢查要求", nodata: "資料不足，請核實",
};

/** 詳細解釋（滑鼠停留／卡片內用） */
export const VERDICT_HINT: Record<Verdict, string> = {
  sunny: "你嘅分數達到或高過往年 Median", edge: "你嘅分數喺往年 LQ 至 Median 之間", rainy: "略低過往年 LQ",
  danger: "明顯低過往年 LQ", blocked: "未達入學要求", nodata: "往年分數或入學要求資料不足，請向院校核實",
};

export function fmt(n: number | null | undefined) {
  if (n === null || n === undefined) return "—";
  return Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
}

/** 課程同某一科有冇關：「要求」＝入學要求指定、「加權」＝計分加重 */
export function subjectLink(p: Programme, s: SubjectKey): "req" | "weight" | null {
  if (p.rq?.el?.some((r) => r.s.includes(s))) return "req";
  const f = p.f;
  if (f.must?.some((m) => (Array.isArray(m) ? m : m.s).includes(s)) && !CORE.has(s)) return "req";
  if ((f.w?.[s] ?? 1) > 1 || f.g?.some(([gs, w]) => gs.includes(s) && w > 1) || f.alts?.some((a) => a.some((sl) => (sl.w[s] ?? 1) > 1))) return "weight";
  return null;
}
