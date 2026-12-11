"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import RexChat from "./RexChat";
import s from "./RexShowcase.module.css";

/**
 * Scroll-pinned robotics showcase: an armoured humanoid "Rex" built in code
 * (white + orange shell in light theme, black + orange in dark), rendered live
 * in WebGL at up to 2.5x DPR. Scroll (smoothed by Lenis) drives five chapters;
 * drag to orbit, hover to make him look at you, click to trigger a reaction.
 */
const CHAPTERS = [
  { k: "01", t: "Meet Rex", d: "Our armoured AI robot, rendered live in your browser. He reaches out, he looks back, he reacts. Click him." },
  { k: "02", t: "Eyes on every detail", d: "Design reviews at pixel level. Rex notices the 1px misalignment so your customers never have to." },
  { k: "03", t: "A core that keeps thinking", d: "Strategy, product thinking and engineering share one engine. Every decision has to satisfy all three." },
  { k: "04", t: "Hands that ship", d: "Websites, apps and products, built carefully and counted twice. Five fingers, zero loose ends." },
  { k: "05", t: "Built to launch", d: "From first sketch to shipped product, we keep moving. Fast where it counts, careful where it matters." },
];

type V3 = readonly [number, number, number];
const KEYS: { p: number; cam: V3; look: V3; ry: number }[] = [
  { p: 0.0, cam: [0, 0.9, 9.4], look: [0, 0.7, 0], ry: 0.4 },
  { p: 0.16, cam: [0.3, 0.9, 8.4], look: [0, 0.6, 0], ry: -0.18 },
  { p: 0.36, cam: [0.9, 2.7, 4.9], look: [0, 2.45, 0], ry: -0.35 },
  { p: 0.56, cam: [0, 0.5, 5.9], look: [0, 0.25, 0], ry: 0.05 },
  { p: 0.76, cam: [-1.0, 0.4, 5.2], look: [-1.4, -0.5, 0.5], ry: 0.45 },
  { p: 0.9, cam: [-1.6, 0.9, 9.4], look: [0, 0.5, 0], ry: 0.5 },
  { p: 1.0, cam: [0, 0.9, 9.8], look: [0, 0.5, 0], ry: Math.PI * 2 + 0.1 },
];

function sampleKeys(p: number) {
  let i = 0;
  while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
  const a = KEYS[i], b = KEYS[i + 1];
  const t = THREE.MathUtils.smootherstep((p - a.p) / (b.p - a.p), 0, 1);
  const L = (x: number, y: number) => x + (y - x) * t;
  return {
    cam: [L(a.cam[0], b.cam[0]), L(a.cam[1], b.cam[1]), L(a.cam[2], b.cam[2])] as V3,
    look: [L(a.look[0], b.look[0]), L(a.look[1], b.look[1]), L(a.look[2], b.look[2])] as V3,
    ry: L(a.ry, b.ry),
  };
}

