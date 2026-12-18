"use client";

// Robi: sprite koji se mijenja ovisno o smjeru, uz animaciju hodanja.

import { useEffect, useState } from "react";

import type { Direction } from "@/game/engine";

import styles from "./GameMap.module.css";

export type RobotMode = "stand" | "walk" | "bump" | "happy";

const frames = (name: string, count: number) =>
  Array.from({ length: count }, (_, i) => `/assets/robot/${name}${i + 1}.png`);

const HAPPY = frames("gameplay_idle/robot", 18);
const WALK: Record<Direction, string[]> = {
  east: frames("gameplay_walking/robot_desno", 8),
  west: frames("gameplay_walking/robot_desno", 8), // ista slika, zrcaljena
  north: frames("gameplay_walking/robot_iza", 3),
  south: frames("gameplay_walking/robot_naprijed", 3),
};

type Props = { direction: Direction; mode: RobotMode };

export default function Robot({ direction, mode }: Props) {
  const [frame, setFrame] = useState(0);
  const animated = mode === "walk" || mode === "happy";

  // Učitaj sve slike unaprijed da animacija ne trepće.
  useEffect(() => {
    for (const src of [...HAPPY, ...WALK.east, ...WALK.north, ...WALK.south]) new Image().src = src;
  }, []);

  useEffect(() => {
    if (!animated) return;
    const id = setInterval(() => setFrame((f) => f + 1), 90);
    return () => clearInterval(id);
  }, [animated]);

  const images = mode === "happy" ? HAPPY : WALK[direction];
  const src = animated ? images[frame % images.length] : images[0];
  const mirrored = mode !== "happy" && direction === "west";

  return (
    <div
      role="img"
      aria-label="Robi"
      className={`${styles.robot} ${mode === "bump" ? styles.bump : ""} ${mode === "happy" ? styles.happy : ""}`}
      style={{ backgroundImage: `url(${src})`, transform: mirrored ? "scaleX(-1)" : undefined }}
    />
  );
}
