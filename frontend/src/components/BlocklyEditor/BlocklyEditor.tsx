"use client";

import type { Block, WorkspaceSvg } from "blockly";
import { useEffect, useRef } from "react";
import type { Command } from "@/game/engine";
import { BLOCKS, TOOLBOX } from "./blocks";
import { registerRepeatField } from "./RepeatField";

// Pretvara spojene blokove u program.
function toProgram(block: Block | null): Command[] {
    const program: Command[] = [];

    for (let b = block; b; b = b.getNextBlock()) {
        if (b.type === "robot_move")
            program.push({ type: "move" });

        if (b.type === "robot_turn_left")
            program.push({ type: "turn", side: "left" });

        if (b.type === "robot_turn_right")
            program.push({ type: "turn", side: "right" });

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
    onReady: (getProgram: () => Command[]) => void;
    fillAvailableSpace?: boolean;
};

export default function BlocklyEditor({
    onReady,
    fillAvailableSpace = false
}: Props) {
    const editorRef = useRef<HTMLDivElement>(null);
    const onReadyRef = useRef(onReady);

    useEffect(() => {
        let workspace: WorkspaceSvg | null = null;
        let resizeObserver: ResizeObserver | null = null;
        let cancelled = false;

        import("blockly").then((Blockly) => {
            if (cancelled || !editorRef.current) return;

            registerRepeatField(Blockly);

            if(!Blockly.Blocks["robot_start"]){
                Blockly.common.defineBlocksWithJsonArray(BLOCKS);
            }

            const compact = fillAvailableSpace &&
              window.matchMedia("(max-height: 600px) and (orientation: landscape)").matches;

            let scale = 1;

            if(fillAvailableSpace){
              if(compact){
                scale = 0.7;
              }
              else if(window.innerWidth >= 1600){
                scale = 1.5;
              }
              else if(window.innerWidth >= 1200){
                scale = 1.25;
              }
              else if(window.innerWidth >= 1000){
                scale = 1.1;
              }
            }

            Blockly.Scrollbar.scrollbarThickness = compact ? 14 : 16;

            const ws = Blockly.inject(editorRef.current, {
              toolbox: TOOLBOX,
              renderer: "zelos",
              trashcan: true,
              move: {
                scrollbars: true,
                drag: true,
                wheel: true,
              },
              zoom: {
                startScale: scale,
                wheel: false,
                pinch: true,
              },
            });
            workspace = ws;

            // Početni blok koji se ne može obrisati.
            const start = ws.newBlock("robot_start");
            start.setDeletable(false);
            start.initSvg();
            start.render();
            start.moveBy(40, 40);

            onReadyRef.current(
                () => toProgram(start.getNextBlock())
            );

            // Prilagodba Blocklyja veličini njegovog spremnika.
            resizeObserver = new ResizeObserver(() => {
                if (!cancelled) {
                    Blockly.svgResize(ws);
                }
            });

            resizeObserver.observe(editorRef.current);

            Blockly.svgResize(ws);
            if (compact) {
              ws.centerOnBlock(start.id);
            }
        });

        return () => {
            cancelled = true;
            resizeObserver?.disconnect();
            workspace?.dispose();
        };
    }, [fillAvailableSpace]);

    return (
        <div
            ref={editorRef}
            style={
                fillAvailableSpace
                    ? {
                        position: "absolute",
                        inset: 0
                    }
                    : {
                        width: "100%",
                        height: "100%",
                        minHeight: 400
                    }
            }
        />
    );
}