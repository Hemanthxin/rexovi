"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import s from "./RexShowcase.module.css";

/**
 * Scroll-pinned robotics showcase. A tall section pins a full-viewport stage;
 * scroll progress (smoothed by Lenis) drives the camera, the robot's pose and
 * four chapters of copy. Rendered live in WebGL at up to 2.5× DPR (4K panels).
 */
const CHAPTERS = [
  { k: "01", t: "Meet Rex", d: "Our resident robot, rendered live in your browser. A real PBR model with a skeleton, lit by the page you are on." },
  { k: "02", t: "Eyes on every detail", d: "Design reviews at pixel level. Rex notices the 1px misalignment so your customers never have to." },
  { k: "03", t: "A core that keeps thinking", d: "Strategy, product thinking and engineering share one engine — every decision has to satisfy all three." },
  { k: "04", t: "Built to launch", d: "From first sketch to shipped product, we keep moving. Fast where it counts, careful where it matters." },
];

// camera keyframes along progress 0..1
const KEYS = [
  { p: 0.0, cam: [0, 1.9, 13], look: [0, 2.0, 0], ry: 0.5 },
  { p: 0.22, cam: [0, 2.1, 10.5], look: [0, 2.1, 0], ry: 0.0 },
  { p: 0.38, cam: [1.2, 3.9, 5.0], look: [0, 3.85, 0], ry: -0.5 },
  { p: 0.62, cam: [0, 3.0, 6.2], look: [0, 3.0, 0], ry: 0.15 },
  { p: 0.85, cam: [-3.2, 1.7, 9.5], look: [0, 1.9, 0], ry: 0.9 },
  { p: 1.0, cam: [0, 1.8, 11], look: [0, 2.0, 0], ry: 0.2 },
] as const;

