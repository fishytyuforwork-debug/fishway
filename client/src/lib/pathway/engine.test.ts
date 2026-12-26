/**
 * 計分引擎測試：用大學「官方公布」嘅數字核對，唔係用魚路自己計出嚟嘅數。
 * 改公式、換年度資料之後行 `pnpm test`，有任何一間大學計錯都會即刻見到。
 */
import { describe, expect, it } from "vitest";
import {
  LATEST_SCORE_YEAR, PROGRAMMES, PROGRAMME_MAP, applyScenario, dataTags, best5Raw, checkProgramme, meets332A33, scoreFor,
  type Grades, type Programme, type Student,
} from "./engine";
import { LEVELS, SUBJECT_LABEL } from "./subjects";

const P = (code: string) => {
  const p = PROGRAMME_MAP.get(code);
  if (!p) throw new Error(`冇咗課程 ${code}`);
  return p;
};
const score = (code: string, g: Grades) => scoreFor(P(code).f, g)?.score;

/** 全部 5** 嘅學生（理科、商科都有，等每個課程都揀到佢要嘅科） */
const ALL_TOP: Grades = { CHI: "5**", ENG: "5**", MATH: "5**", M1M2: "5**", PHY: "5**", CHEM: "5**", BIO: "5**", ICT: "5**", ECON: "5**" };

describe("科大：官方「Highest attainable」＝全科 5** 嘅分數", () => {
  // 來源：HKUST JUPAS Admissions Figures (2026 Intake)
  it.each([
    ["JS5300", 62.48],
    ["JS5312", 66.94],
    ["JS5101", 44.63],
    ["JS5212", 80.33],
    ["JS5240", 80.33],
  ])("%s 最高 %s 分", (code, top) => {
    expect(score(code, ALL_TOP)).toBeCloseTo(top, 2);
  });
});

describe("中大：官方公布嘅 UQ 學生成績 → 加權總分（8.5 分制）", () => {
  // 來源：CUHK Admission Grades of JUPAS Applicants (2026 Entry)
  it("JS4032 English：中 5* 英 5 數 4、選修 5/4/4 ＝ 28.75（英文 x1.5）", () => {
    expect(score("JS4032", { CHI: "5*", ENG: "5", MATH: "4", HIST: "5", GEOG: "4", ECON: "4" })).toBe(28.75);
  });
  it("JS4252 Quantitative Finance：英數 x2、M1/M2 等最好一科 x1.5 ＝ 54.75", () => {
    expect(score("JS4252", { CHI: "4", ENG: "5*", MATH: "5*", M1M2: "5**", PHY: "5*", ECON: "5*" })).toBe(54.75);
  });
});

describe("城大 2027 新計分方法（人手計）", () => {
  const ALL4: Grades = { CHI: "4", ENG: "4", MATH: "4", PHY: "4", CHEM: "4", BIO: "4" };
  it("JS1211 Best 5：英文、理科 x1.5，數學／M1M2 最好一科 x1.5 → 全科 4 級 ＝ 30", () => {
    // 6 (英) + 6 (數) + 6 + 6 + 6 (三科理科)；中文 4 分唔夠高所以唔計
    expect(score("JS1211", ALL4)).toBe(30);
  });
  it("JS1300 3 core + 2：中英數一定計，英 x1.5、數 x1.25 → 全科 4 級 ＝ 27", () => {
    // 4 (中) + 6 (英) + 5 (數) + 6 + 6 (兩科理科)
    expect(score("JS1300", ALL4)).toBe(27);
  });
  it("JS1300 冇中文就計唔到分", () => {
    expect(scoreFor(P("JS1300").f, { ENG: "5", MATH: "5", PHY: "5", CHEM: "5", BIO: "5" })).toBeNull();
  });
});

describe("判斷（較有把握／較為進取／風險較高／危險）", () => {
  const fake: Programme = { u: "TEST", c: "JS0000", t: "Test", f: { scale: "7", n: 5 }, m: 25, l: 22, y: 2026, k: "exact" };
  const st = (g: Grades): Student => ({ grades: g, csd: true });
  const g = (lv: Grades["CHI"]): Grades => ({ CHI: lv, ENG: lv, MATH: lv, PHY: lv, CHEM: lv });
  it("≥ Median → sunny", () => expect(checkProgramme(fake, st(g("5"))).verdict).toBe("sunny")); // 25
  it("LQ 至 Median → edge", () => expect(checkProgramme(fake, st({ ...g("4"), CHI: "5", ENG: "5", MATH: "5" })).verdict).toBe("edge")); // 23
  it("LQ 嘅 92% 以內 → rainy", () => expect(checkProgramme(fake, st({ ...g("4"), CHI: "5" })).verdict).toBe("rainy")); // 21 ≥ 20.24
  it("再低 → danger", () => expect(checkProgramme(fake, st(g("4"))).verdict).toBe("danger")); // 20
  it("英文 2 級（未達 332A33）→ blocked", () => {
    const r = checkProgramme(fake, st({ ...g("5"), ENG: "2" }));
    expect(r.verdict).toBe("blocked");
    expect(meets332A33(st({ ...g("5"), ENG: "2" }))).toBe(false);
  });
  it("冇往年分數 → nodata", () => expect(checkProgramme({ ...fake, m: undefined, l: undefined }, st(g("5"))).verdict).toBe("nodata"));
});

