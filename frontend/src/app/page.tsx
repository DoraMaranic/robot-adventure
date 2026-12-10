import { Suspense } from "react";

import { apiGet, type HealthResponse } from "@/lib/api";

async function BackendStatus() {
  let status: string;
  try {
    const health = await apiGet<HealthResponse>("/health");
    status = `${health.app}: ${health.status}`;
  } catch {
    status = "Backend nije dostupan";
  }
  return <>{status}</>;
}

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-8 text-center">
      <h1 className="text-4xl font-bold">RoboPathFinder</h1>
      <p className="max-w-md text-lg text-zinc-600 dark:text-zinc-400">
        Složi blokove naredbi i dovedi robota do cilja!
      </p>
      <p className="rounded bg-zinc-100 px-3 py-1 font-mono text-sm dark:bg-zinc-800">
        <Suspense fallback="Provjeravam backend…">
          <BackendStatus />
        </Suspense>
      </p>
    </main>
  );
}