function sampleKeys(p: number) {
  let i = 0;
  while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
  const a = KEYS[i], b = KEYS[i + 1];
  const t = THREE.MathUtils.smootherstep((p - a.p) / (b.p - a.p), 0, 1);
  const L = (x: number, y: number) => x + (y - x) * t;
  return {
    cam: [L(a.cam[0], b.cam[0]), L(a.cam[1], b.cam[1]), L(a.cam[2], b.cam[2])],
    look: [L(a.look[0], b.look[0]), L(a.look[1], b.look[1]), L(a.look[2], b.look[2])],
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

  useEffect(() => {
    const el = host.current;
    const sec = section.current;
    if (!el || !sec) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    } catch {
      return;
    }
    let dprCap = 2.5;
    renderer.setPixelRatio(Math.min(devicePixelRatio, dprCap));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x07080c, 1);
    el.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block";

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x07080c, 16, 34);
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
    scene.environmentIntensity = 0.75;
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(4, 7, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xff8a3d, 1.6);
    rim.position.set(-6, 3, -4);
    scene.add(rim);
    const fill = new THREE.DirectionalLight(0x7aa8ff, 0.8);
    fill.position.set(6, 1, -2);
    scene.add(fill);

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);

    // materials
    const halo = new THREE.MeshBasicMaterial({ color: 0xff8a3d, transparent: true, opacity: 0.5, toneMapped: false });
    const glowTex = glowTexture();
    const sprite = (x: number, y: number, z: number, size: number, parent: THREE.Object3D) => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.8 }));
      sp.position.set(x, y, z);
      sp.scale.setScalar(size);
      parent.add(sp);
      return sp;
    };

    // ---------- robot (real PBR humanoid, skeletal animation)
    const root = new THREE.Group();
    scene.add(root);
    const rex = new THREE.Group();
    root.add(rex);
    let mixer: THREE.AnimationMixer | null = null;
    let headBone: THREE.Object3D | null = null;
    let visorMesh: THREE.Mesh | null = null;
    const skinMats: THREE.Material[] = [];
    const actions: Record<string, THREE.AnimationAction> = {};
    let curAct: THREE.AnimationAction | null = null;
    const play = (name: string, fade = 0.6, once = false) => {
      const next = actions[name];
      if (!next || next === curAct) return;
      next.reset().setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
      next.clampWhenFinished = once;
      next.fadeIn(fade).play();
      curAct?.fadeOut(fade);
      curAct = next;
    };
    new GLTFLoader().load("/models/xbot.glb", (gltf) => {
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const sz = box.getSize(new THREE.Vector3());
      const sc = 4.3 / sz.y;
      model.scale.setScalar(sc);
      model.position.y = -box.min.y * sc;
      // re-skin as dark gunmetal hardware; log bones for the visor attach
      let idx = 0;
      model.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) {
          const base = (m.material as THREE.MeshStandardMaterial);
          const body = idx++ === 0;
          m.material = new THREE.MeshPhysicalMaterial({
            color: body ? 0x242830 : 0x9aa3b2,
            metalness: body ? 0.92 : 1,
            roughness: body ? 0.3 : 0.22,
            clearcoat: body ? 0.6 : 0,
            clearcoatRoughness: 0.2,
            envMapIntensity: 1.6,
            normalMap: base.normalMap ?? null,
          });
          skinMats.push(m.material as THREE.Material);
        }
        if (o.name === "mixamorigHead") headBone = o;
      });
      if (headBone) {
        const hb = headBone as THREE.Object3D;
        const vis = new THREE.Mesh(new THREE.BoxGeometry(13, 2.2, 2), new THREE.MeshBasicMaterial({ color: 0xffa24d, toneMapped: false }));
        vis.position.set(0, 7.5, 12.5);
        hb.add(vis);
        visorMesh = vis;
      }
      rex.add(model);
      mixer = new THREE.AnimationMixer(model);
      gltf.animations.forEach((c) => (actions[c.name] = mixer!.clipAction(c)));
      play("idle", 0.01);
    });
    const thrGlow = sprite(0, 0.02, 0, 3.2, root);
    const coreGlow = { material: thrGlow.material };

    // halo rings
    const rings: THREE.Mesh[] = [];
    [[2.5, 0.012, 0.4], [3.1, 0.01, -0.7], [3.8, 0.008, 1.0]].forEach(([r, t, tilt], i) => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(r, t, 8, 160), halo);
      m.rotation.x = Math.PI / 2 + tilt * 0.4;
      m.rotation.y = i;
      m.position.y = 2.2;
      root.add(m);
      rings.push(m);
    });

    // sparkles
    const N = 220;
    const pos = new Float32Array(N * 3);
    const seed = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const r = 2.5 + Math.random() * 5;
      const a = Math.random() * Math.PI * 2;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.random() * 8 - 3;
      pos[i * 3 + 2] = Math.sin(a) * r - 2;
      seed[i] = Math.random();
    }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffa14a, size: 0.05, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false }));
    scene.add(pts);

    // floor reflection disc (soft)
    const floorTex = glowTexture();
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({ map: floorTex, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.01;
    root.add(floor);

    // ---------- layout + scroll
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

    let progress = 0, shown = 0, smooth = reduce ? 0.12 : 0;
    const onScroll = () => {
      const r = sec.getBoundingClientRect();
      const total = r.height - innerHeight;
      progress = THREE.MathUtils.clamp(-r.top / Math.max(total, 1), 0, 1);
      const c = Math.min(CHAPTERS.length - 1, Math.floor(progress * CHAPTERS.length * 0.999));
      if (c !== shown) { shown = c; setChapter(c); }
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: "100px" });
    io.observe(sec);

    const clock = new THREE.Clock();
    let raf = 0, slow = 0, curName = "";
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      slow = dt > 0.034 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 50 && dprCap > 1.25) { dprCap = 1.25; renderer.setPixelRatio(1.25); resize(); slow = 0; }

      smooth += (progress - smooth) * (1 - Math.pow(0.0008, dt));
      const k = sampleKeys(smooth);
      sm.lerp(mouse, 1 - Math.pow(0.003, dt));
      const off = wide ? 2.1 : 0;
      root.position.set(off, wide ? 0 : 0.6, 0);
      camera.position.set(k.cam[0] + sm.x * 0.5, k.cam[1] - sm.y * 0.3, k.cam[2]);
      camera.lookAt(k.look[0], k.look[1], k.look[2]);
      rex.rotation.y = k.ry + sm.x * 0.2;

      // animation state per chapter
      const want = smooth < 0.2 ? "agree" : smooth > 0.72 ? "run" : "idle";
      if (mixer) {
        if (want !== curName) { curName = want; play(want, 0.6); }
        mixer.update(dt * (want === "run" ? 0.9 : 1));
      }
      const moving = THREE.MathUtils.smoothstep(smooth, 0.72, 0.85);
      const coreBoost = THREE.MathUtils.smoothstep(smooth, 0.45, 0.6) * (1 - THREE.MathUtils.smoothstep(smooth, 0.66, 0.78));
      (coreGlow.material as THREE.SpriteMaterial).opacity = 0.3 + coreBoost * 0.35 + moving * 0.3;

      rings.forEach((r, i) => {
        r.rotation.z = t * (0.15 + i * 0.07) * (i % 2 ? -1 : 1) + smooth * 6;
        r.scale.setScalar(1 + coreBoost * 0.15 + moving * 0.25);
      });
      const a = pg.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < N; i++) {
        let y = a.getY(i) + dt * (0.25 + seed[i] * 0.5 + moving * 2.5);
        if (y > 5.5) y = -3;
        a.setY(i, y);
      }
      a.needsUpdate = true;

      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("pointermove", onMove);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
      });
      [halo, ...skinMats].forEach((m) => m.dispose());
      glowTex.dispose();
      floorTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <section ref={section} className={s.sec} aria-labelledby="rex-title" id="rex">
      <div className={s.pin}>
        <div ref={host} className={s.canvas} aria-hidden />
        <div className={`wrap ${s.overlay}`}>
          <div className={s.copy}>
            <span className={s.kicker}>Rexovi · AI robotics · 4K live render</span>
            <h2 id="rex-title" className="sr-only">Meet Rex, the Rexovi robot</h2>
            <div className={s.chapters}>
              {CHAPTERS.map((c, i) => (
                <div key={c.k} className={`${s.chapter} ${i === chapter ? s.on : ""}`} aria-hidden={i !== chapter}>
                  <span className={s.num}>{c.k} / 04</span>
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
        <span className={s.scrollHint} aria-hidden>Scroll</span>
      </div>
    </section>
  );
}
