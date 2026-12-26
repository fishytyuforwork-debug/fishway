import { describe, expect, it } from "vitest";
import catalogue from "@/data/eapp_programmes.json";

describe("E-APP catalogue source text", () => {
  it("labels HKMU nursing as a direct application and links to the nursing school", () => {
    const p = catalogue.programmes.find((entry) => entry.id === "SD23");
    expect(p?.route).toBe("direct");
    expect(p?.i).toContain("School of Nursing");
    expect(p?.u).toBe("https://admissions.hkmu.edu.hk/sd-nhs/");
  });
  it("preserves the end of the entry requirements for a previously truncated record", () => {
    const p = catalogue.programmes.find((entry) => entry.id === "gratia-christian-college-0");
    expect(p?.req).toContain("recognised institution");
    expect(p?.req).not.toContain("…");
  });
});
