"use client";

// Ekran levela: Robi s porukom, mapa planeta, gumbi, Blockly editor i prozor s rezultatom.

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import BlocklyEditor from "@/components/BlocklyEditor/BlocklyEditor";
import GameMap, { STEP_MS } from "@/components/GameMap/GameMap";
import type { RobotMode } from "@/components/GameMap/Robot";
import ResultModal from "@/components/ResultModal/ResultModal";
import { countBlocks, countStars, runProgram, startRobot, type Command, type RunResult } from "@/game/engine";
import type { LevelInfo } from "@/game/levels";

import styles from "./LevelScreen.module.css";

const PLANET_NAMES: Record<string, string> = {
  selo: "Selo",
  vulkan: "Vulkan",
  dzungla: "Džungla",
  led: "Led",
  dvorac: "Dvorac",
};

/** Što Robi kaže dok hoda ili nakon greške. */
const ROBI_SAYS = {
  playing: "Idemo! 🚀",
  success: "Jupiii, uspjeli smo! 🎉",
  crash: "Joj, udario sam! 😵",
  notAtGoal: "Hmm, još nisam stigao… 🤔",
  empty: "Trebam blokove da znam kamo ići!",
};

type Props = {
  info: LevelInfo;
  planet: string;
  number: number;
  /** Kamo vodi gumb nakon uspjeha (priča ili sljedeći level), null = nigdje. */
  next: { href: string; label: string } | null;
};

export default function LevelScreen({ info, planet, number, next }: Props) {
  const { level } = info;
  const getProgram = useRef<(() => Command[]) | null>(null);
  const [result, setResult] = useState<RunResult | null>(null);
  const [blocksUsed, setBlocksUsed] = useState(0);
  const [showModal, setShowModal] = useState(false);

  // Koliko je koraka već prikazano (animacija ide korak po korak).
  const [shown, setShown] = useState(0);
  const playing = result !== null && shown < result.steps.length;

  useEffect(() => {
    if (!result) return;
    if (playing) {
      const timer = setTimeout(() => setShown((n) => n + 1), STEP_MS);
      return () => clearTimeout(timer);
    }
    // Robi je gotov: kratka pauza da se vidi animacija, pa prozor s rezultatom.
    const timer = setTimeout(() => setShowModal(true), result.outcome === "success" ? 900 : 700);
    return () => clearTimeout(timer);
  }, [result, playing, shown]);

  const robot = result && shown > 0 ? result.steps[shown - 1] : startRobot(level);

  let mode: RobotMode = "stand";
  if (playing) mode = "walk";
  else if (result?.outcome === "success") mode = "happy";
  else if (result?.outcome === "crash") mode = "bump";

  const run = () => {
    if (!getProgram.current) return;
    const program = getProgram.current();
    setBlocksUsed(countBlocks(program));
    setShown(0);
    setShowModal(false);
    setResult(runProgram(program, level));
  };

  const reset = () => {
    setResult(null);
    setShowModal(false);
  };

  const bubble = !result ? info.hint : playing ? ROBI_SAYS.playing : ROBI_SAYS[result.outcome];

  return (
    <div className={styles.page} style={{ backgroundImage: `url("/assets/level_maps/map_${planet}1.png")` }}>
      <header className={styles.header}>
        <Link href={`/planets/${planet}`} className={styles.backButton} aria-label="Povratak na mapu levela">
          <ArrowLeft size={24} />
        </Link>
        <p className={styles.planet}>{PLANET_NAMES[planet] ?? planet}</p>
        <h1 className={styles.title}>
          <span className={styles.levelBadge}>{number}</span>
          {level.name}
        </h1>
      </header>

      <main className={styles.main}>
        <section className={styles.left}>
          {/* Robi i njegov oblačić s porukom */}
          <div className={styles.robi}>
            <Image
              src="/assets/robot/gameplay_idle/robot1.png"
              alt=""
              width={90}
              height={90}
              className={styles.robiImage}
            />
            <p key={bubble} className={styles.bubble}>
              {bubble}
            </p>
          </div>

          <div className={styles.board}>
            <GameMap level={level} planet={planet} robot={robot} mode={mode} />
          </div>

          <div className={styles.buttons}>
            <button type="button" className={styles.runButton} onClick={run} disabled={playing}>
              <Image src="/assets/ui/play.png" alt="" width={34} height={34} />
              Pokreni
            </button>
            <button type="button" className={styles.resetButton} onClick={reset} disabled={!result}>
              <Image src="/assets/ui/again.png" alt="" width={30} height={30} />
              Ispočetka
            </button>
          </div>
        </section>

        <section className={styles.editor}>
          <p className={styles.editorTitle}>Složi blokove za Robija</p>
          <div className={styles.editorArea}>
                      <BlocklyEditor
              fillAvailableSpace
              onReady={(fn) => (getProgram.current = fn)}
          />
            {/* Dok Robi hoda, blokovi se ne mogu mijenjati. */}
            {playing && <div className={styles.editorLock} />}
          </div>
        </section>
      </main>

      {showModal && result && (
        <ResultModal
          outcome={result.outcome}
          stars={countStars(blocksUsed, info.optimalBlocks)}
          blocksUsed={blocksUsed}
          optimalBlocks={info.optimalBlocks}
          next={next}
          mapHref={`/planets/${planet}`}
          onRetry={reset}
        />
      )}
    </div>
  );
}
