"use client";

// Priča (knjiga na mapi): scene u kojima Robi pokazuje novi blok prije sljedećeg levela.

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";

import GameMap from "@/components/GameMap/GameMap";
import type { RobotMode } from "@/components/GameMap/Robot";
import { runProgram, startRobot } from "@/game/engine";
import type { Tutorial } from "@/game/tutorials";

import BlockPreview from "./BlockPreview";
import styles from "./TutorialScreen.module.css";

const STEP_MS = 1000;

/** Kako se umorni Robi žali, ovisno o tome koliko je puta prošao. */
function tiredBubble(progress: number): string {
  if (progress < 0.35) return "Korak… korak… korak…";
  if (progress < 0.7) return "Uf… opet isto… 😮‍💨";
  if (progress < 1) return "Još jedan… pa još jedan… 😩";
  return "Umoran sam! Stalno ponavljam isto. Mora postojati lakši način! 😓";
}

type Props = {
  tutorial: Tutorial;
  planet: string;
};

export default function TutorialScreen({ tutorial, planet }: Props) {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [shown, setShown] = useState(0);
  // Mijenja se kad treba ponovno pokrenuti animaciju iste scene.
  const [run, setRun] = useState(0);

  const scene = tutorial.scenes[sceneIndex];
  const result = runProgram(scene.program, scene.level);
  const steps = result.steps;
  const playing = shown < steps.length;

  useEffect(() => {
    if (!playing) return;
    // Umorni Robi je svakim korakom sporiji.
    const delay = shown === 0 ? 3000 : scene.tired ? STEP_MS + shown * 90 : STEP_MS;
    const timer = setTimeout(() => setShown((n) => n + 1), delay);
    return () => clearTimeout(timer);
  }, [playing, shown, scene.tired, run]);

  const goTo = (index: number) => {
    setSceneIndex(index);
    setShown(0);
  };

  const replay = () => {
    setShown(0);
    setRun((r) => r + 1);
  };

  const robot = shown > 0 ? steps[shown - 1] : startRobot(scene.level);

  let mode: RobotMode = "stand";
  if (scene.program.length === 0) mode = "happy";
  else if (playing && shown > 0) mode = "walk";
  else if (!playing && result.outcome === "success" && !scene.tired) mode = "happy";

  let bubble = scene.bubble;
  if (scene.tired && shown > 0) bubble = tiredBubble(shown / steps.length);
  else if (!playing && scene.doneBubble) bubble = scene.doneBubble;

  // Koji blok svijetli: za ravan program onaj koji se upravo izvršava, a "ponovi" cijelo vrijeme.
  const hasRepeat = scene.program.some((c) => c.type === "repeat");
  const active = !playing || shown === 0 ? -1 : hasRepeat ? 0 : shown - 1;

  const last = sceneIndex === tutorial.scenes.length - 1;

  return (
    <div className={styles.page} style={{ backgroundImage: `url("/assets/level_maps/map_${planet}1.png")` }}>
      <header className={styles.header}>
        <Link href={`/planets/${planet}`} className={styles.backButton} aria-label="Povratak na mapu levela">
          <ArrowLeft size={24} />
        </Link>
        <h1 className={styles.headerTitle}>
          <BookOpen size={26} /> {tutorial.title}
        </h1>
      </header>

      {/* Poruka na vrhu: što učimo */}
      <p className={`${styles.lesson} ${sceneIndex !== 0 ? styles.laterLesson : ""}`}>
        {tutorial.lesson}
      </p>

      <main className={styles.main}>
        <h2 key={`t${sceneIndex}`} className={styles.sceneTitle}>
          {scene.title}
        </h2>

        <div className={styles.stage}>
          <div className={styles.left}>
            <div className={styles.robi}>
              <Image
                src="/assets/robot/gameplay_idle/robot1.png"
                alt=""
                width={90}
                height={90}
                className={`${styles.robiImage} ${scene.tired && shown > steps.length / 2 ? styles.robiTired : ""}`}
              />
              <p key={bubble} className={styles.bubble}>
                {bubble}
              </p>
            </div>
            <div className={styles.board}>
              <GameMap level={scene.level} planet={planet} robot={robot} mode={mode} />
            </div>
          </div>

          {scene.program.length > 0 && <BlockPreview program={scene.program} active={active} />}
        </div>

        <div className={styles.nav}>
          <button
            type="button"
            className={styles.navButton}
            onClick={() => goTo(sceneIndex - 1)}
            disabled={sceneIndex === 0}
          >
            ← Natrag
          </button>

          <div className={styles.dots} aria-label={`Scena ${sceneIndex + 1} od ${tutorial.scenes.length}`}>
            {tutorial.scenes.map((_, i) => (
              <span key={i} className={i === sceneIndex ? styles.dotActive : styles.dot} />
            ))}
          </div>

          {scene.program.length > 0 && (
            <button type="button" className={styles.navButton} onClick={replay} disabled={playing}>
              ↺ Pogledaj opet
            </button>
          )}

          {last ? (
            <Link href={`/planets/${planet}/level/${tutorial.nextLevel}`} className={styles.goButton}>
              Kreni na Level {tutorial.nextLevel} →
            </Link>
          ) : (
            <button type="button" className={styles.goButton} onClick={() => goTo(sceneIndex + 1)}>
              Dalje →
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
