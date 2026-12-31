import { useState } from "react";
import { AGENTS, type Agent } from "../content/demos";
import styles from "./InboxDemo.module.css";

const HEADINGS = ["Nobody is stuck", "One agent needs you", "Two agents need you"];

export default function InboxDemo() {
  const [chosenName, setChosenName] = useState("Nova");
  const [results, setResults] = useState<Record<string, string>>({});
  const needsYou = (agent: Agent) => agent.question !== undefined && !results[agent.name];

  return (
    <div className={styles.inbox}>
      <div className={styles.agents}>
        <p className={styles.heading}>{HEADINGS[AGENTS.filter(needsYou).length]}</p>
        <ul>
          {AGENTS.map((agent) => (
            <li key={agent.name}>
              <button aria-pressed={agent.name === chosenName} onClick={() => setChosenName(agent.name)}>
                <AgentFace colors={agent.colors} />
                <span>
                  <b>{agent.task}</b>
                  <span className={needsYou(agent) ? styles.stuck : styles.working}>
                    {agent.name} {needsYou(agent) ? "needs you" : "is working"}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.request} aria-live="polite">
        {AGENTS.filter(({ name }) => name === chosenName).map((agent) => (
          <Request
            key={agent.name}
            agent={agent}
            result={results[agent.name]}
            onAnswer={(result) => setResults({ ...results, [agent.name]: result })}
          />
        ))}
      </div>
    </div>
  );
}

interface RequestProps {
  agent: Agent;
  result: string | undefined;
  onAnswer: (result: string) => void;
}

function Request({ agent: { name, question }, result, onAnswer }: RequestProps) {
  if (result || !question) {
    return (
      <>
        <h3>{result ? `${name} is back at work` : `${name} is working`}</h3>
        <p>{result ?? "Nothing needed from you here."}</p>
      </>
    );
  }
  return (
    <>
      <h3>{question.title}</h3>
      <p>{question.text}</p>
      {question.command && <pre>{question.command}</pre>}
      <div className={styles.answers}>
        {question.answers.map((answer) => (
          <button key={answer.label} onClick={() => onAnswer(answer.result)}>
            {answer.label}
          </button>
        ))}
      </div>
    </>
  );
}

function AgentFace({ colors: { clothes, skin, hair } }: Pick<Agent, "colors">) {
  return (
    <svg aria-hidden="true" width="38" height="38" viewBox="0 0 40 40">
      <rect width="40" height="40" rx="8" fill={clothes} />
      <path d="M9 11h22v19h-22z" fill={skin} />
      <path d="M7 6h26v8h-26z M7 14h4v6h-4z" fill={hair} />
      <path d="M15 19h3v5h-3z M24 19h3v5h-3z" fill="#0A1138" />
    </svg>
  );
}
