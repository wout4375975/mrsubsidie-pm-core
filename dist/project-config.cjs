'use strict';

var zod = require('zod');

// src/project-config.ts

// src/regelingen/mit.ts
var mitRegeling = {
  type: "mit",
  label: "MIT",
  defaultSubsidyPercentage: 35,
  calculationMethod: "Subsidieclaim op subsidiabele projectkosten volgens het voor dit project toegekende subsidiepercentage.",
  costTypeOptions: [
    {
      value: "staff_hours",
      label: "Loonkosten",
      description: "Interne loonkosten voor aantoonbaar uitgevoerde projectactiviteiten.",
      isSubsidizableByDefault: true
    },
    {
      value: "materials",
      label: "Materiaalkosten",
      description: "Materialen en verbruiksgoederen die rechtstreeks voor het project worden ingezet.",
      isSubsidizableByDefault: true
    },
    {
      value: "depreciation",
      label: "Afschrijvingskosten",
      description: "Aan het project toerekenbare afschrijvingskosten van gebruikte bedrijfsmiddelen.",
      isSubsidizableByDefault: true
    },
    {
      value: "subcontracting",
      label: "Kosten derden",
      description: "Projectspecifieke kosten van externe deskundigen of uitvoerende derden.",
      isSubsidizableByDefault: true
    },
    {
      value: "other",
      label: "Overige kosten",
      description: "Andere projectkosten die afzonderlijk op subsidiabiliteit worden beoordeeld.",
      isSubsidizableByDefault: false
    }
  ],
  documentRequirements: {
    monthly: [
      "Getekende tijdregistratie",
      "Kostenoverzicht / financieel",
      "Voortgangsrapport"
    ],
    end: ["Eindrapport", "Externe kosten (bewijs)"]
  },
  reportStructure: {
    dashboardLabel: "MIT-projectadministratie",
    periodLabel: "Projectperiode",
    requiredSections: [
      "Technische voortgang",
      "Projecturen en loonkosten",
      "Materiaal-, afschrijvings- en derdenkosten",
      "Onderbouwing en bewijsstukken"
    ]
  }
};

// src/regelingen/slim.ts
var slimRegeling = {
  type: "slim",
  label: "SLIM",
  defaultSubsidyPercentage: 60,
  calculationMethod: "Subsidieclaim op subsidiabele kosten volgens het toegekende subsidiepercentage.",
  costTypeOptions: [
    {
      value: "staff_hours",
      label: "Personeelskosten",
      description: "Interne uren die aantoonbaar aan projectactiviteiten zijn besteed.",
      isSubsidizableByDefault: true
    },
    {
      value: "equipment",
      label: "Materiaal of apparatuur",
      description: "Projectgebonden materiaal of apparatuur conform de projectbegroting.",
      isSubsidizableByDefault: true
    },
    {
      value: "materials",
      label: "Materialen",
      description: "Verbruiksgoederen en projectmaterialen.",
      isSubsidizableByDefault: true
    },
    {
      value: "subcontracting",
      label: "Inhuur derden",
      description: "Externe deskundigheid of uitvoeringskosten van derden.",
      isSubsidizableByDefault: true
    },
    {
      value: "other",
      label: "Overige kosten",
      description: "Andere projectkosten die afzonderlijk worden beoordeeld.",
      isSubsidizableByDefault: false
    }
  ],
  documentRequirements: {
    monthly: ["Getekende tijdregistratie", "Kostenoverzicht / financieel"],
    end: ["Loonstroken", "Eindrapport"]
  },
  reportStructure: {
    dashboardLabel: "SLIM-projectadministratie",
    periodLabel: "Projectperiode",
    requiredSections: [
      "Voortgang activiteiten",
      "Urenregistratie",
      "Kostenoverzicht",
      "Onderbouwing en bewijsstukken"
    ]
  }
};

// src/regelingen/hop.ts
var hopRegeling = {
  type: "hop",
  label: "HOP",
  defaultSubsidyPercentage: 100,
  calculationMethod: "Subsidieclaim op 100% van de subsidiabele kosten conform de HOP-toekenningsbeschikking.",
  costTypeOptions: [
    {
      value: "staff_hours",
      label: "Loonkosten",
      description: "Interne loonkosten voor aantoonbaar uitgevoerde projectactiviteiten.",
      isSubsidizableByDefault: true
    },
    {
      value: "subcontracting",
      label: "Kosten derden",
      description: "Projectspecifieke kosten van externe deskundigen of uitvoerende derden.",
      isSubsidizableByDefault: true
    }
  ],
  documentRequirements: {
    monthly: ["Getekende tijdregistratie", "Kostenoverzicht / financieel"],
    end: ["Loonstroken", "Eindrapport"]
  },
  reportStructure: {
    dashboardLabel: "HOP-projectadministratie",
    periodLabel: "Projectperiode",
    requiredSections: [
      "Voortgang activiteiten",
      "Urenregistratie",
      "Kostenoverzicht",
      "Onderbouwing en bewijsstukken"
    ]
  }
};

// src/regelingen/registry.ts
var regelingConfigs = {
  SLIM: slimRegeling,
  MIT: mitRegeling,
  HOP: hopRegeling
};
function getRegelingConfigForCode(code) {
  return regelingConfigs[code];
}

