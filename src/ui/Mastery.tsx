import { MASTERY_LABELS } from "../domain/mastery";
import type { Mastery, MasteryCounts } from "../domain/mastery";

const LEVELS_HIGH_FIRST: readonly Mastery[] = [3, 2, 1];

/** A stacked bar: solid, familiar and learning, with the untouched remainder left empty. */
export function MasteryBar({
  counts,
  label,
}: {
  counts: MasteryCounts;
  label: string;
}) {
  const text = LEVELS_HIGH_FIRST.map(
    (m) => `${counts.by[m]} ${MASTERY_LABELS[m].toLowerCase()}`,
  );
  return (
    <span
      className="mbar"
      role="img"
      aria-label={`${label}: ${text.join(", ")}, of ${counts.total}`}
    >
      {LEVELS_HIGH_FIRST.map((m) => (
        <span
          key={m}
          className={`m${m}`}
          style={{
            width: `${counts.total ? (counts.by[m] / counts.total) * 100 : 0}%`,
          }}
        />
      ))}
    </span>
  );
}
