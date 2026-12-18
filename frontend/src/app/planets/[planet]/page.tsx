import styles from "./page.module.css";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import Image from "next/image";
import Level from "@/components/Level/Level";
import LandscapeOnly from "@/components/LandscapeOnly/LandscapeOnly";
import { getLevel } from "@/game/levels";
import { getTutorial } from "@/game/tutorials";

const planetMaps = {
    selo: {
        name: "Selo",
        map: "/assets/level_maps/map_selo1.png"
    },
    vulkan: {
        name: "Vulkan",
        map: "/assets/level_maps/map_vulkan1.png"
    },
    dzungla: {
        name: "Džungla",
        map: "/assets/level_maps/map_dzungla1.png"
    },
    led: {
        name: "Led",
        map: "/assets/level_maps/map_led1.png"
    },
    dvorac: {
        name: "Dvorac",
        map: "/assets/level_maps/map_dvorac1.png"
    }
};

export function generateStaticParams() {
    return Object.keys(planetMaps).map((planet) => ({
        planet
    }));
}

type PageProps = {
    params: Promise<{
        planet: string;
    }>;
};

type MapTask = {
    id: number;
    number: number;
    type: "level" | "tutorial";
    x: number;
    y: number;
};

const mapTasks: MapTask[] = [
    { id: 1, number: 1, type: "tutorial", x: 8, y: 81 },
    { id: 2, number: 1, type: "level", x: 23, y: 78 },
    { id: 3, number: 2, type: "level", x: 43, y: 72 },
    { id: 4, number: 2, type: "tutorial", x: 61, y: 69 },
    { id: 5, number: 3, type: "level", x: 63, y: 53 },
    { id: 6, number: 4, type: "level", x: 78, y: 55 },
    { id: 7, number: 3, type: "tutorial", x: 30, y: 38 },
    { id: 8, number: 5, type: "level", x: 57, y: 40 },
    { id: 9, number: 6, type: "level", x: 94, y: 27 }
];

/** Postoji li level ili priča za ovo mjesto na mapi. */
function exists(planet: string, task: MapTask): boolean {
    return task.type === "level"
        ? getLevel(planet, task.number) !== undefined
        : getTutorial(planet, task.number) !== undefined;
}

export default async function LevelMapPage({ params }: PageProps) {
    const { planet } = await params;

    const world = planetMaps[planet as keyof typeof planetMaps];

    if (!world) {
        notFound();
    }

    return (
        <LandscapeOnly>
            <div
                className={styles.levelMapPage}
                style={{ backgroundImage: `url("${world.map}")` }}
            >
                <header className={styles.header}>
                    <Link
                        href="/planets"
                        className={styles.backButton}
                        aria-label="Povratak na planete"
                    >
                        <ArrowLeft size={24} />
                    </Link>

                    <p className={styles.name}>RoboPathFinder</p>
                    <h1 className={styles.title}>{world.name}</h1>
                </header>

                <main className={styles.mainPage}>

                    <div className={styles.levelsContainer}>
                        <Image
                            src={world.map}
                            alt={`Mapa planeta ${world.name}`}
                            width={1920}
                            height={1080}
                            className={styles.mapImage}
                        />
                        {mapTasks.map((task) => (
                            <Level
                                key={task.id}
                                number={task.number}
                                type={task.type}
                                x={task.x}
                                y={task.y}
                                // Otključano je sve što već postoji (leveli i priče u src/game).
                                locked={!exists(planet, task)}
                                href={`/planets/${planet}/${task.type === "level" ? "level" : "tutorial"}/${task.number}`}
                            />
                        ))}
                    </div>
                </main>
            </div>
        </LandscapeOnly>
    );

}