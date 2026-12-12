import { describe, expect, it } from "vitest";
import GUIDES from "./guides.json";

describe("懶人包內容", () => {
  it("slug 唔重複，連結／相關篇都存在", () => {
    const slugs = GUIDES.map((g) => g.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const g of GUIDES) for (const r of g.related) expect(slugs).toContain(r);
  });
  it("每篇都有資料來源（JUPASCal 或 JUPAS）同官方連結", () => {
    for (const g of GUIDES) {
      expect(g.sources.length).toBeGreaterThan(0);
      expect(g.sources.some((s) => s.u.includes("jupascal.com") || s.u.includes("jupas.edu.hk"))).toBe(true);
      for (const s of g.sources) expect(s.u.startsWith("https://")).toBe(true);
    }
  });
  it("冇寫到好似保證取錄", () => {
    for (const g of GUIDES) expect(/保證(取錄|入)|一定(取錄|派到)/.test(JSON.stringify(g))).toBe(false);
  });
  it("頁面有估算免責字眼", async () => {
    const fs = await import("node:fs");
    const src = fs.readFileSync("client/src/pages/Guide.tsx", "utf8");
    expect(src.includes("僅供參考，並非保證")).toBe(true);
    expect(src.includes("學額、面試及其他申請人")).toBe(true);
  });
  it("標題同描述長度啱搜尋顯示", () => {
    for (const g of GUIDES) { expect(g.title.length <= 40).toBe(true); expect(g.desc.length <= 110).toBe(true); }
  });
  it("每篇都有小工具，而且工具真係存在", async () => {
    const fs = await import("node:fs");
    const src = fs.readFileSync("client/src/components/planner/GuideTools.tsx", "utf8");
    for (const g of GUIDES) {
      const t = (g as { tool?: string }).tool;
      expect(!!t).toBe(true);
      expect(src.includes(`${t}:`)).toBe(true);
    }
  });
  it("預渲染頁都有資料更新日", async () => {
    const fs = await import("node:fs");
    expect(fs.readFileSync("scripts/prerender-guides.mjs", "utf8").includes("資料更新")).toBe(true);
  });
});
