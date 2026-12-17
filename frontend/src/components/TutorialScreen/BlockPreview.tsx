// Prikaz blokova u priči (samo za gledanje, nalikuje na Blockly blokove).

import type { Command } from "@/game/engine";

import styles from "./TutorialScreen.module.css";

const LABEL = {
  move: "idi naprijed",
  left: "okreni se lijevo",
  right: "okreni se desno",
};

type Props = {
  program: Command[];
  /** Indeks bloka (na vrhu) koji se trenutno izvršava, -1 = nijedan. */
  active: number;
};

function Blocks({ program, active }: Props) {
  return program.map((cmd, i) => {
    const on = i === active ? styles.blockActive : "";
    if (cmd.type === "repeat") {
      return (
        <div key={i} className={`${styles.block} ${styles.repeat} ${on}`}>
          <span>
            ponovi <b className={styles.times}>{cmd.times}</b> puta
          </span>
          <div className={styles.inside}>
            <Blocks program={cmd.body} active={-1} />
          </div>
        </div>
      );
    }
    const label = cmd.type === "move" ? LABEL.move : LABEL[cmd.side];
    return (
      <div key={i} className={`${styles.block} ${styles.move} ${on}`}>
        {label}
      </div>
    );
  });
}

export default function BlockPreview({ program, active }: Props) {
  return (
    <div className={styles.blocks} aria-label="Blokovi">
      <div className={`${styles.block} ${styles.start}`}>kad krene</div>
      <Blocks program={program} active={active} />
    </div>
  );
}
