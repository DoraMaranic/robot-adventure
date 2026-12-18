import { notFound } from "next/navigation";

import TutorialScreen from "@/components/TutorialScreen/TutorialScreen";
import { allTutorialParams, getTutorial } from "@/game/tutorials";

export function generateStaticParams() {
    return allTutorialParams();
}

export default async function TutorialPage({ params }: PageProps<"/planets/[planet]/tutorial/[number]">) {
    const { planet, number } = await params;
    const tutorial = getTutorial(planet, Number(number));

    if (!tutorial) {
        notFound();
    }

    return <TutorialScreen tutorial={tutorial} planet={planet} />;
}
