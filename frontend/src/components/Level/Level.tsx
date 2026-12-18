import styles from "./Level.module.css";
import Link from "next/link";
import { Lock, BookOpen } from "lucide-react";

type LevelProps = {
    number: number;
    x: number;
    y: number;
    locked: boolean;
    type?: "level" | "tutorial";
    /** Kamo vodi klik (npr. ekran levela). Bez toga je obični gumb. */
    href?: string;
};

export default function Level({
    number,
    x,
    y,
    locked,
    type = "level",
    href
}: LevelProps) {
    const className = `${styles.level}
            ${type === "tutorial" ? styles.tutorial : ""}
            ${locked ? styles.locked : ""}`;
    const label = `${type === "tutorial" ? "Tutorial" : "Level"} ${number}${locked ? ", zaključan" : ""}`;

    if (href && !locked) {
        return (
            <Link
                href={href}
                className={className}
                style={{ left: `${x}%`, top: `${y}%` }}
                aria-label={label}
            >
                {type === "tutorial" ? <BookOpen className={styles.tutorialIcon} /> : number}
            </Link>
        );
    }

    return (
        <button
            type="button"
            className={className}
            style={{
                left: `${x}%`,
                top: `${y}%`
            }}
            disabled={locked}
            aria-label={label}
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