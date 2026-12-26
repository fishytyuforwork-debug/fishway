/**
 * 計分引擎測試：用大學「官方公布」嘅數字核對，唔係用魚路自己計出嚟嘅數。
 * 改公式、換年度資料之後行 `pnpm test`，有任何一間大學計錯都會即刻見到。
 */
import { describe, expect, it } from "vitest";
import {
  LATEST_SCORE_YEAR, PROGRAMMES, PROGRAMME_MAP, applyScenario, dataTags, best5Raw, checkProgramme, meets332A33, pathways, scoreFor,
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



describe("HKMU general entrance requirement", () => {
  const hkmu: Programme = { u: "HKMU", c: "TEST", t: "Test", f: { scale: "7", n: 5 }, y: 2026, k: "exact" };
  const student: Student = { grades: { CHI: "3", ENG: "3", MATH: "2", PHY: "2", CHEM: "2" }, csd: true };
  it("accepts 332A22 for the general check", () => expect(checkProgramme(hkmu, student).verdict).toBe("nodata"));
  it("still checks programme-specific requirements", () => expect(checkProgramme({ ...hkmu, rq: { ENG: 4 } }, student).verdict).toBe("blocked"));
  it("does not accept fewer than two level-2 electives", () => expect(checkProgramme(hkmu, { ...student, grades: { ...student.grades, CHEM: "1" } }).verdict).toBe("blocked"));
});


describe("Unverified SSSDP provider requirements", () => {
  it("does not reject a student solely using the UGC general threshold", () => {
    const p: Programme = { u: "SSSDP", pv: "SFU", c: "TEST", t: "Test", f: { scale: "7", n: 5 }, m: 20, l: 15, y: 2026, k: "exact" };
    const st: Student = { grades: { CHI: "3", ENG: "3", MATH: "2", PHY: "2", CHEM: "2" }, csd: true };
    const result = checkProgramme(p, st);
    expect(result.verdict).toBe("nodata");
    expect(result.reason).toContain("核實");
  });
});


describe("Pathway uncertainty", () => {
  it("does not close SSSDP for a student with one level-2 elective", () => {
    const st: Student = { grades: { CHI: "3", ENG: "3", MATH: "2", BIO: "2" }, csd: true };
    const route = pathways(st).find((p) => p.key === "sssdp");
    expect(route?.status).toBe("maybe");
    expect(route?.detail).toContain("332A2");
  });
  it("does not claim all sub-degree requirements are verified", () => {
    const st: Student = { grades: { CHI: "3", ENG: "3", MATH: "3", BIO: "3" }, csd: true };
    expect(pathways(st).find((p) => p.key === "subdeg")?.status).toBe("maybe");
  });
});


describe("Incomplete grade input", () => {
  it("requests missing core grades instead of declaring failure", () => {
    const p: Programme = { u: "TEST", c: "TEST", t: "Test", f: { scale: "7", n: 5 }, m: 20, l: 15, y: 2026, k: "exact" };
    const st: Student = { grades: { ENG: "4", MATH: "3", BIO: "3", CHEM: "3" }, csd: true };
    const result = checkProgramme(p, st);
    expect(result.verdict).toBe("nodata");
    expect(result.reason).toContain("未填");
  });
});


describe("Unverified SSSDP formula", () => {
  it.each(["JSSA03", "JSSU55"])("%s does not show a placeholder score or eligibility verdict", (code) => {
    const st: Student = { grades: { CHI: "4", ENG: "4", MATH: "4", BIO: "4", CHEM: "4" }, csd: true };
    const result = checkProgramme(P(code), st);
    expect(result.score).toBeNull();
    expect(result.verdict).toBe("nodata");
    expect(result.reason).toContain("未經逐項核實");
  });
});


describe("Incomplete score calculation", () => {
  it("does not present four supplied subjects as a best-five total", () => {
    const p: Programme = { u: "TEST", c: "TEST", t: "Test", f: { scale: "7", n: 5 }, m: 20, l: 15, y: 2026, k: "exact" };
    const st: Student = { grades: { CHI: "4", ENG: "4", MATH: "4", BIO: "4" }, csd: true };
    const result = checkProgramme(p, st);
    expect(result.score).toBeNull();
    expect(result.verdict).toBe("nodata");
    expect(result.reason).toContain("科目資料不足");
  });
});


describe("2027 SSSDP catalogue additions", () => {
  it.each([["JSSU75", "HKMU"], ["JSSY03", "HKSYU"]])("%s is searchable without claiming a verified score", (code, provider) => {
    const p = P(code);
    expect(p.u).toBe("SSSDP");
    expect(p.pv).toBe(provider);
    expect(p.ss).toBe(1);
    expect(p.k).toBe("est");
    expect(p.m).toBeUndefined();
  });
});


describe("JUPAS catalogue update tags", () => {
  it("flags programmes marked updated without claiming the type of change", () => {
    const tag = dataTags(P("JS1005")).find((t) => t.label === "JUPAS 資料已更新");
    expect(tag?.hint).toContain("不一定是計分");
  });
});


describe("Repeat candidate uncertainty", () => {
  it("does not present an unadjusted score as a multi-sitting calculation", () => {
    const st: Student = { grades: { CHI: "4", ENG: "4", MATH: "4", BIO: "4", CHEM: "4" }, csd: true, retake: true };
    const result = checkProgramme(P("JS4032"), st);
    expect(result.score).toBeNull();
    expect(result.verdict).toBe("nodata");
    expect(result.reason).toContain("多屆");
  });
});


describe("Citizenship status uncertainty", () => {
  it("does not treat unconfirmed citizenship status as a definite rejection", () => {
    const st: Student = { grades: { CHI: "4", ENG: "4", MATH: "4", BIO: "4", CHEM: "4" }, csd: false };
    expect(checkProgramme(P("JS4032"), st).verdict).toBe("nodata");
    expect(pathways(st).find((p) => p.key === "ugc")?.status).toBe("maybe");
  });
});


describe("Lingnan 2027 general and programme requirements", () => {
  const st: Student = { grades: { CHI: "3", ENG: "3", MATH: "2", BIO: "2", CHEM: "2" }, csd: true };
  it("does not reject 332A22 for an ordinary Lingnan programme", () => {
    expect(checkProgramme(P("JS7101"), st).verdict).not.toBe("blocked");
    expect(pathways(st).find((p) => p.key === "ugc")?.detail).toContain("332A22");
  });
  it("flags Mathematics Level 3 for Lingnan Data Science", () => {
    const result = checkProgramme(P("JS7225"), st);
    expect(result.verdict).toBe("blocked");
    expect(result.reason).toContain("數學要 3 級");
  });
});


describe("EdUHK 2027 general entry requirement", () => {
  it("checks the general requirement at 332A22 while retaining course-specific checks", () => {
    const p: Programme = { u: "EdUHK", c: "TEST", t: "Test", f: { scale: "7", n: 5 }, y: 2026, k: "exact" };
    const st: Student = { grades: { CHI: "3", ENG: "3", MATH: "2", BIO: "2", CHEM: "2" }, csd: true };
    expect(checkProgramme(p, st).verdict).toBe("nodata");
    expect(checkProgramme({ ...p, rq: { ENG: 4 } }, st).verdict).toBe("blocked");
  });
});


describe("HKU JS6298 programme-specific requirement", () => {
  it("checks English Level 4", () => {
    const st: Student = { grades: { CHI: "4", ENG: "3", MATH: "4", BIO: "4", CHEM: "4" }, csd: true };
    const result = checkProgramme(P("JS6298"), st);
    expect(result.verdict).toBe("blocked");
    expect(result.reason).toContain("英文要 4 級");
  });
});


describe("HKUST scoring slots", () => {
  it("does not calculate a partial total when a required slot cannot be filled", () => {
    const formula: Programme["f"] = { scale: "85", alts: [[{ p: ["ENG"], w: {} }, { p: ["PHY"], w: {} }, { w: {} }]] };
    expect(scoreFor(formula, { ENG: "4", MATH: "4", CHEM: "4" })).toBeNull();
    expect(scoreFor(formula, { ENG: "4", PHY: "4", MATH: "4" })?.score).toBe(12);
  });
});


describe("Capped subject weighting", () => {
  it("chooses the subject that gains most from weighting, not the largest weighted total", () => {
    const formula: Programme["f"] = { scale: "85", n: 2, w: { PHY: 2, ECON: 1.5 }, cap: 1 };
    const result = scoreFor(formula, { PHY: "4", ECON: "5" });
    expect(result?.score).toBe(13.5);
    expect(result?.detail?.parts.find((p) => p.s === "PHY")?.w).toBe(2);
    expect(result?.detail?.parts.find((p) => p.s === "ECON")?.w).toBe(1);
  });
});

describe("2027 programme requirements needing individual review", () => {
  it("does not apply an outdated Mathematics level 3 requirement to JS1202", () => {
    const p = P("JS1202");
    expect(p.rq?.MATH).toBeUndefined();
    expect(p.rq?.el?.[0].s).toEqual(["CHEM"]);
    const result = checkProgramme(p, { grades: { CHI: "4", ENG: "4", MATH: "2", CHEM: "4", BIO: "4" }, csd: true });
    expect(result.verdict).toBe("nodata");
    expect(result.reason).toContain("第二選修科");
  });
  it("does not require English level 4 for JS4725", () => {
    const p = P("JS4725");
    expect(p.rq?.ENG).toBeUndefined();
    const result = checkProgramme(p, { grades: { CHI: "4", ENG: "3", MATH: "4", BIO: "4", CHEM: "4" }, csd: true });
    expect(result.verdict).not.toBe("blocked");
  });
  it("does not apply degree requirements to the EdUHK higher diploma", () => {
    const result = checkProgramme(P("JS8507"), { grades: { CHI: "2", ENG: "2", MATH: "2", BIO: "2", CHEM: "2" }, csd: true });
    expect(result.verdict).toBe("nodata");
    expect(result.reason).toContain("高級文憑");
  });
});
