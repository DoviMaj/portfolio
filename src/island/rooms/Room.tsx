import { useEffect, useRef, type ComponentType, type ReactNode } from "react";
import Photo from "../../components/Photo";
import RoleLabel from "../../components/RoleLabel";
import ToolLogo from "../ToolLogo";
import type { Role } from "../../content/roles";
import { PROJECTS, type Project } from "../content/projects";
import PullRequestsDemo from "./PullRequestsDemo";
import QueueDemo from "./QueueDemo";
import RealProduct from "./RealProduct";
import SensorsDemo from "./SensorsDemo";
import SkillsDemo from "./SkillsDemo";
import styles from "./Room.module.css";

const FIRST_HALL = { demo: "Try it", product: "See it" };
const OTHER_HALLS = ["How it’s built", "The hard parts"];

/** In the order of PROJECTS. Without a demo, the first hall shows the real product. */
const DEMOS: readonly (ComponentType | null)[] = [
  null,
  null,
  QueueDemo,
  SkillsDemo,
  SensorsDemo,
  PullRequestsDemo,
];

interface RoomProps {
  /** 1 for the first building. */
  projectNumber: number;
  hall: number;
  isTouch: boolean;
  collectHall: (hall: number, element: HTMLElement | null) => void;
  onWalkTo: (hall: number) => void;
  onLeave: () => void;
}

export default function Room({ projectNumber, hall, isTouch, collectHall, onWalkTo, onLeave }: RoomProps) {
  const backButton = useRef<HTMLButtonElement>(null);
  const project = PROJECTS[projectNumber - 1];
  const Demo = DEMOS[projectNumber - 1];

  useEffect(() => backButton.current?.focus({ preventScroll: true }), []);

  if (!project) return null;
  const hallNames = [Demo ? FIRST_HALL.demo : FIRST_HALL.product, ...OTHER_HALLS];
  const isLastHall = hall === hallNames.length - 1;

  return (
    <div className={styles.room} role="dialog" aria-modal="true" aria-label={project.name}>
      <div className={styles.bar}>
        <button ref={backButton} className={styles.back} onClick={onLeave}>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18">
            <path d="M11 3L5 9l6 6" />
          </svg>
          Back outside
        </button>
        <div className={styles.halls} role="group" aria-label="Walk to">
          {hallNames.map((name, index) => (
            <button key={name} aria-pressed={index === hall} onClick={() => onWalkTo(index)}>
              {name}
            </button>
          ))}
        </div>
        {project.link && (
          <a href={project.link.href} target="_blank" rel="noopener">
            {project.link.label}
          </a>
        )}
      </div>
      <div className={styles.stage}>
        <Hall ref={(element) => collectHall(0, element)} role={project.role} title={project.name} text={project.demoText}>
          {Demo ? (
            <section className={styles.screen} style={project.screen} aria-label="Demo">
              <Demo />
            </section>
          ) : (
            project.screenshot && (
              <section className={`${styles.screen} ${styles.product}`} style={project.screen} aria-label="The real product">
                <RealProduct screenshot={project.screenshot} link={project.link} />
              </section>
            )
          )}
        </Hall>
        <Hall ref={(element) => collectHall(1, element)} title="How it’s built" text={project.builtText}>
          <HowItIsBuilt project={project} hasScreenshot={Demo !== null} />
        </Hall>
        <Hall ref={(element) => collectHall(2, element)} title="The hard parts" text={project.hardText}>
          <HardParts project={project} />
        </Hall>
      </div>
      <p className={styles.hint} aria-hidden="true">
        {isTouch ? "Swipe" : "Scroll"} {isLastHall ? "on to go outside" : "to walk on"}
      </p>
    </div>
  );
}

interface HallProps {
  ref: (element: HTMLElement | null) => void;
  role?: Role;
  title: string;
  text: string;
  children: ReactNode;
}

function Hall({ ref, role, title, text, children }: HallProps) {
  return (
    <div ref={ref} className={styles.hall}>
      <section className={styles.words}>
        {role && <RoleLabel role={role} />}
        <h2>{title}</h2>
        <p>{text}</p>
      </section>
      {children}
    </div>
  );
}

interface HowItIsBuiltProps {
  project: Project;
  /** False where the first hall already shows it. */
  hasScreenshot: boolean;
}

function HowItIsBuilt({ project, hasScreenshot }: HowItIsBuiltProps) {
  const { steps, tools } = project;
  const screenshot = hasScreenshot ? project.screenshot : undefined;
  const List = steps.isInOrder ? "ol" : "ul";
  return (
    <section className={`${styles.sheet} ${screenshot ? styles.withScreenshot : ""}`} aria-label={steps.title}>
      {screenshot && (
        <figure className={styles.screenshot}>
          <Photo picture={screenshot.picture} alt={screenshot.alt} />
          <figcaption>{screenshot.caption}</figcaption>
        </figure>
      )}
      <h3>{steps.title}</h3>
      <List className={`${styles.steps} ${steps.isInOrder ? styles.inOrder : ""}`}>
        {steps.items.map(({ title, text }) => (
          <li key={title}>
            <b>{title}</b>
            <span>{text}</span>
          </li>
        ))}
      </List>
      <ul className={styles.tools} aria-label="Built with">
        {tools.map(({ tool, usedFor }) => (
          <li key={tool.name}>
            <ToolLogo tool={tool} size={52} />
            <span>
              <b>{tool.name}</b>
              <span>{usedFor}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function HardParts({ project: { hardParts } }: { project: Project }) {
  return (
    <ul className={styles.hardParts} aria-label="The hard parts">
      {hardParts.map(({ title, problem, answer }) => (
        <li key={title}>
          <h3>{title}</h3>
          <p>{problem}</p>
          <p className={styles.answer}>{answer}</p>
        </li>
      ))}
    </ul>
  );
}
