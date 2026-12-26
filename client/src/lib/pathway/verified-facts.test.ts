import { describe, expect, it } from "vitest";
import { PROGRAMMES } from "./engine";
import facts from "@/data/verified_programme_facts.json";

describe("2027 SSSDP sourced facts", () => {
  it("contains a dated source for each current SSSDP programme", () => {
    const entries = facts as Record<string, { name: string; requirements: string; fees: string; source: string; verified: string }>;
    const codes = PROGRAMMES.filter((p) => p.u === "SSSDP").map((p) => p.c);
    expect(Object.keys(entries).sort()).toEqual(codes.sort());
    for (const code of codes) {
      const fact = entries[code];
      expect(fact.source).toBe(`https://www.jupas.edu.hk/en/programme/sssdp/${code}/`);
      expect(fact.verified).toMatch(/^2026-12-\d{2}$/);
      expect(fact.requirements.length).toBeGreaterThan(10);
      expect(fact.fees).toContain("2027/28");
    }
  });
});
