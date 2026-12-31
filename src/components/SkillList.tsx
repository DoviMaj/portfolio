import { SKILLS } from "../content/links";
import { skills } from "../content/skills";
import { OWN_OPEN_SOURCE } from "../content/roles";
import styles from "../styles/SkillList.module.css";
import RoleLabel from "./RoleLabel";
import useAppear from "./useAppear";

export default function SkillList() {
  const list = useAppear<HTMLUListElement>();

  return (
    <section className={styles.section}>
      <RoleLabel role={OWN_OPEN_SOURCE} />
      <h2>Seven skills for Claude Code</h2>
      <p>Open source, MIT. They cover the way from a ticket to a merged pull request.</p>
      <ul ref={list}>
        {skills.map((skill, index) => (
          <li key={skill.name} style={{ "--index": index }}>
            <a href={`${SKILLS}/blob/main/skills/${skill.name}/README.md`}>
              <b>/{skill.name}</b>
              <span>{skill.does}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
