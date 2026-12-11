import type { Grades } from "./engine";
import type { SubjectKey } from "./subjects";
import type { AplGrade } from "./extras";

export type ScoreData = { grades: Grades; csd: boolean; drops: Partial<Record<SubjectKey, 1 | 2>>; source: string; ol?: string; apl?: AplGrade };
export type ScoreSet = ScoreData & { id: string; name: string };
export const MAX_SETS = 6;

const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x ?? null));

export function dataOf(s: ScoreData): ScoreData {
  return clone({ grades: s.grades, csd: s.csd, drops: s.drops ?? {}, source: s.source, ...(s.ol ? { ol: s.ol } : {}), ...(s.apl ? { apl: s.apl } : {}) });
}
/** 儲存而家成績做新組合；滿 6 個、名重複會加 (2) */
export function addSet(sets: ScoreSet[], cur: ScoreData, name: string, id: string): ScoreSet[] {
  if (sets.length >= MAX_SETS) return sets;
  let nm = name.trim() || `組合 ${sets.length + 1}`;
  const base = nm; let n = 2;
  while (sets.some((s) => s.name === nm)) nm = `${base} (${n++})`;
  return [...sets, { id, name: nm, ...dataOf(cur) }];
}
export const updateSet = (sets: ScoreSet[], id: string, cur: ScoreData): ScoreSet[] => sets.map((s) => (s.id === id ? { ...s, ...dataOf(cur), id: s.id, name: s.name } : s));
export const removeSet = (sets: ScoreSet[], id: string): ScoreSet[] => sets.filter((s) => s.id !== id);
export const renameSet = (sets: ScoreSet[], id: string, name: string): ScoreSet[] => {
  const nm = name.trim(); if (!nm || sets.some((s) => s.id !== id && s.name === nm)) return sets;
  return sets.map((s) => (s.id === id ? { ...s, name: nm } : s));
};
/** 而家成績同儲低嗰組一唔一樣 */
const stable = (x: unknown): string => Array.isArray(x) ? `[${x.map(stable).join(",")}]` : x && typeof x === "object"
  ? `{${Object.keys(x as object).sort().map((k) => `${k}:${stable((x as Record<string, unknown>)[k])}`).join(",")}}` : JSON.stringify(x);
export const sameScores = (a: ScoreData, b: ScoreData) => stable(dataOf(a)) === stable(dataOf(b));
