"use client";

// Tko igra. Bez prijave igrač je gost (anonimni način): igra normalno,
// ali mu se ništa ne sprema, ni na backendu ni u pregledniku.
// Kad prijava bude gotova, SessionProvider će dobiti prijavljenog korisnika.

import { createContext, useContext, type ReactNode } from "react";

export type User = {
  id: number;
  name: string;
};

type Session = {
  /** null = gost (nije prijavljen). */
  user: User | null;
  isAnonymous: boolean;
};

const ANONYMOUS: Session = { user: null, isAnonymous: true };

const SessionContext = createContext<Session>(ANONYMOUS);

export function SessionProvider({ user = null, children }: { user?: User | null; children: ReactNode }) {
  const session: Session = user ? { user, isAnonymous: false } : ANONYMOUS;
  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
}

export function useSession(): Session {
  return useContext(SessionContext);
}
