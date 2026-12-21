export * from "./types";
export {
  REGELING_CODES,
  getRegelingConfigForCode,
  isRegelingCode,
  type RegelingCode,
} from "./registry";
export { slimRegeling } from "./slim";
export { mitRegeling } from "./mit";
export { hopRegeling } from "./hop";

import { REGELING_TYPES, type RegelingType } from "./types";

export function isRegelingType(value: string): value is RegelingType {
  return REGELING_TYPES.includes(value as RegelingType);
}
