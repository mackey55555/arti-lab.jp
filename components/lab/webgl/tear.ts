import * as THREE from "three";
import type { Renderer } from "../progress";
import { applySheetState, sheetProgress, sheetZ } from "../sheets";
import { PAPER_GLSL, type Stage } from "./stage";

/**
 * パターンC「破れる」。
 * 前の紙を、ノイズで作ったギザギザの線で横方向(ややランダムな斜め)に破り、
 * 上半分は上へ、下半分は下へ、少し回転しながら退場させる。
 * 破れ目の形はセクションごとに固定の seed から作るので、何度見ても同じ形になる。
 */

const SEGMENTS = 64;

const vertex = /* glsl */ `
  uniform vec2 uSize;
  uniform vec2 uPivot;
  uniform vec2 uOffset;
  uniform float uAngle;
  uniform float uZ;
  varying vec2 vP;
  varying vec2 vScreen;
  void main() {
    vec2 p = (position.xy + 0.5) * uSize;           // 紙の座標(左下原点・上向き正)
    vP = p;
    vScreen = vec2(p.x, uSize.y - p.y);
    float c = cos(uAngle);
    float s = sin(uAngle);
    vec2 r = p - uPivot;
    vec2 moved = vec2(c * r.x - s * r.y, s * r.x + c * r.y) + uPivot + uOffset;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(moved, uZ, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform vec2 uSize;
  uniform float uSide;      // 1 = 上半分, -1 = 下半分
  uniform float uSeed;
  uniform float uBaseY;
  uniform float uSlope;
  uniform float uPaperTop;
  uniform float uShadow;    // 1 = 破れ目の外側に落とす影を描く
  uniform float uShadowAlpha;
  varying vec2 vP;
  varying vec2 vScreen;
  const float SHADOW_W = 14.0;
  ${PAPER_GLSL}
  float hash(float n) { return fract(sin(n * 12.9898 + uSeed * 78.233) * 43758.5453); }
  float noise1(float x) {
    float i = floor(x);
    float f = fract(x);
    float u = f * f * (3.0 - 2.0 * f);
    return mix(hash(i), hash(i + 1.0), u) * 2.0 - 1.0;
  }
  // 破れ目の高さ(紙の座標)。大きなうねり + 細かいギザギザ
  float tearY(float x) {
    float n = noise1(x / 90.0) * 14.0
            + noise1(x / 28.0 + 31.0) * 6.0
            + noise1(x / 9.0 + 77.0) * 2.5
            + noise1(x / 3.0 + 13.0) * 1.2;
    return uBaseY + uSlope * (x - uSize.x * 0.5) + n;
  }
  void main() {
    float d = (vP.y - tearY(vP.x)) * uSide;         // 破れ目から自分の側への距離
    if (uShadow > 0.5) {
      // 破れ目のすぐ外側(下に見える次の紙の上)に、紙の厚みぶんの柔らかい影
      if (d >= 0.0 || d < -SHADOW_W) discard;
      float k = 1.0 + d / SHADOW_W;
      gl_FragColor = vec4(0.149, 0.141, 0.122, uShadowAlpha * k * k);
      return;
    }
    if (d < 0.0) discard;
    vec3 c = paperColor(vScreen, uPaperTop);
    // 紙の繊維っぽい毛羽: 1〜3px の明るい縁。太さと明るさを細かく揺らす
    float fluff = 1.0 + 2.0 * (noise1(vP.x / 2.2 + 50.0) * 0.5 + 0.5);
    if (d < fluff) {
      float k = 0.65 + 0.35 * (noise1(vP.x * 0.9 + 9.0) * 0.5 + 0.5);
      c = mix(c, vec3(1.0, 0.996, 0.982), k);
    } else if (d < fluff + 1.5) {
      c *= 0.965;                                    // 毛羽のすぐ内側をわずかに締めて、縁を立たせる
    }
    gl_FragColor = vec4(c, 1.0);
  }
`;

