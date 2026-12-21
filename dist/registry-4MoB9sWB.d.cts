import { PartnerDocumentCategory } from './partner-documents.cjs';

declare const REGELING_TYPES: readonly ["slim", "mit", "hop"];
type RegelingType = (typeof REGELING_TYPES)[number];
declare const COST_TYPE_CODES: readonly ["staff_hours", "equipment", "materials", "subcontracting", "depreciation", "other"];
type CostTypeCode = (typeof COST_TYPE_CODES)[number];
type CostTypeOption = {
    value: CostTypeCode;
    label: string;
    description: string;
    isSubsidizableByDefault: boolean;
};
type RegelingDocumentRequirements = {
    monthly: readonly PartnerDocumentCategory[];
    end: readonly PartnerDocumentCategory[];
};
type RegelingReportStructure = {
    dashboardLabel: string;
    periodLabel: string;
    requiredSections: readonly string[];
};
type RegelingConfig = {
    type: RegelingType;
    label: string;
    defaultSubsidyPercentage: number;
    calculationMethod: string;
    costTypeOptions: readonly CostTypeOption[];
    documentRequirements: RegelingDocumentRequirements;
    reportStructure: RegelingReportStructure;
};

declare const REGELING_CODES: readonly ["SLIM", "MIT", "HOP"];
type RegelingCode = (typeof REGELING_CODES)[number];
declare function isRegelingCode(value: string): value is RegelingCode;
declare function getRegelingConfigForCode(code: RegelingCode): RegelingConfig;

export { COST_TYPE_CODES as C, type RegelingCode as R, type RegelingConfig as a, type RegelingType as b, type CostTypeCode as c, type CostTypeOption as d, REGELING_CODES as e, REGELING_TYPES as f, type RegelingDocumentRequirements as g, type RegelingReportStructure as h, getRegelingConfigForCode as i, isRegelingCode as j };
