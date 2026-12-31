import { floors, hours, siteName, siteTime, type Floor } from "../content/sampleSite";
import styles from "../styles/SiteApp.module.css";

const mostPeople = Math.max(...floors.flatMap((floor) => floor.peopleByHour));

interface FloorButtonProps {
  floor: Floor;
  isChosen: boolean;
  onChoose: () => void;
}

function FloorButton({ floor, isChosen, onChoose }: FloorButtonProps) {
  return (
    <button className={styles.floor} aria-pressed={isChosen} onClick={onChoose}>
      <b>{floor.name}</b>
      <span className={styles.heads} aria-hidden="true">
        {Array.from({ length: floor.people }, (_, index) => (
          <i key={index} />
        ))}
      </span>
      <span>{floor.people} people</span>
      {floor.state !== "fine" && (
        <span className={`${styles.mark} ${styles[floor.state]}`} role="img" aria-label={floor.status} />
      )}
    </button>
  );
}

function PeopleByHour({ floor }: { floor: Floor }) {
  const spokenChart = floor.peopleByHour.map((people, index) => `${hours[index]}:00, ${people}`).join("; ");

  return (
    <figure className={styles.chart}>
      <figcaption>People on this floor today, by hour</figcaption>
      <div className={styles.bars} role="img" aria-label={spokenChart}>
        {floor.peopleByHour.map((people, index) => (
          <div key={hours[index]}>
            <span>{people}</span>
            <i style={{ height: `${(people / mostPeople) * 100}%` }} />
            <small>{hours[index]}</small>
          </div>
        ))}
      </div>
    </figure>
  );
}

function FloorDetail({ floor }: { floor: Floor }) {
  return (
    <>
      <span className={`${styles.status} ${styles[floor.state]}`}>{floor.status}</span>
      <h3>{floor.name}</h3>
      <p>{floor.summary}</p>
      <PeopleByHour floor={floor} />
      <h4>Equipment</h4>
      <ul className={styles.equipment}>
        {floor.equipment.map((item) => (
          <li key={item.name}>
            <b>{item.name}</b>
            <span>{item.movement}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

interface SiteAppProps {
  chosenFloor: Floor;
  onChooseFloor: (floor: Floor) => void;
  isPhone?: boolean;
}

export default function SiteApp({ chosenFloor, onChooseFloor, isPhone = false }: SiteAppProps) {
  return (
    <div className={`${styles.app} ${isPhone ? styles.phone : styles.computer}`}>
      <div className={styles.bar}>
        <b>{siteName}</b>
        <span>{siteTime}</span>
      </div>
      <ol className={styles.floors} aria-label="Floors">
        {floors.map((floor) => (
          <li key={floor.name}>
            <FloorButton floor={floor} isChosen={floor === chosenFloor} onChoose={() => onChooseFloor(floor)} />
          </li>
        ))}
      </ol>
      {/* Both apps show the same floor: only one of them announces it. */}
      <div className={styles.detail} aria-live={isPhone ? undefined : "polite"}>
        <FloorDetail floor={chosenFloor} />
      </div>
    </div>
  );
}
