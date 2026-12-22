import { useMemo } from 'react';
import { useAccess } from '../app/license';
import { BANK } from '../content';
import { FREE_READINGS } from '../content/readings';
import type { Bank } from '../domain/quiz';

export function useReadingOpen(): (id: string) => boolean {
  const access = useAccess();
  return (id) => access.edition === 'open' || access.isPro || FREE_READINGS.includes(id);
}

/** The question bank, narrowed to what this learner's edition lets them open. */
export function useBank(): Bank {
  const access = useAccess();
  const readingOpen = useReadingOpen();
  return useMemo(
    () => ({
      ...BANK,
      units: BANK.units.filter((u) => access.unitOpen(u.id)),
      readings: BANK.readings.filter((r) => readingOpen(r.id)),
    }),
    // readingOpen is derived from access, so access is the only real dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [access],
  );
}
