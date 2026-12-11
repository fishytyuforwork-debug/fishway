import { describe, expect, it } from "vitest";
import { checkProgramme, PROGRAMMES, type Student } from "./engine";
import { inTier, tierCounts } from "./tiers";

const st: Student = { grades: { CHI: "5", ENG: "5*", MATH: "5", PHY: "5", CHEM: "5", BIO: "5" }, csd: true };

describe("搜尋結果分組（tiers）", () => {
  const cs = PROGRAMMES.map((p) => checkProgramme(p, st));
  const { n, uq } = tierCounts(cs);
  it("每個課程剛好屬於一組（全部＝五組加埋）", () => {
    expect(n.sunny + n.edge + n.below + n.blocked + n.nodata).toBe(n.ALL);
    expect(n.ALL).toBe(PROGRAMMES.length);
  });
  it("inTier 同 counts 一致", () => {
    expect(cs.filter((c) => inTier(c, "sunny")).length).toBe(n.sunny);
    expect(cs.filter((c) => inTier(c, "below")).length).toBe(n.below);
  });
  it("高過 UQ 嘅課程一定夠 Median", () => {
    expect(uq <= n.sunny).toBe(true);
    expect(n.sunny).toBeGreaterThan(0);
  });
});
