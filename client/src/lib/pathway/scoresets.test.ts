import { describe, expect, it } from "vitest";
import { addSet, dataOf, MAX_SETS, removeSet, renameSet, sameScores, updateSet, type ScoreData, type ScoreSet } from "./scoresets";

const a: ScoreData = { grades: { CHI: "4", ENG: "5", MATH: "4" }, csd: true, drops: { ENG: 1 }, source: "mock" };
const b: ScoreData = { grades: { CHI: "3", ENG: "4", MATH: "3" }, csd: true, drops: {}, source: "school", ol: "ja-N2", apl: "d1" };

describe("多組成績", () => {
  it("儲存係深拷貝，之後改原本唔影響", () => {
    const s = addSet([], a, "Mock 1", "1");
    a.grades.CHI = "5";
    expect(s[0].grades.CHI).toBe("4");
    a.grades.CHI = "4";
  });
  it("名重複會加 (2)，空名有預設名", () => {
    let s = addSet([], a, "Mock", "1"); s = addSet(s, b, "Mock", "2"); s = addSet(s, b, "  ", "3");
    expect(s.map((x) => x.name)).toEqual(["Mock", "Mock (2)", "組合 3"]);
  });
  it("最多 6 組", () => {
    let s: ScoreSet[] = []; for (let i = 0; i < 9; i++) s = addSet(s, a, `S${i}`, String(i));
    expect(s.length).toBe(MAX_SETS);
  });
  it("更新只改成績，唔改名／id", () => {
    const s = updateSet(addSet([], a, "X", "1"), "1", b);
    expect(s[0].name).toBe("X"); expect(s[0].id).toBe("1"); expect(s[0].grades.ENG).toBe("4"); expect(s[0].ol).toBe("ja-N2");
  });
  it("改名唔可以重複或者空白", () => {
    let s = addSet(addSet([], a, "A", "1"), b, "B", "2");
    expect(renameSet(s, "2", "A")).toBe(s); expect(renameSet(s, "2", " ")).toBe(s);
    s = renameSet(s, "2", "放榜預測"); expect(s[1].name).toBe("放榜預測");
  });
  it("刪除", () => { expect(removeSet(addSet([], a, "A", "1"), "1")).toEqual([]); });
  it("比較：一樣／唔一樣（忽略 key 次序同 id／名）", () => {
    const s = addSet([], a, "A", "1")[0];
    expect(sameScores(a, s)).toBe(true);
    expect(sameScores({ ...a, grades: { MATH: "4", ENG: "5", CHI: "4" } }, s)).toBe(true);
    expect(sameScores(b, s)).toBe(false);
    expect(Object.keys(dataOf(s)).includes("id")).toBe(false);
  });
});
