// Priče (knjige na mapi) koje prije levela objasne što se uči.
// Svaka priča ima nekoliko scena: Robi u selu izvrši mali program, a oblačić objasni što se događa.

import type { Command, Level } from "./engine";

export type Scene = {
  /** Naslov scene (veliko, iznad animacije). */
  title: string;
  /** Što Robi kaže. */
  bubble: string;
  /** Što Robi kaže kad završi (ako nije zadano, ostaje `bubble`). */
  doneBubble?: string;
  level: Level;
  program: Command[];
  /** Robi se umara: svaki korak je sporiji, a oblačić se mijenja. */
  tired?: boolean;
};

export type Tutorial = {
  /** Poruka na vrhu: što se uči u ovoj priči. */
  lesson: string;
  title: string;
  scenes: Scene[];
  /** Na koji level vodi gumb na kraju priče. */
  nextLevel: number;
};

const move: Command = { type: "move" };
const left: Command = { type: "turn", side: "left" };
const right: Command = { type: "turn", side: "right" };
const repeat = (times: number, body: Command[]): Command => ({ type: "repeat", times, body });

/** Ravan put zadane dužine, Robi kreće lijevo i ide prema zastavici desno. */
const straight = (length: number): Level => ({
  id: 0, name: "", difficulty: 1, width: length, height: 1,
  walls: [], start: { x: 0, y: 0 }, start_direction: "east", goal: { x: length - 1, y: 0 },
});

const TUTORIALS: Record<string, Tutorial[]> = {
  selo: [
    {
      lesson: "Naučit ćeš: kako Robi hoda i okreće se",
      title: "Upoznaj Robija",
      nextLevel: 1,
      scenes: [
        {
          title: "Ovo je Robi!",
          bubble: "Bok! Ja sam Robi. Izgubio sam se u selu i trebam tvoju pomoć da stignem do zastavice. 🏁",
          level: straight(4),
          program: [],
        },
        {
          title: "Blok „idi naprijed”",
          bubble: "Ja slušam blokove, jedan po jedan, odozgo prema dolje.",
          doneBubble: "Svaki blok „idi naprijed” = jedan moj korak. Tri bloka, tri koraka!",
          level: straight(4),
          program: [move, move, move],
        },
        {
          title: "Blokovi „okreni se”",
          bubble: "Kad se put zavije, moram se okrenuti.",
          doneBubble: "Okrećem se na mjestu, a onda idem naprijed u novom smjeru!",
          level: {
            id: 0, name: "", difficulty: 1, width: 3, height: 3,
            walls: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }],
            start: { x: 0, y: 2 }, start_direction: "east", goal: { x: 2, y: 0 },
          },
          program: [move, move, left, move, move],
        },
      ],
    },
    {
      lesson: "Naučit ćeš: blok „ponovi” (petlja)",
      title: "Robi se umorio",
      nextLevel: 3,
      scenes: [
        {
          title: "Puno istih koraka…",
          bubble: "Ovaj put je baš dugačak!",
          level: straight(7),
          program: [move, move, move, move, move, move],
          tired: true,
        },
        {
          title: "Blok „ponovi”",
          bubble: "Što ako kažem samo jednom: „ponovi 6 puta: idi naprijed”?",
          doneBubble: "Jupi! Isti put, a samo 2 bloka. Uopće se nisam umorio! 🎉",
          level: straight(7),
          program: [repeat(6, [move])],
        },
        {
          title: "Zapamti!",
          bubble: "Kad vidiš da se isti blok ponavlja, stavi ga u „ponovi” i upiši koliko puta. Manje blokova = više zvjezdica! ⭐",
          level: straight(7),
          program: [repeat(6, [move])],
        },
      ],
    },
    {
      lesson: "Naučit ćeš: uzorke – više blokova u „ponovi”",
      title: "Uzorci",
      nextLevel: 5,
      scenes: [
        {
          title: "Opet isto, ali drugačije…",
          bubble: "Stepenice! Naprijed, lijevo, naprijed, desno…",
          level: {
            id: 0, name: "", difficulty: 2, width: 4, height: 4,
            walls: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 3, y: 3 }, { x: 2, y: 3 }],
            start: { x: 0, y: 3 }, start_direction: "east", goal: { x: 3, y: 0 },
          },
          program: [move, left, move, right, move, left, move, right, move, left, move],
          tired: true,
        },
        {
          title: "Uzorak u bloku „ponovi”",
          bubble: "„Naprijed, lijevo, naprijed, desno” je uzorak. Cijeli uzorak stane u „ponovi”!",
          doneBubble: "Super! U „ponovi” možeš staviti koliko god blokova želiš. 🧩",
          level: {
            id: 0, name: "", difficulty: 2, width: 4, height: 4,
            walls: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 3, y: 3 }, { x: 2, y: 3 }],
            start: { x: 0, y: 3 }, start_direction: "east", goal: { x: 3, y: 0 },
          },
          program: [repeat(3, [move, left, move, right])],
        },
      ],
    },
  ],
};

export function getTutorial(planet: string, number: number): Tutorial | undefined {
  return TUTORIALS[planet]?.[number - 1];
}

export function allTutorialParams(): { planet: string; number: string }[] {
  return Object.entries(TUTORIALS).flatMap(([planet, list]) =>
    list.map((_, i) => ({ planet, number: String(i + 1) })),
  );
}

/** Broj priče koja dolazi prije zadanog levela (npr. priča 2 prije levela 3), ako postoji. */
export function tutorialBeforeLevel(planet: string, level: number): number | undefined {
  const index = TUTORIALS[planet]?.findIndex((t) => t.nextLevel === level) ?? -1;
  return index === -1 ? undefined : index + 1;
}
