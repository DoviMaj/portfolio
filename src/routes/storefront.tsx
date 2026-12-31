import Card from "../components/Card";
import LiveStore from "../components/LiveStore";
import NextProject from "../components/NextProject";
import TopBar from "../components/TopBar";
import { LEARNCTL, STOREFRONT_PAGE, SWAP_STOREFRONT } from "../content/links";
import { pageMeta } from "../content/pageMeta";
import { manorsStore, moreStores, picturedStores, STORES_BEFORE_2026, STORES_NOW } from "../content/storefront";
import useAppear from "../components/useAppear";
import styles from "../styles/Storefront.module.css";

export const meta = () => pageMeta(STOREFRONT_PAGE, "Agentic Storefront, Dovid Majowka");

export default function Storefront() {
  return (
    <>
      <TopBar />
      <main>
        <section className={styles.hero}>
          <div>
            <h1>Agentic Storefront</h1>
            <p>
              A product of <a href={SWAP_STOREFRONT}>Swap Commerce</a>. Shoppers say what they need in their own words, and the
              store answers with the right clothes. I worked at Swap from 2024 to 2026, and led the squad of 6+ engineers on it.
            </p>
          </div>
          <LiveStore
            store={manorsStore}
            label="Visit the live Manors store"
            pictureAlt="The Manors store: products on the left, a chat that takes questions by text or voice on the right"
          />
        </section>

        <section className={styles.story}>
          <h2>Brands that use it</h2>
          <p>Each store belongs to its brand and runs on Swap’s product. Ask for an outfit, or press Try On.</p>
          <ul className={styles.stores}>
            {picturedStores.map((store) => (
              <li key={store.name}>
                <LiveStore store={store} />
              </li>
            ))}
          </ul>
          <p className={styles.moreStores}>
            Also live:
            {moreStores.map((store) => (
              <a key={store.name} href={store.url}>
                {store.name}
              </a>
            ))}
          </p>
        </section>

        <section className={styles.story}>
          <h2>From 2 stores to 52 in one year</h2>
          <p>
            Swap’s product grew while I was a team lead there. Each block is a brand’s store, and the two in yellow were live
            when 2026 began. Shoppers have had more than 610,000 conversations with them.
          </p>
          <StoreBlocks />
        </section>

        <section className={styles.feature}>
          <Card
            className={styles.tryOn}
            title="Try it on first"
            text="In these stores, shoppers see clothes on themselves before they buy. More than 63,000 try-ons so far."
          />
        </section>
        <NextProject href={LEARNCTL} title="learnctl" note="Next project" />
      </main>
    </>
  );
}

function StoreBlocks() {
  const blocks = useAppear<HTMLDivElement>();
  const label = `${STORES_NOW} stores, ${STORES_BEFORE_2026} of them from before 2026`;

  return (
    <div ref={blocks} className={styles.blocks} role="img" aria-label={label}>
      {Array.from({ length: STORES_NOW }, (_, index) => (
        <i key={index} className={index < STORES_BEFORE_2026 ? styles.early : ""} style={{ "--index": index }} />
      ))}
    </div>
  );
}
