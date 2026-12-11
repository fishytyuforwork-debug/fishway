/**
 * 「要幾多分先夠？」：搵最少升級數，令某個課程去到 Median（或者 LQ）。
 * 只會升學生已經有嘅科目；同時要過到 332A33 同課程指定入學要求。
 */
import { LEVELS, type Level, type SubjectKey } from "./subjects";
import { checkProgramme, meets332A33, scoreFor, unmetReq, type Grades, type Programme, type Student, type Verdict } from "./engine";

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

const RANK: Partial<Record<Verdict, number>> = { blocked: 0, danger: 1, rainy: 2, edge: 3, sunny: 4 };

export type FocusSubject = { s: SubjectKey; helps: number; toSunny: number; gain: number };

/**
 * 「主攻邊科？」：每科升一級，睇成個清單入面幾多個未夠 Median 嘅課程會好返（verdict 升級），
 * 幾多個會直接夠 Median，同埋總共加幾多分。唔係淨係睇第一個課程。
 */
export function focusSubjects(st: Student, programmes: Programme[]): FocusSubject[] {
  const base = programmes.map((p) => checkProgramme(p, st)).filter((c) => c.verdict !== "sunny" && c.verdict !== "nodata" && c.p.m != null);
  if (!base.length) return [];
  const out: FocusSubject[] = [];
  for (const s of Object.keys(st.grades) as SubjectKey[]) {
    const lv = st.grades[s];
    if (!lv || LEVELS.indexOf(lv) <= 0) continue;
    const up: Student = { ...st, grades: { ...st.grades, [s]: LEVELS[LEVELS.indexOf(lv) - 1] } };
    let helps = 0, toSunny = 0, gain = 0;
    for (const c0 of base) {
      const c1 = checkProgramme(c0.p, up);
      const better = (RANK[c1.verdict] ?? -1) > (RANK[c0.verdict] ?? -1);
      const g = (c1.score ?? 0) - (c0.score ?? 0);
      if (better) helps++;
      if (c1.verdict === "sunny") toSunny++;
      if (g > 0) gain += g;
    }
    if (helps > 0 || gain > 0) out.push({ s, helps, toSunny, gain: Math.round(gain * 100) / 100 });
  }
  return out.sort((a, b) => b.helps - a.helps || b.toSunny - a.toSunny || b.gain - a.gain);
}
