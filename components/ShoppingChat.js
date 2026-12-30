import Image from "next/image";
import { useState } from "react";
import { exampleItems, exampleQuestion } from "../content/storefront";
import cardStyles from "../styles/Card.module.css";
import useAppear from "./useAppear";
import styles from "../styles/ShoppingChat.module.css";

export default function ShoppingChat() {
  const [chosenItem, setChosenItem] = useState(exampleItems[0]);
  const chat = useAppear();

  return (
    <div ref={chat} className={styles.chat}>
      <p className={styles.question}>{exampleQuestion}</p>
      <p role="status">{chosenItem.answer}</p>
      <div className={`${styles.items} ${cardStyles.onTop}`}>
        {exampleItems.map((item) => (
          <button key={item.name} aria-pressed={item === chosenItem} onClick={() => setChosenItem(item)}>
            <Image src={item.picture} alt="" />
            {item.name}
          </button>
        ))}
      </div>
    </div>
  );
}
