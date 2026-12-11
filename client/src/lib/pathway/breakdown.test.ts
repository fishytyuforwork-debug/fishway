import { describe, expect, it } from "vitest";
import { checkProgramme, PROGRAMMES, type Student } from "./engine";
import { breakdownOf } from "./breakdown";

const sts: Student[] = [
  { grades: { CHI: "4", ENG: "5", MATH: "4", BIO: "4", CHEM: "4", ECON: "3", M1M2: "3" }, csd: true },
  { grades: { CHI: "5", ENG: "5*", MATH: "5", PHY: "5", CHEM: "5*", ICT: "4" }, csd: true },
];

describe("計分明細", () => {
  it("明細加埋 bonus ＝ 總分（所有有明細嘅課程）", () => {
    let n = 0;
    for (const st of sts) for (const p of PROGRAMMES) {
      const c = checkProgramme(p, st); const b = breakdownOf(c, st.grades as never);
      if (!b) continue; n++;
      const sum = b.rows.reduce((s, r) => s + r.sub, 0) + b.bonus;
      expect(Math.abs(sum - b.total) < 0.02).toBe(true);
    }
    expect(n).toBeGreaterThan(500);
  });
  it("每行 小計＝分×加權；用咗嘅科目同 used 一致（唔計額外科）", () => {
    const st = sts[0]; const p = PROGRAMMES.find((x) => x.u === "HKU")!;
    const c = checkProgramme(p, st); const b = breakdownOf(c, st.grades as never)!;
    for (const r of b.rows) expect(Math.abs(r.sub - r.pts * r.w) < 0.01).toBe(true);
    expect(b.rows.filter((r) => !r.extra).length).toBe(c.used.length);
  });
  it("未達要求／冇分數就冇明細", () => {
    const st: Student = { grades: { CHI: "4" }, csd: true };
    const c = checkProgramme(PROGRAMMES[0], st);
    expect(breakdownOf({ ...c, score: null }, st.grades as never)).toBeNull();
  });
});
