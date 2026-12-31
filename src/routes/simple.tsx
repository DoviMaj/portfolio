import { Fragment } from "react";
import { Link } from "react-router";
import Card, { CardActions } from "../components/Card";
import LessonScroll from "../components/LessonScroll";
import Photo from "../components/Photo";
import PullRequestBlocks from "../components/PullRequestBlocks";
import ShoppingChat from "../components/ShoppingChat";
import SkillList from "../components/SkillList";
import StoreRow from "../components/StoreRow";
import TopBar from "../components/TopBar";
import * as links from "../content/links";
import { pageMeta } from "../content/pageMeta";
import { learnctlPath, tabrowInbox } from "../content/pictures";
import styles from "../styles/Home.module.css";

const headline = "I work on AI products for people who shop, learn and write code.";

export const meta = () => pageMeta(links.SIMPLE_PAGE);

export default function Simple() {
  return (
    <>
      <TopBar isHome />
      <main>
        <Headline />
        <section className={styles.work} aria-label="Work">
          <Tabrow />
          <Storefront />
          <Learnctl />
        </section>
        <StoreRow />
        <SkillList />
        <LessonScroll />
        <section className={`${styles.work} ${styles.lastWork}`} aria-label="Earlier work">
          <Trusstor />
          <OdinProject />
        </section>
        <About />
      </main>
    </>
  );
}

function Headline() {
  return (
    <h1 className={styles.headline}>
      {headline.split(" ").map((word, index) => (
        <Fragment key={word}>
          <span style={{ "--index": index }}>{word}</span>{" "}
        </Fragment>
      ))}
    </h1>
  );
}

function Tabrow() {
  return (
    <Card
      className={styles.tabrow}
      title="Tabrow"
      href={links.TABROW}
      text="One inbox for Claude Code, Codex, OpenCode and Antigravity, on your Mac, with iPhone coming soon. When an agent gets stuck, it comes to you."
    >
      <CardActions>
        <a href={links.TABROW}>Visit tabrow.dev</a>
      </CardActions>
      <div className={styles.tabrowPicture}>
        <Photo picture={tabrowInbox} alt="Tabrow: a list of agents, and one that asks to run a command" isUrgent />
      </div>
    </Card>
  );
}

function Storefront() {
  return (
    <Card
      className={styles.storefront}
      title="Agentic Storefront"
      href={links.STOREFRONT_PAGE}
      text="Swap Commerce’s shopping assistant, live in 52 brands’ online stores. I led a squad of engineers on it."
    >
      <ShoppingChat />
      <p className={styles.hint}>An example with stock photos. The real stores are just below.</p>
      <CardActions>
        <Link to={links.STOREFRONT_PAGE}>See the project and live stores</Link>
      </CardActions>
    </Card>
  );
}

function Learnctl() {
  return (
    <Card
      className={styles.learnctl}
      title="learnctl"
      href={links.LEARNCTL}
      text="Five-minute lessons for developers, read aloud, with animations of real systems."
    >
      <Photo
        className={styles.learnctlPicture}
        picture={learnctlPath}
        alt="The system design path as a small city: the parts of finished lessons have colour, the others are white"
      />
      <p className={styles.pictureNote}>The new look, still in design. The live site has the old one.</p>
      <CardActions>
        <a href={links.LEARNCTL}>Open learnctl</a>
        <a href={links.LEARNCTL_CODE}>Code</a>
      </CardActions>
    </Card>
  );
}

function Trusstor() {
  return (
    <Card
      className={styles.trusstor}
      title="Trusstor"
      href={links.TRUSSTOR_PAGE}
      text="Sensors show builders what happens on site. I redesigned the platform and made it work on phones."
    >
      <CardActions>
        <Link to={links.TRUSSTOR_PAGE}>See a sample design</Link>
      </CardActions>
    </Card>
  );
}

function OdinProject() {
  return (
    <Card
      className={styles.odin}
      title="The Odin Project"
      href={links.ODIN_PULL_REQUESTS}
      text="50 pull requests to a free coding course."
    >
      <PullRequestBlocks />
      <CardActions>
        <a href={links.ODIN_PULL_REQUESTS}>See all 50 on GitHub</a>
      </CardActions>
    </Card>
  );
}

function About() {
  return (
    <section className={styles.about} id="about">
      <div>
        <h2>I’m Dovid, a full-stack engineer. I work in React, TypeScript and Node.js, and build with LLMs.</h2>
        <p className={styles.contact}>
          <a className={styles.email} href={links.EMAIL}>
            Email me
          </a>
          <a href={links.LINKEDIN}>LinkedIn</a>
          <a href={links.GITHUB}>GitHub</a>
        </p>
      </div>
      <div>
        <p>
          At Swap Commerce I led a squad working on its Agentic Storefront. At Trusstor I built a React app and its design
          system for live sensor data.
        </p>
        <p className={styles.years}>
          Swap Commerce, 2024 to 2026. Trusstor, 2021 to 2024. Self-taught before that, with The Odin Project.
        </p>
      </div>
    </section>
  );
}
