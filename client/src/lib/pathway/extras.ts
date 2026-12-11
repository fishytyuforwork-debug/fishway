import type { Level } from "./subjects";

/**
 * 其他語言（Category C）同應用學習（ApL）。
 * 「安全版」：只喺有官方換算表嘅大學計分；其他大學只顯示官方規則，唔計入分數。
 * 換算表來源：城大 JUPAS 入學要求及計分（2026 年收生）。
 */
export type OLOption = { k: string; label: string; level: Level; score: number };
/** 城大：日文 N1＝7、N2＝5.5、N3＝4；韓文 6 級＝7、5 級＝5.5、4 級＝4、3 級＝3。level 係用嚟借用 7／5.5／4／3 分嘅等級 */
export const OL_OPTIONS: OLOption[] = [
  { k: "ja-N1", label: "日文 N1", level: "5*", score: 7 },
  { k: "ja-N2", label: "日文 N2", level: "5", score: 5.5 },
  { k: "ja-N3", label: "日文 N3", level: "4", score: 4 },
  { k: "ko-6", label: "韓文 6 級", level: "5*", score: 7 },
  { k: "ko-5", label: "韓文 5 級", level: "5", score: 5.5 },
  { k: "ko-4", label: "韓文 4 級", level: "4", score: 4 },
  { k: "ko-3", label: "韓文 3 級", level: "3", score: 3 },
];
export const olLevel = (k?: string): Level | undefined => OL_OPTIONS.find((o) => o.k === k)?.level;
/** 有驗證換算表、會計入分數嘅大學 */
export const OL_SCORED_UNIS = ["CityU"];

export type AplGrade = "d2" | "d1" | "at";
export const APL_OPTIONS: { k: AplGrade; label: string }[] = [
  { k: "d2", label: "Attained with Distinction (II)" },
  { k: "d1", label: "Attained with Distinction (I)" },
  { k: "at", label: "Attained" },
];

const OL_NOTE: Record<string, string> = {
  HKU: "港大：其他語言會當未指定選修，但換算表同城大唔同",
  CUHK: "中大：其他語言合格成績可用作計分，換算表同城大唔同",
  HKUST: "科大：其他語言有自己嘅換算表，同城大唔同",
  PolyU: "理大：其他語言接受做選修，換算表同城大唔同",
};
/** 你有其他語言成績，但呢間大學未計入：提示原因 */
export function olNote(p: { u: string }, ol?: string): string | null {
  if (!ol || OL_SCORED_UNIS.includes(p.u)) return null;
  const hit = OL_NOTE[p.u];
  return `${hit ?? "呢間大學嘅其他語言換算表未核對"}。魚路暫時未計入分數，請睇官方入學要求。`;
}
/** 已經計入城大分數 */
export const olCounted = (p: { u: string }, ol?: string) => !!ol && OL_SCORED_UNIS.includes(p.u);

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
