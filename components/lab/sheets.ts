import { ZONE_RATIO, clamp01, type Boundary } from "./progress";
import { watchPaperLayout } from "./layout";

/**
 * パターンB・C(WebGL)共通の DOM 側の仕組み。
 *
 * 各セクションは .lab-sheet = [ .lab-paper(紙) + .lab-zone(境目の区間ぶんの余白) ]。
 * - 紙は sheet の中で sticky。紙の下端が画面下端に来たところで止まり、区間(余白)のぶんだけ止まり続ける。
 * - 次の sheet は margin-top: -画面の高さ で前の紙の下に潜らせてある。区間の間、次の紙は
 *   画面の 60% の位置から上端まで、スクロールと 1:1 で上がってくる(下から現れる)。
 * - 区間に入ると前の紙の DOM の背景を透明にし、同じ見た目の紙を WebGL で描いて変形させる。
 *   中身(テキスト・リンク・フォーム)は常に DOM のまま。
 *
 * 重なり順(C): 前の紙(中身) > WebGL canvas > 次の紙。B は canvas を前の紙より手前に置く(curl.ts)。
 * sheet の z-index は上から順に大きくする。
 */

/** 前の紙の中身が消えきる位置(区間に対する比率)。「0.3 秒相当」で素早く消す */
export const CONTENT_FADE_RATIO = 0.15;

export function sheetZ(index: number, count: number) {
  return 2 * (count - index) + 1;
}

/** 進行度の計算: 前の sheet の下端が「画面下端 + 区間」→「画面下端」に来るまで */
export function sheetProgress(prev: HTMLElement, _next: HTMLElement, vh: number) {
  const zone = ZONE_RATIO * vh;
  const p = clamp01((vh + zone - prev.getBoundingClientRect().bottom) / zone);
  // 端数(サブピクセル)で「ほぼめくれ終わり」のまま止まらないよう、端の 1.5px 程度は丸める
  const snap = 1.5 / zone;
  return p < snap ? 0 : p > 1 - snap ? 1 : p;
}

export function setupSheets(main: HTMLElement, sheets: HTMLElement[]) {
  const papers = sheets.map((s) => s.querySelector<HTMLElement>(".lab-paper")!);
  sheets.forEach((s, i) => (s.style.zIndex = String(sheetZ(i, sheets.length))));
  const stopLayout = watchPaperLayout(papers, (vh) => {
    main.style.setProperty("--lab-vh", `${vh}px`);
    main.style.setProperty("--lab-zone", `${Math.round(ZONE_RATIO * vh)}px`);
  });
  return () => {
    stopLayout();
    main.style.removeProperty("--lab-vh");
    main.style.removeProperty("--lab-zone");
    sheets.forEach((s) => {
      s.style.zIndex = "";
      s.style.removeProperty("--lab-in");
      s.style.removeProperty("--lab-out");
      s.classList.remove("is-lifting", "is-gone");
    });
  };
}

/** 境目の進行度に合わせて、前後の紙の DOM を出し入れする */
export function applySheetState(b: Boundary) {
  const p = b.progress;
  b.prev.style.setProperty("--lab-out", (1 - clamp01(p / CONTENT_FADE_RATIO)).toFixed(4));
  b.prev.classList.toggle("is-lifting", p > 0);
  b.prev.classList.toggle("is-gone", p >= 1);
  b.next.style.setProperty("--lab-in", p.toFixed(4));
}
