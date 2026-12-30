import { manorsStore, picturedStores } from "../content/storefront";
import styles from "../styles/StoreRow.module.css";
import LiveStore from "./LiveStore";

const stores = [manorsStore, ...picturedStores];

export default function StoreRow() {
  return (
    <section className={styles.section}>
      <h2>Talk to a live one</h2>
      <p>Four of the 52 stores. Each picture opens the real shop: ask it for an outfit.</p>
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
