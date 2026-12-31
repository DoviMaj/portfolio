import { Link } from "react-router";
import { HOME_PAGE, SIMPLE_PAGE } from "../content/links";
import styles from "../styles/NotFound.module.css";

export const meta = () => [{ title: "Path not found" }, { name: "robots", content: "noindex" }];

export default function NotFound() {
  return (
    <main className={styles.page}>
      <h1>404, path not found</h1>
      <p>There is nothing at this address.</p>
      <p>
        <Link to={HOME_PAGE}>Walk around the island</Link>
        <Link to={SIMPLE_PAGE}>See all work</Link>
      </p>
    </main>
  );
}
