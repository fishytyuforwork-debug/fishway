import { describe, expect, it } from "vitest";
import { PROGRAMMES, PROGRAMME_MAP } from "./engine";
import { officialUrl, sourceInfo } from "./source";

describe("資料來源（source）", () => {
  it("每個課程都砌到官方 JUPAS 課程頁連結", () => {
    for (const p of PROGRAMMES) expect(officialUrl(p)).toContain(`/${p.c}/`);
  });
  it("連結格式同 JUPAS 官網一樣", () => {
    expect(officialUrl(PROGRAMME_MAP.get("JS1211")!)).toBe("https://www.jupas.edu.hk/en/programme/cityuhk/JS1211/");
    expect(officialUrl({ u: "SSSDP", c: "JSSU93" })).toBe("https://www.jupas.edu.hk/en/programme/sssdp/JSSU93/");
    expect(officialUrl({ u: "HKU", c: "JS6365" })).toBe("https://www.jupas.edu.hk/en/programme/hku/JS6365/");
    expect(officialUrl({ u: "LingU", c: "JS7123" })).toBe("https://www.jupas.edu.hk/en/programme/lingnanu/JS7123/");
  });
  it("新課程、舊年分數、推算分數都寫清楚", () => {
    const fresh = PROGRAMME_MAP.get("JS6365")!;
    expect(sourceInfo(fresh).scores).toContain("未有往年收生分數");
    const old = PROGRAMMES.find((p) => p.k === "profile")!;
    expect(sourceInfo(old).scores).toContain("推算");
    expect(sourceInfo(old).estimated).toBe(true);
    const exact = PROGRAMME_MAP.get("JS1211")!;
    expect(sourceInfo(exact).scores).toContain("2026");
    expect(sourceInfo(exact).estimated).toBe(false);
  });
});
