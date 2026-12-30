import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { manorsStore } from "../content/storefront";
import cartPicture from "../public/images/checkout-cart.webp";
import formPicture from "../public/images/checkout-form.webp";
import cardStyles from "../styles/Card.module.css";
import useAppear from "./useAppear";
import styles from "../styles/CheckoutReplay.module.css";

// `now` was timed on the live store on 30 December 2026, from the click to the visible form.
const now = { waitMs: 1070, result: "1.07 s", label: "now, on the live Manors store" };
const before = { waitMs: 7000, result: "~7 s", label: "before, in my benchmark" };

export default function CheckoutReplay() {
  const [run, setRun] = useState(now);
  const [elapsedMs, setElapsedMs] = useState(now.waitMs);
  const frame = useRef(null);
  const screen = useAppear(() => play(now));
  const isCheckoutOpen = elapsedMs >= run.waitMs;

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function play(nextRun) {
    cancelAnimationFrame(frame.current);
    const startedAt = performance.now();
    const tick = () => {
      const elapsed = performance.now() - startedAt;
      setElapsedMs(elapsed);
      if (elapsed < nextRun.waitMs) frame.current = requestAnimationFrame(tick);
    };
    setRun(nextRun);
    tick();
  }

  return (
    <div className={styles.replay}>
      <div ref={screen} className={styles.screen}>
        <Image src={formPicture} alt="The checkout form of the live Manors store" />
        {/* Always there, so that it is loaded before the first replay. */}
        <Image src={cartPicture} alt="" style={{ visibility: isCheckoutOpen ? "hidden" : "visible" }} />
      </div>
      <p className={styles.clock}>
        <b>{isCheckoutOpen ? run.result : `${(elapsedMs / 1000).toFixed(2)} s`}</b>
        <span>{run.label}</span>
      </p>
      <p className={`${styles.buttons} ${cardStyles.onTop}`}>
        <button className={styles.primary} onClick={() => play(now)}>
          Replay it now
        </button>
        <button onClick={() => play(before)}>Wait like before</button>
      </p>
      <p className={styles.source}>
        Now: from the click to the form, timed on{" "}
        <a className={cardStyles.onTop} href={manorsStore.url}>
          ai.manorsgolf.com
        </a>{" "}
        on 30 December 2026. Before: about 7 s in my own benchmark.
      </p>
    </div>
  );
}
