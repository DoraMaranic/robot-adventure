"use client";

import type { Block, WorkspaceSvg } from "blockly";
import { useEffect, useRef } from "react";

import type { Command } from "@/game/engine";

import { BLOCKS, TOOLBOX } from "./blocks";

// Pretvara spojene blokove u program (popis naredbi).
function toProgram(block: Block | null): Command[] {
  const program: Command[] = [];
  for (let b = block; b; b = b.getNextBlock()) {
    if (b.type === "robot_move") program.push({ type: "move" });
    if (b.type === "robot_turn_left") program.push({ type: "turn", side: "left" });
    if (b.type === "robot_turn_right") program.push({ type: "turn", side: "right" });
    if (b.type === "robot_repeat") {
      program.push({
        type: "repeat",
        times: Number(b.getFieldValue("TIMES")),
        body: toProgram(b.getInputTargetBlock("DO")),
      });
    }
  }
  return program;
}

type Props = {
  /** Dobije funkciju koja vraća trenutni program ispod "kad krene". */
  onReady: (getProgram: () => Command[]) => void;
};

export default function BlocklyEditor({ onReady }: Props) {
  const editorRef = useRef<HTMLDivElement>(null);
  const onReadyRef = useRef(onReady);

  useEffect(() => {
    let workspace: WorkspaceSvg | null = null;
    let cancelled = false;

    // Blockly se učitava tek u pregledniku jer treba DOM.
    import("blockly").then((Blockly) => {
      if (cancelled || !editorRef.current) return;
      Blockly.common.defineBlocksWithJsonArray(BLOCKS);
      const ws = Blockly.inject(editorRef.current, { toolbox: TOOLBOX, renderer: "zelos", trashcan: true });
      workspace = ws;

      // Početni blok "kad krene" koji se ne može obrisati.
      const start = ws.newBlock("robot_start");
      start.setDeletable(false);
      start.initSvg();
      start.render();
      start.moveBy(40, 40);

      onReadyRef.current(() => toProgram(start.getNextBlock()));
    });

    return () => {
      cancelled = true;
      workspace?.dispose();
    };
  }, []);

  return <div ref={editorRef} style={{ width: "100%", height: "100%", minHeight: 400 }} />;
}
