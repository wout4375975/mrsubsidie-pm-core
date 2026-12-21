import { a as RegelingConfig, b as RegelingType } from '../registry-qvcWBm-5.js';
export { C as COST_TYPE_CODES, c as CostTypeCode, d as CostTypeOption, e as REGELING_CODES, f as REGELING_TYPES, R as RegelingCode, g as RegelingDocumentRequirements, h as RegelingReportStructure, i as getRegelingConfigForCode, j as isRegelingCode } from '../registry-qvcWBm-5.js';
import '../partner-documents.js';

declare const slimRegeling: RegelingConfig;

declare const mitRegeling: RegelingConfig;

declare const hopRegeling: RegelingConfig;

declare function isRegelingType(value: string): value is RegelingType;

export { RegelingConfig, RegelingType, hopRegeling, isRegelingType, mitRegeling, slimRegeling };
