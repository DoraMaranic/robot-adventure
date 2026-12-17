import styles from "./Level.module.css";
import { Lock, BookOpen } from "lucide-react";

type LevelProps = {
    number: number;
    x: number;
    y: number;
    locked: boolean;
    type?: "level" | "tutorial";
};

export default function Level({
    number,
    x,
    y,
    locked,
    type = "level"
}: LevelProps) {
    return (
        <button
            type="button"
            className={`${styles.level}
            ${type === "tutorial" ? styles.tutorial : ""}
            ${locked ? styles.locked : ""}`}
            style={{
                left: `${x}%`,
                top: `${y}%`
            }}
            disabled={locked}
            aria-label={`${type === "tutorial" ? "Tutorial" : "Level"} ${number}${locked ? ", zaključan" : ""}`}
        >
            {type === "tutorial" ? (
                <BookOpen className={styles.tutorialIcon} />
            ) : (
                number
            )}

            {locked && (
                <span className={styles.lockIcon}>
                    <Lock size={12} />
                </span>
            )}
        </button>
    );
}