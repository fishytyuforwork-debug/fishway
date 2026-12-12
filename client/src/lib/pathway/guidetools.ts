import { levelNum } from "./engine";
import type { Level } from "./subjects";

/** 懶人包入面嘅小工具：全部喺瀏覽器計，唔會上載任何嘢 */

export type GapVerdict = "sunny" | "edge" | "rainy" | "danger";
/** 同魚路課程卡一樣嘅判斷：≥Median 較有把握；LQ–Median 較為進取；≥92% LQ 風險較高；其他危險 */
export function gapVerdict(score: number, lq: number, median: number): { verdict: GapVerdict; gap: number } {
  const verdict: GapVerdict = score >= median ? "sunny" : score >= lq ? "edge" : score >= lq * 0.92 ? "rainy" : "danger";
  return { verdict, gap: Math.round((median - score) * 100) / 100 };
}
export const GAP_TEXT: Record<GapVerdict, string> = {
  sunny: "你嘅分夠 Median：較有把握。仲要睇埋人數有冇突然變多。",
  edge: "喺 LQ 同 Median 之間：較為進取。呢個位置只適合放 A1（博）。",
  rainy: "低過 LQ 但仲喺 92% LQ 以內：風險較高。只可以當「值博」嘅一個。",
  danger: "遠低過 LQ：危險。呢個課程唔好放 Band A。",
};

export type BandPick = GapVerdict | "blocked" | "";
/** Band A 三個志願嘅檢查（根據 Fish 嘅檢查清單） */
export function bandCheck(a1: BandPick, a2: BandPick, a3: BandPick): { ok: boolean; notes: string[] } {
  const picks = [a1, a2, a3];
  if (picks.some((p) => !p)) return { ok: false, notes: ["三個志願都揀咗先會有建議。"] };
  const warn: string[] = [];
  if (a3 !== "sunny") warn.push("A3 一定要係「就算派到都甘心讀」而且你夠 Median 嘅保底。而家 A3 唔夠穩。");
  if (picks.filter((p) => p === "rainy" || p === "danger" || p === "blocked").length >= 2) warn.push("三個 Band A 入面，最多保留 1 個「值博」嘅 reach，唔好三個都 aim 過高。");
  if (picks.includes("blocked")) warn.push("有志願未達基本／課程要求，Band A 唔應該放。");
  if (warn.length) return { ok: false, notes: warn };
  return { ok: true, notes: [picks.every((p) => p === "sunny") ? "三個都夠 Median，好穩陣。如果仲有餘力，A1 可以試下衝最想讀嘅課程。" : "排法合理：A1 博／A2 求穩／A3 保底。"] };
}

export type Levels = Partial<Record<"chi" | "eng" | "math" | "e1" | "e2", Level>>;
/** 332A33：中 3、英 3、數 2、公民與社會發展達標、兩科選修 3 */
export function check332(l: Levels, csd: boolean): { ok: boolean; missing: string[] } {
  const missing: string[] = [];
  if (levelNum(l.chi) < 3) missing.push("中文未到 Level 3");
  if (levelNum(l.eng) < 3) missing.push("英文未到 Level 3");
  if (levelNum(l.math) < 2) missing.push("數學未到 Level 2");
  if (!csd) missing.push("公民與社會發展未達標");
  if (levelNum(l.e1) < 3) missing.push("選修 1 未到 Level 3");
  if (levelNum(l.e2) < 3) missing.push("選修 2 未到 Level 3");
  return { ok: missing.length === 0, missing };
}

/** 22222：五科（包括中英）Level 2 或以上，副學位基本門檻 */
export function check22222(levels: Level[]): boolean {
  return levels.length >= 5 && levels.filter((x) => levelNum(x) >= 2).length >= 5;
}

/** Combine Cert：兩次考試每科取最好一次 */
export function combineCert(a: Partial<Record<string, Level>>, b: Partial<Record<string, Level>>): Record<string, Level> {
  const out: Record<string, Level> = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[k], y = b[k];
    out[k] = !x ? y! : !y ? x : levelNum(y) > levelNum(x) ? y : x;
  }
  return out;
}

/** 數學必修同 M1／M2 取其一：邊科較高就用邊科 */
export function mathPick(math?: Level, m1m2?: Level): { use: "MATH" | "M1M2" | null; level?: Level } {
  if (!math && !m1m2) return { use: null };
  if (!m1m2 || (math && levelNum(math) >= levelNum(m1m2))) return { use: "MATH", level: math };
  return { use: "M1M2", level: m1m2 };
}

export type AppealAnswers = { border: boolean; subjective: boolean; shortOfCutoff: boolean; canAfford: boolean; onlyLowerThanExpected: boolean };
/** 覆核值唔值得：根據 Fish 嘅五個情境。一科只可以揀「積分覆核」或「重閱答卷」其中一種，最多 4 科 */
export function appealAdvice(a: AppealAnswers): { score: number; tone: "good" | "maybe" | "low"; method: string; notes: string[] } {
  const notes: string[] = [];
  if (a.onlyLowerThanExpected && !a.border && !a.shortOfCutoff) notes.push("單單話「成績比我預期低」，考評局唔會受理。要有具體理由。");
  const score = [a.border, a.shortOfCutoff, a.canAfford].filter(Boolean).length + (a.subjective ? 1 : 0);
  const method = a.subjective ? "重閱答卷（另一位評卷員重新評改，主觀評分科目較適合）" : "積分覆核（淨係查加分／入電腦有冇出錯，適合客觀計分科目）";
  if (a.border) notes.push("剛好踩喺 Level 交界，覆核帶嚟嘅改動最有意義。");
  if (a.shortOfCutoff) notes.push("差少少就達到心儀課程收生分數（記得用 Median），值博率較高。");
  if (!a.canAfford) notes.push("覆核費唔會退還，經濟上唔寬裕就要再諗清楚。");
  notes.push("覆核後唔會因此降 Grade，最多蝕返申請費。成功上調嘅比例唔高，唔好寄予太大期望。");
  return { score, tone: score >= 3 ? "good" : score >= 2 ? "maybe" : "low", method, notes };
}

/** Best N 原始分（5**=7 … 1=1），淨係做速算參考；課程自己嘅加權同計法以課程卡為準 */
export function topSum(levels: (Level | undefined)[], n = 5): { sum: number; used: Level[] } {
  const ls = levels.filter((x): x is Level => !!x).sort((a, b) => levelNum(b) - levelNum(a)).slice(0, n);
  return { sum: ls.reduce((t, x) => t + levelNum(x), 0), used: ls };
}
