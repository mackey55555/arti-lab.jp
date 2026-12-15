import * as THREE from "three";
import { viewportHeight } from "../viewport";

/**
 * 全画面に固定した透明な WebGL canvas 1枚と、ピクセル座標で扱えるカメラ。
 * 座標系: x = 0(左)〜w(右)、y = 0(下)〜h(上)、z は手前が正。z = 0 の平面が画面と 1:1 で重なる。
 * 描画ループは持たない。呼ばれたときに1回だけ描く(境目の区間がないときは何もしない)。
 */
export type Stage = {
  scene: THREE.Scene;
  width: number;
  height: number;
  render(): void;
  setVisible(v: boolean): void;
  onResize(cb: (w: number, h: number) => void): void;
  dispose(): void;
};

const FOV = 30;

export function createStage(canvas: HTMLCanvasElement): Stage {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 10000);
  const listeners: ((w: number, h: number) => void)[] = [];

  const stage: Stage = {
    scene,
    width: 0,
    height: 0,
    render: () => renderer.render(scene, camera),
    setVisible(v) {
      canvas.style.visibility = v ? "visible" : "hidden";
    },
    onResize(cb) {
      listeners.push(cb);
      cb(stage.width, stage.height);
    },
    dispose() {
      window.removeEventListener("resize", resize);
      renderer.dispose();
    },
  };

  let dpr = 0;
  function resize() {
    const w = window.innerWidth;
    // スマホはアドレスバーの出入りで高さが変わっても作り直さない(viewport.ts)
    const h = viewportHeight();
    const ratio = Math.min(window.devicePixelRatio, 2);
    if (w === stage.width && h === stage.height && ratio === dpr) return;
    stage.width = w;
    stage.height = h;
    dpr = ratio;
    canvas.style.height = `${h}px`;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // z = 0 の平面がちょうど画面いっぱい(1px = 1単位)になる距離に置く
    const dist = h / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    camera.position.set(w / 2, h / 2, dist);
    camera.near = dist / 10;
    camera.far = dist * 10;
    camera.lookAt(w / 2, h / 2, 0);
    camera.updateProjectionMatrix();
    listeners.forEach((cb) => cb(w, h));
  }

  window.addEventListener("resize", resize, { passive: true });
  resize();
  stage.setVisible(false);
  return stage;
}

/** 紙の表面(生成り + 24px 方眼 / 藍鉄 4.5%)。DOM の方眼と線の位置を合わせるため、紙の上端(画面座標)を受け取る */
export const PAPER_GLSL = /* glsl */ `
  const vec3 NAMA = vec3(0.9608, 0.9529, 0.9255);
  const vec3 AITETSU = vec3(0.3294, 0.3294, 0.4471);
  vec3 paperColor(vec2 screenPx, float paperTop) {
    // screenPx: 画面座標(左上原点・下向き正)。DOM の linear-gradient と同じく各マスの左端・上端に 1px の線
    vec2 local = vec2(screenPx.x, screenPx.y - paperTop);
    vec2 m = mod(local, 24.0);
    float line = (m.x < 1.0 || m.y < 1.0) ? 1.0 : 0.0;
    return mix(NAMA, AITETSU, 0.045 * line);
  }
`;
