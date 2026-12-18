import { notFound } from "next/navigation";

import LevelScreen from "@/components/LevelScreen/LevelScreen";
import { allLevelParams, getLevel } from "@/game/levels";
import { tutorialBeforeLevel } from "@/game/tutorials";

export function generateStaticParams() {
    return allLevelParams();
}

export default async function LevelPage({ params }: PageProps<"/planets/[planet]/level/[number]">) {
    const { planet, number } = await params;
    const n = Number(number);
    const info = getLevel(planet, n);

    if (!info) {
        notFound();
    }

    // Nakon levela ide se na sljedeću priču (knjigu) ako postoji, inače na sljedeći level.
    const story = tutorialBeforeLevel(planet, n + 1);
    let next: { href: string; label: string } | null = null;
    if (story !== undefined) {
        next = { href: `/planets/${planet}/tutorial/${story}`, label: "Nova priča 📖" };
    } else if (getLevel(planet, n + 1)) {
        next = { href: `/planets/${planet}/level/${n + 1}`, label: "Sljedeći level →" };
    }

    return <LevelScreen info={info} planet={planet} number={n} next={next} />;
}
