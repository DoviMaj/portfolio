import Link from "next/link";
import styles from "../styles/NextProject.module.css";

export default function NextProject({ href, title, note }) {
  return (
    <Link href={href} className={styles.next}>
      <span>{title}</span>
      <small>{note}</small>
    </Link>
  );
}
