import { describe, expect, it } from "vitest";
import { checkProgramme, PROGRAMME_MAP, PROGRAMMES, type Student } from "./engine";
import { addChoice, backupsFor, needsBackup, replaceChoice } from "./backup";

const st: Student = { grades: { CHI: "4", ENG: "4", MATH: "4", BIO: "4", CHEM: "3", PHY: "3" }, csd: true };

describe("同方向後備", () => {
  const hard = PROGRAMMES.find((p) => p.m != null && p.fd?.length && needsBackup(checkProgramme(p, st)))!;
  const list = [hard.c];
  const res = backupsFor(st, hard, list);
  it("有找到後備，最多 3 個", () => { expect(res.length).toBeGreaterThan(0); expect(res.length <= 3).toBe(true); });
  it("全部同範疇、你夠 Median、唔喺清單", () => {
    for (const b of res) {
      expect(b.c.verdict).toBe("sunny");
      expect(b.shared.length).toBeGreaterThan(0);
      expect(b.c.p.fd!.some((f) => hard.fd!.includes(f))).toBe(true);
      expect(list.includes(b.c.p.c)).toBe(false);
    }
  });
  it("同一間大學最多 2 個", () => {
    const n: Record<string, number> = {};
    for (const b of res) n[b.c.p.u] = (n[b.c.p.u] ?? 0) + 1;
    expect(Object.values(n).every((x) => x <= 2)).toBe(true);
  });
  it("已經喺清單嘅唔會再推", () => {
    const again = backupsFor(st, hard, [hard.c, ...res.map((b) => b.c.p.c)]);
    for (const b of again) expect(res.some((r) => r.c.p.c === b.c.p.c)).toBe(false);
  });
  it("冇範疇資料就唔推", () => {
    expect(backupsFor(st, { ...PROGRAMME_MAP.get(hard.c)!, fd: [] }, [])).toEqual([]);
  });
  it("替換同加入", () => {
    expect(replaceChoice(["A", "B", "C"], "B", "X")).toEqual(["A", "X", "C"]);
    expect(replaceChoice(["A", "B"], "B", "A")).toEqual(["A", "B"]);
    expect(addChoice(["A"], "B")).toEqual(["A", "B"]);
    expect(addChoice(["A"], "A")).toEqual(["A"]);
    expect(addChoice(Array.from({ length: 20 }, (_, i) => `C${i}`), "Z").length).toBe(20);
  });
});