// src/project-config.ts
var REQUIRED_VALUE_MESSAGE = (key) => `${key} is verplicht voor deze projectdeployment.`;
var nonEmptyEnvironmentValue = (key) => zod.z.string({ error: REQUIRED_VALUE_MESSAGE(key) }).trim().min(1, REQUIRED_VALUE_MESSAGE(key));
var numberFromEnvironment = (key, options) => nonEmptyEnvironmentValue(key).transform((value) => Number(value)).pipe(
  zod.z.number().finite(`${key} moet een eindig getal zijn.`).refine(
    (value) => options.strictlyPositive ? value > options.minimum : value >= options.minimum,
    `${key} moet ${options.strictlyPositive ? "groter dan" : "minimaal"} ${options.minimum} zijn.`
  )
);
var projectEnvironmentSchema = zod.z.object({
  AIRTABLE_BASE_ID: nonEmptyEnvironmentValue("AIRTABLE_BASE_ID"),
  PROJECT_NAME: nonEmptyEnvironmentValue("PROJECT_NAME"),
  PROJECT_NUMBER: nonEmptyEnvironmentValue("PROJECT_NUMBER"),
  PROJECT_SHORT_NAME: nonEmptyEnvironmentValue("PROJECT_SHORT_NAME"),
  PROJECT_SUBTITLE: zod.z.string().trim().optional().default(""),
  PROJECT_DESCRIPTION: nonEmptyEnvironmentValue("PROJECT_DESCRIPTION"),
  PROJECT_START_DATE: nonEmptyEnvironmentValue("PROJECT_START_DATE").regex(
    /^\d{4}-\d{2}-\d{2}$/,
    "PROJECT_START_DATE moet YYYY-MM-DD zijn."
  ),
  PROJECT_END_DATE: nonEmptyEnvironmentValue("PROJECT_END_DATE").regex(
    /^\d{4}-\d{2}-\d{2}$/,
    "PROJECT_END_DATE moet YYYY-MM-DD zijn."
  ),
  PROJECT_REGELING: nonEmptyEnvironmentValue("PROJECT_REGELING").transform((value) => value.toUpperCase()).pipe(
    zod.z.enum(["SLIM", "MIT", "HOP"], {
      error: "PROJECT_REGELING moet SLIM, MIT of HOP zijn."
    })
  ),
  PROJECT_SUBSIDY_PERCENTAGE: numberFromEnvironment(
    "PROJECT_SUBSIDY_PERCENTAGE",
    { minimum: 1, strictlyPositive: false }
  ).refine(
    (value) => value <= 100,
    "PROJECT_SUBSIDY_PERCENTAGE moet maximaal 100 zijn."
  ),
  PROJECT_SUBSIDY_MAX_AMOUNT: numberFromEnvironment(
    "PROJECT_SUBSIDY_MAX_AMOUNT",
    { minimum: 0, strictlyPositive: true }
  ),
  PROJECT_TOTAL_BUDGET: numberFromEnvironment("PROJECT_TOTAL_BUDGET", {
    minimum: 0,
    strictlyPositive: true
  }),
  PROJECT_ADVANCE_AMOUNT: zod.z.string().trim().optional().transform((value) => value === void 0 || value === "" ? "0" : value).transform((value) => Number(value)).pipe(
    zod.z.number().finite("PROJECT_ADVANCE_AMOUNT moet een eindig getal zijn.").nonnegative("PROJECT_ADVANCE_AMOUNT mag niet negatief zijn.")
  ),
  PROJECT_BASE_URL: zod.z.string().trim().optional().transform((value) => value ?? "").refine(
    (value) => value === "" || URL.canParse(value),
    "PROJECT_BASE_URL moet een geldige URL zijn."
  ),
  PROJECT_LEAD_EMAIL: zod.z.string().trim().optional().default("")
});
function asIsoDayTimestamp(value) {
  return Date.parse(`${value}T00:00:00.000Z`);
}
function formatProjectPeriod(startsOn, endsOn) {
  const format = new Intl.DateTimeFormat("nl-NL", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC"
  });
  return `${format.format(/* @__PURE__ */ new Date(`${startsOn}T00:00:00.000Z`))} \u2013 ${format.format(
    /* @__PURE__ */ new Date(`${endsOn}T00:00:00.000Z`)
  )}`;
}
function normalizedOrigin(value) {
  return value ? new URL(value).origin : "";
}
function parseProjectLeadEmails(value) {
  return Array.from(
    new Set(
      value.split(",").map((email) => email.trim().toLowerCase()).filter((email) => email.length > 0)
    )
  );
}
function createProjectConfig(environment) {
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
      baseId: parsed.AIRTABLE_BASE_ID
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
      magicLinkBaseUrl: baseUrl
    },
    regeling,
    notifications: {
      projectLeadEmails: parseProjectLeadEmails(parsed.PROJECT_LEAD_EMAIL)
    }
  };
}

exports.createProjectConfig = createProjectConfig;
//# sourceMappingURL=project-config.cjs.map
//# sourceMappingURL=project-config.cjs.map