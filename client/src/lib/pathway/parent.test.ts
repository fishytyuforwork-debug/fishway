import { describe, expect, it } from "vitest";
import { isParentLink, parentSummary, parentUrl } from "./parent";
import { FEEDBACK, feedbackText, igUrl, waUrl } from "./feedback";
import { PROGRAMMES } from "./engine";
import { decodePlan, encodePlan, planFromText, type SharePlan } from "./share";

const codes = PROGRAMMES.filter((p) => p.m && p.l).slice(0, 4).map((p) => p.c);
const plan: SharePlan = { v: 1, n: "Chloe", g: { CHI: "4", ENG: "5", MATH: "4", ECON: "4", BAFS: "3" }, c: true, l: codes, e: [{ i: "HKCC", t: "AD", st: "offer" }, { i: "HKU SPACE", t: "AD", st: "deposit" }, { i: "X", t: "Y", st: "plan" }] };

describe("家長摘要", () => {
  it("睇到 Band A 三個同 E-APP 數目", () => {
    const s = parentSummary(plan);
    expect(s.name).toBe("Chloe");
    expect(s.bandA.length).toBe(3);
    expect(s.bandA.map((x) => x.pos)).toEqual(["A1", "A2", "A3"]);
    expect(s.eapp).toEqual({ total: 3, offers: 1, deposits: 1 });
    expect(s.best5 !== null && s.best5 > 0).toBe(true);
    expect(s.total).toBe(4);
  });
  it("未有成績、未排 choice 都唔爆", () => {
    const s = parentSummary({ v: 1, n: "", g: {}, c: false, l: [] });
    expect(s.best5 === null).toBe(true);
    expect(s.bandA.length).toBe(0);
    expect(s.notes.join("").includes("仲未排 choice")).toBe(true);
    expect(s.notes.join("").includes("E-APP")).toBe(true);
  });
  it("摘要唔寫保證字眼", () => {
    expect(/保證(取錄|入)|一定(取錄|派到)/.test(JSON.stringify(parentSummary(plan)))).toBe(false);
  });
  it("家長連結仍然讀到同一份計劃", () => {
    const url = parentUrl(`https://x.test/#plan=${encodePlan(plan)}`);
    const hash = url.slice(url.indexOf("#"));
    expect(isParentLink(hash)).toBe(true);
    expect(planFromText(hash)!.n).toBe("Chloe");
    expect(isParentLink("#plan=abc")).toBe(false);
    expect(decodePlan(encodePlan(plan))!.l.length).toBe(4);
  });
});

describe("意見回饋", () => {
  it("預填文字冇成績同名", () => {
    const t = feedbackText("data", "JUPAS", "2026-12-11");
    expect(t.includes("分數／資料唔啱")).toBe(true);
    expect(t.includes("JUPAS")).toBe(true);
    expect(t.includes("2026-12-11")).toBe(true);
    expect(t.includes("Chloe")).toBe(false);
  });
  it("有設定 WhatsApp 號碼", () => { expect(FEEDBACK.waNumber).toBe("85298835215"); });
  it("連結格式", () => {
    expect(waUrl("+852 1234 5678", "a b")).toBe("https://wa.me/85212345678?text=a%20b");
    expect(igUrl()).toBe("https://ig.me/m/fishsirenglish");
  });
});
