import type { ProgrammeCheck } from "./engine";

/** 搜尋結果按分數分組：夠 Median／LQ–Median／低於 LQ／未達要求／未有分數 */
export type Tier = "ALL" | "sunny" | "edge" | "below" | "blocked" | "nodata";
export const TIERS: { v: Tier; label: string }[] = [
  { v: "ALL", label: "全部" }, { v: "sunny", label: "夠 Median" }, { v: "edge", label: "LQ–Median" },
  { v: "below", label: "低於 LQ" }, { v: "blocked", label: "未達要求" }, { v: "nodata", label: "資料不足，請核實" },
];
export function inTier(c: ProgrammeCheck, t: Tier) {
  if (t === "ALL") return true;
  if (t === "below") return c.verdict === "rainy" || c.verdict === "danger";
  return c.verdict === t;
}
export function tierCounts(cs: ProgrammeCheck[]) {
  const n: Record<Tier, number> = { ALL: cs.length, sunny: 0, edge: 0, below: 0, blocked: 0, nodata: 0 };
  let uq = 0;
  for (const c of cs) {
    (["sunny", "edge", "below", "blocked", "nodata"] as Tier[]).forEach((k) => { if (inTier(c, k)) n[k]++; });
    if (c.p.q != null && c.score != null && c.verdict === "sunny" && c.score >= c.p.q) uq++;
  }
  return { n, uq };
}
