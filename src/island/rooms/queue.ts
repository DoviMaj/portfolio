export interface Job {
  id: number;
  /** From 0 to 1. */
  progress: number;
}

export interface Queue {
  waiting: number[];
  /** One entry for each worker that runs. */
  workers: (Job | null)[];
  nextId: number;
  doneCount: number;
}

export type QueueAction = "upload" | "startWorker" | "work";

export const MAX_WORKERS = 4;
export const JOBS_PER_UPLOAD = 4;
export const MAX_WAITING = 16;
const PROGRESS_PER_TICK = 0.035;

export const FIRST_QUEUE: Queue = { waiting: [1, 2, 3, 4], workers: [null], nextId: 5, doneCount: 0 };

function upload(queue: Queue): Queue {
  const count = Math.min(JOBS_PER_UPLOAD, MAX_WAITING - queue.waiting.length);
  const jobs = Array.from({ length: count }, (_, index) => queue.nextId + index);
  return { ...queue, waiting: [...queue.waiting, ...jobs], nextId: queue.nextId + count };
}

function work(queue: Queue): Queue {
  const isIdle = queue.waiting.length === 0 && queue.workers.every((job) => job === null);
  if (isIdle) return queue;
  const waiting = [...queue.waiting];
  let { doneCount } = queue;
  const workers = queue.workers.map((job): Job | null => {
    if (job && job.progress + PROGRESS_PER_TICK < 1) return { ...job, progress: job.progress + PROGRESS_PER_TICK };
    if (job) doneCount += 1;
    const id = waiting.shift();
    return id === undefined ? null : { id, progress: 0 };
  });
  return { ...queue, waiting, workers, doneCount };
}

export function queueReducer(queue: Queue, action: QueueAction): Queue {
  switch (action) {
    case "upload":
      return upload(queue);
    case "startWorker":
      return queue.workers.length < MAX_WORKERS ? { ...queue, workers: [...queue.workers, null] } : queue;
    case "work":
      return work(queue);
  }
}

/** What there is to learn from the queue as it is now. */
export function explainQueue({ waiting, workers, doneCount }: Queue) {
  const isIdle = waiting.length === 0 && workers.every((job) => job === null);
  if (isIdle) return `All ${doneCount} done. Upload more to keep them busy.`;
  if (workers.length === 1) return "One worker takes one job at a time, so the rest wait.";
  if (waiting.length === 0) return "Nothing waits now. Every job has a worker.";
  return `${workers.length} workers, so ${workers.length} jobs run at once and the queue drains faster.`;
}
