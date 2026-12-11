import type { Level } from "./subjects";

/**
 * 其他語言（Category C）同應用學習（ApL）。
 * 「安全版」：只喺有官方換算表嘅大學計分；其他大學只顯示官方規則，唔計入分數。
 * 換算表：城大、中大、港大各自嘅官方表；科大、理大未能核對清楚，暫時唔計。
 */
export type OLOption = { k: string; label: string };
export const OL_OPTIONS: OLOption[] = [
  { k: "ja-N1", label: "日文 N1" }, { k: "ja-N2", label: "日文 N2" }, { k: "ja-N3", label: "日文 N3" },
  { k: "ko-6", label: "韓文 6 級" }, { k: "ko-5", label: "韓文 5 級" }, { k: "ko-4", label: "韓文 4 級" }, { k: "ko-3", label: "韓文 3 級" },
];
/** 每間大學自己嘅換算（分）。來源：各大學 JUPAS 官網（2027 年收生）；只收已經核對到嘅大學 */
export const OL_SCORE_TABLE: Record<string, Record<string, number>> = {
  CityU: { "ja-N1": 7, "ja-N2": 5.5, "ja-N3": 4, "ko-6": 7, "ko-5": 5.5, "ko-4": 4, "ko-3": 3 },
  CUHK: { "ja-N1": 7, "ja-N2": 5.5, "ja-N3": 4, "ko-6": 7, "ko-5": 5.5, "ko-4": 4, "ko-3": 3 },
  HKU: { "ja-N1": 8.5, "ja-N2": 7, "ja-N3": 4, "ko-6": 8.5, "ko-5": 7, "ko-4": 5.5, "ko-3": 4 },
};
/** 有核實換算表、會計入分數嘅大學 */
export const OL_SCORED_UNIS = Object.keys(OL_SCORE_TABLE);
export const olScore = (uni: string, k?: string): number | undefined => (k ? OL_SCORE_TABLE[uni]?.[k] : undefined);
// 分數 → 借用嘅等級（8.5＝5**、7＝5*、5.5＝5、4＝4、3＝3），咁引擎就可以當一科選修計
const SCORE_LEVEL: Record<number, Level> = { 8.5: "5**", 7: "5*", 5.5: "5", 4: "4", 3: "3" };
export const olLevel = (uni: string, k?: string): Level | undefined => { const s = olScore(uni, k); return s === undefined ? undefined : SCORE_LEVEL[s]; };

export type AplGrade = "d2" | "d1" | "at";
export const APL_OPTIONS: { k: AplGrade; label: string }[] = [
  { k: "d2", label: "Attained with Distinction (II)" },
  { k: "d1", label: "Attained with Distinction (I)" },
  { k: "at", label: "Attained" },
];

const OL_NOTE: Record<string, string> = {
  HKUST: "科大：其他語言有自己嘅換算表（同其他大學唔同）",
  PolyU: "理大：其他語言接受做選修，換算表同其他大學唔同",
};
/** 你有其他語言成績，但呢間大學未計入：提示原因 */
export function olNote(p: { u: string }, ol?: string): string | null {
  if (!ol || OL_SCORED_UNIS.includes(p.u)) return null;
  return `${OL_NOTE[p.u] ?? "呢間大學嘅其他語言換算表未核對"}。魚路暫時未計入分數，請睇官方入學要求。`;
}
/** 已經計入分數 */
export const olCounted = (p: { u: string }, ol?: string) => !!ol && olScore(p.u, ol) !== undefined;

const APL_NOTE: Record<string, (g: AplGrade) => string> = {
  PolyU: (g) => (g === "d2" ? "理大：相關應用學習科目 Distinction (II) 當 Level 4" : g === "d1" ? "理大：相關應用學習科目 Distinction (I) 當 Level 3" : "理大：Attained 唔計分") + "（要視乎課程是否接受該科）",
  HKUST: (g) => (g === "d2" ? "科大：Distinction (II) 換算 4 分" : g === "d1" ? "科大：Distinction (I) 換算 3 分" : "科大：Attained 唔計分") + "（要視乎課程接受）",
  HKU: () => "港大：Distinction (I)／(II) 只作輔助資料，唔計入分數（中文以外）",
  CUHK: () => "中大：部分課程接受 Distinction (I)／(II) 作額外選修加分，要睇個別課程",
};
/** 應用學習：魚路唔計入分數（要睇每個課程接受邊科），只顯示大學官方規則 */
export function aplNote(p: { u: string }, apl?: AplGrade): string | null {
  if (!apl) return null;
  return APL_NOTE[p.u]?.(apl) ?? null;
}
