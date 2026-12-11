import { LATEST_SCORE_YEAR, type ProgrammeCheck } from "./engine";

export type SortKey = "default" | "gap" | "score" | "median";
export const SORTS: { v: SortKey; label: string }[] = [
  { v: "default", label: "預設" }, { v: "gap", label: "離 Median 最近" }, { v: "score", label: "你嘅分高至低" }, { v: "median", label: "收生 Median 高至低" },
];
export type ExtraFilters = { latestOnly: boolean; noInterview: boolean };

/** 院校多選：空＝全部 */
export const inUnis = (u: string, unis: string[]) => unis.length === 0 || unis.includes(u);

export function applyExtra(cs: ProgrammeCheck[], f: ExtraFilters): ProgrammeCheck[] {
  return cs.filter((c) => (!f.latestOnly || (c.p.m != null && c.p.y === LATEST_SCORE_YEAR)) && (!f.noInterview || !(c.p.na && c.p.na.length)));
}

/** 排序：冇分數／未達要求永遠排最後 */
export function sortChecks(cs: ProgrammeCheck[], key: SortKey): ProgrammeCheck[] {
  if (key === "default") return cs;
  const usable = (c: ProgrammeCheck) => c.score != null && c.verdict !== "blocked" && c.verdict !== "nodata";
  const val = (c: ProgrammeCheck) => key === "gap" ? Math.abs(c.gapMedian) : key === "score" ? -(c.score ?? 0) : -(c.p.m ?? 0);
  return cs.slice().sort((a, b) => Number(usable(b)) - Number(usable(a)) || (usable(a) ? val(a) - val(b) : 0));
}
