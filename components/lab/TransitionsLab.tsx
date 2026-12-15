"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import "./lab.css";
import PatternSwitcher from "./PatternSwitcher";
import { PATTERNS, type Pattern } from "./patterns";
import { startProgressEngine } from "./progress";
import { createStackRenderer } from "./renderers/stack";
import { sheetZ } from "./sheets";
import { viewportHeight } from "./viewport";

// WebGL(three)はクライアントでだけ読み込む。stack のときは読み込まれない
const WebGLTransition = dynamic(() => import("./WebGLTransition"), { ssr: false });

export type Paper = { id: string; code: string; label: string; node: ReactNode };

function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduce(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return reduce;
}

/** WebGL が使えるか。forceOff は lab での確認用(?webgl=0) */
function useWebGLAvailable(forceOff: boolean) {
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => {
    if (forceOff) {
      setOk(false);
      return;
    }
    try {
      const c = document.createElement("canvas");
      setOk(!!(c.getContext("webgl2") || c.getContext("webgl")));
    } catch {
      setOk(false);
    }
  }, [forceOff]);
  return ok;
}

export default function TransitionsLab({
  pattern,
  papers,
  forceNoWebGL = false,
  showSwitcher = true,
}: {
  pattern: Pattern;
  papers: Paper[];
  forceNoWebGL?: boolean;
  /** 右下のパターン切替UI。本番のトップページでは出さない */
  showSwitcher?: boolean;
}) {
  const mainRef = useRef<HTMLElement>(null);
  const sheetRefs = useRef<HTMLDivElement[]>([]);
  const reduce = usePrefersReducedMotion();
  const webgl = useWebGLAvailable(forceNoWebGL);

  // WebGL が使えない環境では、B・C もパターンA(CSS のみ)で表示する
  const effective: Pattern = pattern !== "stack" && webgl === false ? "stack" : pattern;
  const mode = reduce ? "static" : effective;

  const getMain = useCallback(() => mainRef.current, []);
  const getSheets = useCallback(() => sheetRefs.current.filter(Boolean), []);

  useEffect(() => {
    if (mode !== "stack") return;
    const papersEls = getSheets().map((s) => s.querySelector<HTMLElement>(".lab-paper")!);
    const engine = startProgressEngine(papersEls, createStackRenderer(papersEls));
    return () => engine.stop();
  }, [mode, getSheets]);

  // B・C: ページ内リンク(ヘッダーなど)は普通に飛ぶと紙の途中で止まるので、
  // 「その紙が完全に現れた位置」までスムーススクロールし、間の紙をめくりながら移動する
  useEffect(() => {
    if (mode !== "curl" && mode !== "tear") return;
    // 「その紙が完全に現れた位置」= 前の紙の sheet の下端が画面下端に来た位置(境目の進行度 1)
    const targetTop = (id: string) => {
      const sheets = getSheets();
      const target = document.getElementById(id)?.closest<HTMLDivElement>(".lab-sheet");
      const i = target ? sheets.indexOf(target) : -1;
      if (i < 0) return null;
      return i === 0
        ? 0
        : Math.round(sheets[i - 1].getBoundingClientRect().bottom + window.scrollY - viewportHeight());
    };
    // 他のページから /#contact などで来たとき: ブラウザの素のジャンプは紙の途中に止まるので置き直す
    const initial = decodeURIComponent(location.hash.slice(1));
    if (initial) {
      requestAnimationFrame(() => {
        const top = targetTop(initial);
        if (top !== null) window.scrollTo({ top, behavior: "instant" });
      });
    }
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.('a[href^="#"]');
      const id = link?.getAttribute("href")?.slice(1);
      if (!id) return;
      const top = targetTop(id);
      if (top === null) return;
      e.preventDefault();
      history.pushState(null, "", `#${id}`);
      requestAnimationFrame(() => window.scrollTo({ top, behavior: "smooth" }));
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [mode, getSheets]);

  return (
    <>
      <main ref={mainRef} className={`relative z-10 lab-${mode}`}>
        {papers.map((p, i) => (
          <div
            key={p.id}
            ref={(el) => {
              if (el) sheetRefs.current[i] = el;
            }}
            className="lab-sheet"
            data-paper={p.id}
            // 重なり順は HTML の時点で決めておく。JS(WebGL)の準備を待つと、
            // 読み込み直後の一瞬だけ後ろの紙(01)が先頭の紙の上に見えてしまう
            style={{ zIndex: sheetZ(i, papers.length) }}
          >
            <div className="lab-hold">
              <div className="lab-paper">
                <div className="lab-clip">
                  <div className="lab-face">
                    <div className="lab-content">
                      {p.node}
                      <span aria-hidden className="lab-paper-code">
                        §{p.code}&nbsp;/&nbsp;{p.label}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div aria-hidden className="lab-hold-zone" />
            </div>
            <div aria-hidden className="lab-zone" />
          </div>
        ))}
        {(mode === "curl" || mode === "tear") && webgl && (
          <WebGLTransition pattern={mode} getMain={getMain} getSheets={getSheets} />
        )}
      </main>
      {showSwitcher && <PatternSwitcher current={pattern} available={PATTERNS} note={describe(pattern, mode, webgl)} />}
    </>
  );
}

function describe(pattern: Pattern, mode: string, webgl: boolean | null) {
  if (mode === "static") return "動きを減らす設定のため演出なし";
  if (pattern !== "stack" && webgl === false) return "WebGL が使えないため A で表示";
  return undefined;
}
