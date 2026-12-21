import { a as RegelingConfig, b as RegelingType } from '../registry-4MoB9sWB.cjs';
export { C as COST_TYPE_CODES, c as CostTypeCode, d as CostTypeOption, e as REGELING_CODES, f as REGELING_TYPES, R as RegelingCode, g as RegelingDocumentRequirements, h as RegelingReportStructure, i as getRegelingConfigForCode, j as isRegelingCode } from '../registry-4MoB9sWB.cjs';
import '../partner-documents.cjs';

declare const slimRegeling: RegelingConfig;

declare const mitRegeling: RegelingConfig;

declare const hopRegeling: RegelingConfig;

declare function isRegelingType(value: string): value is RegelingType;

export { RegelingConfig, RegelingType, hopRegeling, isRegelingType, mitRegeling, slimRegeling };
