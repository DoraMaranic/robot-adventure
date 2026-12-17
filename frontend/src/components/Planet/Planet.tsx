import styles from "./Planet.module.css";
import Image from "next/image";
import { Lock } from "lucide-react";

type PlanetData = {
    name: string;
    image: string;
    locked: boolean;
    selected: boolean;
    onSelect: () => void;
};

export default function Planet({ name, image, locked, selected, onSelect }: PlanetData){
    return(
        <button type="button" 
            className={`${styles.planet} ${locked ? styles.locked : ""} ${selected ? styles.selected : ""}`}
            disabled={locked} //onemogućava korištenje gumba
            onClick={onSelect}  //funkcija prilikom klika
            aria-pressed={selected}
        >
            <span className={styles.imageContainer}>
                <Image
                    src={image}
                    alt={name}
                    width={200}
                    height={200}
                    className={styles.planetImage}
                />

                {locked && (
                    <span className={styles.lockIcon}>
                        <Lock size={24} />
                    </span>
                )}
            </span>

            <span className={styles.planetName}> {name} </span>
        </button>
    );
}