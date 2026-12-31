import type { Group } from "three";

export interface Building {
  group: Group;
  /** Moves the parts that are always in motion. Not called for people who prefer less motion. */
  animate?: (seconds: number) => void;
}
