import type { Level } from "@/game/engine";

// Na serveru (Next server komponente) koristi se API_URL, npr. http://backend:8000/api u Dockeru.
// NEXT_PUBLIC_API_URL je adresa koju vidi preglednik.
const API_URL =
  (typeof window === "undefined" ? process.env.API_URL : undefined) ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:8000/api";

export class ApiError extends Error {
  constructor(
    public status: number,
    path: string,
  ) {
    super(`API greška ${status}: ${path}`);
  }
}

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
  if (!res.ok) {
    throw new ApiError(res.status, path);
  }
  return res.json() as Promise<T>;
}

/** Kao apiGet, ali vraća null kad nečega nema (404). */
async function apiGetOrNull<T>(path: string): Promise<T | null> {
  try {
    return await apiGet<T>(path);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export type HealthResponse = {
  status: string;
  app: string;
  environment: string;
};

/** GET /api/planets */
export type Planet = {
  id: number;
  slug: string;
  name: string;
  number: number;
  level_count: number;
};

export type LevelSummary = {
  id: number;
  number: number;
  name: string;
  difficulty: number;
};

/** GET /api/planets/{slug} */
export type PlanetDetail = Planet & { levels: LevelSummary[] };

/** GET /api/planets/{slug}/levels/{number} */
export type ApiLevel = Level & {
  planet: string;
  number: number;
  hint: string;
  optimal_blocks: number;
};

export function getPlanets(): Promise<Planet[]> {
  return apiGet<Planet[]>("/planets");
}

export function getPlanet(slug: string): Promise<PlanetDetail | null> {
  return apiGetOrNull<PlanetDetail>(`/planets/${encodeURIComponent(slug)}`);
}

export function getPlanetLevel(slug: string, number: number): Promise<ApiLevel | null> {
  return apiGetOrNull<ApiLevel>(`/planets/${encodeURIComponent(slug)}/levels/${number}`);
}
