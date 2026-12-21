import { z } from "zod";
import { getRegelingConfigForCode, type RegelingCode } from "./regelingen/registry";
import type { RegelingConfig } from "./regelingen/types";

/** Environment variables as provided by the deployment (for example process.env). */
export type ProjectEnvironment = Readonly<Record<string, string | undefined>>;

const REQUIRED_VALUE_MESSAGE = (key: string) =>
  `${key} is verplicht voor deze projectdeployment.`;

const nonEmptyEnvironmentValue = (key: string) =>
  z
    .string({ error: REQUIRED_VALUE_MESSAGE(key) })
    .trim()
    .min(1, REQUIRED_VALUE_MESSAGE(key));

const numberFromEnvironment = (
  key: string,
  options: { minimum: number; strictlyPositive?: boolean }
) =>
  nonEmptyEnvironmentValue(key)
    .transform(value => Number(value))
    .pipe(
      z
        .number()
        .finite(`${key} moet een eindig getal zijn.`)
        .refine(
          value =>
            options.strictlyPositive ? value > options.minimum : value >= options.minimum,
          `${key} moet ${
            options.strictlyPositive ? "groter dan" : "minimaal"
          } ${options.minimum} zijn.`
        )
    );

const projectEnvironmentSchema = z.object({
  AIRTABLE_BASE_ID: nonEmptyEnvironmentValue("AIRTABLE_BASE_ID"),
  PROJECT_NAME: nonEmptyEnvironmentValue("PROJECT_NAME"),
  PROJECT_NUMBER: nonEmptyEnvironmentValue("PROJECT_NUMBER"),
  PROJECT_SHORT_NAME: nonEmptyEnvironmentValue("PROJECT_SHORT_NAME"),
  PROJECT_SUBTITLE: z.string().trim().optional().default(""),
  PROJECT_DESCRIPTION: nonEmptyEnvironmentValue("PROJECT_DESCRIPTION"),
  PROJECT_START_DATE: nonEmptyEnvironmentValue("PROJECT_START_DATE").regex(
    /^\d{4}-\d{2}-\d{2}$/,
    "PROJECT_START_DATE moet YYYY-MM-DD zijn."
  ),
  PROJECT_END_DATE: nonEmptyEnvironmentValue("PROJECT_END_DATE").regex(
    /^\d{4}-\d{2}-\d{2}$/,
    "PROJECT_END_DATE moet YYYY-MM-DD zijn."
  ),
  PROJECT_REGELING: nonEmptyEnvironmentValue("PROJECT_REGELING")
    .transform(value => value.toUpperCase())
    .pipe(
      z.enum(["SLIM", "MIT", "HOP"], {
        error: "PROJECT_REGELING moet SLIM, MIT of HOP zijn.",
      })
    ),
  PROJECT_SUBSIDY_PERCENTAGE: numberFromEnvironment(
    "PROJECT_SUBSIDY_PERCENTAGE",
    { minimum: 1, strictlyPositive: false }
  ).refine(
    value => value <= 100,
    "PROJECT_SUBSIDY_PERCENTAGE moet maximaal 100 zijn."
  ),
  PROJECT_SUBSIDY_MAX_AMOUNT: numberFromEnvironment(
    "PROJECT_SUBSIDY_MAX_AMOUNT",
    { minimum: 0, strictlyPositive: true }
  ),
  PROJECT_TOTAL_BUDGET: numberFromEnvironment("PROJECT_TOTAL_BUDGET", {
    minimum: 0,
    strictlyPositive: true,
  }),
  PROJECT_ADVANCE_AMOUNT: z
    .string()
    .trim()
    .optional()
    .transform(value => (value === undefined || value === "" ? "0" : value))
    .transform(value => Number(value))
    .pipe(
      z
        .number()
        .finite("PROJECT_ADVANCE_AMOUNT moet een eindig getal zijn.")
        .nonnegative("PROJECT_ADVANCE_AMOUNT mag niet negatief zijn.")
    ),
  PROJECT_BASE_URL: z
    .string()
    .trim()
    .optional()
    .transform(value => value ?? "")
    .refine(
      value => value === "" || URL.canParse(value),
      "PROJECT_BASE_URL moet een geldige URL zijn."
    ),
  PROJECT_LEAD_EMAIL: z.string().trim().optional().default(""),
});

