import type { RegelingConfig } from "./types";

export const mitRegeling: RegelingConfig = {
  type: "mit",
  label: "MIT",
  defaultSubsidyPercentage: 35,
  calculationMethod:
    "Subsidieclaim op subsidiabele projectkosten volgens het voor dit project toegekende subsidiepercentage.",
  costTypeOptions: [
    {
      value: "staff_hours",
      label: "Loonkosten",
      description: "Interne loonkosten voor aantoonbaar uitgevoerde projectactiviteiten.",
      isSubsidizableByDefault: true,
    },
    {
      value: "materials",
      label: "Materiaalkosten",
      description: "Materialen en verbruiksgoederen die rechtstreeks voor het project worden ingezet.",
      isSubsidizableByDefault: true,
    },
    {
      value: "depreciation",
      label: "Afschrijvingskosten",
      description: "Aan het project toerekenbare afschrijvingskosten van gebruikte bedrijfsmiddelen.",
      isSubsidizableByDefault: true,
    },
    {
      value: "subcontracting",
      label: "Kosten derden",
      description: "Projectspecifieke kosten van externe deskundigen of uitvoerende derden.",
      isSubsidizableByDefault: true,
    },
    {
      value: "other",
      label: "Overige kosten",
      description: "Andere projectkosten die afzonderlijk op subsidiabiliteit worden beoordeeld.",
      isSubsidizableByDefault: false,
    },
  ],
  documentRequirements: {
    monthly: [
      "Getekende tijdregistratie",
      "Kostenoverzicht / financieel",
      "Voortgangsrapport",
    ],
    end: ["Eindrapport", "Externe kosten (bewijs)"],
  },
  reportStructure: {
    dashboardLabel: "MIT-projectadministratie",
    periodLabel: "Projectperiode",
    requiredSections: [
      "Technische voortgang",
      "Projecturen en loonkosten",
      "Materiaal-, afschrijvings- en derdenkosten",
      "Onderbouwing en bewijsstukken",
    ],
  },
};
