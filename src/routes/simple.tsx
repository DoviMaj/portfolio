import { Fragment } from "react";
import { Link } from "react-router";
import Card, { CardActions } from "../components/Card";
import LessonScroll from "../components/LessonScroll";
import Photo from "../components/Photo";
import PullRequestBlocks from "../components/PullRequestBlocks";
import SkillList from "../components/SkillList";
import StoreRow from "../components/StoreRow";
import TopBar from "../components/TopBar";
import * as links from "../content/links";
import { pageMeta } from "../content/pageMeta";
import { learnctlPath, manorsStore, tabrowInbox } from "../content/pictures";
import { CONTRIBUTION, OWN_OPEN_SOURCE, OWN_PRODUCT, SWAP_JOB, TRUSSTOR_JOB } from "../content/roles";
import styles from "../styles/Home.module.css";

const headline = "Senior full-stack engineer in React, TypeScript, Node.js and LLM integrations.";

export const meta = () => pageMeta(links.SIMPLE_PAGE);

export default function Simple() {
  return (
    <>
      <TopBar isHome />
      <main>
        <Headline />
        <section className={styles.work} aria-label="Work">
          <Storefront />
          <Tabrow />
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
      role={OWN_PRODUCT}
      title="Tabrow"
      href={links.TABROW}
      text="One inbox for Claude Code, Codex, OpenCode and Antigravity, on your Mac, with iPhone coming soon. When an agent gets stuck, it comes to you."
    >
      <CardActions>
        <a href={links.TABROW}>Visit tabrow.dev</a>
      </CardActions>
      <div className={styles.tabrowPicture}>
        <Photo picture={tabrowInbox} alt="Tabrow: a list of agents, and one that asks to run a command" />
      </div>
    </Card>
  );
}

function Storefront() {
  return (
    <Card
      className={styles.storefront}
      role={SWAP_JOB}
      title="Swap Commerce"
      href={links.STOREFRONT_PAGE}
      text="Swap makes software for online brands, and raised $100 million in January 2026. I was team lead for 6+ engineers on Agentic Storefront, its shopping assistant, live in 52 brands’ stores."
    >
      <CardActions>
        <Link to={links.STOREFRONT_PAGE}>See the project and live stores</Link>
        <a href={links.SWAP}>Visit Swap</a>
      </CardActions>
      <div className={styles.widePicture}>
        <Photo picture={manorsStore} alt="The Manors store: products on the left, the shopping assistant on the right" isUrgent />
      </div>
    </Card>
  );
}

function Learnctl() {
  return (
    <Card
      className={styles.learnctl}
      role={OWN_OPEN_SOURCE}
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
      role={TRUSSTOR_JOB}
      title="Trusstor"
      href={links.TRUSSTOR_PAGE}
      text="A construction tech company in Tel Aviv, where I was a full-stack developer. Its sensors show builders what happens on site. I led the redesign of the whole app and made it work on phones."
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
      role={CONTRIBUTION}
      title="The Odin Project"
      text="50 pull requests to a free coding course."
    >
      <PullRequestBlocks />
    </Card>
  );
}

function About() {
  return (
    <section className={styles.about} id="about">
      <div>
        <h2>I’m Dovid. I have 6+ years of experience, most recently as a team lead.</h2>
        <p className={styles.contact}>
          <a className={styles.email} href={links.EMAIL}>
            Email me
          </a>
          <a href={links.LINKEDIN}>LinkedIn</a>
          <a href={links.GITHUB}>GitHub</a>
        </p>
      </div>
      <div>
        <p>I’m looking for my next senior full-stack role.</p>
        <p>
          At Swap Commerce I led a squad working on its Agentic Storefront. At Trusstor I led the redesign of the app for
          live sensor data, and created its design system.
        </p>
        <p className={styles.years}>
          Swap Commerce, 2024 to 2026. Trusstor, 2021 to 2024. Self-taught before that, with The Odin Project.
        </p>
      </div>
    </section>
  );
}
