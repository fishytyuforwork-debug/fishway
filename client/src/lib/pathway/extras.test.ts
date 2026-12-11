import { describe, expect, it } from "vitest";
import { checkProgramme, PROGRAMMES, type Student } from "./engine";
import { aplNote, olCounted, olLevel, olNote, olScore, OL_OPTIONS } from "./extras";

const base: Student = { grades: { CHI: "4", ENG: "4", MATH: "4", BIO: "4", CHEM: "4", ECON: "3" }, csd: true };

describe("其他語言（Category C）", () => {
  it("每間大學按自己官方表換算", () => {
    expect(olScore("CityU", "ja-N1")).toBe(7); expect(olScore("CUHK", "ja-N1")).toBe(7); expect(olScore("HKU", "ja-N1")).toBe(8.5);
    expect(olScore("HKU", "ja-N2")).toBe(7); expect(olScore("CityU", "ja-N2")).toBe(5.5);
    expect(olScore("HKU", "ko-3")).toBe(4); expect(olScore("CityU", "ko-3")).toBe(3);
    expect(olScore("HKUST", "ja-N1") === undefined).toBe(true);
    expect(olLevel("HKU", "ja-N1")).toBe("5**"); expect(olLevel("CityU", "ja-N1")).toBe("5*");
    expect(olLevel("PolyU", "ja-N1") === undefined).toBe(true);
    expect(OL_OPTIONS.length).toBe(7);
  });
  it("城大／中大／港大：有高分其他語言就唔會低過冇，而且有課程真係升咗", () => {
    for (const u of ["CityU", "CUHK", "HKU"]) {
      let higher = 0;
      for (const p of PROGRAMMES.filter((x) => x.u === u && x.m != null)) {
        const a = checkProgramme(p, base).score, b = checkProgramme(p, { ...base, ol: "ja-N1" }).score;
        if (a === null || b === null) continue;
        expect(b >= a).toBe(true);
        if (b > a) higher++;
      }
      expect(higher).toBeGreaterThan(0);
    }
  });
  it("科大／理大：分數完全唔變", () => {
    for (const p of PROGRAMMES.filter((x) => x.u === "HKUST" || x.u === "PolyU")) {
      expect(checkProgramme(p, { ...base, ol: "ja-N1" }).score).toBe(checkProgramme(p, base).score);
    }
  });
  it("港大 N1 唔低過城大 N1（8.5 vs 7）", () => {
    const hku = PROGRAMMES.filter((x) => x.u === "HKU" && x.m != null).slice(0, 40);
    // 同一個課程用 N1 vs N3，N1 一定夠高
    for (const p of hku) expect(checkProgramme(p, { ...base, ol: "ja-N1" }).score! >= checkProgramme(p, { ...base, ol: "ja-N3" }).score!).toBe(true);
  });
  it("提示：已計入大學講計入，科大／理大講明未計入", () => {
    expect(olCounted({ u: "HKU" }, "ja-N1")).toBe(true);
    expect(olNote({ u: "CUHK" }, "ja-N1") === null).toBe(true);
    expect(olNote({ u: "HKUST" }, "ja-N1")).toContain("未計入");
    expect(olNote({ u: "PolyU" }, undefined) === null).toBe(true);
  });
  it("「升一級」唔會建議其他語言", () => {
    for (const p of PROGRAMMES.filter((x) => x.u === "CityU").slice(0, 40)) expect(checkProgramme(p, { ...base, ol: "ja-N1" }).upgrade?.s === "OL").toBe(false);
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
