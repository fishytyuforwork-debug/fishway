import { describe, expect, it } from "vitest";
import { checkProgramme, LATEST_SCORE_YEAR, PROGRAMMES, type Student } from "./engine";
import { applyExtra, inUnis, sortChecks } from "./filters";

const st: Student = { grades: { CHI: "4", ENG: "4", MATH: "4", BIO: "4", CHEM: "4", ECON: "3" }, csd: true };
const all = PROGRAMMES.map((p) => checkProgramme(p, st));

describe("搜尋篩選", () => {
  it("院校多選：空＝全部，選兩間就只有兩間", () => {
    expect(inUnis("HKU", [])).toBe(true);
    const sel = all.filter((c) => inUnis(c.p.u, ["HKU", "CUHK"]));
    expect(sel.length).toBeGreaterThan(0);
    expect(sel.every((c) => c.p.u === "HKU" || c.p.u === "CUHK")).toBe(true);
  });
  it("只睇最新分數：全部係最新年度而且有 Median", () => {
    const r = applyExtra(all, { latestOnly: true, noInterview: false });
    expect(r.length > 0 && r.length < all.length).toBe(true);
    expect(r.every((c) => c.p.m != null && c.p.y === LATEST_SCORE_YEAR)).toBe(true);
  });
  it("唔要面試／作品集", () => {
    const r = applyExtra(all, { latestOnly: false, noInterview: true });
    expect(r.every((c) => !(c.p.na && c.p.na.length))).toBe(true);
    expect(r.length < all.length).toBe(true);
  });
  it("排序：離 Median 最近＝差距由細到大；冇分數嘅排最後", () => {
    const r = sortChecks(all, "gap");
    const usable = r.filter((c) => c.score != null && c.verdict !== "blocked" && c.verdict !== "nodata");
    for (let i = 1; i < usable.length; i++) expect(Math.abs(usable[i - 1].gapMedian) <= Math.abs(usable[i].gapMedian)).toBe(true);
    const firstBad = r.findIndex((c) => c.verdict === "blocked" || c.verdict === "nodata" || c.score == null);
    expect(r.slice(firstBad).every((c) => c.verdict === "blocked" || c.verdict === "nodata" || c.score == null)).toBe(true);
  });
  it("排序：分數高至低", () => {
    const r = sortChecks(all, "score").filter((c) => c.score != null && c.verdict !== "blocked" && c.verdict !== "nodata");
    for (let i = 1; i < r.length; i++) expect(r[i - 1].score! >= r[i].score!).toBe(true);
  });
  it("預設唔改次序", () => { expect(sortChecks(all, "default")).toBe(all); });
});
