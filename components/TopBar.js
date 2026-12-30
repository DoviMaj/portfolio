import Link from "next/link";
import { EMAIL, GITHUB } from "../content/links";
import styles from "../styles/TopBar.module.css";

export default function TopBar({ isHome = false }) {
  return (
    <header className={styles.bar}>
      <Link href="/" className={styles.name}>
        Dovid Majowka
      </Link>
      <Link href={isHome ? "#about" : "/"}>{isHome ? "About" : "All work"}</Link>
      {isHome && (
        <a className={styles.wideOnly} href={GITHUB}>
          GitHub
        </a>
      )}
      <a href={EMAIL}>Email me</a>
    </header>
  );
}
