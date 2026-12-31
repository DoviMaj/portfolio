import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { CONTACT_STOP, HIDDEN_THINGS, PROJECTS } from "./content/projects";
import { createHallGestures } from "./hallGestures";
import styles from "./IslandPage.module.css";
import {
  BuildBubble,
  ContactCard,
  FoundMessage,
  Header,
  Places,
  ProjectCard,
  Signs,
  Welcome,
  type FoundThing,
} from "./outside";
import { createOverlay, type Overlay } from "./overlay";
import Room from "./rooms/Room";
import type { Direction, IslandEvents } from "./scene/events";
import type { Island } from "./scene/island";
import { MOUSE_PLAN, scrollTopOf, stopAtScroll, TOUCH_PLAN } from "./scrollPlan";

const OUTSIDE = 0;
const SAME_SCROLL = 3;
const LOOK_CLOSER_MS = 420;
const MESSAGE_MS = { found: 5200, foundAll: 9000 };
const COVER = { open: "circle(0% at 60% 55%)", closed: "circle(120% at 60% 55%)" };

const KEYS: Partial<Record<string, Direction>> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
  a: "left",
  d: "right",
  w: "up",
  s: "down",
};

const prefersStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface IslandPageProps {
  /** Called where the browser can't draw 3D. */
  onUnavailable: () => void;
}

