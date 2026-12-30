import fourWaiting from "../public/images/lesson-1.webp";
import oneWorker from "../public/images/lesson-2.webp";
import moreWorkers from "../public/images/lesson-3.webp";
import threeAtOnce from "../public/images/lesson-4.webp";
import queueEmpty from "../public/images/lesson-5.webp";

// The words and pictures of learnctl's lesson "Queue and worker".
export const lessonSteps = [
  { text: "Four videos arrive. Each becomes a job in the queue.", picture: fourWaiting },
  { text: "One worker takes one job. The other three wait.", picture: oneWorker },
  { text: "The queue is long, so you start two more workers.", picture: moreWorkers },
  { text: "Now three jobs run at once.", picture: threeAtOnce },
  { text: "Worker 1 finishes and takes the last one. The API never slowed down.", picture: queueEmpty },
];
