import * as THREE from "three";

import { clamp } from "@/lib/figures";

import { NUM_UNIFORMS, OCEAN, PALETTES, VEC_UNIFORMS } from "./ocean";
import type { Tod } from "./types";

/** Values the page loop computes each frame and hands to the 3D scene. */
export type FrameInput = {
  /** seconds since the runtime started */
  t: number;
  /** seconds since the scene started growing in */
  it: number;
  /** scroll position in viewport heights */
  sp: number;
  /** progress through the dive at the end, 0–1 */
  P: number;
  endOn: boolean;
  /** smoothed pointer position, -1..1 */
  cx: number;
  cy: number;
  /** smoothed scroll velocity */
  vel: number;
  frameN: number;
  /** clip-path that stops the front layers at the hero's bottom edge */
  cut: string;
  /** the projects reel is on screen */
  thumbOn: boolean;
};

export type Scene = {
  frame: (f: FrameInput) => void;
  resize: () => void;
  setTod: (t: Tod) => void;
  compile: () => void;
  dispose: () => void;
};

const ease3 = (x: number) => 1 - Math.pow(1 - x, 3);
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const v3 = (a: number[]) => new THREE.Vector3().fromArray(a);

/** Iridescence on the chrome, and the depth of the plane where the name sits. */
const IRID = 0.55;
const NAME_Z = 1.7;

type Grow = { u: THREE.IUniform<number>; delay: number; dur: number };

/**
 * Three renderers, each on its own canvas inside `host`:
 *  A  chrome currents behind the name
 *  F  the same scene again, clipped to what sits in front of the name, so the
 *     ribbons weave through the letters
 *  B  the ocean: photo cards in the hero, the project thumbnail, and the lens
 *     you dive through at the end
 * Throws if WebGL is unavailable; the caller falls back to the static page.
 */
