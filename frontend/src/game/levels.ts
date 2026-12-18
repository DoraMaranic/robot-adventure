// Leveli dolaze s backenda (GET /api/planets/{planet}/levels/{number}).
// Podaci levela su u backend/app/db/seed.py.
// Koordinate: x ide udesno, y prema dolje, (0, 0) je gore lijevo.

import { getPlanetLevel } from "@/lib/api";

import type { Level } from "./engine";

export type LevelInfo = {
  level: Level;
  /** Što Robi kaže u oblačiću na početku. */
  hint: string;
  /** Najmanji broj blokova za rješenje (za 3 zvjezdice). */
  optimalBlocks: number;
};

/** Level po planetu i rednom broju (1, 2, 3...), undefined ako ne postoji. */
export async function getLevel(planet: string, number: number): Promise<LevelInfo | undefined> {
  if (!Number.isInteger(number) || number < 1) return undefined;
  const data = await getPlanetLevel(planet, number);
  if (!data) return undefined;

  const { hint, optimal_blocks, ...level } = data;
  return { level, hint, optimalBlocks: optimal_blocks };
}
