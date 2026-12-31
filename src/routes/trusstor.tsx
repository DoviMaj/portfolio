import { useState } from "react";
import Card from "../components/Card";
import NextProject from "../components/NextProject";
import SiteApp from "../components/SiteApp";
import TopBar from "../components/TopBar";
import { SIMPLE_PAGE, TRUSSTOR_PAGE } from "../content/links";
import { pageMeta } from "../content/pageMeta";
import { firstFloorShown } from "../content/sampleSite";
import styles from "../styles/Trusstor.module.css";

export const meta = () => pageMeta(TRUSSTOR_PAGE, "Trusstor, a sample design, Dovid Majowka");

export default function Trusstor() {
  const [chosenFloor, setChosenFloor] = useState(firstFloorShown);

  return (
    <>
      <TopBar />
      <main>
        <section className={styles.sample}>
          <h1>Trusstor</h1>
          <p className={styles.introduction}>
            A construction tech company in Tel Aviv. Its sensors show where people and equipment are on a building site. I was
            a full-stack developer there from 2021 to 2024: I led the redesign, built the design system and made the app
            work on phones.
          </p>
          <p className={styles.notice}>
            <b>This is a sample design</b>, made for this page. It isn’t Trusstor’s product, and the building and its
            numbers are invented.
          </p>
          <SiteApp chosenFloor={chosenFloor} onChooseFloor={setChosenFloor} />
        </section>
        <section className={styles.onPhone}>
          <Card
            className={styles.words}
            title="The same site, on a phone"
            text="Pick a floor on either screen and the other one follows. On the phone, the floor you picked comes first and the building sits below it."
          />
          <div className={styles.device}>
            <SiteApp isPhone chosenFloor={chosenFloor} onChooseFloor={setChosenFloor} />
          </div>
        </section>
        <NextProject href={SIMPLE_PAGE} title="All work" note="Back to the start" />
      </main>
    </>
  );
}
