import type { SignPlacement } from "./scene/events";

const NEARLY_HIDDEN = 0.02;
const CARD_GAP = 26;
const PAGE_MARGIN = 44;
const HEADER_HEIGHT = 84;
const NAVIGATION_HEIGHT = 96;
/** A phone held sideways. The same height as in the styles. */
const LOW_SCREEN = { height: 540, header: 50, navigation: 66 };
const BUBBLE = { halfWidth: 130, height: 210, gap: 14 };
const HALL_OUT_OF_SIGHT = 0.97;

/** A name fades out before it gets behind the links at the top. */
const NAME = { height: 44, lowestLink: 66, lowestLinkOnLowScreen: 50, fadeOver: 14 };

type Elements = Map<number, HTMLElement>;

/**
 * Keeps the page's names, cards and panels at their place in the scene. This runs every frame, so it writes to the
 * elements directly instead of through React.
 */
export function createOverlay(root: HTMLElement) {
  const names: Elements = new Map();
  const cards: Elements = new Map();
  const halls: Elements = new Map();
  let bubble: HTMLElement | null = null;

  // Asking an element for its size every frame would make the browser lay out the page every frame.
  const sizes = new Map<Element, { width: number; height: number }>();
  const sizeObserver = new ResizeObserver((entries) => {
    for (const { target } of entries) {
      if (target instanceof HTMLElement) {
        sizes.set(target, { width: target.offsetWidth, height: target.offsetHeight });
      }
    }
  });
  sizeObserver.observe(root);

  const collect = (elements: Elements, index: number, element: HTMLElement | null) => {
    const previous = elements.get(index);
    if (previous) sizeObserver.unobserve(previous);
    elements.delete(index);
    if (!element) return;
    elements.set(index, element);
    sizeObserver.observe(element);
  };

  function fade(element: HTMLElement, opacity: number) {
    element.style.visibility = opacity > NEARLY_HIDDEN ? "visible" : "hidden";
    element.style.opacity = opacity.toFixed(3);
  }

  /** 0 for something behind the links at the top, 1 for something clear of them. */
  function shareBelowLinks(top: number) {
    const isLow = (sizes.get(root)?.height ?? Infinity) <= LOW_SCREEN.height;
    const lowestLink = isLow ? NAME.lowestLinkOnLowScreen : NAME.lowestLink;
    return Math.max(0, Math.min(1, (top - lowestLink) / NAME.fadeOver));
  }

  function moveCard(card: HTMLElement, { cardX, cardY, cardOpacity, isPortrait }: SignPlacement) {
    fade(card, cardOpacity);
    // On a tall screen the styles put the card at the bottom.
    if (isPortrait) {
      card.style.transform = "";
      return;
    }
    const size = sizes.get(card);
    const screen = sizes.get(root);
    if (!size || !screen) return;
    const isLow = screen.height <= LOW_SCREEN.height;
    const highest = isLow ? LOW_SCREEN.header : HEADER_HEIGHT;
    const lowest = screen.height - size.height - (isLow ? LOW_SCREEN.navigation : NAVIGATION_HEIGHT);
    const x = Math.max(PAGE_MARGIN, cardX - size.width - CARD_GAP);
    const y = Math.max(highest, Math.min(lowest, cardY - size.height / 2));
    card.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  }

  return {
    collectName: (stop: number, element: HTMLElement | null) => collect(names, stop, element),
    collectCard: (stop: number, element: HTMLElement | null) => collect(cards, stop, element),
    collectHall: (hall: number, element: HTMLElement | null) => collect(halls, hall, element),
    collectBubble: (element: HTMLElement | null) => {
      bubble = element;
    },

    moveSign(stop: number, placement: SignPlacement) {
      const name = names.get(stop);
      if (name) {
        fade(name, placement.nameOpacity * shareBelowLinks(placement.nameY - NAME.height));
        name.style.transform = `translate(${placement.nameX.toFixed(1)}px, ${placement.nameY.toFixed(1)}px)`;
      }
      const card = cards.get(stop);
      if (card) moveCard(card, placement);
    },

    moveBubble(x: number, y: number, isVisible: boolean) {
      const screen = sizes.get(root);
      if (!bubble || !screen) return;
      const inside = Math.max(BUBBLE.halfWidth, Math.min(screen.width - BUBBLE.halfWidth, x));
      const top = Math.max(BUBBLE.height, y) - BUBBLE.gap;
      bubble.style.transform = `translate(${inside.toFixed(1)}px, ${top.toFixed(1)}px)`;
      bubble.style.visibility = isVisible ? "visible" : "hidden";
    },

    moveHalls(position: number, hallWidth: number) {
      halls.forEach((hall, index) => {
        const way = index - position;
        hall.style.transform = `translateX(${(way * hallWidth).toFixed(1)}px)`;
        hall.style.visibility = Math.abs(way) > HALL_OUT_OF_SIGHT ? "hidden" : "visible";
      });
    },

    hideSigns() {
      for (const element of [...names.values(), ...cards.values()]) element.style.visibility = "hidden";
      if (bubble) bubble.style.visibility = "hidden";
    },

    stop: () => sizeObserver.disconnect(),
  };
}

export type Overlay = ReturnType<typeof createOverlay>;
