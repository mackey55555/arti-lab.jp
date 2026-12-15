"use client";

import { useEffect, useRef } from "react";
import { startProgressEngine } from "./progress";
import { setupSheets } from "./sheets";
import { createCurlRenderer } from "./webgl/curl";
import { createStage } from "./webgl/stage";
import { createTearRenderer } from "./webgl/tear";

/**
 * パターンB・C の WebGL 部分。TransitionsLab から next/dynamic(ssr: false)で読み込む。
 * 全画面に固定した透明な canvas を1枚だけ置き、紙の部分だけを描く。
 */
export default function WebGLTransition({
  pattern,
  getMain,
  getSheets,
}: {
  pattern: "curl" | "tear";
  getMain: () => HTMLElement | null;
  getSheets: () => HTMLElement[];
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const main = getMain();
    const sheets = getSheets();
    if (!canvas || !main || sheets.length < 2) return;

    const stage = createStage(canvas);
    const stopSheets = setupSheets(main, sheets);
    const renderer =
      pattern === "curl"
        ? createCurlRenderer(stage, sheets, canvas)
        : createTearRenderer(stage, sheets, canvas);
    // シェーダの組み立てと頂点の転送を先に済ませる(canvas は非表示のまま)。
    // しないと最初にめくれる瞬間にまとめて走り、1フレーム大きく止まる
    stage.render();
    const engine = startProgressEngine(sheets, renderer);
    // 画面サイズが変わったら、進行度が同じでも描き直す
    stage.onResize(() => engine.refresh());

    return () => {
      engine.stop();
      stopSheets();
      stage.dispose();
    };
  }, [pattern, getMain, getSheets]);

  return <canvas ref={canvasRef} aria-hidden className="lab-canvas" />;
}
