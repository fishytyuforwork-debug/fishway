/**
 * 「要幾多分先夠？」：搵最少升級數，令某個課程去到 Median（或者 LQ）。
 * 只會升學生已經有嘅科目；同時要過到 332A33 同課程指定入學要求。
 */
import { LEVELS, type Level, type SubjectKey } from "./subjects";
import { meets332A33, scoreFor, unmetReq, type Grades, type Programme, type Student } from "./engine";

export type Upgrade = { s: SubjectKey; from: Level; to: Level; steps: number };
export type TargetPlan = { ups: Upgrade[]; steps: number; score: number };
export type TargetResult =
  | { status: "nodata" }
  | { status: "met"; now: number; need: number }
  | { status: "plans"; now: number | null; need: number; plans: TargetPlan[] }
  | { status: "far"; now: number | null; need: number; maxSteps: number };

const ok = (p: Programme, st: Student, g: Grades, need: number) => {
  const s = { ...st, grades: g };
  if (!meets332A33(s) || unmetReq(p, g).length) return null;
  const r = scoreFor(p.f, g);
  return r && r.score >= need ? r.score : null;
};

export function targetPlans(p: Programme, st: Student, goal: "m" | "l" = "m", maxSteps = 6, limit = 3): TargetResult {
  const need = goal === "m" ? p.m : p.l;
  if (need == null) return { status: "nodata" };
  const nowScore = scoreFor(p.f, st.grades)?.score ?? null;
  const nowOk = ok(p, st, st.grades, need);
  if (nowOk != null) return { status: "met", now: nowOk, need };

  const subs = (Object.keys(st.grades) as SubjectKey[]).filter((s) => st.grades[s] && LEVELS.indexOf(st.grades[s]!) > 0);
  const room = subs.map((s) => LEVELS.indexOf(st.grades[s]!)); // 最多可以升幾級（去到 5**）
  for (let total = 1; total <= maxSteps; total++) {
    const found: TargetPlan[] = [];
    const steps = new Array(subs.length).fill(0);
    const rec = (i: number, left: number) => {
      if (i === subs.length) {
        if (left !== 0) return;
        const g: Grades = { ...st.grades };
        const ups: Upgrade[] = [];
        subs.forEach((s, k) => {
          if (!steps[k]) return;
          const from = st.grades[s]!; const to = LEVELS[LEVELS.indexOf(from) - steps[k]];
          g[s] = to; ups.push({ s, from, to, steps: steps[k] });
        });
        const sc = ok(p, st, g, need);
        if (sc != null) found.push({ ups, steps: total, score: sc });
        return;
      }
      for (let n = Math.min(left, room[i]); n >= 0; n--) { steps[i] = n; rec(i + 1, left - n); }
      steps[i] = 0;
    };
    rec(0, total);
    if (found.length) {
      // 先揀每科升得少啲（平均分散），再揀分數高啲
      found.sort((a, b) => Math.max(...a.ups.map((u) => u.steps)) - Math.max(...b.ups.map((u) => u.steps)) || b.score - a.score);
      return { status: "plans", now: nowScore, need, plans: found.slice(0, limit) };
    }
  }
  return { status: "far", now: nowScore, need, maxSteps };
}

/** 每科升一級可以加幾多分（俾學生知邊科最抵追） */
export function gainsPerSubject(p: Programme, st: Student): { s: SubjectKey; gain: number }[] {
  const base = scoreFor(p.f, st.grades)?.score;
  if (base == null) return [];
  return (Object.keys(st.grades) as SubjectKey[])
    .filter((s) => st.grades[s] && LEVELS.indexOf(st.grades[s]!) > 0)
    .map((s) => {
      const g = { ...st.grades, [s]: LEVELS[LEVELS.indexOf(st.grades[s]!) - 1] };
      return { s, gain: Math.round(((scoreFor(p.f, g)?.score ?? base) - base) * 100) / 100 };
    })
    .sort((a, b) => b.gain - a.gain);
}
