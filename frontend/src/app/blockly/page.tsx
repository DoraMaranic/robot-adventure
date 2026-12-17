"use client";

import type { Block, WorkspaceSvg } from "blockly";
import { useEffect, useRef, useState } from "react";

import { BLOCKS, TOOLBOX } from "@/components/BlocklyEditor/blocks";

// Pretvara blokove u tekst, npr. "idi naprijed, ponovi 3 puta [okreni se lijevo]".
function describe(block: Block | null): string[] {
  const lines: string[] = [];
  for (let b = block; b; b = b.getNextBlock()) {
    if (b.type === "robot_repeat") {
      const inside = describe(b.getInputTargetBlock("DO"));
      lines.push(`ponovi ${b.getFieldValue("TIMES")} puta [${inside.join(", ")}]`);
    } else if (b.type !== "robot_start") {
      lines.push(b.toString());
    }
  }
  return lines;
}

export default function BlocklyPage() {
  const editorRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<WorkspaceSvg | null>(null);
  const [program, setProgram] = useState("");

    useEffect(() => {
    let workspace: WorkspaceSvg | null = null;
    let cancelled = false;

    // Blockly se učitava tek u pregledniku jer treba DOM.
    import("blockly").then((Blockly) => {
      if (cancelled || !editorRef.current) return;
      Blockly.common.defineBlocksWithJsonArray(BLOCKS);
      workspace = Blockly.inject(editorRef.current, { toolbox: TOOLBOX, renderer: "zelos", trashcan: true });
      workspaceRef.current = workspace;

      // Početni blok "kad krene" koji se ne može obrisati.
      const start = workspace.newBlock("robot_start");
      start.setDeletable(false);
      start.initSvg();
      start.render();
      start.moveBy(40, 40);
    });

    return () => {
      cancelled = true;
      workspace?.dispose();
    };
  }, []);

  const showProgram = () => {
    const start = workspaceRef.current?.getBlocksByType("robot_start", false)[0];
    const lines = describe(start ?? null);
    setProgram(lines.length > 0 ? lines.join("\n") : "Nema blokova ispod „kad krene”.");
  };

  return (
    <main className="flex flex-1 flex-col gap-4 p-6">
      <h1 className="text-3xl font-bold">Blockly editor</h1>
      <div ref={editorRef} className="h-[500px] w-full rounded-lg border" />
      <button onClick={showProgram} className="self-start rounded-full bg-[#3BB273] px-6 py-2 font-bold text-white">
        Pokaži program
      </button>
      {program && <pre className="rounded-lg bg-zinc-100 p-4 text-zinc-900">{program}</pre>}
    </main>
  );
}
