"use client";
import styles from "./page.module.css";
import Planet from "@/components/Planet/Planet";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

const planets = [
    {
        id: 1,
        slug: "selo",
        name: "Selo",
        image: "/assets/planets/selo.png",
        locked: false
    },
    {
        id: 2,
        name: "Vulkan",
        slug: "vulkan",
        image: "/assets/planets/vulkan.png",
        locked: true
    },
    {
        id: 3,
        name: "Džungla",
        slug: "dzungla",
        image: "/assets/planets/dzungla.png",
        locked: true
    },
    {
        id: 4,
        name: "Led",
        slug: "led",
        image: "/assets/planets/led.png",
        locked: true
    },
    {
        id: 5,
        name: "Dvorac",
        slug: "dvorac",
        image: "/assets/planets/dvorac.png",
        locked: true
    }
];

export default function PlanetsPage() {
    const [selectedPlanet, setSelectedPlanet] = useState<number | null>(null);
    const router = useRouter();

    return (
        <div className={styles.planetsPage}>
            <header className={styles.header}>
                <Link href="/" className={styles.backButton}
                    aria-label="Povratak na početnu stranicu">
                    <ArrowLeft size={24} />
                </Link>
                <p className={styles.name}>RoboPathFinder</p>
            </header>

            <main className={styles.mainPage}>
                <h1 className={styles.title}> Odaberi svoj planet! </h1>
                <p className={styles.subtitle}> Tvoja svemirska avantura počinje ovdje!</p>
                <div className={styles.planetsContainer}>
                    <svg
                        className={styles.planetPath}
                        viewBox="0 0 1000 400"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                    >
                        <path
                            d="M100 260
                            C150 260, 250 100, 300 100
                            S450 230, 500 230
                            S650 70, 700 70
                            S850 240, 900 240"
                        />
                    </svg>

                    <svg
                        className={styles.planetPathVertical}
                        viewBox="0 0 400 1000"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                    >
                        <path
                            d="M100 80
                            C100 180, 300 180, 300 280
                            C300 380, 100 380, 100 480
                            C100 580, 300 580, 300 680
                            C300 780, 100 780, 100 880"
                        />
                    </svg>

                    {planets.map((planet) => (
                        <Planet
                            key={planet.id}
                            name={planet.name}
                            image={planet.image}
                            locked={planet.locked}
                            selected={selectedPlanet === planet.id}
                            onSelect={() => {
                                setSelectedPlanet(planet.id);
                                router.push(`/planets/${planet.slug}`);
                            }}
                        />
                    ))} 
                </div>
            </main>
        </div>
    );
}