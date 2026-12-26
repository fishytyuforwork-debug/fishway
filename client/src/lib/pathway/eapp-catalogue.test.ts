import { describe, expect, it } from "vitest";
import catalogue from "@/data/eapp_programmes.json";

describe("E-APP catalogue source text", () => {
  it("preserves the end of the entry requirements for a previously truncated record", () => {
    const p = catalogue.programmes.find((entry) => entry.id === "gratia-christian-college-0");
    expect(p?.req).toContain("recognised institution");
    expect(p?.req).not.toContain("…");
  });
});
