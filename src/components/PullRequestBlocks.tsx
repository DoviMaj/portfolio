import useAppear from "./useAppear";
import styles from "../styles/PullRequestBlocks.module.css";

const groups = [
  { name: "lessons", count: 26, tone: "#ffc629" },
  { name: "website", count: 21, tone: "#7fb0ff" },
  { name: "Discord bot", count: 3, tone: "#f4714a" },
];
const blocks = groups.flatMap((group) => Array.from({ length: group.count }, () => group.tone));

export default function PullRequestBlocks() {
  const grid = useAppear<HTMLDivElement>();

  return (
    <>
      <div ref={grid} className={styles.blocks} aria-hidden="true">
        {blocks.map((tone, index) => (
          <i key={index} style={{ "--tone": tone, "--index": index }} />
        ))}
      </div>
      <p className={styles.key}>
        {groups.map((group) => (
          <span key={group.name} style={{ "--tone": group.tone }}>
            {group.count} {group.name}
          </span>
        ))}
      </p>
    </>
  );
}
