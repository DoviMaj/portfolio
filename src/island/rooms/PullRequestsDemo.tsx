import { useState } from "react";
import { PULL_REQUEST_GROUPS } from "../content/demos";
import styles from "./PullRequestsDemo.module.css";

export default function PullRequestsDemo() {
  const [chosenLabel, setChosenLabel] = useState<string | null>(null);
  const chosenGroup = PULL_REQUEST_GROUPS.find(({ label }) => label === chosenLabel);
  const isFaded = (label: string) => chosenGroup !== undefined && label !== chosenLabel;

  return (
    <div className={styles.wall}>
      <div className={styles.groups}>
        {PULL_REQUEST_GROUPS.map(({ label, color }) => (
          <button
            key={label}
            aria-pressed={label === chosenLabel}
            style={{ background: isFaded(label) ? "#b79f63" : color }}
            onClick={() => setChosenLabel(label === chosenLabel ? null : label)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className={styles.squares} aria-hidden="true">
        {PULL_REQUEST_GROUPS.flatMap(({ label, count, color }) =>
          Array.from({ length: count }, (_, index) => (
            <i key={`${label} ${index}`} style={{ background: color, opacity: isFaded(label) ? 0.14 : 1 }} />
          )),
        )}
      </div>
      <p aria-live="polite">{chosenGroup?.note ?? "50 pull requests, all merged."}</p>
    </div>
  );
}
