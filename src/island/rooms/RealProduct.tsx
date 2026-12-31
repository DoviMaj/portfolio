import Photo from "../../components/Photo";
import type { Screenshot } from "../content/projects";
import styles from "./RealProduct.module.css";

/** The real thing, as large as the room allows. Used where visitors can open it themselves. */
export default function RealProduct({ screenshot }: { screenshot: Screenshot }) {
  const { picture, alt, caption, url, focus, alsoAt = [] } = screenshot;
  return (
    <figure className={styles.product} style={{ "--focus": focus }}>
      <a className={styles.picture} href={url} target="_blank" rel="noopener">
        <Photo picture={picture} alt={alt} isUrgent />
      </a>
      <figcaption>
        {caption}
        {alsoAt.length > 0 && " Also live at "}
        {alsoAt.map(({ name, url }, index) => (
          <span key={name}>
            {index > 0 && (index === alsoAt.length - 1 ? " and " : ", ")}
            <a href={url} target="_blank" rel="noopener">
              {name}
            </a>
          </span>
        ))}
        {alsoAt.length > 0 && "."}
      </figcaption>
    </figure>
  );
}
