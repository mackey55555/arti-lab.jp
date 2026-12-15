import { watchPaperLayout } from "../layout";
import type { Renderer } from "../progress";

/**
 * パターンA「重なる」。CSS のみ。
 * 次の紙が下から重なるのはネイティブの position: sticky による(スクロールには手を出さない)。
 * ここでは前の紙をわずかに暗く(最大 8%)・小さく(最小 0.98)するための CSS 変数を更新するだけ。
 */
export function createStackRenderer(papers: HTMLElement[]): Renderer {
  const stopLayout = watchPaperLayout(papers);
  return {
    update(boundaries) {
      for (const b of boundaries) {
        b.prev.style.setProperty("--lab-cover", b.progress.toFixed(4));
      }
    },
    destroy() {
      stopLayout();
      papers.forEach((p) => p.style.removeProperty("--lab-cover"));
    },
  };
}
