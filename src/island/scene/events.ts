export type Direction = "left" | "right" | "up" | "down";
export type HeldKeys = Record<Direction, boolean>;

export interface SignPlacement {
  /** Where the name above a building is, in pixels from the top left. */
  nameX: number;
  nameY: number;
  nameOpacity: number;
  /** Where the building's card points to. */
  cardX: number;
  cardY: number;
  cardOpacity: number;
  isPortrait: boolean;
}

/** What the scene tells the page around it. */
export interface IslandEvents {
  /** The first picture is on the canvas. */
  onReady: () => void;
  onStop: (stop: number, isScrolling: boolean) => void;
  onEnter: (project: number) => void;
  onHiddenFound: (thing: number, foundCount: number) => void;
  /** Every frame, for each building. */
  onSignMove: (stop: number, placement: SignPlacement) => void;
  /** Every frame: the speech bubble at the empty lot. */
  onBubbleMove: (x: number, y: number, isVisible: boolean) => void;
  /** Every frame inside a building. `position` goes from 0, the first hall, to 2. */
  onHallMove: (position: number, hallWidth: number) => void;
  onHall: (hall: number) => void;
}
