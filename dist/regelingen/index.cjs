'use strict';

// src/regelingen/types.ts
var REGELING_TYPES = ["slim", "mit", "hop"];
var COST_TYPE_CODES = [
  "staff_hours",
  "equipment",
  "materials",
  "subcontracting",
  "depreciation",
  "other"
];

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
var REGELING_CODES = ["SLIM", "MIT", "HOP"];
var regelingConfigs = {
  SLIM: slimRegeling,
  MIT: mitRegeling,
  HOP: hopRegeling
};
function isRegelingCode(value) {
  return REGELING_CODES.includes(value);
}
function getRegelingConfigForCode(code) {
  return regelingConfigs[code];
}

// src/regelingen/index.ts
function isRegelingType(value) {
  return REGELING_TYPES.includes(value);
}

exports.COST_TYPE_CODES = COST_TYPE_CODES;
exports.REGELING_CODES = REGELING_CODES;
exports.REGELING_TYPES = REGELING_TYPES;
exports.getRegelingConfigForCode = getRegelingConfigForCode;
exports.hopRegeling = hopRegeling;
exports.isRegelingCode = isRegelingCode;
exports.isRegelingType = isRegelingType;
exports.mitRegeling = mitRegeling;
exports.slimRegeling = slimRegeling;
//# sourceMappingURL=index.cjs.map
//# sourceMappingURL=index.cjs.map