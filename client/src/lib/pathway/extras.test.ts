import { describe, expect, it } from "vitest";
import { checkProgramme, PROGRAMMES, type Student } from "./engine";
import { aplNote, olCounted, olLevel, olNote, OL_OPTIONS } from "./extras";

const base: Student = { grades: { CHI: "4", ENG: "4", MATH: "4", BIO: "4", CHEM: "4", ECON: "3" }, csd: true };
const cityu = PROGRAMMES.filter((p) => p.u === "CityU" && p.m != null && p.f.n === 5);

describe("其他語言（Category C）", () => {
  it("換算同城大官方表一樣", () => {
    const m = Object.fromEntries(OL_OPTIONS.map((o) => [o.k, o.score]));
    expect(m["ja-N1"]).toBe(7); expect(m["ja-N2"]).toBe(5.5); expect(m["ja-N3"]).toBe(4);
    expect(m["ko-6"]).toBe(7); expect(m["ko-5"]).toBe(5.5); expect(m["ko-4"]).toBe(4); expect(m["ko-3"]).toBe(3);
    expect(olLevel("ja-N1")).toBe("5*");
    expect(olLevel("xx") === undefined).toBe(true);
  });
  it("城大：有高分其他語言就唔會低過冇", () => {
    let higher = 0;
    for (const p of cityu) {
      const a = checkProgramme(p, base).score, b = checkProgramme(p, { ...base, ol: "ja-N1" }).score;
      if (a === null || b === null) continue;
      expect(b >= a).toBe(true);
      if (b > a) higher++;
    }
    expect(higher).toBeGreaterThan(0);
  });
  it("其他大學：分數完全唔變", () => {
    for (const p of PROGRAMMES.filter((x) => x.u === "HKU" || x.u === "CUHK" || x.u === "PolyU").slice(0, 60)) {
      expect(checkProgramme(p, { ...base, ol: "ja-N1" }).score).toBe(checkProgramme(p, base).score);
    }
  });
  it("提示：城大計入，其他大學講明未計入", () => {
    expect(olCounted({ u: "CityU" }, "ja-N1")).toBe(true);
    expect(olNote({ u: "CityU" }, "ja-N1")).toBeNull();
    expect(olNote({ u: "HKU" }, "ja-N1")).toContain("未計入");
    expect(olNote({ u: "HKU" }, undefined)).toBeNull();
  });
  it("「升一級」唔會建議其他語言", () => {
    for (const p of cityu.slice(0, 40)) expect(checkProgramme(p, { ...base, ol: "ja-N1" }).upgrade?.s === "OL").toBe(false);
  });
});

describe("應用學習（ApL）", () => {
  it("只顯示規則，唔改分數", () => {
    for (const p of PROGRAMMES.slice(0, 80)) expect(checkProgramme(p, { ...base, apl: "d2" }).score).toBe(checkProgramme(p, base).score);
  });
  it("理大／科大 Distinction (II)＝4、(I)＝3", () => {
    expect(aplNote({ u: "PolyU" }, "d2")).toContain("Level 4");
    expect(aplNote({ u: "PolyU" }, "d1")).toContain("Level 3");
    expect(aplNote({ u: "HKUST" }, "d2")).toContain("4 分");
    expect(aplNote({ u: "HKUST" }, "d1")).toContain("3 分");
  });
  it("港大唔計分、冇填就冇提示", () => {
    expect(aplNote({ u: "HKU" }, "d2")).toContain("唔計入分數");
    expect(aplNote({ u: "PolyU" }, undefined)).toBeNull();
    expect(aplNote({ u: "LingU" }, "d2")).toBeNull();
  });
});
