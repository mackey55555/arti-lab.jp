import * as THREE from "three";
import type { Renderer } from "../progress";
import { clamp01, type Boundary } from "../progress";
import { sheetProgress, sheetZ } from "../sheets";
import { PAPER_GLSL, type Stage } from "./stage";

/**
 * パターンB「めくれる」。
 * 前の紙(画面いっぱいの平面・64×64 分割)を、頂点シェーダで円筒に巻き付けて右下の角からめくる。
 * 巻き取り線(右下の角からの距離 L)が進行度に比例して左上へ進み、最後は紙全体が画面外へ出る。
 *
 * 中身(テキスト)をめくれと一緒に動かすため、役割を分ける:
 * - まだ平らな部分 = DOM の紙(背景 + 中身)をそのまま使い、巻き取り線で clip-path して切り取る
 * - めくれ上がった部分(円筒 + 裏返った部分)と影 = WebGL。canvas は前の紙より手前に置く
 * 裏返った部分は紙の裏なので中身は描かない。次の紙は動かさず、すでにそこにあるものがめくれた跡から見えてくる。
 */

const SEGMENTS = 64;
/** めくれる向き(右下 → 左上)。y は上向き正 */
const DIR = new THREE.Vector2(-1, 0.6).normalize();

const vertex = /* glsl */ `
  uniform vec2 uSize;
  uniform vec2 uDir;
  uniform float uL;
  uniform float uR;
  varying vec2 vScreen;
  varying float vTheta;
  varying float vT;
  const float PI = 3.14159265;
  void main() {
    vec2 p = (position.xy + 0.5) * uSize;          // 紙の座標(左下原点・上向き正)
    vScreen = vec2(p.x, uSize.y - p.y);             // 画面座標(左上原点・下向き正)
    vec2 corner = vec2(uSize.x, 0.0);               // 右下の角
    vec2 rel = p - corner;
    float u = dot(rel, uDir);                       // 角からめくる向きへの距離
    vec2 across = rel - u * uDir;
    float t = uL - u;                               // 巻き取り線より角側に入り込んだ量
    vec3 pos = vec3(p, 0.0);
    float theta = 0.0;
    if (t > 0.0) {
      theta = t / uR;
      float u2;
      float z;
      if (theta < PI) {
        u2 = uL - uR * sin(theta);
        z = uR * (1.0 - cos(theta));
      } else {
        u2 = uL + (t - PI * uR);                    // 円筒を回りきった部分は裏返って紙の上に重なる
        z = 2.0 * uR;
      }
      pos = vec3(corner + across + u2 * uDir, z);
    }
    vTheta = theta;
    vT = t;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform float uPaperTop;
  varying vec2 vScreen;
  varying float vTheta;
  varying float vT;
  const float PI = 3.14159265;
  const vec3 BACK_TINT = vec3(0.942, 0.933, 0.920); // 裏面: 方眼紙を少し暗い生成りに(BACK ≒ 生成り × これ)
  ${PAPER_GLSL}
  void main() {
    if (vT < -1.0) discard;                          // 平らな部分は DOM の紙が受け持つ(1px だけ重ねて継ぎ目を隠す)
    float bend = (vTheta > 0.0 && vTheta < PI) ? sin(vTheta) : 0.0;
    vec3 c;
    if (gl_FrontFacing) {
      c = paperColor(vScreen, uPaperTop) * (1.0 - 0.10 * bend);
    } else {
      c = paperColor(vScreen, uPaperTop) * BACK_TINT * (1.0 - 0.06 * bend);
    }
    gl_FragColor = vec4(c, 1.0);
  }
`;

const shadowVertex = /* glsl */ `
  uniform vec2 uSize;
  varying vec2 vP;
  void main() {
    vP = (position.xy + 0.5) * uSize;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(vP, -0.5, 1.0);
  }
`;

const shadowFragment = /* glsl */ `
  uniform vec2 uSize;
  uniform vec2 uDir;
  uniform float uL;
  uniform float uR;
  uniform float uStrength;
  varying vec2 vP;
  void main() {
    float u = dot(vP - vec2(uSize.x, 0.0), uDir);
    if (u > uL) discard;                             // まだめくれていない紙の下には影を落とさない
    float d = (uL - uR) - u;                         // 円筒の足元から、めくれて見えた側への距離
    float a = d < 0.0 ? 1.0 : exp(-d / (uR * 1.4));
    gl_FragColor = vec4(0.149, 0.141, 0.122, uStrength * a);
  }
`;

