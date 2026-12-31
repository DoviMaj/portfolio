import { glowing, matte } from "./shapes";

// What several buildings are made of.
export const lampLight = glowing("#ffd36b", 1.3);
export const wood = matte("#8a5a3b");
export const stone = matte("#cfc7bd");
export const dark = matte("#2b2438");
export const trim = matte("#fff3dc");
export const gold = matte("#ffc44d", { roughness: 0.4 });
export const brass = matte("#d9a94a", { roughness: 0.25, metalness: 0.65 });
export const steel = matte("#8b97a8", { roughness: 0.4, metalness: 0.4 });
export const glass = matte("#bfe6f5", { roughness: 0.2 });
export const cream = matte("#fff6df");
export const red = matte("#f2604a");
export const white = matte("#fff");
