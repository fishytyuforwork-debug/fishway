import { describe, expect, it } from "vitest";
import { checkProgramme, PROGRAMMES, type Student } from "./engine";
import { aplNote, olCounted, olNote } from "./extras";

const base: Student = { grades: { CHI: "4", ENG: "4", MATH: "4", BIO: "4", CHEM: "4", ECON: "3" }, csd: true };

describe("其他語言（Category C）", () => {
  it("不將其他語言計入分數，並提示需要核實", () => {
    const p = PROGRAMMES.find((x) => x.u === "CityU" && x.m != null)!;
    const result = checkProgramme(p, { ...base, ol: "ja-N1" });
    expect(result.score).toBe(checkProgramme(p, base).score);
    expect(result.verdict).toBe("nodata");
    expect(olCounted(p, "ja-N1")).toBe(false);
    expect(olNote(p, "ja-N1")).toContain("未計入");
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
