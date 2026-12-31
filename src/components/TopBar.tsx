import { Link } from "react-router";
import { EMAIL, GITHUB, HOME_PAGE, SIMPLE_PAGE } from "../content/links";
import styles from "../styles/TopBar.module.css";

export default function TopBar({ isHome = false }: { isHome?: boolean }) {
  return (
    <header className={styles.bar}>
      <Link to={SIMPLE_PAGE} className={styles.name}>
        Dovid Majowka
      </Link>
      {isHome ? <Link to={HOME_PAGE}>The island</Link> : <Link to={SIMPLE_PAGE}>All work</Link>}
      {isHome && (
        <a className={styles.wideOnly} href={GITHUB}>
          GitHub
        </a>
      )}
      <a href={EMAIL}>Email me</a>
    </header>
  );
}
