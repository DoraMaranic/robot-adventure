// Pravila igre: izvršava program (blokove) na levelu i vraća ishod.
// Ne crta ništa, crtanje mape i robota je posebna komponenta.
// Pravila su opisana u docs/pravila-igre.md.

export type Direction = "north" | "east" | "south" | "west";
export type Position = { x: number; y: number };

/** Isti oblik kao backend Level (GET /api/levels/{id}). */
export type Level = {
  id: number;
  name: string;
  difficulty: number;
  width: number;
  height: number;
  walls: Position[];
  start: Position;
  start_direction: Direction;
  goal: Position;
};

/** Program dobiven iz blokova. */
export type Command =
  | { type: "move" }
  | { type: "turn"; side: "left" | "right" }
  | { type: "repeat"; times: number; body: Command[] };

export type Robot = Position & { direction: Direction };

export type Outcome = "success" | "crash" | "notAtGoal" | "empty";

export type RunResult = {
  outcome: Outcome;
  /** Položaj robota nakon svakog koraka, za animaciju. */
  steps: Robot[];
  /** Gdje je robot na kraju. */
  final: Robot;
};

const TURN_RIGHT: Record<Direction, Direction> = { north: "east", east: "south", south: "west", west: "north" };
const TURN_LEFT: Record<Direction, Direction> = { north: "west", west: "south", south: "east", east: "north" };
const STEP: Record<Direction, Position> = {
  north: { x: 0, y: -1 },
  east: { x: 1, y: 0 },
  south: { x: 0, y: 1 },
  west: { x: -1, y: 0 },
};

export function startRobot(level: Level): Robot {
  return { ...level.start, direction: level.start_direction };
}

function isFree(level: Level, p: Position): boolean {
  const inside = p.x >= 0 && p.y >= 0 && p.x < level.width && p.y < level.height;
  return inside && !level.walls.some((w) => w.x === p.x && w.y === p.y);
}

function isGoal(level: Level, p: Position): boolean {
  return p.x === level.goal.x && p.y === level.goal.y;
}

export function runProgram(program: Command[], level: Level): RunResult {
  let robot = startRobot(level);
  const steps: Robot[] = [];

  if (program.length === 0) return { outcome: "empty", steps, final: robot };

  // Vraća ishod ako se program treba prekinuti (cilj ili sudar), inače null.
  const run = (commands: Command[]): Outcome | null => {
    for (const cmd of commands) {
      if (cmd.type === "move") {
        const next = { x: robot.x + STEP[robot.direction].x, y: robot.y + STEP[robot.direction].y };
        if (!isFree(level, next)) return "crash";
        robot = { ...robot, ...next };
        steps.push(robot);
        if (isGoal(level, robot)) return "success";
      } else if (cmd.type === "turn") {
        robot = { ...robot, direction: (cmd.side === "left" ? TURN_LEFT : TURN_RIGHT)[robot.direction] };
        steps.push(robot);
      } else {
        for (let i = 0; i < cmd.times; i++) {
          const stop = run(cmd.body);
          if (stop) return stop;
        }
      }
    }
    return null;
  };

  const outcome = run(program) ?? "notAtGoal";
  return { outcome, steps, final: robot };
}

/** Broj blokova u programu (i oni unutar petlji). */
export function countBlocks(program: Command[]): number {
  return program.reduce((n, cmd) => n + 1 + (cmd.type === "repeat" ? countBlocks(cmd.body) : 0), 0);
}

/** 3 zvjezdice za optimalno rješenje, 2 za do 2 bloka više, inače 1. */
export function countStars(blocksUsed: number, optimalBlocks: number): 1 | 2 | 3 {
  if (blocksUsed <= optimalBlocks) return 3;
  if (blocksUsed <= optimalBlocks + 2) return 2;
  return 1;
}
