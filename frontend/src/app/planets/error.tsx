"use client";

// Prikazuje se kad backend nije dostupan ili vrati grešku.
export default function PlanetsError({ retry }: { error: Error; retry: () => void }) {
    return (
        <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-[#182348] p-8 text-center text-white">
            <h1 className="text-3xl font-extrabold">Robi ne može doći do baze 🛰️</h1>
            <p className="max-w-md text-lg">Poslužitelj trenutno nije dostupan. Pokušaj ponovno za koji trenutak.</p>
            <button
                type="button"
                onClick={() => retry()}
                className="rounded-full bg-[#40D9CB] px-6 py-3 text-lg font-bold text-[#182348]"
            >
                Pokušaj ponovno
            </button>
        </div>
    );
}
