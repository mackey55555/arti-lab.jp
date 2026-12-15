import { viewportHeight } from "./viewport";

/**
 * セクション境目の進行度(0〜1)を計算して、パターンごとの描画関数に渡すエンジン。
 *
 * - スクロールは一切制御しない(preventDefault もスナップもしない)。
 *   進行度はスクロール位置から計算するだけなので、止めれば止まり、戻せば巻き戻る。
 * - IntersectionObserver で画面付近にある紙だけを計算対象にし、
 *   scroll / resize は requestAnimationFrame で 1 フレーム 1 回に間引く。
 */

/** 境目の区間の長さ(画面の高さに対する比率) */
export const ZONE_RATIO = 0.6;


export type Boundary = {
  /** 境目の番号。papers[index] → papers[index + 1] の切り替え */
  index: number;
  /** 0 = 切り替え前、1 = 切り替え完了 */
  progress: number;
  prev: HTMLElement;
  next: HTMLElement;
};

export type Renderer = {
  /** 進行度を受け取って描画する。変化のあった境目だけが渡される */
  update(boundaries: Boundary[], viewportHeight: number): void;
  /** 境目の進行度の計算方法。省略時は「次の紙の上端が画面下端から ZONE だけ上がるまで」 */
  computeProgress?(prev: HTMLElement, next: HTMLElement, viewportHeight: number): number;
  destroy(): void;
};

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

function defaultProgress(_prev: HTMLElement, next: HTMLElement, vh: number) {
  const top = next.getBoundingClientRect().top;
  return clamp01((vh - top) / (ZONE_RATIO * vh));
}

export function startProgressEngine(papers: HTMLElement[], renderer: Renderer) {
  const visible = new Set<number>();
  const last = new Map<number, number>();
  let raf = 0;

  const compute = () => {
    raf = 0;
    const vh = viewportHeight();
    const measure = renderer.computeProgress ?? defaultProgress;
    const minVisible = visible.size ? Math.min(...visible) : -1;
    const maxVisible = visible.size ? Math.max(...visible) : -1;
    const changed: Boundary[] = [];

    for (let i = 0; i < papers.length - 1; i++) {
      let progress: number;
      if (visible.has(i) || visible.has(i + 1)) {
        progress = measure(papers[i], papers[i + 1], vh);
      } else {
        // 画面から遠い境目は計測せず、完了(上側)か未着手(下側)に確定させる
        progress = i + 1 <= minVisible ? 1 : i >= maxVisible ? 0 : (last.get(i) ?? 0);
      }
      if (last.get(i) !== progress) {
        last.set(i, progress);
        changed.push({ index: i, progress, prev: papers[i], next: papers[i + 1] });
      }
    }
    if (changed.length) renderer.update(changed, vh);
  };

  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(compute);
  };

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const i = papers.indexOf(e.target as HTMLElement);
        if (e.isIntersecting) visible.add(i);
        else visible.delete(i);
      }
      schedule();
    },
    // 画面の上下 1 画面分の余裕を持って「付近にある」とみなす
    { rootMargin: "100% 0px 100% 0px" },
  );
  papers.forEach((p) => io.observe(p));

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  schedule();

  return {
    /** 進行度が変わっていなくても、全境目をもう一度描画させる(画面サイズの変更時など) */
    refresh() {
      last.clear();
      schedule();
    },
    stop() {
      io.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) cancelAnimationFrame(raf);
      renderer.destroy();
    },
  };
}
