import { getPlanets } from "@/lib/api";

import PlanetPicker from "./PlanetPicker";

export default async function PlanetsPage() {
    const planets = await getPlanets();

    return (
        <PlanetPicker
            planets={planets.map((planet) => ({
                id: planet.id,
                slug: planet.slug,
                name: planet.name,
                image: `/assets/planets/${planet.slug}.png`,
                // Planet bez levela još se ne može igrati.
                locked: planet.level_count === 0,
            }))}
        />
    );
}
