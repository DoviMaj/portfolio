import Image from "next/image";
import styles from "../styles/LiveStore.module.css";

export default function LiveStore({ store, label = store.name, pictureAlt = "" }) {
  return (
    <a className={styles.store} href={store.url}>
      <Image src={store.picture} alt={pictureAlt} />
      <span>{label}</span>
    </a>
  );
}
