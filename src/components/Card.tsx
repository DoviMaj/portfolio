import type { ReactNode } from "react";
import { Link } from "react-router";
import type { Role } from "../content/roles";
import RoleLabel from "./RoleLabel";
import useAppear from "./useAppear";
import styles from "../styles/Card.module.css";

interface CardProps {
  role?: Role;
  title: string;
  href?: string;
  text: string;
  className?: string;
  children?: ReactNode;
}

// With `href` the whole card is one link. What can be pressed inside it stays on top (CardActions, or styles.onTop).
export default function Card({ role, title, href, text, className = "", children }: CardProps) {
  const card = useAppear<HTMLElement>();

  return (
    <article ref={card} className={`${styles.card} ${href ? styles.linked : ""} ${className}`}>
      {role && <RoleLabel role={role} />}
      <h2>{href ? <Link to={href}>{title}</Link> : title}</h2>
      <p className={styles.text}>{text}</p>
      {children}
    </article>
  );
}

export function CardActions({ children }: { children: ReactNode }) {
  return <p className={`${styles.actions} ${styles.onTop}`}>{children}</p>;
}
