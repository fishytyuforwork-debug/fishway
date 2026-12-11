import type { Grades, ProgrammeCheck } from "./engine";
import { OL_OPTIONS } from "./extras";
import { SUBJECT_LABEL } from "./subjects";

export type BreakdownRow = { label: string; level: string; pts: number; w: number; sub: number; extra?: boolean };
export type Breakdown = { rows: BreakdownRow[]; bonus: number; total: number };

const r2 = (n: number) => Math.round(n * 100) / 100;
/** 計分明細：每科「等級 → 分 × 加權 ＝ 小計」。科大「揀較高」公式冇明細就回傳 null */
export function breakdownOf(c: ProgrammeCheck, grades: Grades & Record<string, string | undefined>, ol?: string): Breakdown | null {
  if (c.score == null || !c.detail) return null;
  const rows = c.detail.parts.map((x) => ({
    label: SUBJECT_LABEL[x.s] ?? x.s,
    level: x.s === "OL" ? (OL_OPTIONS.find((o) => o.k === ol)?.label ?? "其他語言") : (grades[x.s] ?? ""),
    pts: x.pts, w: x.w, sub: r2(x.pts * x.w), extra: x.extra,
  }));
  return { rows, bonus: c.detail.bonus, total: c.score };
}
