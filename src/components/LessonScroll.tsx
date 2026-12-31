import { useEffect, useRef, useState } from "react";
import { lessonSteps } from "../content/lesson";
import Photo from "./Photo";
import styles from "../styles/LessonScroll.module.css";

const READING_LINE_SHARE = 0.6;

export default function LessonScroll() {
  const [currentStep, setCurrentStep] = useState(0);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    // The last sentence that has passed this height of the screen is the current one.
    function showStepOnScreen() {
      const readingLine = window.innerHeight * READING_LINE_SHARE;
      const passedSteps = [...(list.current?.children ?? [])].filter((step) => step.getBoundingClientRect().top < readingLine);
      setCurrentStep(Math.max(0, passedSteps.length - 1));
    }

    showStepOnScreen();
    window.addEventListener("scroll", showStepOnScreen, { passive: true });
    return () => window.removeEventListener("scroll", showStepOnScreen);
  }, []);

  return (
    <section className={styles.section}>
      <h2>A learnctl lesson, by scrolling</h2>
      <p className={styles.introduction}>
        Queue and worker, from the system design path. This is the new look I’m working on. It isn’t on the live site yet.
      </p>
      <div className={styles.lesson}>
        <div className={styles.model}>
          {lessonSteps.map((step, index) => (
            <Photo
              key={step.text}
              picture={step.picture}
              alt=""
              className={index === currentStep ? styles.current : ""}
            />
          ))}
        </div>
        <ol ref={list}>
          {lessonSteps.map((step, index) => (
            <li key={step.text} className={index === currentStep ? styles.current : ""}>
              {step.text}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
