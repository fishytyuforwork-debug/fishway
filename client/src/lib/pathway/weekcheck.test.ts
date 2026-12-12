import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { activeGroup, daysToResults, WEEK_CHECKS, WEEK_GROUPS } from "./weekcheck";

describe("放榜前一星期清單", () => {
  it("id 唔重複，亦唔同 D-Day 清單撞", () => {
    const ids = WEEK_CHECKS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    const src = readFileSync("client/src/components/planner/ResultsDay.tsx", "utf8");
    for (const id of ids) expect(src.includes(`id: "${id}"`)).toBe(false);
  });
  it("每組都有項目", () => {
    for (const g of WEEK_GROUPS) expect(WEEK_CHECKS.some((c) => c.group === g.key)).toBe(true);
  });
  it("金額同日子跟 admissions", () => {
    const t = WEEK_CHECKS.map((c) => c.text).join("");
    expect(t.includes("HK$5,000")).toBe(true);
    expect(t.includes("07/14")).toBe(true);
    expect(t.includes("07/16")).toBe(true);
  });
  it("日數同組別", () => {
    const d = new Date(2027, 6, 14, 8, 30);
    expect(daysToResults(new Date(2027, 6, 7, 20, 0), d)).toBe(7);
    expect(daysToResults(new Date(2027, 6, 14, 1, 0), d)).toBe(0);
    expect(daysToResults(new Date(2027, 6, 15, 10, 0), d)).toBe(-1);
    expect(activeGroup(7)).toBe("week");
    expect(activeGroup(3)).toBe("days3");
    expect(activeGroup(1)).toBe("night");
    expect(activeGroup(0)).toBe("bag");
  });
  it("冇保證字眼", () => {
    expect(/保證(取錄|入)|一定(取錄|派到)/.test(JSON.stringify(WEEK_CHECKS))).toBe(false);
  });
});
