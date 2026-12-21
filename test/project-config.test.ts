import { describe, expect, it } from "vitest";
import { createProjectConfig } from "../src/project-config";

const hopEnvironment = {
  AIRTABLE_BASE_ID: "appTestBase000001",
  PROJECT_NAME: "Test HOP-project",
  PROJECT_NUMBER: "TEST-HOP-1",
  PROJECT_SHORT_NAME: "Test HOP",
  PROJECT_DESCRIPTION: "Testomschrijving.",
  PROJECT_START_DATE: "2026-01-01",
  PROJECT_END_DATE: "2026-12-31",
  PROJECT_REGELING: "hop",
  PROJECT_SUBSIDY_PERCENTAGE: "100",
  PROJECT_SUBSIDY_MAX_AMOUNT: "9000",
  PROJECT_TOTAL_BUDGET: "15000",
  PROJECT_BASE_URL: "https://hop.example.invalid/pad",
  PROJECT_LEAD_EMAIL: " A@Example.nl, a@example.nl ,b@example.nl",
};

describe("projectconfiguratie", () => {
  it("bouwt de configuratie uit de deployment-instellingen", () => {
    const config = createProjectConfig(hopEnvironment);

    expect(config.project.regeling).toBe("HOP");
    expect(config.regeling.type).toBe("hop");
    expect(config.project.subsidyPercentage).toBe(100);
    expect(config.project.advanceAmount).toBe(0);
    expect(config.project.baseUrl).toBe("https://hop.example.invalid");
    expect(config.project.periodLabel).toContain("2026");
    expect(config.notifications.projectLeadEmails).toEqual([
      "a@example.nl",
      "b@example.nl",
    ]);
  });

  it("weigert een ontbrekende verplichte waarde", () => {
    const withoutName = { ...hopEnvironment, PROJECT_NAME: undefined };
    expect(() => createProjectConfig(withoutName)).toThrow(/PROJECT_NAME/);
  });

  it("weigert een onbekende regeling en een begin na het einde", () => {
    expect(() =>
      createProjectConfig({ ...hopEnvironment, PROJECT_REGELING: "WBSO" })
    ).toThrow(/PROJECT_REGELING/);
    expect(() =>
      createProjectConfig({ ...hopEnvironment, PROJECT_START_DATE: "2027-01-01" })
    ).toThrow(/PROJECT_START_DATE/);
  });

  it("weigert een maximale subsidie boven het totaalbudget", () => {
    expect(() =>
      createProjectConfig({ ...hopEnvironment, PROJECT_SUBSIDY_MAX_AMOUNT: "20000" })
    ).toThrow(/PROJECT_SUBSIDY_MAX_AMOUNT/);
  });
});
