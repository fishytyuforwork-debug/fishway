import { describe, expect, it } from "vitest";
import { PROGRAMMES, type Student } from "./engine";
import { compareData, compareHtml, compareText } from "./comparedata";

const st: Student = { grades: { CHI: "4", ENG: "4", MATH: "4", BIO: "4", CHEM: "4", ECON: "3" }, csd: true };
const codes = PROGRAMMES.filter((p) => p.m != null).slice(0, 6).map((p) => p.c);

describe("比較匯出", () => {
  const d = compareData(st, codes);
  it("6 個課程、每行 6 格", () => {
    expect(d.heads.length).toBe(6);
    for (const [, v] of d.rows) expect(v.length).toBe(6);
  });
  it("不存在嘅 code 會略過", () => { expect(compareData(st, [codes[0], "JS0000"]).heads.length).toBe(1); });
  it("文字版有每個課程、有免責", () => {
    const t = compareText(d);
    for (const h of d.heads) expect(t.includes(h.code)).toBe(true);
    expect(t.includes("唔代表取錄機會")).toBe(true);
  });
  it("HTML 版有 escape，冇亂碼", () => {
    const h = compareHtml({ heads: [{ code: "X", title: "<b>&", uni: "U" }], rows: [["行", ["<i>"]]] });
    expect(h.includes("&lt;b&gt;&amp;")).toBe(true);
    expect(h.includes("<i>")).toBe(false);
  });
});
