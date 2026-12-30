import useAppear from "./useAppear";
import styles from "../styles/SkillSteps.module.css";

const steps = [
  "Read the ticket and the code",
  "Implement, with tests",
  "Verify on a real stack, with screenshots",
  "Review until nothing blocking is left",
  "Second review with fresh eyes",
  "Open a draft pull request with evidence",
];

export default function SkillSteps() {
  const log = useAppear();

  return (
    <div ref={log} className={styles.log}>
      <p>
        <span>&gt;</span> /implement ABC-123
      </p>
      <ol>
        {steps.map((step, index) => (
          <li key={step} style={{ "--index": index }}>
            {step}
          </li>
        ))}
      </ol>
    </div>
  );
}
