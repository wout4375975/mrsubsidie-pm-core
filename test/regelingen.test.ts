import { describe, expect, it } from "vitest";
import { PARTNER_DOCUMENT_CATEGORIES } from "../src/partner-documents";
import {
  REGELING_CODES,
  getRegelingConfigForCode,
  isRegelingCode,
  isRegelingType,
} from "../src/regelingen";

describe("gedeelde regelingen", () => {
  it("kent SLIM, MIT en HOP met hun standaardpercentage", () => {
    expect([...REGELING_CODES]).toEqual(["SLIM", "MIT", "HOP"]);
    expect(getRegelingConfigForCode("SLIM").defaultSubsidyPercentage).toBe(60);
    expect(getRegelingConfigForCode("MIT").defaultSubsidyPercentage).toBe(35);
    expect(getRegelingConfigForCode("HOP").defaultSubsidyPercentage).toBe(100);
  });

  it("koppelt elke code aan de bijbehorende regelingtype", () => {
    for (const code of REGELING_CODES) {
      expect(getRegelingConfigForCode(code).type).toBe(code.toLowerCase());
    }
  });

  it("vraagt alleen bewijsstukken uit de gedeelde documentcategorieën", () => {
    for (const code of REGELING_CODES) {
      const { monthly, end } = getRegelingConfigForCode(code).documentRequirements;
      for (const category of [...monthly, ...end]) {
        expect(PARTNER_DOCUMENT_CATEGORIES).toContain(category);
      }
    }
  });

  it("valideert codes en types", () => {
    expect(isRegelingCode("HOP")).toBe(true);
    expect(isRegelingCode("hop")).toBe(false);
    expect(isRegelingType("mit")).toBe(true);
    expect(isRegelingType("WBSO")).toBe(false);
  });
});
