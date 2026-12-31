import Photo from "../../components/Photo";
import type { Project, Screenshot } from "../content/projects";
import styles from "./RealProduct.module.css";

interface RealProductProps {
  screenshot: Screenshot;
  link: Project["link"];
}

/** The real thing, as large as the room allows. Used where visitors can open it themselves. */
export default function RealProduct({ screenshot: { picture, alt, caption, focus, alsoAt = [] }, link }: RealProductProps) {
  const photo = <Photo picture={picture} alt={alt} isUrgent />;
  return (
    <figure className={styles.product} style={{ "--focus": focus }}>
      {link ? (
        <a className={styles.picture} href={link.href} target="_blank" rel="noopener">
          {photo}
        </a>
      ) : (
        <div className={styles.picture}>{photo}</div>
      )}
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
