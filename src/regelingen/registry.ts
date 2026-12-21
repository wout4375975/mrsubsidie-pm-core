import { mitRegeling } from "./mit";
import { slimRegeling } from "./slim";
import { hopRegeling } from "./hop";
import type { RegelingConfig } from "./types";

export const REGELING_CODES = ["SLIM", "MIT", "HOP"] as const;
export type RegelingCode = (typeof REGELING_CODES)[number];

const regelingConfigs: Record<RegelingCode, RegelingConfig> = {
  SLIM: slimRegeling,
  MIT: mitRegeling,
  HOP: hopRegeling,
};

export function isRegelingCode(value: string): value is RegelingCode {
  return REGELING_CODES.includes(value as RegelingCode);
}

export function getRegelingConfigForCode(code: RegelingCode): RegelingConfig {
  return regelingConfigs[code];
}