export function createScene(host: HTMLElement, opts: { RM: boolean; tod: Tod }): Scene {
  const { RM } = opts;
  let tod = opts.tod;
  const canvases: HTMLCanvasElement[] = [];
  const renderers: THREE.WebGLRenderer[] = [];
  const mkCanvas = (id: string) => {
    const c = document.createElement("canvas");
    c.id = id;
    c.setAttribute("aria-hidden", "true");
    host.appendChild(c);
    canvases.push(c);
    return c;
  };
  const mkRenderer = (canvas: HTMLCanvasElement, params: THREE.WebGLRendererParameters = {}) => {
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, ...params });
    renderers.push(r);
    return r;
  };
  const teardownGl = () => {
    for (const r of renderers) {
      r.dispose();
      r.forceContextLoss();
    }
    for (const c of canvases) c.remove();
  };

  try {
    return build();
  } catch (e) {
    teardownGl();
    throw e;
  }

  function build(): Scene {
    const glC = mkCanvas("gl");
    const glfC = mkCanvas("glf");
    const ocC = mkCanvas("oc");

    // ── time of day: shared ocean uniforms ──────────────────────────────────
    const TU: Record<string, THREE.IUniform> = {};
    for (const k of VEC_UNIFORMS) TU[`u_${k}`] = { value: new THREE.Vector3() };
    for (const k of NUM_UNIFORMS) TU[`u_${k}`] = { value: 0 };
    const applyPalette = (t: Tod) => {
      const pal = PALETTES[t];
      for (const k of VEC_UNIFORMS) {
        let a = pal[k] as number[];
        if (k === "sun") {
          const l = Math.hypot(...a);
          a = a.map((x) => x / l);
        }
        (TU[`u_${k}`].value as THREE.Vector3).fromArray(a);
      }
      TU.u_sunI.value = pal.sunI;
      TU.u_lit.value = pal.lit;
      TU.u_stars.value = pal.stars;
      TU.u_env.value = pal.env;
      TU.u_glow.value = t === "dawn" || t === "dusk" ? 0.35 : 0;
      TU.u_disc.value = t === "night" ? 5200 : 900;
    };
    applyPalette(tod);

    /** A reflection map rendered from the ocean, with soft light panels, for one renderer. */
    function makeEnv(renderer: THREE.WebGLRenderer) {
      const sky = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        uniforms: { uTime: { value: 6 }, ...TU },
        vertexShader: `varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
        fragmentShader:
          OCEAN +
          `varying vec3 vP; void main(){ vec3 c=scene(normalize(vP))*u_env; float l=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(l),c,1.75),0.); c=pow(c,vec3(1.12))*1.25; gl_FragColor=vec4(c,1.); }`,
      });
      const s = new THREE.Scene();
      const sphere = new THREE.SphereGeometry(50, 96, 48);
      s.add(new THREE.Mesh(sphere, sky));
      const panel = new THREE.MeshBasicMaterial({ color: new THREE.Color().fromArray(PALETTES[tod].pan), side: THREE.DoubleSide });
      const dark = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide });
      const planes: THREE.PlaneGeometry[] = [];
      const addPlane = (mat: THREE.Material, [x, y, z, w, h]: number[]) => {
        const g = new THREE.PlaneGeometry(w, h);
        planes.push(g);
        const q = new THREE.Mesh(g, mat);
        q.position.set(x, y, z);
        q.lookAt(0, 0, 0);
        s.add(q);
      };
      for (const p of [
        [12, -2, 10, 30, 3],
        [-16, 3, -4, 4, 18],
        [0, -8, -14, 40, 4],
      ])
        addPlane(dark, p);
      for (const p of [
        [-14, 10, 8, 24, 2.2],
        [16, 4, -6, 3, 22],
        [2, 14, -14, 30, 1.5],
        [-6, -3, 15, 34, 0.5],
        [13, 9, 9, 0.45, 26],
        [-15, -1, -9, 0.35, 24],
        [6, -6, -14, 26, 0.4],
      ])
        addPlane(panel, p);
      const pg = new THREE.PMREMGenerator(renderer);
      const rt = pg.fromScene(s, 0.004, 0.1, 100, { size: 512 });
      pg.dispose();
      sky.dispose();
      sphere.dispose();
      panel.dispose();
      dark.dispose();
      planes.forEach((g) => g.dispose());
      return rt;
    }

    // ── renderer A: chrome currents ─────────────────────────────────────────
    const A = mkRenderer(glC, { powerPreference: "high-performance" });
    A.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    A.setClearColor(0, 0);
    A.toneMapping = THREE.NeutralToneMapping;
    A.toneMappingExposure = 1.12;
    const sA = new THREE.Scene();
    let envA = makeEnv(A);
    sA.environment = envA.texture;
    const camA = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camA.position.set(0, 0, 11);
    const holder = new THREE.Group();
    sA.add(holder);
    const uTime = { value: 0 };
    const uWob = { value: 1 };
    let rng = 7;
    const R = () => (rng = (rng * 16807) % 2147483647) / 2147483647;
    const grows: Grow[] = [];

    function ribbonGeo(pts: number[][], width: number, twist: number, seg = 460, tp = 0.45) {
      const curve = new THREE.CatmullRomCurve3(pts.map(v3), false, "catmullrom", 0.5);
      const fr = curve.computeFrenetFrames(seg, false);
      const pos: number[] = [];
      const au: number[] = [];
      const av: number[] = [];
      const idx: number[] = [];
      for (let i = 0; i <= seg; i++) {
        const u = i / seg;
        const p = curve.getPointAt(u);
        const a = twist * u * Math.PI * 2;
        const d = fr.normals[i].clone().multiplyScalar(Math.cos(a)).add(fr.binormals[i].clone().multiplyScalar(Math.sin(a)));
        const w = width * Math.pow(Math.max(Math.sin(Math.PI * u), 0), tp) * 0.5;
        pos.push(p.x + d.x * w, p.y + d.y * w, p.z + d.z * w, p.x - d.x * w, p.y - d.y * w, p.z - d.z * w);
        au.push(u, u);
        av.push(0, 1);
        if (i < seg) {
          const k = i * 2;
          idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute("aU", new THREE.Float32BufferAttribute(au, 1));
      g.setAttribute("aV", new THREE.Float32BufferAttribute(av, 1));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }

    /** Chrome that grows in from one end, with ink-dark edges. edge > 1 draws a flat ink shard. */
    function ribbonMat(color: string, rough: number, seed: number, edge = 1) {
      const flat = edge > 1;
      const m = new THREE.MeshPhysicalMaterial({
        color,
        metalness: flat ? 0 : 1,
        roughness: flat ? 0.55 : rough,
        clearcoat: 1,
        clearcoatRoughness: 0.03,
        side: THREE.DoubleSide,
        envMapIntensity: 1.6,
        iridescence: flat ? 0 : IRID,
        iridescenceIOR: 1.32,
        iridescenceThicknessMinimum: 180,
        iridescenceThicknessMaximum: 520,
      });
      const u = { uGrow: { value: RM ? 1 : 0 }, uSeed: { value: seed }, uEdge: { value: edge } };
      m.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, { uTime, uWob }, u);
        s.vertexShader =
          "uniform float uTime; uniform float uWob; uniform float uSeed; attribute float aU; attribute float aV; varying float vU; varying float vV;\n" +
          s.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\n vU=aU; vV=aV; transformed += normal * sin(aU*9. + uTime*.7 + uSeed) * .055 * uWob;",
          );
        s.fragmentShader =
          "uniform float uGrow; uniform float uEdge; varying float vU; varying float vV;\n" +
          s.fragmentShader.replace("void main() {", "void main() {\n if (vU > uGrow) discard;").replace(
            "#include <opaque_fragment>",
            `#include <opaque_fragment>
        float ed = min(vV, 1. - vV);
        gl_FragColor.rgb *= mix(1., smoothstep(.0, .06*max(uEdge,1.), ed) * .97 + .03, min(uEdge,1.));
        gl_FragColor.rgb += vec3(.5,1.,.95) * smoothstep(uGrow - .03, uGrow, vU) * step(uGrow, .995) * 3.;`,
          );
      };
      m.customProgramCacheKey = () => "ribbon";
      return { m, u };
    }

    function addRibbon(parent: THREE.Object3D, pts: number[][], w: number, tw: number, color: string, rough = 0.05, delay = 0, dur = 1.9, seg?: number, tp?: number, edge?: number) {
      const { m, u } = ribbonMat(color, rough, R() * 6.28, edge);
      const mesh = new THREE.Mesh(ribbonGeo(pts, w, tw, seg, tp), m);
      parent.add(mesh);
      grows.push({ u: u.uGrow, delay, dur });
      return mesh;
    }

    const currents = new THREE.Group();
    holder.add(currents);
    const RB: { p: number[][]; w: number; tw: number; c: string; r?: number }[] = [
      { p: [[-8.5, -1.4, -2], [-4.6, -2.7, 0], [-1, -3.2, 1.4], [2.6, -2.7, 1], [4.7, -1, 0], [5.3, 1.4, -1], [4, 3.5, -2], [2.2, 4.8, -3]], w: 1.15, tw: 0.5, c: "#0b4a5a", r: 0.05 },
      { p: [[-8.5, 2.9, -3], [-4, 1.7, -1], [0, 1, 0.8], [3, 1.9, 1.2], [4.5, 3.5, 0], [6, 4.7, -1], [9, 5.1, -2]], w: 0.52, tw: 1.2, c: "#ffffff" },
      { p: [[3, 5.6, -2], [2.2, 2.5, 0], [2.8, 0, 1.8], [4.4, -1.6, 0.6], [6.6, -4.8, -1]], w: 0.95, tw: 0.6, c: "#38d6d2" },
      { p: [[-8.5, 0.3, -2], [-4.2, -0.9, 0], [0, -1.7, 2.2], [4, 0.4, 1], [6, 3, 0], [7, 5.5, -1]], w: 0.17, tw: 3, c: "#f5fcfb" },
      { p: [[1, 4.9, -2], [3.6, 3.3, 0], [4.3, 1, 1.5], [2.6, -0.6, 2], [1.2, 0.6, 1], [2, 2.4, 0.5], [3.8, 2.2, -0.5], [6.5, 0.8, -1.5], [9.2, 1.6, -2]], w: 0.44, tw: 2, c: "#ffffff" },
      { p: [[2, -5.4, -1], [3.4, -3.1, 0.5], [4.2, -1.2, 0], [6, -0.2, -1], [9.2, -1.2, -2]], w: 0.72, tw: 0.8, c: "#f4fbfa" },
      { p: [[-9.2, 3.8, -3], [-6, 2.4, -1], [-3.2, 1.1, 1.6], [-1.8, 0.3, 2.1], [-0.2, -0.5, 1.2], [1.6, -0.4, -0.4], [3.4, 0.6, -1.4], [4.6, 2, -2]], w: 0.2, tw: 2.5, c: "#1fb9c6" },
    ];
    RB.forEach((r, i) => {
      const lead = i === 1;
      const k = i < 1 ? i : i - 1;
      addRibbon(currents, r.p, r.w, r.tw, r.c, r.r ?? 0.05, lead ? 0 : 1.15 + k * 0.15, lead ? 2.4 : 1.8);
    });

    // burst: splinters, needles, spray
    const burst = new THREE.Group();
    burst.position.copy(v3([2.5, 1.25, 0.3]));
    holder.add(burst);
    rng = 21;
    for (let i = 0; i < 28; i++) {
      const d = new THREE.Vector3(R() * 2 - 1, R() * 2 - 1, (R() * 2 - 1) * 0.6).normalize();
      const r0 = 0.15 + R() * 0.3;
      const L = 0.6 + Math.pow(R(), 1.5) * 2.6;
      const perp = new THREE.Vector3(-d.y, d.x, 0).multiplyScalar((R() - 0.5) * 0.6 * L);
      const pts = [d.clone().multiplyScalar(r0), d.clone().multiplyScalar(r0 + L * 0.5).add(perp), d.clone().multiplyScalar(r0 + L).add(perp.clone().multiplyScalar(1.6))].map((v) => v.toArray());
      const kind = R();
      const col = kind < 0.4 ? "#ffffff" : kind < 0.7 ? "#0b4a5a" : "#38d6d2";
      addRibbon(burst, pts, 0.06 + R() * 0.18, (R() - 0.5) * 1.5, col, 0.03, 2.5 + R() * 0.4, 0.9, 60, 1, kind < 0.4 ? 2.6 : 0.7);
    }
    const needleGeo = new THREE.CylinderGeometry(0.011, 0, 1, 4, 1);
    needleGeo.translate(0, 0.5, 0);
    const needles = new THREE.InstancedMesh(needleGeo, new THREE.MeshBasicMaterial({ color: 0x05080a }), 90);
    burst.add(needles);
    {
      const q = new THREE.Quaternion();
      const M = new THREE.Matrix4();
      const Y = new THREE.Vector3(0, 1, 0);
      for (let i = 0; i < 90; i++) {
        const d = new THREE.Vector3(R() * 2 - 1, R() * 2 - 1, (R() * 2 - 1) * 0.5).normalize();
        const r = 0.4 + Math.pow(R(), 0.8) * 3.2;
        q.setFromUnitVectors(Y, d);
        M.compose(d.clone().multiplyScalar(r), q, new THREE.Vector3(0.6 + R() * 1.4, 0.08 + Math.pow(R(), 2.2) * 1.1, 1));
        needles.setMatrixAt(i, M);
      }
    }
    const spray = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshPhysicalMaterial({ color: "#e6f7f5", metalness: 1, roughness: 0.03, clearcoat: 1 }), 50);
    burst.add(spray);
    const sprayD = Array.from({ length: 50 }, () => ({
      d: new THREE.Vector3(R() * 2 - 1, R() * 2 - 1, (R() * 2 - 1) * 0.6).normalize(),
      r: 0.5 + R() * 3,
      s: 0.015 + Math.pow(R(), 3) * 0.07,
      ph: R() * 6.28,
    }));
    // the hidden lens seed: a tiny chrome bead at the heart of the burst
    const seed = new THREE.Mesh(new THREE.SphereGeometry(0.07, 32, 24), new THREE.MeshPhysicalMaterial({ color: "#bfeeee", metalness: 1, roughness: 0.02, clearcoat: 1 }));
    seed.scale.set(0.62, 1, 0.3);
    burst.add(seed);
    const inkM = new THREE.MeshBasicMaterial({ color: 0x05080a });
    const inkColor = () => {
      const c = tod === "night" ? 0xcfe3e1 : 0x05080a;
      inkM.color.setHex(c);
      needles.material.color.setHex(c);
    };
    inkColor();
    for (const [pts, r] of [
      [[[-9, 3.9, -3], [-2, 2.8, -2], [3, 1.4, -1], [9, -0.4, -2]], 0.006],
      [[[1.4, 4.8, -1], [2.2, 1.6, 0], [2.9, -1.2, 1], [3.1, -5, 0]], 0.004],
      [[[-9, 1.8, -2], [-3, 0.4, -3], [4, 2.6, -2], [9, 4.4, -3]], 0.004],
    ] as [number[][], number][])
      currents.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v3)), 220, r, 5), inkM));

    // ── renderer F: the chrome in front of the name ─────────────────────────
    const F = mkRenderer(glfC);
    F.setPixelRatio(A.getPixelRatio());
    F.setClearColor(0, 0);
    F.toneMapping = A.toneMapping;
    F.toneMappingExposure = A.toneMappingExposure;
    F.localClippingEnabled = true;
    let envF = makeEnv(F);
    const namePlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -NAME_Z);
    holder.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) (mesh.material as THREE.Material).clippingPlanes = [namePlane];
    });

    // ── renderer B: ocean cards and the dive ────────────────────────────────
    const B = mkRenderer(ocC);
    B.setClearColor(0, 0);
    B.toneMapping = THREE.NeutralToneMapping;
    B.toneMappingExposure = 1.05;
    const oceanMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uHor: { value: 0.38 }, uAsp: { value: 1 }, uZoom: { value: 1.35 }, uLook: { value: 0 }, ...TU },
      depthTest: false,
      depthWrite: false,
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
      fragmentShader:
        OCEAN +
        `uniform float uHor, uAsp, uZoom, uLook; varying vec2 vUv;
    void main(){ vec3 rd=normalize(vec3((vUv.x-.5)*uAsp + uLook, vUv.y-uHor, uZoom)); gl_FragColor=vec4(scene(rd),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`,
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), oceanMat);
    quad.frustumCulled = false;
    const sQ = new THREE.Scene();
    sQ.add(quad);
    const camQ = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const sB = new THREE.Scene();
    let envB = makeEnv(B);
    sB.environment = envB.texture;
    const camB = new THREE.PerspectiveCamera(35, 1, 0.05, 200);
    camB.position.set(0, 0, 8);
    const portal = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
    const uRes = { value: new THREE.Vector2(1, 1) };
    const lensGeo = new THREE.SphereGeometry(1, 180, 120);
    {
      const p = lensGeo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i);
        const k = Math.pow(Math.max(1 - y * y, 0), 0.32);
        p.setX(i, p.getX(i) * k);
        p.setZ(i, p.getZ(i) * k);
      }
      lensGeo.computeVertexNormals();
    }
    const lensMat = new THREE.MeshPhysicalMaterial({ color: "#d6f6f4", metalness: 1, roughness: 0.02, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.6 });
    const uMag = { value: 0 };
    const uLC = { value: new THREE.Vector2(0.5, 0.5) };
    lensMat.onBeforeCompile = (s) => {
      s.uniforms.uPortal = { value: portal.texture };
      s.uniforms.uRes = uRes;
      s.uniforms.uMag = uMag;
      s.uniforms.uLC = uLC;
      s.fragmentShader =
        "uniform sampler2D uPortal; uniform vec2 uRes; uniform float uMag; uniform vec2 uLC;\n" +
        s.fragmentShader.replace(
          "#include <opaque_fragment>",
          `#include <opaque_fragment>
    float fc = abs(dot(normal, normalize(vViewPosition)));
    vec2 suv = gl_FragCoord.xy / uRes;
    suv = mix(suv, vec2(.5,.16) + (suv - uLC) * .6, uMag) + normal.xy * (1. - fc) * .14;
    vec3 pc = texture2D(uPortal, suv).rgb;
    gl_FragColor.rgb = mix(gl_FragColor.rgb, pc, smoothstep(.3, .66, fc));
    gl_FragColor.rgb *= smoothstep(.0, .16, fc) * .92 + .08;`,
        );
    };
    const lens = new THREE.Mesh(lensGeo, lensMat);
    sB.add(lens);

    const card1 = document.getElementById("cv1") as HTMLCanvasElement | null;
    const card2 = document.getElementById("cv2") as HTMLCanvasElement | null;
    const thumb = document.getElementById("th2") as HTMLCanvasElement | null;
    const g1 = card1?.getContext("2d") ?? null;
    const g2 = card2?.getContext("2d") ?? null;
    const g3 = thumb?.getContext("2d") ?? null;
    let modeB = "";
    let dims = { w1: 2, h1: 2, w2: 2, h2: 2 };

    function sizeCards() {
      if (!card1 || !card2) return;
      const r1 = card1.getBoundingClientRect();
      const r2 = card2.getBoundingClientRect();
      const k = 1.2;
      dims = {
        w1: Math.max(2, Math.round(r1.width * k)),
        h1: Math.max(2, Math.round(r1.height * k)),
        w2: Math.max(2, Math.round(r2.width * k)),
        h2: Math.max(2, Math.round(r2.height * k)),
      };
      card1.width = dims.w1;
      card1.height = dims.h1;
      card2.width = dims.w2;
      card2.height = dims.h2;
      if (thumb) {
        thumb.width = 480;
        thumb.height = 300;
      }
    }

    function setModeB(m: "card" | "end") {
      if (m === modeB) return;
      modeB = m;
      ocC.style.visibility = m === "end" ? "visible" : "hidden";
      if (m === "card") {
        B.setPixelRatio(1);
        B.setSize(Math.max(dims.w1 + dims.w2, 480), Math.max(dims.h1, dims.h2, 300), false);
      } else {
        const pr = Math.min(devicePixelRatio, 1.5);
        B.setPixelRatio(pr);
        B.setSize(innerWidth, innerHeight, false);
        const w = Math.round(innerWidth * pr);
        const h = Math.round(innerHeight * pr);
        portal.setSize(Math.round(w * 0.75), Math.round(h * 0.75));
        uRes.value.set(w, h);
        camB.aspect = innerWidth / innerHeight;
        camB.updateProjectionMatrix();
      }
    }

    function oceanView(asp: number, hor: number, zoom: number, look: number) {
      const u = oceanMat.uniforms;
      u.uAsp.value = asp;
      u.uHor.value = hor;
      u.uZoom.value = zoom;
      u.uLook.value = look;
    }

    function drawCards(t: number) {
      if (!g1 || !g2) return;
      setModeB("card");
      const { w1, h1, w2, h2 } = dims;
      const H = B.domElement.height;
      oceanMat.uniforms.uTime.value = t;
      B.setScissorTest(true);
      B.setViewport(0, 0, w1, h1);
      B.setScissor(0, 0, w1, h1);
      oceanView(w1 / h1, 0.86, 1.6, 0.1);
      B.render(sQ, camQ);
      B.setViewport(w1, 0, w2, h2);
      B.setScissor(w1, 0, w2, h2);
      oceanView(w2 / h2, 0.34, 1.25, -0.32);
      B.render(sQ, camQ);
      B.setScissorTest(false);
      g1.drawImage(B.domElement, 0, H - h1, w1, h1, 0, 0, w1, h1);
      g2.drawImage(B.domElement, w1, H - h2, w2, h2, 0, 0, w2, h2);
    }

    function drawThumb(t: number) {
      if (!g3) return;
      setModeB("card");
      const H = B.domElement.height;
      oceanMat.uniforms.uTime.value = t;
      B.setScissorTest(true);
      B.setViewport(0, 0, 480, 300);
      B.setScissor(0, 0, 480, 300);
      oceanView(1.6, 0.42, 1.3, -0.25);
      B.render(sQ, camQ);
      B.setScissorTest(false);
      g3.drawImage(B.domElement, 0, H - 300, 480, 300, 0, 0, 480, 300);
    }

    const tanH = Math.tan(THREE.MathUtils.degToRad(17.5));
    const tmpV = new THREE.Vector3();

    function drawEnd(t: number, P: number, seedNdc: THREE.Vector3) {
      setModeB("end");
      B.setViewport(0, 0, innerWidth, innerHeight);
      oceanMat.uniforms.uTime.value = t;
      oceanView(innerWidth / innerHeight, 0.36, 1.35, -0.18);
      const p = clamp((P - 0.25) / 0.45);
      if (p >= 1) {
        B.setRenderTarget(null);
        B.render(sQ, camQ);
        return;
      }
      B.setRenderTarget(portal);
      B.clear();
      B.render(sQ, camQ);
      B.setRenderTarget(null);
      // the lens starts as the bead hidden in the burst, then grows out of it
      const sx = seedNdc.x * tanH * 8 * camB.aspect;
      const sy = seedNdc.y * tanH * 8;
      const asp = Math.min(1, camB.aspect / 1.5);
      const sc = p < 0.32 ? lerp(0.045, 0.42, Math.pow(smooth(0, 0.32, p), 1.6)) : 0.42 * Math.pow(48, Math.pow((p - 0.32) / 0.68, 1.55));
      lens.scale.set(sc * 0.62 * asp, sc * asp, sc * 0.14 * asp);
      const mv = smooth(0.18, 0.85, p);
      lens.position.set(lerp(sx, 0, mv), lerp(sy, 0, mv), 0);
      uMag.value = 1 - smooth(0.3, 0.85, p);
      tmpV.copy(lens.position).project(camB);
      uLC.value.set(tmpV.x * 0.5 + 0.5, tmpV.y * 0.5 + 0.5);
      lens.rotation.set(Math.sin(t * 0.4) * 0.1 * (1 - p), (1 - p) * (0.5 + Math.sin(t * 0.9) * 0.35), -0.55 + 0.35 * p + (1 - smooth(0, 0.3, p)) * t * 0.8);
      B.clear();
      B.render(sB, camB);
    }

    // ── per frame ───────────────────────────────────────────────────────────
    const SHADOW = matchMedia("(pointer: fine)").matches && innerWidth > 820;
    const M = new THREE.Matrix4();
    const Q = new THREE.Quaternion();
    const Pv = new THREE.Vector3();
    const S = new THREE.Vector3();

    function frame(f: FrameInput) {
      const { t, it, sp, P, endOn, cx, cy, vel, frameN } = f;
      uTime.value = RM ? 3 : t;
      uWob.value = 1 + Math.min(3, Math.abs(vel) * 0.05);

      // intro growth
      for (const g of grows) g.u.value = RM ? 1 : ease3(clamp((it - g.delay) / g.dur));
      const bk = RM ? 1 : clamp((it - 2.5) / 1.1);
      const pop = bk <= 0 ? 0.0001 : bk >= 1 ? 1 : Math.pow(2, -10 * bk) * Math.sin((bk * 10 - 0.75) * 2.0944) + 1;
      needles.scale.setScalar(Math.max(0.0001, pop));
      spray.visible = bk > 0;
      seed.visible = bk > 0;
      for (let i = 0; i < sprayD.length; i++) {
        const s = sprayD[i];
        Pv.copy(s.d).multiplyScalar(s.r * ease3(bk) * (1 + 0.06 * Math.sin(t * 0.7 + s.ph)));
        S.setScalar(s.s);
        M.compose(Pv, Q, S);
        spray.setMatrixAt(i, M);
      }
      spray.instanceMatrix.needsUpdate = true;
      seed.rotation.set(t * 0.7, t * 1.3, 0);

      // camera: dolly-in intro, drift closer on scroll, pull back for the dive
      const di = RM ? 1 : ease3(clamp(it / 4.6));
      const asp = clamp(camA.aspect / 1.55, 0.55, 1);
      const back = smooth(0.17, 0.27, P);
      holder.scale.setScalar(asp);
      holder.rotation.set(
        Math.sin(t * 0.09) * 0.05 + Math.min(sp, 1.4) * 0.08 * (1 - back),
        Math.sin(t * 0.13) * 0.12 + Math.min(sp, 1.4) * 0.22 * (1 - back),
        (1 - di) * 0.32 + Math.sin(t * 0.07) * 0.025,
      );
      const sc = Math.min(sp, 1.4) * (1 - back);
      camA.position.set(cx * 0.55 + (1 - di) * 1.2, -cy * 0.32 - sc * 0.4 + (1 - di) * 0.6, 5.2 + 5.8 * di - sc * 3.3 + back * 0.6);
      camA.lookAt(0, -sc * 0.25, 0);
      sA.environmentRotation.y = t * 0.04;
      sA.environmentRotation.x = Math.sin(t * 0.05) * 0.1;

      // canvas A: full in the hero, ghosted through the sections, back in focus before the dive
      const ghost = 1 - smooth(0.5, 1.25, sp) * 0.82;
      const oA = lerp(ghost, 0.95, back) * (1 - smooth(0.57, 0.67, P));
      glC.style.opacity = oA.toFixed(3);
      const blur = smooth(0.6, 1.3, sp) * 2.5 * (1 - back);
      const shK = SHADOW ? 1 - smooth(0.15, 0.6, sp) : 0;
      const shC = tod === "night" ? "0,0,0" : "4,38,47";
      const shA = tod === "night" ? 0.5 : 0.17;
      glC.style.filter =
        blur > 0.05
          ? `blur(${blur.toFixed(2)}px)`
          : shK > 0.02
            ? `drop-shadow(0 ${(22 * asp).toFixed(1)}px ${(18 * asp).toFixed(1)}px rgba(${shC},${(shA * shK).toFixed(3)}))`
            : "";
      if (oA > 0.01) A.render(sA, camA);

      // front pass: stops at the hero's bottom edge and fades as the name scrolls away
      glfC.style.clipPath = f.cut;
      const fo = RM ? (sp < 0.5 ? 1 : 0) : 1 - smooth(0.04, 0.38, sp);
      glfC.style.opacity = fo.toFixed(3);
      glfC.style.visibility = fo > 0.01 ? "" : "hidden";
      glfC.style.filter = SHADOW && fo > 0.01 ? `drop-shadow(0 ${(12 * asp).toFixed(1)}px ${(10 * asp).toFixed(1)}px rgba(${shC},${tod === "night" ? "0.55" : "0.30"}))` : "";
      if (fo > 0.01) {
        sA.environment = envF.texture;
        F.render(sA, camA);
        sA.environment = envA.texture;
      }

      // renderer B: the dive, else the hero cards, else the project thumbnail
      if (endOn) {
        seed.getWorldPosition(tmpV);
        tmpV.project(camA);
        drawEnd(t, P, tmpV);
        seed.visible = P < 0.25;
      } else if (sp < 1.05 && (frameN % 3 === 0 || RM)) drawCards(t);
      else if (f.thumbOn && (frameN % 3 === 0 || RM)) drawThumb(t);
      else setModeB("card");
    }

    function resize() {
      A.setSize(innerWidth, innerHeight, false);
      F.setSize(innerWidth, innerHeight, false);
      camA.aspect = innerWidth / innerHeight;
      camA.updateProjectionMatrix();
      sizeCards();
      const m = modeB;
      modeB = "";
      if (m === "card" || m === "end") setModeB(m);
    }

    function setTod(t: Tod) {
      if (t === tod) return;
      tod = t;
      applyPalette(t);
      inkColor();
      const [oldA, oldB, oldF] = [envA, envB, envF];
      envA = makeEnv(A);
      envB = makeEnv(B);
      envF = makeEnv(F);
      sA.environment = envA.texture;
      sB.environment = envB.texture;
      oldA.dispose();
      oldB.dispose();
      oldF.dispose();
    }

    function compile() {
      A.compile(sA, camA);
      B.compile(sQ, camQ);
      sA.environment = envF.texture;
      F.compile(sA, camA);
      sA.environment = envA.texture;
    }

    function dispose() {
      for (const sc of [sA, sB, sQ]) {
        sc.traverse((o) => {
          if (!(o instanceof THREE.Mesh)) return;
          o.geometry.dispose();
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((m: THREE.Material) => m.dispose());
          if (o instanceof THREE.InstancedMesh) o.dispose();
        });
      }
      envA.dispose();
      envB.dispose();
      envF.dispose();
      portal.dispose();
      teardownGl();
    }

    resize();
    return { frame, resize, setTod, compile, dispose };
  }
}
