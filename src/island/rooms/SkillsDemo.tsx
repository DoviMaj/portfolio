import { useEffect, useState } from "react";
import { SKILLS, TICKET_ROUTE } from "../content/demos";
import styles from "./SkillsDemo.module.css";

const STEP_MS = 1300;
const NOT_STARTED = -1;
const FINISHED = TICKET_ROUTE.length;

export default function SkillsDemo() {
  const [step, setStep] = useState(NOT_STARTED);
  const isRunning = step !== NOT_STARTED && step < FINISHED;

  useEffect(() => {
    if (!isRunning) return undefined;
    const timer = setTimeout(() => setStep(step + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [isRunning, step]);

  const stateOf = (skill: string) => {
    const place = TICKET_ROUTE.indexOf(skill);
    if (place === -1 || place > step || step === NOT_STARTED) return undefined;
    if (place === step) return "working";
    return "done";
  };
  const buttonLabel = () => {
    if (step === NOT_STARTED) return "Run the ticket";
    return isRunning ? "Start over" : "Run it again";
  };

  return (
    <div className={styles.workshop}>
      <div className={styles.ticket}>
        <p>Ticket: add dark mode to settings</p>
        <button onClick={() => setStep(0)}>{buttonLabel()}</button>
      </div>
      <ul className={styles.skills} aria-live="polite">
        {SKILLS.map(({ name, does, color }) => {
          const state = stateOf(name);
          const doneLabel = name === "/babysit" ? "Merged" : "Done";
          return (
            <li key={name} data-state={state}>
              <code style={{ color }}>{name}</code>
              <span className={styles.does}>{does}</span>
              <b>{state && (state === "working" ? "Working" : doneLabel)}</b>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
