import { describe, expect, it } from "vitest";
import { appealAdvice, bandCheck, check22222, check332, combineCert, gapVerdict, mathPick } from "./guidetools";

describe("懶人包小工具", () => {
  it("gapVerdict 同課程卡一樣嘅門檻", () => {
    expect(gapVerdict(30, 25, 28).verdict).toBe("sunny");
    expect(gapVerdict(28, 25, 28).verdict).toBe("sunny");
    expect(gapVerdict(26, 25, 28).verdict).toBe("edge");
    expect(gapVerdict(23.5, 25, 28).verdict).toBe("rainy");
    expect(gapVerdict(20, 25, 28).verdict).toBe("danger");
    expect(gapVerdict(26, 25, 28).gap).toBe(2);
    expect(gapVerdict(30, 25, 28).gap).toBe(-2);
  });
  it("Band A：A3 要夠 Median、最多一個 reach", () => {
    expect(bandCheck("edge", "edge", "sunny").notes.join("").includes("最多保留 1 個")).toBe(false);
    expect(bandCheck("rainy", "rainy", "sunny").notes.join("").includes("最多保留 1 個")).toBe(true);
    expect(bandCheck("sunny", "edge", "edge").notes.join("").includes("A3")).toBe(true);
    expect(bandCheck("edge", "sunny", "sunny").ok).toBe(true);
    expect(bandCheck("sunny", "edge", "edge").ok).toBe(false);
    expect(bandCheck("", "sunny", "sunny").notes[0]).toContain("三個志願都揀咗");
    expect(bandCheck("sunny", "sunny", "sunny").ok).toBe(true);
    expect(bandCheck("blocked", "sunny", "sunny").notes.join("").includes("未達")).toBe(true);
  });
  it("332A33", () => {
    expect(check332({ chi: "3", eng: "3", math: "2", e1: "3", e2: "3" }, true).ok).toBe(true);
    const r = check332({ chi: "2", eng: "3", math: "1", e1: "3", e2: "2" }, false);
    expect(r.ok).toBe(false); expect(r.missing.length).toBe(4);
  });
  it("22222：五科都要 Level 2", () => {
    expect(check22222(["2", "2", "2", "3", "5"])).toBe(true);
    expect(check22222(["2", "2", "1", "3", "5"])).toBe(false);
    expect(check22222(["2", "2", "2", "3"])).toBe(false);
  });
  it("Combine Cert 同 Fish 嘅例子一樣", () => {
    const first = { CHI: "4", ENG: "5", MATH: "3" } as const;
    const second = { CHI: "5", ENG: "5*", MATH: "2" } as const;
    const r = combineCert(first, second);
    expect(r.CHI).toBe("5"); expect(r.ENG).toBe("5*"); expect(r.MATH).toBe("3");
    expect(combineCert({ A: "3" }, { B: "4" })).toEqual({ A: "3", B: "4" });
  });
  it("數學 vs M1／M2 取較高", () => {
    expect(mathPick("4", "5").use).toBe("M1M2");
    expect(mathPick("5", "4").use).toBe("MATH");
    expect(mathPick("4", "4").use).toBe("MATH");
    expect(mathPick(undefined, "3").use).toBe("M1M2");
    expect(mathPick().use === null).toBe(true);
  });
  it("覆核：主觀科目建議重閱，客觀建議積分覆核；只講『低過預期』唔受理", () => {
    const a = appealAdvice({ border: true, subjective: true, shortOfCutoff: true, canAfford: true, onlyLowerThanExpected: false });
    expect(a.tone).toBe("good"); expect(a.method.startsWith("重閱答卷")).toBe(true);
    const b = appealAdvice({ border: false, subjective: false, shortOfCutoff: false, canAfford: false, onlyLowerThanExpected: true });
    expect(b.tone).toBe("low"); expect(b.method.startsWith("積分覆核")).toBe(true); expect(b.notes[0]).toContain("唔會受理");
  });
});

import { topSum } from "./guidetools";
describe("Best N 速算", () => {
  it("取最高 5 科", () => {
    const r = topSum(["5**", "5", "4", "3", "3", "2", undefined], 5);
    expect(r.sum).toBe(7 + 5 + 4 + 3 + 3);
    expect(r.used.length).toBe(5);
    expect(topSum(["4", "3"], 5).sum).toBe(7);
    expect(topSum([], 5).sum).toBe(0);
  });
});
