import { describe, expect, it } from "vitest";
import {
  explainQueue,
  FIRST_QUEUE,
  JOBS_PER_UPLOAD,
  MAX_WAITING,
  MAX_WORKERS,
  queueReducer,
  type Queue,
  type QueueAction,
} from "./queue";

const repeat = (queue: Queue, action: QueueAction, times: number) => {
  let result = queue;
  for (let i = 0; i < times; i++) result = queueReducer(result, action);
  return result;
};

describe("the queue demo", () => {
  it("gives a free worker the job that waited longest", () => {
    const queue = queueReducer(FIRST_QUEUE, "work");
    expect(queue.workers).toEqual([{ id: 1, progress: 0 }]);
    expect(queue.waiting).toEqual([2, 3, 4]);
  });

  it("finishes every job and then stops changing", () => {
    const done = repeat(FIRST_QUEUE, "work", 200);
    expect(done.doneCount).toBe(JOBS_PER_UPLOAD);
    expect(queueReducer(done, "work")).toBe(done);
    expect(explainQueue(done)).toBe("All 4 done. Upload more to keep them busy.");
  });

  it("is done sooner with more workers", () => {
    const ticks = 60;
    const alone = repeat(FIRST_QUEUE, "work", ticks);
    const together = repeat(repeat(FIRST_QUEUE, "startWorker", 3), "work", ticks);
    expect(together.doneCount).toBeGreaterThan(alone.doneCount);
  });

  it("keeps to the space on the screen", () => {
    expect(repeat(FIRST_QUEUE, "startWorker", 9).workers).toHaveLength(MAX_WORKERS);
    expect(repeat(FIRST_QUEUE, "upload", 9).waiting).toHaveLength(MAX_WAITING);
  });

  it("never gives two jobs the same number", () => {
    const { waiting } = repeat(FIRST_QUEUE, "upload", 9);
    expect(new Set(waiting).size).toBe(waiting.length);
  });
});
