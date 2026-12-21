import type { PartnerDocumentCategory } from "../partner-documents";

export const REGELING_TYPES = ["slim", "mit", "hop"] as const;
export type RegelingType = (typeof REGELING_TYPES)[number];

export const COST_TYPE_CODES = [
  "staff_hours",
  "equipment",
  "materials",
  "subcontracting",
  "depreciation",
  "other",
] as const;
export type CostTypeCode = (typeof COST_TYPE_CODES)[number];

export type CostTypeOption = {
  value: CostTypeCode;
  label: string;
  description: string;
  isSubsidizableByDefault: boolean;
};

export type RegelingDocumentRequirements = {
  monthly: readonly PartnerDocumentCategory[];
  end: readonly PartnerDocumentCategory[];
};

export type RegelingReportStructure = {
  dashboardLabel: string;
  periodLabel: string;
  requiredSections: readonly string[];
};

export type RegelingConfig = {
  type: RegelingType;
  label: string;
  defaultSubsidyPercentage: number;
  calculationMethod: string;
  costTypeOptions: readonly CostTypeOption[];
  documentRequirements: RegelingDocumentRequirements;
  reportStructure: RegelingReportStructure;
};
