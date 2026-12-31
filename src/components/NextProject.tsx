import { Link } from "react-router";
import styles from "../styles/NextProject.module.css";

interface NextProjectProps {
  href: string;
  title: string;
  note: string;
}

export default function NextProject({ href, title, note }: NextProjectProps) {
  return (
    <Link to={href} className={styles.next}>
      <span>{title}</span>
      <small>{note}</small>
    </Link>
  );
}
