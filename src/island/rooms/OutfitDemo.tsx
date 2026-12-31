import { useEffect, useId, useState } from "react";
import { manorsStore, picturedStores } from "../../content/storefront";
import { OUTFITS, type Garment } from "../content/demos";
import styles from "./OutfitDemo.module.css";

const THINKING_MS = 900;
const LIVE_STORES = [manorsStore, ...picturedStores];

export default function OutfitDemo() {
  const [outfit, setOutfit] = useState(OUTFITS[0]);
  const [isThinking, setIsThinking] = useState(false);

  useEffect(() => {
    if (!isThinking) return undefined;
    const timer = setTimeout(() => setIsThinking(false), THINKING_MS);
    return () => clearTimeout(timer);
  }, [isThinking, outfit]);

  return (
    <div className={styles.shop}>
      <p className={styles.question}>What are you shopping for?</p>
      <div className={styles.requests}>
        {OUTFITS.map((choice) => (
          <button
            key={choice.request}
            aria-pressed={choice === outfit}
            onClick={() => {
              setOutfit(choice);
              setIsThinking(true);
            }}
          >
            {choice.request}
          </button>
        ))}
      </div>
      <p className={styles.reply} aria-live="polite">
        {isThinking ? "Looking through the shop…" : outfit.answer}
      </p>
      <ul className={styles.outfit}>
        {!isThinking && outfit.garments.map((garment) => <GarmentCard key={garment.choices[0].name} garment={garment} />)}
      </ul>
      <p className={styles.stores}>
        This shop is made up. Live now at{" "}
        {LIVE_STORES.map((store, index) => (
          <span key={store.name}>
            {index > 0 && (index === LIVE_STORES.length - 1 ? " and " : ", ")}
            <a href={store.url} target="_blank" rel="noopener">
              {store.name}
            </a>
          </span>
        ))}
      </p>
    </div>
  );
}

function GarmentCard({ garment: { drawing, choices } }: { garment: Garment }) {
  const [isSecond, setIsSecond] = useState(false);
  const gradient = useId();
  const { name, light, dark } = choices[isSecond ? 1 : 0];

  return (
    <li>
      <div className={styles.picture}>
        <svg aria-hidden="true" viewBox="0 0 100 120">
          <defs>
            <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={light} />
              <stop offset="1" stopColor={dark} />
            </linearGradient>
          </defs>
          <path d={drawing.outline} fill={`url(#${gradient})`} />
          <path d={drawing.seams} fill="none" stroke="rgba(50,15,10,.35)" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </div>
      <b>{name}</b>
      <button onClick={() => setIsSecond(!isSecond)}>Another one</button>
    </li>
  );
}