export function createCurlRenderer(
  stage: Stage,
  sheets: HTMLElement[],
  canvas: HTMLCanvasElement,
): Renderer {
  const uniforms = {
    uSize: { value: new THREE.Vector2() },
    uDir: { value: DIR.clone() },
    uL: { value: 0 },
    uR: { value: 40 },
    uPaperTop: { value: 0 },
  };
  const geometry = new THREE.PlaneGeometry(1, 1, SEGMENTS, SEGMENTS);
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: vertex,
    fragmentShader: fragment,
    side: THREE.DoubleSide,
  });
  const paper = new THREE.Mesh(geometry, material);
  paper.frustumCulled = false;

  const shadowGeometry = new THREE.PlaneGeometry(1, 1);
  const shadowMaterial = new THREE.ShaderMaterial({
    uniforms: { ...uniforms, uStrength: { value: 0 } },
    vertexShader: shadowVertex,
    fragmentShader: shadowFragment,
    transparent: true,
    depthWrite: false,
  });
  const shadow = new THREE.Mesh(shadowGeometry, shadowMaterial);
  shadow.frustumCulled = false;
  shadow.renderOrder = -1;
  stage.scene.add(shadow, paper);

  let uMax = 0;
  stage.onResize((w, h) => {
    uniforms.uSize.value.set(w, h);
    uniforms.uR.value = Math.min(80, Math.max(28, Math.min(w, h) * 0.07));
    // 画面の4隅のうち、右下の角からめくる向きに最も遠い点(= 左上)までの距離
    uMax = -w * DIR.x + h * DIR.y;
  });

  const progress = new Map<number, number>();
  const paperOf = (i: number) => sheets[i].querySelector<HTMLElement>(".lab-paper")!;

  /** 前の紙の DOM を、巻き取り線より平らな側(u >= L)だけ残して切り取る */
  const clipPaper = (paper: HTMLElement, L: number) => {
    const r = paper.getBoundingClientRect();
    const W = uniforms.uSize.value.x;
    const H = uniforms.uSize.value.y;
    // 角からめくる向きへの距離 - L(紙の座標は y 上向きなので画面の y を反転)
    const f = (x: number, y: number) => (x - W) * DIR.x + (H - y) * DIR.y - L;
    const box: [number, number][] = [
      [r.left, r.top],
      [r.right, r.top],
      [r.right, r.bottom],
      [r.left, r.bottom],
    ];
    const out: [number, number][] = [];
    for (let k = 0; k < box.length; k++) {
      const a = box[k];
      const b = box[(k + 1) % box.length];
      const fa = f(a[0], a[1]);
      const fb = f(b[0], b[1]);
      if (fa >= 0) out.push(a);
      if (fa >= 0 !== fb >= 0) {
        const s = fa / (fa - fb);
        out.push([a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s]);
      }
    }
    paper.style.clipPath = out.length
      ? `polygon(${out.map(([x, y]) => `${(x - r.left).toFixed(1)}px ${(y - r.top).toFixed(1)}px`).join(",")})`
      : "polygon(0 0, 0 0, 0 0)";
  };

  const applyState = (b: Boundary) => {
    const p = clamp01(b.progress);
    b.prev.classList.toggle("is-lifting", p > 0);
    b.prev.classList.toggle("is-gone", p >= 1);
    if (p <= 0 || p >= 1) paperOf(b.index).style.clipPath = "";
  };

  return {
    computeProgress: sheetProgress,
    update(boundaries) {
      for (const b of boundaries) {
        applyState(b);
        progress.set(b.index, b.progress);
      }
      let active = -1;
      let p = 0;
      for (const [i, v] of progress) {
        if (v > 0 && v < 1) {
          active = i;
          p = v;
        }
      }
      if (active < 0) {
        stage.setVisible(false);
        return;
      }
      const R = uniforms.uR.value;
      // p = 1 で紙全体が画面外(左上の外)へ出る距離
      uniforms.uL.value = p * (uMax + (Math.PI * R) / 2 + 24);
      const paper = paperOf(active);
      uniforms.uPaperTop.value = paper.getBoundingClientRect().top;
      clipPaper(paper, uniforms.uL.value);
      shadowMaterial.uniforms.uStrength.value =
        0.3 * THREE.MathUtils.smoothstep(p, 0, 0.1) * (1 - THREE.MathUtils.smoothstep(p, 0.8, 1));
      // 前の紙より手前(めくれた部分が平らな部分の中身に重なるため)
      canvas.style.zIndex = String(sheetZ(active, sheets.length) + 1);
      stage.setVisible(true);
      stage.render();
    },
    destroy() {
      sheets.forEach((_, i) => (paperOf(i).style.clipPath = ""));
      stage.scene.remove(shadow, paper);
      geometry.dispose();
      material.dispose();
      shadowGeometry.dispose();
      shadowMaterial.dispose();
    },
  };
}
