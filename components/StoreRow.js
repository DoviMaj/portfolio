import { manorsStore, picturedStores } from "../content/storefront";
import styles from "../styles/StoreRow.module.css";
import LiveStore from "./LiveStore";

const stores = [manorsStore, ...picturedStores];

export default function StoreRow() {
  return (
    <section className={styles.section}>
      <h2>Brands that use it</h2>
      <p>Four of the 52 stores that run on Swap’s Agentic Storefront. Each picture opens the brand’s own shop.</p>
      <div className={styles.window}>
        <ul className={styles.row}>
          {stores.map((store) => (
            <li key={store.name}>
              <LiveStore store={store} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