/** seed から 0〜1 の固定値を作る */
function rand(seed: number, k: number) {
  const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function createTearRenderer(
  stage: Stage,
  sheets: HTMLElement[],
  canvas: HTMLCanvasElement,
): Renderer {
  const geometry = new THREE.PlaneGeometry(1, 1, SEGMENTS, SEGMENTS);
  const shared = {
    uSize: { value: new THREE.Vector2() },
    uSeed: { value: 1 },
    uBaseY: { value: 0 },
    uSlope: { value: 0 },
    uPaperTop: { value: 0 },
    uPivot: { value: new THREE.Vector2() },
  };
  const shadowAlpha = { value: 0 };
  const makePiece = (side: 1 | -1) => {
    // 紙と、その破れ目の影は同じ変形(位置・回転)を共有する
    const transform = {
      uSide: { value: side },
      uOffset: { value: new THREE.Vector2() },
      uAngle: { value: 0 },
    };
    const material = new THREE.ShaderMaterial({
      uniforms: { ...shared, ...transform, uZ: { value: 0 }, uShadow: { value: 0 }, uShadowAlpha: shadowAlpha },
      vertexShader: vertex,
      fragmentShader: fragment,
    });
    const shadowMaterial = new THREE.ShaderMaterial({
      uniforms: { ...shared, ...transform, uZ: { value: -0.5 }, uShadow: { value: 1 }, uShadowAlpha: shadowAlpha },
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geometry, material);
    const shadow = new THREE.Mesh(geometry, shadowMaterial);
    mesh.frustumCulled = false;
    shadow.frustumCulled = false;
    shadow.renderOrder = -1;
    return { mesh, shadow, material, shadowMaterial, transform };
  };
  const top = makePiece(1);
  const bottom = makePiece(-1);
  stage.scene.add(top.shadow, bottom.shadow, top.mesh, bottom.mesh);

  stage.onResize((w, h) => shared.uSize.value.set(w, h));

  const progress = new Map<number, number>();

  return {
    computeProgress: sheetProgress,
    update(boundaries) {
      for (const b of boundaries) {
        applySheetState(b);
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
      const w = stage.width;
      const h = stage.height;
      // セクションごとに固定の seed(境目の番号)。破れ目の位置・傾き・回転の向きが毎回同じになる
      const seed = active + 1;
      const baseY = h * (0.42 + 0.16 * rand(seed, 1));
      const slope = (rand(seed, 2) - 0.5) * 0.24;
      const spin = rand(seed, 3) < 0.5 ? -1 : 1;
      shared.uSeed.value = seed;
      shared.uBaseY.value = baseY;
      shared.uSlope.value = slope;
      shared.uPivot.value.set(w / 2, baseY);
      shared.uPaperTop.value = sheets[active]
        .querySelector(".lab-paper")!
        .getBoundingClientRect().top;

      // p = 1 で上下とも画面外へ出きる距離。最初の数%で破れ目がわずかに開く
      const open = Math.min(1, p * 25) * 4;
      const travel = (0.6 * h + 0.15 * w + 40) * p + open;
      const angle = 0.14 * p;
      top.transform.uOffset.value.set(-0.04 * w * p * spin, travel);
      top.transform.uAngle.value = angle * spin;
      bottom.transform.uOffset.value.set(0.04 * w * p * spin, -travel);
      bottom.transform.uAngle.value = -angle * spin * 0.8;
      shadowAlpha.value = 0.22 * Math.min(1, p * 12);

      canvas.style.zIndex = String(sheetZ(active, sheets.length) - 1);
      stage.setVisible(true);
      stage.render();
    },
    destroy() {
      stage.scene.remove(top.shadow, bottom.shadow, top.mesh, bottom.mesh);
      geometry.dispose();
      [top, bottom].forEach((piece) => {
        piece.material.dispose();
        piece.shadowMaterial.dispose();
      });
    },
  };
}
