import type { ReactNode, Ref } from "react";
import { Link } from "react-router";
import RoleLabel from "../components/RoleLabel";
import * as links from "../content/links";
import type { Role } from "../content/roles";
import { CONTACT_STOP, CONTACT_SUMMARY, CONTACT_TEXT, HIDDEN_THINGS, PLACE_NAMES, type Project } from "./content/projects";
import styles from "./outside.module.css";
import ToolLogo from "./ToolLogo";

// Everything the page shows over the scene while he is outside. `data-name`, `data-card` and `data-bubble` mark what
// overlay.ts keeps at its place in the scene.

export function Header() {
  return (
    <header className={styles.header}>
      <span className={styles.me}>Dovid Majowka</span>
      <nav aria-label="Contact">
        <Link to={links.SIMPLE_PAGE}>Simple version</Link>
        <a className={styles.wideOnly} href={links.LINKEDIN} target="_blank" rel="noopener">
          LinkedIn
        </a>
        <a className={styles.wideOnly} href={links.GITHUB} target="_blank" rel="noopener">
          GitHub
        </a>
        <a href={links.EMAIL}>Email me</a>
      </nav>
    </header>
  );
}

interface WelcomeProps {
  isTouch: boolean;
  /** A moving hint near the text, on how to get around. */
  hint: ReactNode;
}

export function Welcome({ isTouch, hint }: WelcomeProps) {
  return (
    <section className={styles.welcome}>
      <div>
        <h1>
          <span>I’m Dovid,</span>{" "}
          <span>
            senior <span className={styles.unbroken}>full-stack</span> engineer.
          </span>
        </h1>
        <p className={styles.expertise}>
          React, TypeScript, Node.js and LLM integrations. 6+ years, most recently team lead at Swap Commerce.
        </p>
      </div>
      <div className={styles.guide}>
        <p>
          The companies I worked for, and my own products. <strong>{isTouch ? "Swipe up" : "Scroll"}</strong> to walk, then{" "}
          {isTouch ? "tap" : "click"} a building to go inside.
        </p>
        {hint}
      </div>
    </section>
  );
}

/** The names above the buildings. The row of places has the same buttons, for the keyboard and for screen readers. */
export function Signs({ onVisit }: { onVisit: (stop: number) => void }) {
  return PLACE_NAMES.map((name, stop) => (
    <div key={name} className={styles.sign} data-name={stop} aria-hidden="true">
      <button tabIndex={-1} onClick={() => onVisit(stop)}>
        {name}
      </button>
    </div>
  ));
}

interface CardProps {
  stop: number;
  role?: Role;
  title: string;
  summary: string;
  body: string;
  children: ReactNode;
}

function Card({ stop, role, title, summary, body, children }: CardProps) {
  return (
    <article className={styles.card} data-card={stop}>
      {role && <RoleLabel role={role} />}
      <h2>{title}</h2>
      <p className={styles.summary}>{summary}</p>
      <p className={styles.body}>{body}</p>
      {children}
      <svg className={styles.tail} aria-hidden="true" width="18" height="30">
        <path d="M0 0L18 15L0 30Z" />
      </svg>
    </article>
  );
}

interface ProjectCardProps {
  project: Project;
  stop: number;
  onEnter: () => void;
}

export function ProjectCard({ project, stop, onEnter }: ProjectCardProps) {
  const { name, role, summary, body, tools, link } = project;
  return (
    <Card stop={stop} role={role} title={name} summary={summary} body={body}>
      <ul className={styles.tools} aria-label="Built with">
        {tools.map(({ tool }) => (
          <li key={tool.name}>
            <ToolLogo tool={tool} size={26} />
            {tool.name}
          </li>
        ))}
      </ul>
      <div className={styles.actions}>
        <button className={styles.main} onClick={onEnter} aria-label={`Go inside ${name}`}>
          Go inside
        </button>
        {link && (
          <a href={link.href} target="_blank" rel="noopener">
            {link.label}
          </a>
        )}
      </div>
    </Card>
  );
}

export function ContactCard({ isBuilt }: { isBuilt: boolean }) {
  return (
    <Card
      stop={CONTACT_STOP}
      title={isBuilt ? "Let’s build it" : "Work with me"}
      summary={CONTACT_SUMMARY}
      body={CONTACT_TEXT}
    >
      <div className={styles.actions}>
        <a className={styles.main} href={links.EMAIL}>
          Email me
        </a>
        <a href={links.LINKEDIN} target="_blank" rel="noopener">
          LinkedIn
        </a>
        <a href={links.GITHUB} target="_blank" rel="noopener">
          GitHub
        </a>
      </div>
    </Card>
  );
}

export function BuildBubble({ isBuilt, onBuild }: { isBuilt: boolean; onBuild: () => void }) {
  return (
    <div className={styles.bubble} data-bubble>
      {!isBuilt && (
        <div>
          <p>Shall we build something here?</p>
          <button onClick={onBuild}>Let’s build</button>
          <svg aria-hidden="true" width="26" height="15">
            <path d="M0 0H26L13 15Z" />
          </svg>
        </div>
      )}
    </div>
  );
}

export interface FoundThing {
  thing: number;
  count: number;
}

export function FoundMessage({ found }: { found: FoundThing | null }) {
  const thing = found && HIDDEN_THINGS[found.thing];
  const total = HIDDEN_THINGS.length;
  return (
    <div className={styles.found} role="status">
      {thing && (
        <div>
          <p>{thing.title}</p>
          <p>
            {thing.text}{" "}
            {found.count === total
              ? "That’s all six hidden things. Now I want to hear from you."
              : `${found.count} of ${total} hidden things found.`}
          </p>
        </div>
      )}
    </div>
  );
}

interface PlacesProps {
  ref: Ref<HTMLElement>;
  currentStop: number;
  onPick: (stop: number) => void;
}

export function Places({ ref, currentStop, onPick }: PlacesProps) {
  return (
    <nav ref={ref} className={styles.places} aria-label="Places">
      {PLACE_NAMES.map((name, stop) => (
        <button key={name} aria-current={stop === currentStop ? "location" : undefined} onClick={() => onPick(stop)}>
          {name}
        </button>
      ))}
    </nav>
  );
}
