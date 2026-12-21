import type { RegelingConfig } from "./types";

export const hopRegeling: RegelingConfig = {
  type: "hop",
  label: "HOP",
  defaultSubsidyPercentage: 100,
  calculationMethod:
    "Subsidieclaim op 100% van de subsidiabele kosten conform de HOP-toekenningsbeschikking.",
  costTypeOptions: [
    {
      value: "staff_hours",
      label: "Loonkosten",
      description: "Interne loonkosten voor aantoonbaar uitgevoerde projectactiviteiten.",
      isSubsidizableByDefault: true,
    },
    {
      value: "subcontracting",
      label: "Kosten derden",
      description: "Projectspecifieke kosten van externe deskundigen of uitvoerende derden.",
      isSubsidizableByDefault: true,
    },
  ],
  documentRequirements: {
    monthly: ["Getekende tijdregistratie", "Kostenoverzicht / financieel"],
    end: ["Loonstroken", "Eindrapport"],
  },
  reportStructure: {
    dashboardLabel: "HOP-projectadministratie",
    periodLabel: "Projectperiode",
    requiredSections: [
      "Voortgang activiteiten",
      "Urenregistratie",
      "Kostenoverzicht",
      "Onderbouwing en bewijsstukken",
    ],
  },
};
