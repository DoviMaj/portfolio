import { useState } from "react";
import { FIRST_SENSOR, SENSORS, type Sensor } from "../content/demos";
import styles from "./SensorsDemo.module.css";

const CHART = { width: 200, height: 80, steps: 50, margin: 4 };

function activityLine({ activity }: Sensor) {
  const points = Array.from({ length: CHART.steps + 1 }, (_, step) => {
    const x = (step / CHART.steps) * CHART.width;
    const y = Math.min(CHART.height - CHART.margin, Math.max(CHART.margin, activity(step)));
    return `${x} ${y.toFixed(1)}`;
  });
  return `M${points.join("L")}`;
}

export default function SensorsDemo() {
  const [chosen, setChosen] = useState(FIRST_SENSOR);

  return (
    <div className={styles.site}>
      <div className={styles.plan}>
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M1 1H99V99H1Z M50 1V46 M1 46H34 M46 46H70 M84 46H99 M62 99V72" vectorEffect="non-scaling-stroke" />
        </svg>
        {SENSORS.map((sensor) => (
          <button
            key={sensor.name}
            className={sensor.needsLook ? styles.alert : ""}
            aria-label={sensor.name}
            aria-pressed={sensor === chosen}
            style={{ left: `${sensor.x}%`, top: `${sensor.y}%` }}
            onClick={() => setChosen(sensor)}
          />
        ))}
      </div>
      <div className={`${styles.detail} ${chosen.needsLook ? styles.alert : ""}`} aria-live="polite">
        <div>
          <h3>{chosen.name}</h3>
          <p className={styles.value}>{chosen.value}</p>
          <p className={styles.note}>{chosen.note}</p>
        </div>
        <svg aria-hidden="true" viewBox={`0 0 ${CHART.width} ${CHART.height}`} preserveAspectRatio="none">
          <path d={activityLine(chosen)} vectorEffect="non-scaling-stroke" />
        </svg>
        <p className={styles.sample}>Sample data, activity today</p>
      </div>
    </div>
  );
}
