import { describe, expect, it } from "vitest";
import { PROGRAMME_MAP, scoreFor, type Programme, type Student } from "./engine";
import { focusSubjects, gainsPerSubject, targetPlans } from "./target";

const fake: Programme = { u: "TEST", c: "JS0000", t: "Test", f: { scale: "7", n: 5, w: { ENG: 2 } }, m: 26, l: 24, y: 2026, k: "exact" };
const st = (g: Student["grades"]): Student => ({ grades: g, csd: true });

describe("要幾多分先夠？", () => {
  it("已經夠 Median", () => {
    const r = targetPlans(fake, st({ CHI: "5", ENG: "5", MATH: "5", PHY: "4", CHEM: "4" })); // 5+10+5+4+4 = 28
    expect(r.status).toBe("met");
  });
  it("最少升級：英文加權 x2，升英文一級最抵", () => {
    // 而家 4+8+4+4+4 = 24，差 2：英文 4→5 = +2 → 26
    const r = targetPlans(fake, st({ CHI: "4", ENG: "4", MATH: "4", PHY: "4", CHEM: "4" }));
    expect(r.status).toBe("plans");
    if (r.status !== "plans") return;
    expect(r.plans[0].steps).toBe(1);
    expect(r.plans[0].ups).toEqual([{ s: "ENG", from: "4", to: "5", steps: 1 }]);
    expect(r.plans[0].score).toBe(26);
  });
  it("LQ 目標：而家已經夠", () => {
    expect(targetPlans(fake, st({ CHI: "4", ENG: "4", MATH: "4", PHY: "4", CHEM: "4" }), "l").status).toBe("met");
  });
  it("差太遠就話俾學生知", () => {
    const r = targetPlans({ ...fake, m: 60 }, st({ CHI: "3", ENG: "3", MATH: "3", PHY: "3", CHEM: "3" }));
    expect(r.status).toBe("far");
  });
  it("未有往年分數", () => expect(targetPlans({ ...fake, m: undefined }, st({ CHI: "4" })).status).toBe("nodata"));
  it("要過 332A33：英文 2 級要先升", () => {
    const r = targetPlans({ ...fake, m: 10, l: 10 }, st({ CHI: "5", ENG: "2", MATH: "5", PHY: "5", CHEM: "5" }));
    expect(r.status).toBe("plans");
    if (r.status === "plans") expect(r.plans[0].ups.map((u) => u.s)).toContain("ENG");
  });
  it("真課程：升級之後分數真係夠 Median", () => {
    const p = PROGRAMME_MAP.get("JS4252")!; // 中大 Quantitative Finance
    const g = { CHI: "4", ENG: "5", MATH: "5*", M1M2: "5", PHY: "5", ECON: "4" } as const;
    const r = targetPlans(p, st({ ...g }));
    expect(["plans", "far", "met"]).toContain(r.status);
    if (r.status === "plans") {
      const up = { ...g } as Record<string, string>;
      r.plans[0].ups.forEach((u) => (up[u.s] = u.to));
      expect(scoreFor(p.f, up as Student["grades"])!.score).toBeGreaterThan(p.m! - 0.001);
    }
  });
  it("每科升一級加幾多分", () => {
    const g = gainsPerSubject(fake, st({ CHI: "4", ENG: "4", MATH: "4", PHY: "4", CHEM: "4" }));
    expect(g[0]).toEqual({ s: "ENG", gain: 2 });
  });
});

describe("主攻邊科（focusSubjects）", () => {
  const eng: Programme = { ...fake, c: "JS0001", f: { scale: "7", n: 5, w: { ENG: 2 } }, m: 26, l: 24 };
  const mathP: Programme = { ...fake, c: "JS0002", f: { scale: "7", n: 5, w: { MATH: 2 } }, m: 26, l: 24 };
  const mathP2: Programme = { ...fake, c: "JS0003", f: { scale: "7", n: 5, w: { MATH: 2 } }, m: 26, l: 24 };
  const s = st({ CHI: "4", ENG: "4", MATH: "4", PHY: "4", CHEM: "4" }); // 每個課程 24，差 2 分夠 Median

  it("唔係淨係第一個課程：數學幫到兩個 choice，英文只幫到一個", () => {
    const r = focusSubjects(s, [eng, mathP, mathP2]);
    expect(r[0].s).toBe("MATH");
    expect(r[0].helps).toBe(2);
    expect(r[0].toSunny).toBe(2);
    expect(r.find((x) => x.s === "ENG")!.helps).toBe(1);
  });
  it("已經夠 Median 嘅課程唔計", () => {
    const strong = st({ CHI: "5", ENG: "5", MATH: "5", PHY: "5", CHEM: "5" });
    expect(focusSubjects(strong, [eng, mathP])).toEqual([]);
  });
  it("5** 嘅科升唔到", () => {
    const r = focusSubjects(st({ CHI: "4", ENG: "5**", MATH: "4", PHY: "4", CHEM: "4" }), [eng]);
    expect(r.some((x) => x.s === "ENG")).toBe(false);
  });
});
