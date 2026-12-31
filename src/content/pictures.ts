import chavarriaStoreUrl from "../images/store-chavarria.webp";
import elevenLovesStoreUrl from "../images/store-eleven.webp";
import manorsStoreUrl from "../images/store-manors.webp";
import studioNicholsonStoreUrl from "../images/store-nicholson.webp";
import learnctlPathUrl from "../images/learnctl-path.webp";
import tabrowInboxUrl from "../images/tabrow.webp";
import fourWaitingUrl from "../images/lesson-1.webp";
import oneWorkerUrl from "../images/lesson-2.webp";
import moreWorkersUrl from "../images/lesson-3.webp";
import threeAtOnceUrl from "../images/lesson-4.webp";
import queueEmptyUrl from "../images/lesson-5.webp";
import bagUrl from "../images/bag.webp";
import dressUrl from "../images/dress.webp";
import hatUrl from "../images/hat.webp";

export interface Picture {
  url: string;
  width: number;
  height: number;
}

// The sizes keep a picture's place on the page while it loads.
export const chavarriaStore: Picture = { url: chavarriaStoreUrl, width: 1600, height: 1000 };
export const elevenLovesStore: Picture = { url: elevenLovesStoreUrl, width: 1600, height: 1000 };
export const manorsStore: Picture = { url: manorsStoreUrl, width: 1600, height: 1000 };
export const studioNicholsonStore: Picture = { url: studioNicholsonStoreUrl, width: 1600, height: 1000 };
export const learnctlPath: Picture = { url: learnctlPathUrl, width: 1640, height: 1310 };
export const tabrowInbox: Picture = { url: tabrowInboxUrl, width: 2266, height: 1348 };
export const fourWaiting: Picture = { url: fourWaitingUrl, width: 1800, height: 1110 };
export const oneWorker: Picture = { url: oneWorkerUrl, width: 1800, height: 1110 };
export const moreWorkers: Picture = { url: moreWorkersUrl, width: 1800, height: 1110 };
export const threeAtOnce: Picture = { url: threeAtOnceUrl, width: 1800, height: 1110 };
export const queueEmpty: Picture = { url: queueEmptyUrl, width: 1800, height: 1110 };
export const bag: Picture = { url: bagUrl, width: 960, height: 640 };
export const dress: Picture = { url: dressUrl, width: 960, height: 1454 };
export const hat: Picture = { url: hatUrl, width: 960, height: 640 };
