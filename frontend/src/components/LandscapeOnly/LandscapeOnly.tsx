import styles from "./LandscapeOnly.module.css";
import { Smartphone, RotateCw, ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import Link from "next/link";

type LandscapeOnlyProps = {
    children: ReactNode;
};

export default function LandscapeOnly({
    children
}: LandscapeOnlyProps) {
    return (
        <>
            <div className={styles.content}>
                {children}
            </div>

            <div className={styles.rotateScreen}>
                <p className={styles.name}>
                    RoboPathFinder
                </p>

                <div className={styles.icons}>
                    <Smartphone size={90} />
                    <RotateCw size={40} />
                </div>

                <h1>Okreni uređaj!</h1>

                <p className={styles.description}>
                    Za nastavak avanture okreni
                    svoj uređaj vodoravno.
                </p>

                <Link href="/planets" className={styles.back}>
                    <ArrowLeft size={20} />
                    Povratak na planete
                </Link>
            </div>
        </>
    );
}