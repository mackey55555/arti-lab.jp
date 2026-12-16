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
 * - まだ平らな部分 = DOM の紙(背景 + 中身)をそのまま使い、巻き取り線で切り取る(clipPaper)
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
  let wasCurling = false;

  // めくれ始める画面1枚ぶん手前で、紙を合成用のレイヤーに載せておく(.is-near → will-change)。
  // めくれ始めた瞬間に背の高い紙をまとめて描くと、そこで1拍止まるため
  const nearObserver = new IntersectionObserver(
    (entries) => {
      for (const e of entries) e.target.parentElement?.classList.toggle("is-near", e.isIntersecting);
    },
    { rootMargin: "0px 0px 100% 0px" },
  );
  sheets.forEach((s) => {
    const zone = s.querySelector(":scope > .lab-zone");
    if (zone) nearObserver.observe(zone);
  });
  const paperOf = (i: number) => sheets[i].querySelector<HTMLElement>(".lab-paper")!;

  /**
   * 前の紙の DOM を、巻き取り線より平らな側(u >= L)だけ残して切り取る。
   * .lab-clip(overflow: clip の大きな四角)を回転させて1辺を巻き取り線に重ね、
   * 中の .lab-face には逆の変形をかけて元の位置に戻す。変えるのは transform だけなので、紙は描き直されない。
   */
  const N = { x: DIR.x, y: -DIR.y }; // めくれる向きを画面座標(y 下向き)にしたもの。残す側を向く
  const THETA = Math.atan2(-N.x, N.y); // 枠の +y 軸を N に向ける回転
  const T = { x: Math.cos(THETA), y: Math.sin(THETA) }; // 巻き取り線に沿う向き
  const clipPaper = (paper: HTMLElement, L: number) => {
    const clip = paper.querySelector<HTMLElement>(".lab-clip")!;
    const face = paper.querySelector<HTMLElement>(".lab-face")!;
    const r = paper.getBoundingClientRect();
    const W = uniforms.uSize.value.x;
    const H = uniforms.uSize.value.y;
    // 枠は紙の四方に B ずつ広げる(どの向きに回しても紙の残す側を覆える大きさ)。レイアウトは変えない
    const B = Math.ceil(Math.hypot(r.width, r.height)) + 8;
    if (clip.dataset.pad !== String(B)) {
      clip.dataset.pad = String(B);
      clip.style.padding = `${B}px`;
      clip.style.margin = `${-B}px`;
      clip.style.transformOrigin = `${B}px ${B}px`;
    }
    // 巻き取り線: N·P = c(P は紙の左上を原点にした座標)
    const c = L + N.x * (W - r.left) + N.y * (H - r.top);
    const along = T.x * (r.width / 2) + T.y * (r.height / 2) - r.width / 2;
    const qx = N.x * (c + B) + T.x * along;
    const qy = N.y * (c + B) + T.y * along;
    clip.style.transform = `translate(${qx.toFixed(2)}px, ${qy.toFixed(2)}px) rotate(${THETA}rad)`;
    face.style.transform = `rotate(${-THETA}rad) translate(${(-qx).toFixed(2)}px, ${(-qy).toFixed(2)}px)`;
  };
  const unclipPaper = (paper: HTMLElement) => {
    paper.querySelector<HTMLElement>(".lab-clip")!.style.transform = "";
    paper.querySelector<HTMLElement>(".lab-face")!.style.transform = "";
  };

  const applyState = (b: Boundary) => {
    const p = clamp01(b.progress);
    b.prev.classList.toggle("is-lifting", p > 0);
    b.prev.classList.toggle("is-gone", p >= 1);
    if (p <= 0 || p >= 1) unclipPaper(paperOf(b.index));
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
      // めくれている間は、ヘッダーのすりガラス(backdrop-filter)を止める(lab.css)。
      // スタイルの再計算をヘッダーだけに留めるため、クラスはヘッダーに付け、変わったときだけ触る
      const curling = active >= 0;
      if (curling !== wasCurling) {
        wasCurling = curling;
        document.querySelector("header")?.classList.toggle("lab-curling", curling);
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
      nearObserver.disconnect();
      document.querySelector("header")?.classList.remove("lab-curling");
      sheets.forEach((s) => s.classList.remove("is-near"));
      sheets.forEach((_, i) => {
        const clip = paperOf(i).querySelector<HTMLElement>(".lab-clip")!;
        unclipPaper(paperOf(i));
        clip.style.padding = clip.style.margin = clip.style.transformOrigin = "";
        delete clip.dataset.pad;
      });
      stage.scene.remove(shadow, paper);
      geometry.dispose();
      material.dispose();
      shadowGeometry.dispose();
      shadowMaterial.dispose();
    },
  };
}