function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,170,90,1)");
  gr.addColorStop(0.25, "rgba(255,130,40,.45)");
  gr.addColorStop(1, "rgba(255,120,30,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export default function RexShowcase() {
  const section = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const [chapter, setChapter] = useState(0);
  const [chatOpen, setChatOpen] = useState(false);
  const talking = useRef(false);

  useEffect(() => {
    const el = host.current;
    const sec = section.current;
    if (!el || !sec) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return;
    }
    let dprCap = 2.5;
    renderer.setPixelRatio(Math.min(devicePixelRatio, dprCap));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab";

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(4, 7, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xff8a3d, 2.2);
    rim.position.set(-6, 3, -4);
    scene.add(rim);
    const fill = new THREE.DirectionalLight(0xffffff, 0.7);
    fill.position.set(-4, 1, 5);
    scene.add(fill);
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);

    // ---------- materials (recoloured in place on theme change)
    const M = {
      shell: new THREE.MeshPhysicalMaterial({ roughness: 0.22, metalness: 0.02, clearcoat: 1, clearcoatRoughness: 0.06 }),
      plate: new THREE.MeshPhysicalMaterial({ roughness: 0.28, metalness: 0.05, clearcoat: 0.8, clearcoatRoughness: 0.1 }),
      orange: new THREE.MeshPhysicalMaterial({ color: 0xf47b20, roughness: 0.3, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.08 }),
      joint: new THREE.MeshStandardMaterial({ color: 0x14161b, roughness: 0.38, metalness: 0.85 }),
      glass: new THREE.MeshPhysicalMaterial({ color: 0x040507, roughness: 0.04, metalness: 0.5, clearcoat: 1, clearcoatRoughness: 0.02 }),
      glow: new THREE.MeshBasicMaterial({ color: 0xff9a3c, toneMapped: false }),
    };
    const themeApply = () => {
      const dk = document.documentElement.dataset.theme === "dark";
      M.shell.color.set(dk ? 0x1a1c22 : 0xf6f6f4);
      M.shell.metalness = dk ? 0.5 : 0.02;
      M.shell.roughness = dk ? 0.26 : 0.22;
      M.plate.color.set(dk ? 0x2a2d36 : 0xe4e4e1);
      M.plate.metalness = dk ? 0.5 : 0.05;
      M.joint.color.set(dk ? 0x08090c : 0x15171c);
      scene.environmentIntensity = dk ? 0.55 : 1.05;
      key.intensity = dk ? 2.0 : 2.6;
      rim.intensity = dk ? 3.4 : 1.8;
    };
    themeApply();
    const mo = new MutationObserver(themeApply);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const glowTex = glowTexture();
    const sprite = (x: number, y: number, z: number, size: number, parent: THREE.Object3D, op = 0.7) => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: op }));
      sp.position.set(x, y, z);
      sp.scale.setScalar(size);
      parent.add(sp);
      return sp;
    };
    const geos: THREE.BufferGeometry[] = [];
    const G = <T extends THREE.BufferGeometry>(g: T): T => (geos.push(g), g);
    const mesh = (g: THREE.BufferGeometry, m: THREE.Material, p: THREE.Object3D, x = 0, y = 0, z = 0) => {
      const o = new THREE.Mesh(G(g), m);
      o.position.set(x, y, z);
      p.add(o);
      return o;
    };
    const rbox = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w, h, d, 5, r);

    // ---------- robot
    const root = new THREE.Group();
    scene.add(root);
    const rex = new THREE.Group();
    root.add(rex);
    const pick: THREE.Object3D[] = [];

    // torso
    const torso = new THREE.Group();
    rex.add(torso);
    pick.push(mesh(rbox(2.0, 1.5, 1.15, 0.4), M.shell, torso, 0, 0.1, 0));
    mesh(rbox(1.35, 0.95, 0.34, 0.16), M.shell, torso, 0, 0.28, 0.58).rotation.x = -0.12;
    for (const sx of [-1, 1]) {
      const w = mesh(rbox(0.3, 0.78, 0.14, 0.05), M.orange, torso, sx * 0.72, 0.3, 0.7);
      w.rotation.z = -sx * 0.38;
      w.rotation.y = -sx * 0.12;
    }
    const emblem = mesh(new THREE.RingGeometry(0.1, 0.15, 3), M.glow, torso, 0, 0.36, 0.77);
    emblem.rotation.z = Math.PI / 2;
    mesh(rbox(1.15, 0.5, 0.36, 0.14), M.plate, torso, 0, -0.55, 0.5).rotation.x = 0.1;
    const strips: THREE.Mesh[] = [];
    for (const [w, y, x] of [[0.62, -0.38, 0], [0.3, -0.62, 0.34], [0.3, -0.62, -0.34]] as const) {
      strips.push(mesh(rbox(w, 0.05, 0.03, 0.02), M.glow, torso, x, y, 0.7));
    }
    const coreGlow = sprite(0, -0.45, 0.8, 1.6, torso, 0.35);
    mesh(rbox(1.7, 1.3, 0.55, 0.3), M.plate, torso, 0, 0.05, -0.55);
    // waist (black mechanical) + pelvis + hover base
    for (let i = 0; i < 4; i++) {
      const r = mesh(new THREE.TorusGeometry(0.52 - i * 0.02, 0.085, 14, 60), M.joint, torso, 0, -0.82 - i * 0.17, 0);
      r.rotation.x = Math.PI / 2;
    }
    mesh(new THREE.SphereGeometry(1, 40, 28), M.shell, torso, 0, -1.65, 0).scale.set(0.85, 0.5, 0.68);
    const hover = mesh(new THREE.TorusGeometry(0.55, 0.05, 14, 70), M.glow, torso, 0, -2.0, 0);
    hover.rotation.x = Math.PI / 2;
    const flame = mesh(new THREE.ConeGeometry(0.4, 1.3, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0xffa14a, transparent: true, opacity: 0.5, toneMapped: false, side: THREE.DoubleSide }), torso, 0, -2.7, 0);
    flame.rotation.x = Math.PI;
    const thrGlow = sprite(0, -2.1, 0, 3.0, torso, 0.5);

    // neck: black cable bundle
    const neck = new THREE.Group();
    neck.position.y = 0.95;
    torso.add(neck);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const c = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.7, 8), i === 2 ? M.orange : M.joint, neck, Math.cos(a) * 0.17, 0.18, Math.sin(a) * 0.14);
      c.rotation.set(Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12);
    }
    for (const y of [0.0, 0.2, 0.4]) mesh(new THREE.TorusGeometry(0.27, 0.05, 10, 40), M.joint, neck, 0, y, 0).rotation.x = Math.PI / 2;

    // head
    const head = new THREE.Group();
    head.position.y = 2.35;
    torso.add(head);
    pick.push(mesh(new THREE.SphereGeometry(1, 64, 48), M.shell, head).scale.set(1.12, 1.0, 1.06) as unknown as THREE.Object3D);
    const visor = mesh(new THREE.SphereGeometry(1, 64, 48), M.glass, head, 0, 0.0, 0.7);
    visor.scale.set(0.9, 0.62, 0.5);
    const rimV = mesh(new THREE.TorusGeometry(0.9, 0.065, 16, 80), M.shell, head, 0, 0, 0.9);
    rimV.scale.set(1, 0.7, 1);
    const eyes: THREE.Mesh[] = [];
    for (const sx of [-1, 1]) {
      const eye = mesh(new THREE.TorusGeometry(0.19, 0.034, 10, 40, Math.PI * 0.78), M.glow, head, sx * 0.38, -0.06, 1.14);
      eye.rotation.z = Math.PI / 2 - (Math.PI * 0.78) / 2;
      eyes.push(eye);
      sprite(sx * 0.38, 0, 1.22, 0.85, head, 0.55);
    }
    const band = mesh(new THREE.TorusGeometry(1.04, 0.06, 12, 60, Math.PI), M.orange, head);
    band.rotation.y = Math.PI / 2;
    band.scale.set(1.05, 1.0, 1.0);
    const crest = mesh(rbox(0.42, 0.12, 0.55, 0.05), M.orange, head, 0, 0.98, 0.35);
    crest.rotation.x = -0.35;
    mesh(rbox(0.8, 0.22, 0.55, 0.1), M.shell, head, 0, -0.82, 0.48).rotation.x = -0.25;
    mesh(rbox(0.2, 0.1, 0.1, 0.03), M.orange, head, 0, -0.76, 0.76);
    const ears: THREE.Mesh[] = [];
    for (const sx of [-1, 1]) {
      const g = new THREE.Group();
      g.position.set(sx * 1.12, -0.05, 0.05);
      head.add(g);
      const base = mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.3, 48), M.shell, g);
      base.rotation.z = Math.PI / 2;
      const ring = mesh(new THREE.TorusGeometry(0.36, 0.05, 12, 60), M.glow, g, sx * 0.16, 0, 0);
      ring.rotation.y = Math.PI / 2;
      ears.push(ring);
      const disc = mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.1, 40), M.joint, g, sx * 0.16, 0, 0);
      disc.rotation.z = Math.PI / 2;
      mesh(new THREE.TorusGeometry(0.17, 0.014, 8, 40), M.plate, g, sx * 0.22, 0, 0).rotation.y = Math.PI / 2;
    }

    // arms + hands
    type Arm = { shoulder: THREE.Group; forearm: THREE.Group; hand: THREE.Group; fingers: THREE.Group[]; thumb: THREE.Group; sx: number };
    const arms: Arm[] = [];
    for (const sx of [-1, 1]) {
      const sh = new THREE.Group();
      sh.position.set(sx * 1.42, 0.5, 0);
      torso.add(sh);
      mesh(new THREE.SphereGeometry(0.36, 32, 24), M.joint, sh);
      const paul = mesh(new THREE.SphereGeometry(1, 40, 28), M.shell, sh, sx * 0.08, 0.3, 0);
      paul.scale.set(0.62, 0.5, 0.7);
      paul.rotation.z = -sx * 0.3;
      const prim = mesh(new THREE.TorusGeometry(0.56, 0.045, 12, 60), M.orange, sh, sx * 0.1, 0.12, 0);
      prim.rotation.x = Math.PI / 2;
      prim.rotation.y = sx * 0.3;
      prim.scale.set(1, 0.9, 1);
      const wedge = mesh(rbox(0.36, 0.1, 0.62, 0.04), M.orange, sh, sx * 0.1, 0.62, 0.02);
      wedge.rotation.z = -sx * 0.25;
      // upper arm
      for (let i = 0; i < 3; i++) mesh(new THREE.TorusGeometry(0.2, 0.04, 8, 32), M.joint, sh, 0, -0.35 - i * 0.14, 0).rotation.x = Math.PI / 2;
      mesh(new THREE.CapsuleGeometry(0.3, 0.55, 12, 32), M.shell, sh, sx * 0.04, -0.95, 0);
      mesh(rbox(0.1, 0.4, 0.24, 0.04), M.orange, sh, sx * 0.32, -0.95, 0.1);
      const el = new THREE.Group();
      el.position.set(0, -1.6, 0);
      sh.add(el);
      mesh(new THREE.SphereGeometry(0.27, 28, 20), M.joint, el);
      const fore = mesh(new THREE.CapsuleGeometry(0.27, 0.62, 12, 32), M.shell, el, 0, -0.62, 0);
      void fore;
      mesh(rbox(0.05, 0.5, 0.03, 0.015), M.glow, el, sx * 0.0, -0.62, 0.28);
      const cuff = mesh(new THREE.TorusGeometry(0.25, 0.05, 12, 40), M.orange, el, 0, -1.08, 0);
      cuff.rotation.x = Math.PI / 2;
      // hand
      const hand = new THREE.Group();
      hand.position.set(0, -1.28, 0);
      el.add(hand);
      mesh(new THREE.SphereGeometry(0.17, 20, 16), M.joint, hand);
      mesh(rbox(0.42, 0.34, 0.14, 0.06), M.shell, hand, 0, -0.2, 0);
      const fingers: THREE.Group[] = [];
      [-0.15, -0.05, 0.05, 0.15].forEach((fx, i) => {
        const f = new THREE.Group();
        f.position.set(fx, -0.37, 0);
        hand.add(f);
        const len = [0.16, 0.19, 0.2, 0.16][i];
        mesh(new THREE.CapsuleGeometry(0.036, len, 6, 12), M.shell, f, 0, -len / 2 - 0.02, 0);
        const f2 = new THREE.Group();
        f2.position.set(0, -len - 0.08, 0);
        f.add(f2);
        mesh(new THREE.SphereGeometry(0.04, 12, 10), M.joint, f2);
        mesh(new THREE.CapsuleGeometry(0.032, len * 0.8, 6, 12), M.shell, f2, 0, -len * 0.4 - 0.02, 0);
        fingers.push(f);
      });
      const thumb = new THREE.Group();
      thumb.position.set(sx * -0.22, -0.2, 0.02);
      hand.add(thumb);
      mesh(new THREE.CapsuleGeometry(0.042, 0.2, 6, 12), M.shell, thumb, 0, -0.12, 0);
      arms.push({ shoulder: sh, forearm: el, hand, fingers, thumb, sx });
    }
    const [armL, armR] = arms;

    // halo rings, sparkles, floor
    const halo = new THREE.MeshBasicMaterial({ color: 0xff8a3d, transparent: true, opacity: 0.45, toneMapped: false });
    const rings: THREE.Mesh[] = [];
    [[3.2, 0.012], [3.9, 0.01], [4.7, 0.008]].forEach(([r, t], i) => {
      const m = mesh(new THREE.TorusGeometry(r, t, 8, 180), halo, root, 0, 0.2, 0);
      m.rotation.x = Math.PI / 2 + (i - 1) * 0.35;
      m.rotation.y = i;
      rings.push(m);
    });
    const N = 200;
    const pos = new Float32Array(N * 3);
    const seed = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const r = 3 + Math.random() * 5, a = Math.random() * Math.PI * 2;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.random() * 9 - 4;
      pos[i * 3 + 2] = Math.sin(a) * r - 2;
      seed[i] = Math.random();
    }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pmat = new THREE.PointsMaterial({ color: 0xff8a3d, size: 0.05, transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false });
    scene.add(new THREE.Points(pg, pmat));

    // ---------- sizing / input
    let wide = innerWidth > 900;
    const resize = () => {
      const w = el.clientWidth || 1, h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      wide = w > 900;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const mouse = new THREE.Vector2();
    const sm = new THREE.Vector2();
    const onMove = (e: PointerEvent) => mouse.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    addEventListener("pointermove", onMove, { passive: true });

    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const hit = (e: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      return ray.intersectObject(rex, true).length > 0;
    };
    let dragging = false, lastX = 0, moved = 0, yawOff = 0, yawVel = 0, hover_ = false;
    let react = 0, spinT = 0;
    const cv = renderer.domElement;
    const down = (e: PointerEvent) => { dragging = true; lastX = e.clientX; moved = 0; cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing"; };
    const move = (e: PointerEvent) => {
      if (dragging) {
        const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx);
        yawOff += dx * 0.008; yawVel = dx * 0.008;
      } else {
        const h = hit(e);
        if (h !== hover_) { hover_ = h; cv.style.cursor = h ? "pointer" : "grab"; setChatOpen(h); }
      }
    };
    const up = (e: PointerEvent) => {
      dragging = false; cv.style.cursor = hover_ ? "pointer" : "grab";
      if (moved < 6 && hit(e)) { react = 1; setChatOpen(true); }
    };
    cv.addEventListener("pointerdown", down);
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up);

    let progress = 0, shown = 0, smooth = reduce ? 0.1 : 0;
    const onScroll = () => {
      const r = sec.getBoundingClientRect();
      progress = THREE.MathUtils.clamp(-r.top / Math.max(r.height - innerHeight, 1), 0, 1);
      const c = Math.min(CHAPTERS.length - 1, Math.floor(progress * CHAPTERS.length * 0.999));
      if (c !== shown) { shown = c; setChapter(c); }
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: "100px" });
    io.observe(sec);

    // pose helper: ease numeric state toward targets
    const L = THREE.MathUtils.lerp;
    const st = { aRx: [0, 0], aRz: [0.12, -0.12], fRx: [0, 0], curl: [0.35, 0.35], lean: 0, boost: 0 };
    const clock = new THREE.Clock();
    let raf = 0, slow = 0, blinkAt = 2, spin = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      slow = dt > 0.034 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 50 && dprCap > 1.25) { dprCap = 1.25; renderer.setPixelRatio(1.25); resize(); slow = 0; }
      const e = (k: number) => 1 - Math.pow(k, dt);

      smooth += (progress - smooth) * e(0.0008);
      const k = sampleKeys(smooth);
      sm.lerp(mouse, e(0.003));

      // chapter blend weights
      const ch = smooth * CHAPTERS.length;
      const w = (i: number) => THREE.MathUtils.clamp(1 - Math.abs(ch - (i + 0.5)) * 1.4, 0, 1);
      const w0 = w(0), w1 = w(1), w2 = w(2), w3 = w(3), w4 = w(4);

      // target pose per side (0 = left arm (sx -1), 1 = right arm)
      const tRx = [0, 0], tRz = [0.12, -0.12], tFx = [0, 0], tCurl = [0.4, 0.4];
      // 01 reach out (right hand forward, open)
      tRx[1] = L(tRx[1], -1.25, w0); tRz[1] = L(tRz[1], -0.1, w0); tFx[1] = L(tFx[1], -0.35 + Math.sin(t * 3) * 0.1, w0); tCurl[1] = L(tCurl[1], 0.05 + (Math.sin(t * 6) * 0.5 + 0.5) * 0.3, w0);
      // 03 arms wide
      for (const i of [0, 1]) { tRz[i] = L(tRz[i], (i ? -1 : 1) * 0.55, w2); tFx[i] = L(tFx[i], -0.2, w2); tCurl[i] = L(tCurl[i], 0.15, w2); }
      // 04 left hand up counting
      tRx[0] = L(tRx[0], -1.55, w3); tRz[0] = L(tRz[0], 0.25, w3); tFx[0] = L(tFx[0], -1.1, w3);
      tCurl[0] = L(tCurl[0], 0.05, w3);
      // 05 arms swept back
      for (const i of [0, 1]) { tRx[i] = L(tRx[i], 0.5, w4); tRz[i] = L(tRz[i], (i ? -1 : 1) * 0.3, w4); tFx[i] = L(tFx[i], -0.5, w4); tCurl[i] = L(tCurl[i], 0.9, w4); }
      // hover / click: wave right hand
      if (hover_) { tRx[1] = L(tRx[1], -0.4, 0.8); tRz[1] = L(tRz[1], -2.2 + Math.sin(t * 9) * 0.25, 0.8); tFx[1] = L(tFx[1], -1.0, 0.8); tCurl[1] = L(tCurl[1], 0.0, 0.8); }

      for (const i of [0, 1]) {
        st.aRx[i] += (tRx[i] - st.aRx[i]) * e(0.004);
        st.aRz[i] += (tRz[i] - st.aRz[i]) * e(0.004);
        st.fRx[i] += (tFx[i] - st.fRx[i]) * e(0.004);
        st.curl[i] += (tCurl[i] - st.curl[i]) * e(0.004);
      }
      [armL, armR].forEach((a, i) => {
        a.shoulder.rotation.x = st.aRx[i];
        a.shoulder.rotation.z = st.aRz[i] + Math.sin(t * 1.6 + i) * 0.02;
        a.forearm.rotation.x = st.fRx[i];
        a.hand.rotation.z = (i ? -1 : 1) * (w0 * 0.2 + w3 * 0.25);
        a.fingers.forEach((f, fi) => {
          let c = st.curl[i];
          if (i === 0 && w3 > 0.2) {
            // counting 1..5 on the left hand
            const n = Math.floor((t * 1.4) % 5) + 1;
            c = fi < n ? 0.05 : 1.1;
          }
          f.rotation.x = c * 1.3;
          (f.children[1] as THREE.Group).rotation.x = c * 1.2;
        });
        a.thumb.rotation.z = (i ? 1 : -1) * (0.4 + st.curl[i] * 0.5);
      });

      // body
      const moving = THREE.MathUtils.smoothstep(smooth, 0.78, 0.92);
      st.lean += ((-0.12 * w4) - st.lean) * e(0.01);
      rex.position.set(0, Math.sin(t * 1.5) * 0.12 + moving * 0.15, 0);
      torso.rotation.x = st.lean;
      torso.scale.y = 1 + Math.sin(t * 1.5) * 0.008; // breathing
      yawOff += yawVel; yawVel *= Math.pow(0.02, dt);
      if (!dragging) yawOff *= Math.pow(0.18, dt);
      spin = spinT ? Math.max(0, spin + (spinT ? dt : 0)) : spin;
      let spinAng = 0;
      if (spinT) { spin = Math.min(spin, 1); spinAng = (1 - Math.pow(1 - spin, 3)) * Math.PI * 2; if (spin >= 1) { spinT = 0; spin = 0; } }
      rex.rotation.y = k.ry + yawOff + spinAng + sm.x * 0.12;
      const off = wide ? 1.85 : 0;
      root.position.set(off, wide ? 0 : 0.9, 0);
      camera.position.set(k.cam[0] + sm.x * 0.4, k.cam[1] - sm.y * 0.25, k.cam[2]);
      camera.lookAt(k.look[0], k.look[1], k.look[2]);

      // head / eyes / ears
      react = Math.max(0, react - dt * 1.2);
      const look = THREE.MathUtils.clamp(sm.x, -1, 1);
      head.rotation.y += ((look * 0.5 + Math.sin(t * 0.7) * 0.08) - head.rotation.y) * e(0.002);
      head.rotation.x += ((sm.y * 0.3 + Math.sin(react * 6) * 0.15 * react) - head.rotation.x) * e(0.002);
      head.rotation.z = Math.sin(t * 0.9) * 0.025;
      blinkAt -= dt;
      const bl = blinkAt < 0.13 && blinkAt > 0 ? 0.08 : 1;
      if (blinkAt < 0) blinkAt = 2 + Math.random() * 3;
      const talk = talking.current ? 0.5 + Math.sin(t * 18) * 0.5 : 0;
      const happy = 1 + react * 0.5 + talk * 0.18;
      eyes.forEach((m) => { m.scale.set(happy, bl * happy, 1); });
      head.position.y = 2.35 + talk * 0.03;
      ears.forEach((m, i) => { m.rotation.x = t * (i ? -1 : 1) * 1.2; });

      // glows
      const core = THREE.MathUtils.smoothstep(smooth, 0.4, 0.55) * (1 - THREE.MathUtils.smoothstep(smooth, 0.6, 0.72));
      strips.forEach((m, i) => { m.scale.x = 1 + core * 0.12 * Math.sin(t * 6 + i); });
      (coreGlow.material as THREE.SpriteMaterial).opacity = 0.3 + core * 0.6 + Math.sin(t * 3) * 0.05;
      emblem.rotation.y = core * Math.sin(t * 4) * 0.8;
      flame.scale.set(1 + moving * 0.3, 0.8 + moving * 1.3 + Math.sin(t * 38) * 0.07, 1 + moving * 0.3);
      (thrGlow.material as THREE.SpriteMaterial).opacity = 0.45 + moving * 0.4;
      hover.rotation.z = t * 2;
      rings.forEach((r, i) => {
        r.rotation.z = t * (0.15 + i * 0.07) * (i % 2 ? -1 : 1) + smooth * 6;
        r.scale.setScalar(1 + core * 0.12 + moving * 0.25);
      });
      const a = pg.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < N; i++) {
        let y = a.getY(i) + dt * (0.25 + seed[i] * 0.5 + moving * 2.6);
        if (y > 5.5) y = -4;
        a.setY(i, y);
      }
      a.needsUpdate = true;
      void w1;
      renderer.render(scene, camera);
    };
    if (reduce) { smooth = 0.1; }
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("pointermove", onMove);
      cv.removeEventListener("pointerdown", down);
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerup", up);
      geos.forEach((g) => g.dispose());
      pg.dispose();
      [...Object.values(M), halo, pmat].forEach((m) => m.dispose());
      glowTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <section ref={section} className={s.sec} aria-labelledby="rex-title" id="rex">
      <div className={s.pin}>
        <div ref={host} className={s.canvas} role="img" aria-label="Rex, an armoured robot. Drag to rotate, click to make him react." />
        <div className={`wrap ${s.overlay}`}>
          <div className={s.copy}>
            <span className={s.kicker}>Rexovi · AI robotics · 4K live render</span>
            <h2 id="rex-title" className="sr-only">Meet Rex, the Rexovi robot</h2>
            <div className={s.chapters}>
              {CHAPTERS.map((c, i) => (
                <div key={c.k} className={`${s.chapter} ${i === chapter ? s.on : ""}`} aria-hidden={i !== chapter}>
                  <span className={s.num}>{c.k} / 05</span>
                  <p className={s.title}>{c.t}</p>
                  <p className={s.desc}>{c.d}</p>
                </div>
              ))}
            </div>
            <div className={s.dots} aria-hidden>
              {CHAPTERS.map((c, i) => (
                <i key={c.k} className={i <= chapter ? s.dotOn : ""} />
              ))}
            </div>
          </div>
        </div>
        <RexChat open={chatOpen} onTalking={(v) => { talking.current = v; }} />
        <span className={s.scrollHint} aria-hidden>Scroll · drag · click</span>
      </div>
    </section>
  );
}
