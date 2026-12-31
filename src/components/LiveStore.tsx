import type { PicturedStore } from "../content/storefront";
import Photo from "./Photo";
import styles from "../styles/LiveStore.module.css";

interface LiveStoreProps {
  store: PicturedStore;
  label?: string;
  pictureAlt?: string;
}

export default function LiveStore({ store, label = store.name, pictureAlt = "" }: LiveStoreProps) {
  return (
    <a className={styles.store} href={store.url}>
      <Photo picture={store.picture} alt={pictureAlt} />
      <span>{label}</span>
    </a>
  );
}
