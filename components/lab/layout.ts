import { viewportHeight } from "./viewport";

/**
 * 紙(.lab-paper)の sticky の止まる位置を計算する。
 * top = min(0, 画面の高さ - 紙の高さ) にすると、画面より背の高い紙は
 * 下端まで読み切ってから止まる(読めないまま次の紙に覆われない)。
 */
export function watchPaperLayout(
  papers: HTMLElement[],
  onLayout?: (viewportHeight: number) => void,
) {
  const layout = () => {
    const vh = viewportHeight();
    onLayout?.(vh);
    for (const p of papers) {
      const top = Math.min(0, vh - p.offsetHeight);
      // 紙を包む .lab-hold に置き、紙は継承する(パターンB は .lab-hold 側も sticky にする)
      const target = p.parentElement ?? p;
      target.style.setProperty("--lab-sticky-top", `${top}px`);
      // 縮むときの基準点 = 止まっている間に見えている範囲の中心(パターンA用)
      target.style.setProperty("--lab-origin-y", `${vh / 2 - top}px`);
    }
  };
  const ro = new ResizeObserver(layout);
  papers.forEach((p) => ro.observe(p));
  window.addEventListener("resize", layout, { passive: true });
  layout();

  return () => {
    ro.disconnect();
    window.removeEventListener("resize", layout);
    for (const p of papers) {
      const target = p.parentElement ?? p;
      target.style.removeProperty("--lab-sticky-top");
      target.style.removeProperty("--lab-origin-y");
    }
  };
}
