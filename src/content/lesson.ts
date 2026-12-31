import { fourWaiting, moreWorkers, oneWorker, queueEmpty, threeAtOnce, type Picture } from "./pictures";

// The words and pictures of learnctl's lesson "Queue and worker".
export const lessonSteps: { text: string; picture: Picture }[] = [
  { text: "Four videos arrive. Each becomes a job in the queue.", picture: fourWaiting },
  { text: "One worker takes one job. The other three wait.", picture: oneWorker },
  { text: "The queue is long, so you start two more workers.", picture: moreWorkers },
  { text: "Now three jobs run at once.", picture: threeAtOnce },
  { text: "Worker 1 finishes and takes the last one. The API never slowed down.", picture: queueEmpty },
];
