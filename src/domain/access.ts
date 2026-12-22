export type Edition = 'open' | 'gated';

export interface AccessRules {
  edition: Edition;
  isPro: boolean;
  freeUnitIds: readonly string[];
}

/** Items outside any unit (kana) are always open. Open editions unlock everything. */
export function unitOpen(unitId: string | null, rules: AccessRules): boolean {
  if (rules.edition === 'open' || rules.isPro || unitId === null) return true;
  return rules.freeUnitIds.includes(unitId);
}