export type ProjectConfig = {
  airtable: {
    baseId: string;
  };
  project: {
    name: string;
    number: string;
    shortName: string;
    subtitle: string;
    description: string;
    startsOn: string;
    endsOn: string;
    periodLabel: string;
    regeling: RegelingCode;
    subsidyRate: number;
    subsidyAmount: number;
    totalApprovedCosts: number;
    advanceAmount: number;
    baseUrl: string;
    /** Tijdelijke compatibiliteitsaliassen voor bestaande rapport- en dashboardcontracten. */
    subsidyPercentage: number;
    totalBudget: number;
    magicLinkBaseUrl: string;
  };
  regeling: RegelingConfig;
  notifications: {
    projectLeadEmails: readonly string[];
  };
};

function asIsoDayTimestamp(value: string) {
  return Date.parse(`${value}T00:00:00.000Z`);
}

function formatProjectPeriod(startsOn: string, endsOn: string) {
  const format = new Intl.DateTimeFormat("nl-NL", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

  return `${format.format(new Date(`${startsOn}T00:00:00.000Z`))} – ${format.format(
    new Date(`${endsOn}T00:00:00.000Z`)
  )}`;
}

function normalizedOrigin(value: string) {
  return value ? new URL(value).origin : "";
}

function parseProjectLeadEmails(value: string) {
  return Array.from(
    new Set(
      value
        .split(",")
        .map(email => email.trim().toLowerCase())
        .filter(email => email.length > 0)
    )
  );
}

/**
 * Validates a deployment's PROJECT_* and AIRTABLE_BASE_ID settings and builds
 * the project configuration. Pure: the caller passes the environment and
 * decides about caching.
 */
export function createProjectConfig(environment: ProjectEnvironment): ProjectConfig {
  const parsed = projectEnvironmentSchema.parse(environment);
  const regeling = getRegelingConfigForCode(parsed.PROJECT_REGELING);
  const startTimestamp = asIsoDayTimestamp(parsed.PROJECT_START_DATE);
  const endTimestamp = asIsoDayTimestamp(parsed.PROJECT_END_DATE);

  if (!Number.isFinite(startTimestamp) || !Number.isFinite(endTimestamp)) {
    throw new Error("De projectdatums bevatten geen geldige kalenderdagen.");
  }
  if (startTimestamp > endTimestamp) {
    throw new Error("PROJECT_START_DATE mag niet na PROJECT_END_DATE liggen.");
  }
  if (parsed.PROJECT_SUBSIDY_MAX_AMOUNT > parsed.PROJECT_TOTAL_BUDGET) {
    throw new Error(
      "PROJECT_SUBSIDY_MAX_AMOUNT mag niet hoger zijn dan PROJECT_TOTAL_BUDGET."
    );
  }

  const baseUrl = normalizedOrigin(parsed.PROJECT_BASE_URL);

  return {
    airtable: {
      baseId: parsed.AIRTABLE_BASE_ID,
    },
    project: {
      name: parsed.PROJECT_NAME,
      number: parsed.PROJECT_NUMBER,
      shortName: parsed.PROJECT_SHORT_NAME,
      subtitle: parsed.PROJECT_SUBTITLE,
      description: parsed.PROJECT_DESCRIPTION,
      startsOn: parsed.PROJECT_START_DATE,
      endsOn: parsed.PROJECT_END_DATE,
      periodLabel: formatProjectPeriod(
        parsed.PROJECT_START_DATE,
        parsed.PROJECT_END_DATE
      ),
      regeling: parsed.PROJECT_REGELING,
      subsidyRate: parsed.PROJECT_SUBSIDY_PERCENTAGE,
      subsidyAmount: parsed.PROJECT_SUBSIDY_MAX_AMOUNT,
      totalApprovedCosts: parsed.PROJECT_TOTAL_BUDGET,
      advanceAmount: parsed.PROJECT_ADVANCE_AMOUNT,
      baseUrl,
      subsidyPercentage: parsed.PROJECT_SUBSIDY_PERCENTAGE,
      totalBudget: parsed.PROJECT_TOTAL_BUDGET,
      magicLinkBaseUrl: baseUrl,
    },
    regeling,
    notifications: {
      projectLeadEmails: parseProjectLeadEmails(parsed.PROJECT_LEAD_EMAIL),
    },
  };
}
