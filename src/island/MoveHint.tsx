import styles from "./MoveHint.module.css";

// Shows how to get around, until the visitor does it. The welcome text says the same in words.

export function SwipeHint() {
  return (
    <div className={styles.swipe} aria-hidden="true">
      <span className={styles.trail} />
      <svg className={styles.hand} width="80" height="90" viewBox="0 0 78 88">
        <path d="M24 46V12a7 7 0 0 1 14 0V34a6.5 6.5 0 0 1 13 0V37a6 6 0 0 1 12 0V41a5 5 0 0 1 10 0V60C73 76 64 85 50 85H43C34 85 28 81 23 74L8 55C4 49 12 43 17 48L24 55Z" />
        <path d="M38 34V48M51 37V48M63 41V49" />
      </svg>
    </div>
  );
}

export function WheelHint() {
  return (
    <div className={styles.wheel} aria-hidden="true">
      <svg width="34" height="54" viewBox="0 0 34 54">
        <rect x="2" y="2" width="30" height="50" rx="15" />
        <path className={styles.turning} d="M17 13V20" />
      </svg>
      Scroll to walk
      <svg className={styles.arrow} width="20" height="24" viewBox="0 0 20 24">
        <path d="M10 2V21M3 14L10 21L17 14" />
      </svg>
    </div>
  );
}
