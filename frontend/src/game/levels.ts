// Testni leveli za planet Selo dok backend nema levele (issue #16).
// Kad backend bude gotov, `level` dolazi s apiGet("/levels/...").
// Koordinate: x ide udesno, y prema dolje, (0, 0) je gore lijevo.

import type { Level } from "./engine";

export type LevelInfo = {
  level: Level;
  /** Što Robi kaže u oblačiću na početku. */
  hint: string;
  /** Najmanji broj blokova za rješenje (za 3 zvjezdice). */
  optimalBlocks: number;
};

const LEVELS: Record<string, LevelInfo[]> = {
  selo: [
    {
      level: {
        id: 1, name: "Prvi koraci", difficulty: 1, width: 5, height: 1,
        walls: [],
        start: { x: 0, y: 0 }, start_direction: "east", goal: { x: 4, y: 0 },
      },
      hint: "Bok, ja sam Robi! Dovedi me do zastavice blokom „idi naprijed”.",
      optimalBlocks: 4,
    },
    {
      level: {
        id: 2, name: "Zavoj lijevo", difficulty: 1, width: 4, height: 4,
        walls: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 1, y: 2 }, { x: 2, y: 2 }],
        start: { x: 0, y: 3 }, start_direction: "east", goal: { x: 3, y: 0 },
      },
      hint: "Na kraju puta moram skrenuti. Okrećem se na mjestu!",
      optimalBlocks: 7,
    },
    {
      level: {
        id: 3, name: "Dugi put", difficulty: 2, width: 7, height: 3,
        walls: [{ x: 1, y: 0 }, { x: 3, y: 0 }, { x: 5, y: 0 }, { x: 0, y: 2 }, { x: 2, y: 2 }, { x: 4, y: 2 }, { x: 6, y: 2 }],
        start: { x: 0, y: 1 }, start_direction: "east", goal: { x: 6, y: 1 },
      },
      hint: "Dugačak put! Sjeti se kako sam se umorio… Probaj blok „ponovi”.",
      optimalBlocks: 2,
    },
    {
      level: {
        id: 4, name: "Zavoj desno", difficulty: 1, width: 4, height: 4,
        walls: [{ x: 1, y: 1 }, { x: 2, y: 1 }, { x: 1, y: 2 }, { x: 2, y: 2 }, { x: 0, y: 3 }, { x: 1, y: 3 }],
        start: { x: 0, y: 0 }, start_direction: "east", goal: { x: 3, y: 3 },
      },
      hint: "Sad skrećem na drugu stranu. Možeš li ravne dijelove puta složiti s „ponovi”?",
      optimalBlocks: 5,
    },
    {
      level: {
        id: 5, name: "Stepenice", difficulty: 2, width: 5, height: 5,
        walls: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 4, y: 3 }, { x: 2, y: 4 }, { x: 3, y: 4 }, { x: 4, y: 4 }],
        start: { x: 0, y: 4 }, start_direction: "east", goal: { x: 4, y: 0 },
      },
      hint: "Stepenice se ponavljaju… vidiš li uzorak?",
      optimalBlocks: 5,
    },
  ],
};

/** Level po planetu i rednom broju (1, 2, 3...). */
export function getLevel(planet: string, number: number): LevelInfo | undefined {
  return LEVELS[planet]?.[number - 1];
}

/** Svi postojeći leveli, za generateStaticParams. */
export function allLevelParams(): { planet: string; number: string }[] {
  return Object.entries(LEVELS).flatMap(([planet, levels]) =>
    levels.map((_, i) => ({ planet, number: String(i + 1) })),
  );
}
