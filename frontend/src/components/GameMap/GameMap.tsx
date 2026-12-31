"use client";

// Mapa levela: pločice planeta, prepreke, cilj i Robi.

import type { Level, Robot as RobotState } from "@/game/engine";
import { obstacleAt, THEMES } from "@/game/themes";

import Robot, { type RobotMode } from "./Robot";
import styles from "./GameMap.module.css";

/** Koliko traje jedan korak robota (ms). */
export const STEP_MS = 450;

type Props = {
  level: Level;
  planet: string;
  robot: RobotState;
  mode: RobotMode;
};

export default function GameMap({ level, planet, robot, mode }: Props) {
  const theme = THEMES[planet] ?? THEMES.selo;

  const cells = [];
  for (let y = 0; y < level.height; y++) {
    for (let x = 0; x < level.width; x++) {
      const isWall = level.walls.some((w) => w.x === x && w.y === y);
      const isGoal = level.goal.x === x && level.goal.y === y;
      const sprite = isWall ? obstacleAt(theme, x, y) : isGoal ? theme.goal : null;
      cells.push(
        <div
          key={`${x}-${y}`}
          className={styles.cell}
          style={{ backgroundImage: `url(${isWall ? theme.wallFloor : theme.floor})` }}
        >
          {sprite && (
            <div
              className={`${styles.sprite} ${isGoal ? styles.goal : ""}`}
              style={{ backgroundImage: `url(${sprite})` }}
            />
          )}
        </div>,
      );
    }
  }

  const mapRatio = level.width / level.height;

  return (
    <div className={styles.map} style={{
        maxWidth: `min(100%,calc(${level.width} * var(--map-tile-size, 120px)),calc(var(--map-max-height, ${level.height * 120}px) * ${mapRatio})`
      }}
    >
      <div className={styles.grid} style={{ gridTemplateColumns: `repeat(${level.width}, 1fr)` }}>
        {cells}
      </div>

      {/* Robi se pomiče preko mape (CSS transition na left/top). */}
      <div
        className={styles.robotSlot}
        style={{
          width: `${100 / level.width}%`,
          height: `${100 / level.height}%`,
          left: `${(robot.x * 100) / level.width}%`,
          top: `${(robot.y * 100) / level.height}%`,
          transition: `left ${STEP_MS * 0.8}ms linear, top ${STEP_MS * 0.8}ms linear`,
        }}
      >
        <Robot direction={robot.direction} mode={mode} />
      </div>
    </div>
  );
}
