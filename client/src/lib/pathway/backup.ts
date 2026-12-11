import { applyScenario, checkProgramme, PROGRAMMES, type Programme, type ProgrammeCheck, type Student } from "./engine";

export type Backup = { c: ProgrammeCheck; rainyOk: boolean; shared: string[]; gap: number };

/** 要唔要提供後備：未去到「較有把握」就提 */
export const needsBackup = (c: ProgrammeCheck) => c.verdict !== "sunny";

/**
 * 同方向嘅穩妥之選：同一個興趣範疇（fd）、你夠 Median、未喺清單、有往年分數。
 * 排序：共同範疇多 → Rainy Day 下仍夠 LQ → Median 愈近原課程愈好（水平接近，唔係隨便揀個易啲）。
 * 同一間大學最多 2 個，免得全部一樣。
 */
export function backupsFor(st: Student, p: Programme, list: string[], limit = 3): Backup[] {
  const fd = p.fd ?? [];
  if (!fd.length) return [];
  const rainySt = applyScenario(st, "rainy");
  const target = p.m ?? 0;
  const pool: Backup[] = [];
  for (const q of PROGRAMMES) {
    if (q.c === p.c || list.includes(q.c) || q.m == null) continue;
    const shared = (q.fd ?? []).filter((f) => fd.includes(f));
    if (!shared.length) continue;
    const c = checkProgramme(q, st);
    if (c.verdict !== "sunny") continue;
    const r = checkProgramme(q, rainySt);
    pool.push({ c, rainyOk: r.verdict === "sunny" || r.verdict === "edge", shared, gap: Math.abs(q.m - target) });
  }
  pool.sort((a, b) => b.shared.length - a.shared.length || Number(b.rainyOk) - Number(a.rainyOk) || a.gap - b.gap || a.c.p.c.localeCompare(b.c.p.c));
  const perUni: Record<string, number> = {};
  const out: Backup[] = [];
  for (const b of pool) {
    if ((perUni[b.c.p.u] ?? 0) >= 2) continue;
    perUni[b.c.p.u] = (perUni[b.c.p.u] ?? 0) + 1;
    out.push(b);
    if (out.length >= limit) break;
  }
  return out;
}

/** 替換：喺原位置換走；加入：加喺最尾（最多 20 個） */
export function replaceChoice(list: string[], from: string, to: string): string[] {
  if (list.includes(to)) return list;
  return list.map((c) => (c === from ? to : c));
}
export function addChoice(list: string[], code: string, max = 20): string[] {
  return list.includes(code) || list.length >= max ? list : [...list, code];
}
