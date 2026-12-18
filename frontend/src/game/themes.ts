// Slike pločica za svaki planet (iz public/assets/gameplay).

type Theme = {
  /** Pločica po kojoj Robi hoda. */
  floor: string;
  /** Pločica ispod prepreke. */
  wallFloor: string;
  /** Slike prepreka (bira se po polju). Prazno = prepreka je samo wallFloor (npr. lava). */
  obstacles: string[];
  goal: string;
};

const g = (path: string) => `/assets/gameplay/${path}.png`;

export const THEMES: Record<string, Theme> = {
  selo: {
    floor: g("selo/tlo2"),
    wallFloor: g("selo/tlo1"),
    obstacles: [g("selo/drvo"), g("selo/sijeno"), g("selo/grm"), g("selo/cvijece")],
    goal: g("selo/cilj"),
  },
  vulkan: {
    floor: g("vulkan/tlo2"),
    wallFloor: g("vulkan/tlo3"),
    obstacles: [],
    goal: g("vulkan/cilj"),
  },
  dzungla: {
    floor: g("dzungla/tlo2"),
    wallFloor: g("dzungla/tlo1"),
    obstacles: [g("dzungla/drvo1"), g("dzungla/grm1"), g("dzungla/stijena1"), g("dzungla/drvo2")],
    goal: g("dzungla/cilj"),
  },
  led: {
    floor: g("zima/tlo1"),
    wallFloor: g("zima/tlo1"),
    obstacles: [g("zima/snjegovic"), g("zima/iglu"), g("zima/drvo"), g("zima/grm")],
    goal: g("zima/cilj"),
  },
  dvorac: {
    floor: g("dvorac/tlo1"),
    wallFloor: g("dvorac/tlo2"),
    obstacles: [g("dvorac/kula"), g("dvorac/bacva"), g("dvorac/ograda")],
    goal: g("dvorac/cilj"),
  },
};

/** Uvijek ista prepreka za isto polje. */
export function obstacleAt(theme: Theme, x: number, y: number): string | null {
  if (theme.obstacles.length === 0) return null;
  return theme.obstacles[(x * 7 + y * 3) % theme.obstacles.length];
}
