import { isDue } from './srs';
import type { ItemKind, SrsState, StudyItem } from './types';

/** The next `count` items of a kind the learner has never reviewed, in curriculum order. */
export function pickNew(
  items: readonly StudyItem[],
  srs: Readonly<Record<string, SrsState>>,
  kind: ItemKind,
  count: number,
): StudyItem[] {
  return items.filter((i) => i.kind === kind && !srs[i.id]).slice(0, count);
}

/** Items whose review time has come, most overdue first. Unknown ids are ignored. */
export function pickDue(
  byId: ReadonlyMap<string, StudyItem>,
  srs: Readonly<Record<string, SrsState>>,
  now: number,
): StudyItem[] {
  return Object.entries(srs)
    .filter(([id, state]) => byId.has(id) && isDue(state, now))
    .sort((a, b) => a[1].due - b[1].due)
    .flatMap(([id]) => {
      const item = byId.get(id);
      return item ? [item] : [];
    });
}

/** Shuffle with an injectable random source so tests stay deterministic. */
export function shuffle<T>(list: readonly T[], random: () => number = Math.random): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const a = out[i] as T;
    out[i] = out[j] as T;
    out[j] = a;
  }
  return out;
}
