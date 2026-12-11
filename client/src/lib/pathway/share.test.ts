import { describe, expect, it } from "vitest";
import { decodePlan, encodePlan, type SharePlan } from "./share";

describe("分享連結", () => {
  const base: SharePlan = { v: 1, n: "Chloe", g: { CHI: "4", ENG: "5" }, c: true, l: ["JS1211"], ol: "ja-N2", ap: "d1" };
  it("其他語言同應用學習 round-trip", () => {
    const p = decodePlan(encodePlan(base))!;
    expect(p.ol).toBe("ja-N2"); expect(p.ap).toBe("d1"); expect(p.n).toBe("Chloe"); expect(p.l).toEqual(["JS1211"]);
  });
  it("舊連結（冇 ol／ap）照開", () => {
    const old: SharePlan = { v: 1, n: "A", g: { CHI: "3" }, c: false, l: [] };
    const p = decodePlan(encodePlan(old))!;
    expect(p.ol === undefined && p.ap === undefined).toBe(true);
  });
});
