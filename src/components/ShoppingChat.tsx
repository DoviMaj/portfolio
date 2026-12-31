import { useState } from "react";
import { exampleItems, exampleQuestion, firstItem } from "../content/storefront";
import cardStyles from "../styles/Card.module.css";
import Photo from "./Photo";
import useAppear from "./useAppear";
import styles from "../styles/ShoppingChat.module.css";

export default function ShoppingChat() {
  const [chosenItem, setChosenItem] = useState(firstItem);
  const chat = useAppear<HTMLDivElement>();

  return (
    <div ref={chat} className={styles.chat}>
      <p className={styles.question}>{exampleQuestion}</p>
      <p role="status">{chosenItem.answer}</p>
      <div className={`${styles.items} ${cardStyles.onTop}`}>
        {exampleItems.map((item) => (
          <button key={item.name} aria-pressed={item === chosenItem} onClick={() => setChosenItem(item)}>
            <Photo picture={item.picture} alt="" />
            {item.name}
          </button>
        ))}
      </div>
    </div>
  );
}