describe("Sunny／Rainy Day", () => {
  const st: Student = { grades: { CHI: "5", ENG: "4", MATH: "3" }, csd: true };
  it("冇標記冇把握：每科跌一級", () => expect(applyScenario(st, "rainy").grades).toEqual({ CHI: "4", ENG: "3", MATH: "2" }));
  it("有標記：只跌標記嘅科", () =>
    expect(applyScenario({ ...st, drops: { CHI: 2 } }, "rainy").grades).toEqual({ CHI: "3", ENG: "4", MATH: "3" }));
  it("Sunny：每科升一級，5** 唔會再升", () =>
    expect(applyScenario({ ...st, grades: { CHI: "5**", ENG: "4" } }, "sunny").grades).toEqual({ CHI: "5**", ENG: "5" }));
  it("最佳五科（7 分制）", () => expect(best5Raw({ CHI: "5**", ENG: "5*", MATH: "5", PHY: "4", CHEM: "3", BIO: "2" })).toBe(25));
});

describe("課程提示（DataTags）", () => {
  it("新課程有「2027 新課程」", () => expect(dataTags(P("JS6365")).map((t) => t.label)).toContain("2027 新課程"));
  it("舊年分數有年份提示", () => expect(dataTags(P("JS2110")).map((t) => t.label)).toContain(`2025 年分數`));
  it("計分改動有提示", () => expect(dataTags(P("JS6298")).map((t) => t.label)).toContain("計分有改動"));
  it("最新分數年份", () => expect(LATEST_SCORE_YEAR).toBe(2026));
  it("一般課程冇提示", () => expect(dataTags(P("JS4032"))).toEqual([]));
});

describe("資料檢查（programmes.json）", () => {
  const KNOWN_LQ_ABOVE_MEDIAN = new Set(["JS2370", "JS2950"]); // 浸大 2025 推算數字，等官方加權分先換
  const subjectKeys = new Set(Object.keys(SUBJECT_LABEL));

  it("課程數量合理、Code 唔重複", () => {
    expect(PROGRAMMES.length).toBeGreaterThan(400);
    expect(new Set(PROGRAMMES.map((p) => p.c)).size).toBe(PROGRAMMES.length);
  });
  it("LQ ≤ Median ≤ UQ", () => {
    const bad = PROGRAMMES.filter((p) => !KNOWN_LQ_ABOVE_MEDIAN.has(p.c) &&
      ((p.m != null && p.l != null && p.l > p.m) || (p.q != null && p.m != null && p.q < p.m)));
    expect(bad.map((p) => p.c)).toEqual([]);
  });
  it("Median 唔會高過全科 5** 嘅分數", () => {
    const bad = PROGRAMMES.filter((p) => {
      if (p.m == null) return false;
      const top = scoreFor(p.f, { ...ALL_TOP, BAFS: "5**", GEOG: "5**", HIST: "5**", CHIST: "5**", CLIT: "5**", ELIT: "5**", VA: "5**", MUS: "5**", PE: "5**", DAT: "5**" })?.score;
      return top == null || p.m > top + 0.01;
    });
    expect(bad.map((p) => `${p.c} ${p.m}`)).toEqual([]);
  });
  it("分數年份係 2024–2026", () => {
    expect(PROGRAMMES.filter((p) => p.y < 2024 || p.y > 2026).map((p) => p.c)).toEqual([]);
  });
  it("公式入面嘅科目全部認得", () => {
    const bad: string[] = [];
    for (const p of PROGRAMMES) {
      const keys = [
        ...Object.keys(p.f.w ?? {}),
        ...(p.f.must ?? []).flatMap((m) => (Array.isArray(m) ? m : m.s)),
        ...(p.f.g ?? []).flatMap((g) => g[0]),
        ...(p.f.alts ?? []).flat().flatMap((s) => [...(s.p ?? []), ...Object.keys(s.w)]),
      ];
      keys.filter((k) => !subjectKeys.has(k)).forEach((k) => bad.push(`${p.c}:${k}`));
    }
    expect(bad).toEqual([]);
  });
  it("等級表由高到低", () => expect(LEVELS[0]).toBe("5**"));
});


describe("Scoring safeguards", () => {
  it("does not score an unfillable required slot as zero", () => {
    const f: Programme["f"] = { scale: "85", alts: [[{ p: ["ENG"], w: {} }, { p: ["PHY"], w: {} }, { w: {} }]] };
    expect(scoreFor(f, { ENG: "4", MATH: "4", CHEM: "4" })).toBeNull();
    expect(scoreFor(f, { ENG: "4", PHY: "4", MATH: "4" })?.score).toBe(12);
  });
  it("assigns capped weighting to the greatest incremental gain", () => {
    const f: Programme["f"] = { scale: "85", n: 2, w: { PHY: 2, ECON: 1.5 }, cap: 1 };
    const r = scoreFor(f, { PHY: "4", ECON: "5" });
    expect(r?.score).toBe(13.5);
    expect(r?.detail?.parts.find((p) => p.s === "PHY")?.w).toBe(2);
  });
});

describe("SSSDP scoring safety", () => {
  it.each(["JSSA03", "JSSU55"])("%s withholds unverified scores and eligibility", (code) => {
    const st: Student = { grades: { CHI: "4", ENG: "4", MATH: "4", BIO: "4", CHEM: "4" }, csd: true };
    const result = checkProgramme(P(code), st);
    expect(result.score).toBeNull();
    expect(result.verdict).toBe("nodata");
    expect(result.reason).toContain("未經逐項核實");
  });
});
