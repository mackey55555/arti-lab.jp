/**
 * 演出の計算に使う「画面の高さ」。
 *
 * スマホ(主にタッチ操作の端末)では、スクロールでアドレスバーが出入りするたびに innerHeight が変わる。
 * そのたびに紙の止まる位置や canvas を作り直すとカクつくので、アドレスバーが隠れたときの高さ(100lvh)で
 * 固定し、画面の幅が変わったとき(回転など)だけ測り直す。PC では innerHeight をそのまま使う。
 */
let cache: { width: number; height: number } | null = null;

function measureLargeViewport() {
  if (!CSS.supports("height", "100lvh")) return window.innerHeight;
  const probe = document.createElement("div");
  probe.style.cssText = "position:fixed;top:0;left:0;width:0;height:100lvh;visibility:hidden;pointer-events:none";
  document.body.appendChild(probe);
  const h = probe.offsetHeight;
  probe.remove();
  return h;
}

export function viewportHeight() {
  if (!window.matchMedia("(pointer: coarse)").matches) return window.innerHeight;
  const width = window.innerWidth;
  if (!cache || cache.width !== width) {
    cache = { width, height: Math.max(measureLargeViewport(), window.innerHeight) };
  }
  return cache.height;
}
