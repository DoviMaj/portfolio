import type { Role } from "../content/roles";
import styles from "../styles/RoleLabel.module.css";

export default function RoleLabel({ role }: { role: Role }) {
  return <p className={`${styles.label} ${styles[role.kind]}`}>{role.label}</p>;
}
