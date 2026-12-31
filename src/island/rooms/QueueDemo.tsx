import { useEffect, useReducer } from "react";
import { explainQueue, FIRST_QUEUE, JOBS_PER_UPLOAD, MAX_WORKERS, queueReducer } from "./queue";
import styles from "./QueueDemo.module.css";

const TICK_MS = 100;

export default function QueueDemo() {
  const [queue, dispatch] = useReducer(queueReducer, FIRST_QUEUE);
  const { waiting, workers } = queue;

  useEffect(() => {
    const timer = setInterval(() => dispatch("work"), TICK_MS);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className={styles.lesson}>
      <div className={styles.controls}>
        <button onClick={() => dispatch("upload")}>Upload {JOBS_PER_UPLOAD} videos</button>
        <button onClick={() => dispatch("startWorker")} disabled={workers.length === MAX_WORKERS}>
          {workers.length === MAX_WORKERS ? "All workers run" : "Start another worker"}
        </button>
      </div>
      <div>
        <p className={styles.label}>{waiting.length ? `Queue: ${waiting.length} waiting` : "Queue: empty"}</p>
        <ul className={styles.queue}>
          {waiting.map((id) => (
            <li key={id}>{id}</li>
          ))}
        </ul>
      </div>
      <div>
        <p className={styles.label}>Workers</p>
        <ul className={styles.workers}>
          {Array.from({ length: MAX_WORKERS }, (_, index) => (
            <Worker key={index} isRunning={index < workers.length} job={workers[index] ?? null} />
          ))}
        </ul>
      </div>
      <p className={styles.explanation} aria-live="polite">
        {explainQueue(queue)}
      </p>
    </div>
  );
}

function Worker({ isRunning, job }: { isRunning: boolean; job: { id: number; progress: number } | null }) {
  return (
    <li className={isRunning ? styles.running : ""}>
      <span className={job ? styles.job : ""}>{job?.id}</span>
      <div className={styles.track}>
        <div style={{ transform: `scaleX(${job?.progress ?? 0})` }} />
      </div>
    </li>
  );
}
