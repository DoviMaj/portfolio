import Link from "next/link";
import useAppear from "./useAppear";
import styles from "../styles/Card.module.css";

// With `href` the whole card is one link. What can be pressed inside it stays on top (CardActions, or styles.onTop).
export default function Card({ title, href, text, className = "", id, children }) {
  const card = useAppear();

  return (
    <article ref={card} id={id} className={`${styles.card} ${href ? styles.linked : ""} ${className}`}>
      <h2>{href ? <Link href={href}>{title}</Link> : title}</h2>
      <p className={styles.text}>{text}</p>
      {children}
    </article>
  );
}

export function CardActions({ children }) {
  return <p className={`${styles.actions} ${styles.onTop}`}>{children}</p>;
}