export default function IslandPage({ onUnavailable }: IslandPageProps) {
  const [isReady, setIsReady] = useState(false);
  const [isTouch, setIsTouch] = useState(false);
  const [currentStop, setCurrentStop] = useState(0);
  const [openProject, setOpenProject] = useState(OUTSIDE);
  const [hall, setHall] = useState(0);
  const [isBuilt, setIsBuilt] = useState(false);
  const [found, setFound] = useState<FoundThing | null>(null);

  const scroller = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const places = useRef<HTMLElement>(null);
  const island = useRef<Island | null>(null);
  const overlay = useRef<Overlay | null>(null);
  const isMovingInOrOut = useRef(false);
  /** Where the page was scrolled to because he walked there himself. That scroll must not move him again. */
  const followedTo = useRef<number | null>(null);

  const isInside = openProject !== OUTSIDE;
  const scrollPlan = isTouch ? TOUCH_PLAN : MOUSE_PLAN;

  // ---- Between the scene and the page ----

  const showStop = useEffectEvent<IslandEvents["onStop"]>((stop, isScrolling) => {
    setCurrentStop(stop);
    const page = scroller.current;
    if (isScrolling || !page) return;
    const top = scrollTopOf(stop, page.clientHeight, scrollPlan);
    followedTo.current = top;
    page.scrollTop = top;
  });

  /** Closes a circle over the scene, changes what is behind it, and opens it again. */
  async function behindCover(change: () => void) {
    const element = cover.current;
    if (!element || prefersStill()) {
      change();
      return;
    }
    const close = element.animate({ clipPath: [COVER.open, COVER.closed] }, { duration: 500, easing: "ease-in" });
    element.style.clipPath = COVER.closed;
    await close.finished;
    if (!island.current) return;
    change();
    // Gives the room the time to appear before the circle opens.
    await wait(90);
    element.style.clipPath = COVER.open;
    await element.animate({ clipPath: [COVER.closed, COVER.open] }, { duration: 550, easing: "ease-out" }).finished;
  }

  async function enter(projectNumber: number) {
    const project = PROJECTS[projectNumber - 1];
    if (!project || isInside || isMovingInOrOut.current || !island.current) return;
    isMovingInOrOut.current = true;
    if (!prefersStill()) {
      island.current.lookCloser(true);
      await wait(LOOK_CLOSER_MS);
    }
    await behindCover(() => {
      island.current?.enter(
        projectNumber,
        project.tools.map(({ tool }) => tool),
      );
      overlay.current?.hideSigns();
      setFound(null);
      setHall(0);
      setOpenProject(projectNumber);
    });
    isMovingInOrOut.current = false;
  }

  async function leave() {
    if (isMovingInOrOut.current || !isInside) return;
    isMovingInOrOut.current = true;
    await behindCover(() => {
      island.current?.leave();
      setOpenProject(OUTSIDE);
      scroller.current?.focus({ preventScroll: true });
    });
    isMovingInOrOut.current = false;
  }

  // ---- Starting and stopping the scene ----

  // Somebody may have scrolled before the scene was there.
  const goToScrolledStop = useEffectEvent(() => {
    if (scroller.current?.scrollTop) walkToScroll();
  });
  const enterFromScene = useEffectEvent((projectNumber: number) => void enter(projectNumber));
  const reportUnavailable = useEffectEvent(onUnavailable);

  useEffect(() => {
    const canvasElement = canvas.current;
    const stageElement = stage.current;
    if (!canvasElement || !stageElement) return undefined;
    const pageOverlay = createOverlay(stageElement);
    overlay.current = pageOverlay;
    for (const element of stageElement.querySelectorAll<HTMLElement>("[data-name]")) {
      pageOverlay.collectName(Number(element.dataset.name), element);
    }
    for (const element of stageElement.querySelectorAll<HTMLElement>("[data-card]")) {
      pageOverlay.collectCard(Number(element.dataset.card), element);
    }
    pageOverlay.collectBubble(stageElement.querySelector<HTMLElement>("[data-bubble]"));
    let isGone = false;

    async function start(element: HTMLCanvasElement) {
      // The words are on the screen before this, the heaviest part of the page, is even asked for.
      const { createIsland } = await import("./scene/island");
      if (isGone) return;
      const created = createIsland(element, {
        onStop: (stop, isScrolling) => showStop(stop, isScrolling),
        onEnter: (project) => enterFromScene(project),
        onHiddenFound: (thing, count) => setFound({ thing, count }),
        onSignMove: pageOverlay.moveSign,
        onBubbleMove: pageOverlay.moveBubble,
        onHallMove: pageOverlay.moveHalls,
        onHall: setHall,
      });
      if (!created) {
        reportUnavailable();
        return;
      }
      island.current = created;
      setIsReady(true);
      goToScrolledStop();
    }

    start(canvasElement).catch((error: unknown) => {
      console.error("The island didn't start", error);
      if (!isGone) reportUnavailable();
    });
    return () => {
      isGone = true;
      island.current?.stop();
      island.current = null;
      pageOverlay.stop();
    };
  }, []);

  useEffect(() => {
    const touch = matchMedia("(pointer: coarse)");
    const update = () => setIsTouch(touch.matches);
    update();
    touch.addEventListener("change", update);
    return () => touch.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!found) return undefined;
    const isLast = found.count === HIDDEN_THINGS.length;
    const timer = setTimeout(() => setFound(null), isLast ? MESSAGE_MS.foundAll : MESSAGE_MS.found);
    return () => clearTimeout(timer);
  }, [found]);

  // On a phone the row of places is wider than the screen: keep the current one in it.
  useEffect(() => {
    const row = places.current;
    const current = row?.children[currentStop];
    if (!row || !(current instanceof HTMLElement)) return;
    const middle = current.offsetLeft - (row.clientWidth - current.offsetWidth) / 2;
    row.scrollTo({ left: middle, behavior: prefersStill() ? "instant" : "smooth" });
  }, [currentStop, isInside]);

  // ---- Scrolling, keys and swipes ----

  function walkToScroll() {
    const page = scroller.current;
    if (page) island.current?.scrollTo(stopAtScroll(page.scrollTop, page.clientHeight, scrollPlan));
  }

  function followScroll() {
    const page = scroller.current;
    if (!page || isInside) return;
    const isOwnWalk = followedTo.current !== null && Math.abs(page.scrollTop - followedTo.current) < SAME_SCROLL;
    followedTo.current = null;
    if (!isOwnWalk) walkToScroll();
  }

  function goTo(stop: number) {
    const page = scroller.current;
    if (!page) return;
    followedTo.current = null;
    const top = scrollTopOf(stop, page.clientHeight, scrollPlan);
    // He may have left the path. Then the page is already there, and no scrolling would bring him back.
    if (Math.abs(page.scrollTop - top) < SAME_SCROLL) island.current?.scrollTo(stop);
    page.scrollTo({ top, behavior: prefersStill() ? "instant" : "smooth" });
  }

  const stayAtStop = useEffectEvent(() => {
    const page = scroller.current;
    if (page) page.scrollTop = scrollTopOf(currentStop, page.clientHeight, scrollPlan);
  });

  // Turning a phone changes the length of the page.
  useEffect(() => {
    const page = scroller.current;
    if (!page) return undefined;
    const observer = new ResizeObserver(() => stayAtStop());
    observer.observe(page);
    return () => observer.disconnect();
  }, [scrollPlan]);

  const pressKey = useEffectEvent((event: KeyboardEvent, isHeld: boolean) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (isHeld && isInside && event.key === "Escape") {
      void leave();
      return;
    }
    // With Shift or Caps Lock, "w" is "W".
    const direction = KEYS[event.key.length === 1 ? event.key.toLowerCase() : event.key];
    if (!direction || !island.current) return;
    event.preventDefault();
    island.current.hold(direction, isHeld);
  });

  const releaseKeys = useEffectEvent(() => {
    for (const direction of ["left", "right", "up", "down"] as const) island.current?.hold(direction, false);
  });

  useEffect(() => {
    const listeners = new AbortController();
    const { signal } = listeners;
    window.addEventListener("keydown", (event) => pressKey(event, true), { signal });
    window.addEventListener("keyup", (event) => pressKey(event, false), { signal });
    window.addEventListener("blur", () => releaseKeys(), { signal });
    return () => listeners.abort();
  }, []);

  const leaveByGesture = useEffectEvent(() => void leave());

  useEffect(() => {
    const page = scroller.current;
    if (!page || !isInside) return undefined;
    const gestures = createHallGestures(
      () => island.current,
      () => leaveByGesture(),
    );
    const listeners = new AbortController();
    const options = { signal: listeners.signal, passive: true };
    page.addEventListener("wheel", gestures.onWheel, options);
    page.addEventListener("touchstart", gestures.onTouchStart, options);
    page.addEventListener("touchmove", gestures.onTouchMove, options);
    return () => listeners.abort();
  }, [isInside]);

  const collectHall = useCallback((index: number, element: HTMLElement | null) => {
    overlay.current?.collectHall(index, element);
  }, []);

  function buildHouse() {
    setIsBuilt(true);
    island.current?.buildHouse();
  }

  return (
    <div
      ref={scroller}
      className={`${styles.scroller} ${isInside ? styles.inside : ""}`}
      style={{ "--page-screens": CONTACT_STOP * scrollPlan.perStop }}
      tabIndex={0}
      role="region"
      aria-label="An island you can walk around with the arrow keys, by clicking, or by scrolling"
      onScroll={followScroll}
    >
      <div ref={stage} className={styles.stage}>
        <canvas ref={canvas} className={isReady ? styles.ready : ""} aria-hidden="true" />
        <main className={styles.outside} inert={isInside}>
          <Header />
          {currentStop === 0 && <Welcome isTouch={isTouch} />}
          <Signs onVisit={(stop) => island.current?.visit(stop)} />
          {PROJECTS.map((project, index) => (
            <ProjectCard
              key={project.name}
              project={project}
              stop={index + 1}
              onEnter={() => void enter(index + 1)}
            />
          ))}
          <ContactCard isBuilt={isBuilt} />
          <BuildBubble isBuilt={isBuilt} onBuild={buildHouse} />
          <FoundMessage found={found} />
          <Places ref={places} currentStop={currentStop} onPick={goTo} />
        </main>
        <div ref={cover} className={styles.cover} aria-hidden="true" />
        {isInside && (
          <Room
            projectNumber={openProject}
            hall={hall}
            isTouch={isTouch}
            collectHall={collectHall}
            onWalkTo={(index) => island.current?.walkToHall(index)}
            onLeave={() => void leave()}
          />
        )}
      </div>
      <div className={styles.length} />
    </div>
  );
}
