import type { RegelingConfig } from "./types";

export const slimRegeling: RegelingConfig = {
  type: "slim",
  label: "SLIM",
  defaultSubsidyPercentage: 60,
  calculationMethod:
    "Subsidieclaim op subsidiabele kosten volgens het toegekende subsidiepercentage.",
  costTypeOptions: [
    {
      value: "staff_hours",
      label: "Personeelskosten",
      description: "Interne uren die aantoonbaar aan projectactiviteiten zijn besteed.",
      isSubsidizableByDefault: true,
    },
    {
      value: "equipment",
      label: "Materiaal of apparatuur",
      description: "Projectgebonden materiaal of apparatuur conform de projectbegroting.",
      isSubsidizableByDefault: true,
    },
    {
      value: "materials",
      label: "Materialen",
      description: "Verbruiksgoederen en projectmaterialen.",
      isSubsidizableByDefault: true,
    },
    {
      value: "subcontracting",
      label: "Inhuur derden",
      description: "Externe deskundigheid of uitvoeringskosten van derden.",
      isSubsidizableByDefault: true,
    },
    {
      value: "other",
      label: "Overige kosten",
      description: "Andere projectkosten die afzonderlijk worden beoordeeld.",
      isSubsidizableByDefault: false,
    },
  ],
  documentRequirements: {
    monthly: ["Getekende tijdregistratie", "Kostenoverzicht / financieel"],
    end: ["Loonstroken", "Eindrapport"],
  },
  reportStructure: {
    dashboardLabel: "SLIM-projectadministratie",
    periodLabel: "Projectperiode",
    requiredSections: [
      "Voortgang activiteiten",
      "Urenregistratie",
      "Kostenoverzicht",
      "Onderbouwing en bewijsstukken",
    ],
  },
};
