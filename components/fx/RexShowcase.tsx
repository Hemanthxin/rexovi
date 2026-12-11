"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import s from "./RexShowcase.module.css";

/**
 * Scroll-pinned robotics showcase. A tall section pins a full-viewport stage;
 * scroll progress (smoothed by Lenis) drives the camera, the robot's pose and
 * four chapters of copy. Rendered live in WebGL at up to 2.5× DPR (4K panels).
 */
const CHAPTERS = [
  { k: "01", t: "Meet Rex", d: "Our resident robot, rendered live in your browser. No video, no tricks — just geometry, light and a lot of curiosity." },
  { k: "02", t: "Eyes on every detail", d: "Design reviews at pixel level. Rex notices the 1px misalignment so your customers never have to." },
  { k: "03", t: "A core that keeps thinking", d: "Strategy, product thinking and engineering share one engine — every decision has to satisfy all three." },
  { k: "04", t: "Built to launch", d: "From first sketch to shipped product, we keep moving. Fast where it counts, careful where it matters." },
];

// camera keyframes along progress 0..1
const KEYS = [
  { p: 0.0, cam: [0, 1.4, 12.5], look: [0, 0.8, 0], ry: 0.5 },
  { p: 0.22, cam: [0, 1.6, 10], look: [0, 0.9, 0], ry: 0.0 },
  { p: 0.38, cam: [1.2, 2.6, 7.4], look: [0, 1.9, 0], ry: -0.55 },
  { p: 0.62, cam: [0, 0.6, 7.2], look: [0, 0.2, 0], ry: 0.1 },
  { p: 0.85, cam: [-2.6, 1.2, 10.5], look: [0, 0.8, 0], ry: Math.PI * 1.1 },
  { p: 1.0, cam: [0, 1.4, 11.5], look: [0, 0.8, 0], ry: Math.PI * 2 },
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
    const rim = new THREE.DirectionalLight(0xff8a3d, 3.2);
    rim.position.set(-6, 3, -4);
    scene.add(rim);
    const fill = new THREE.DirectionalLight(0x7aa8ff, 0.8);
    fill.position.set(6, 1, -2);
    scene.add(fill);

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);

    // materials
    const shell = new THREE.MeshPhysicalMaterial({ color: 0xf4f5f7, roughness: 0.2, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.06 });
    const dark = new THREE.MeshPhysicalMaterial({ color: 0x0a0c11, roughness: 0.1, metalness: 0.7, clearcoat: 1, clearcoatRoughness: 0.03 });
    const metal = new THREE.MeshStandardMaterial({ color: 0x8b93a1, roughness: 0.3, metalness: 1 });
    const orange = new THREE.MeshPhysicalMaterial({ color: 0xf47b20, roughness: 0.28, metalness: 0.2, clearcoat: 1 });
    const glow = new THREE.MeshBasicMaterial({ color: 0xffb25e, toneMapped: false });
    const halo = new THREE.MeshBasicMaterial({ color: 0xff8a3d, transparent: true, opacity: 0.5, toneMapped: false });
    const glowTex = glowTexture();
    const sprite = (x: number, y: number, z: number, size: number, parent: THREE.Object3D) => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.8 }));
      sp.position.set(x, y, z);
      sp.scale.setScalar(size);
      parent.add(sp);
      return sp;
    };

    // ---------- robot
    const root = new THREE.Group();
    scene.add(root);
    const rex = new THREE.Group();
    root.add(rex);

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.72, 0.5, 16, 48), shell);
    torso.scale.set(1.0, 1, 0.82);
    rex.add(torso);
    const panel = new THREE.Mesh(new RoundedBoxGeometry(0.78, 0.62, 0.14, 6, 0.08), dark);
    panel.position.set(0, 0.05, 0.56);
    rex.add(panel);
    const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 16, 64), glow);
    coreRing.position.set(0, 0.05, 0.64);
    rex.add(coreRing);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 16), glow);
    core.position.set(0, 0.05, 0.64);
    rex.add(core);
    const coreGlow = sprite(0, 0.05, 0.7, 1.1, rex);
    for (const dx of [-0.26, 0.26]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.2, 0.02), glow);
      bar.position.set(dx, -0.17, 0.64);
      rex.add(bar);
    }
    const waist = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.07, 20, 80), orange);
    waist.rotation.x = Math.PI / 2;
    waist.position.y = -0.62;
    rex.add(waist);
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.46, 40, 28), shell);
    pelvis.position.y = -0.98;
    rex.add(pelvis);
    const thrRing = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.05, 16, 64), glow);
    thrRing.rotation.x = Math.PI / 2;
    thrRing.position.y = -1.3;
    rex.add(thrRing);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.0, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0xffa14a, transparent: true, opacity: 0.55, toneMapped: false, side: THREE.DoubleSide }));
    flame.rotation.x = Math.PI;
    flame.position.y = -1.85;
    rex.add(flame);
    const thrGlow = sprite(0, -1.4, 0, 2.2, rex);

    // neck
    for (const y of [0.98, 1.1]) {
      const n = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.06, 16, 48), metal);
      n.rotation.x = Math.PI / 2;
      n.position.y = y;
      rex.add(n);
    }
    // head
    const head = new THREE.Group();
    head.position.y = 2.05;
    rex.add(head);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), shell);
    skull.scale.set(1.28, 0.98, 1.08);
    head.add(skull);
    const visor = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), dark);
    visor.scale.set(1.04, 0.64, 0.52);
    visor.position.set(0, 0.02, 0.8);
    head.add(visor);
    const eyes: THREE.Mesh[] = [];
    for (const sx of [-0.4, 0.4]) {
      const eye = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.2, 8, 20), glow);
      eye.position.set(sx, 0.03, 1.15);
      eye.scale.z = 0.5;
      head.add(eye);
      eyes.push(eye);
      sprite(sx, 0.03, 1.25, 0.9, head);
    }
    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 40), orange);
      ear.rotation.z = Math.PI / 2;
      ear.position.set(sx * 1.28, 0, 0);
      head.add(ear);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.03, 12, 48), metal);
      ring.rotation.y = Math.PI / 2;
      ring.position.set(sx * 1.3, 0, 0);
      head.add(ring);
    }
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.55, 12), metal);
    stem.position.y = 1.2;
    head.add(stem);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 16), glow);
    bulb.position.y = 1.52;
    head.add(bulb);
    sprite(0, 1.52, 0, 0.9, head);

    // arms (pivot at shoulder)
    const arms: THREE.Group[] = [];
    for (const sx of [-1, 1]) {
      const g = new THREE.Group();
      g.position.set(sx * 1.05, 0.42, 0);
      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 24), shell);
      g.add(shoulder);
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.05, 14, 48), orange);
      cuff.rotation.y = Math.PI / 2;
      g.add(cuff);
      const up = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.5, 10, 24), shell);
      up.position.set(sx * 0.12, -0.55, 0);
      g.add(up);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.22, 28, 20), dark);
      hand.position.set(sx * 0.2, -1.18, 0.05);
      g.add(hand);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 12, 40), glow);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(sx * 0.2, -1.0, 0.05);
      g.add(ring);
      rex.add(g);
      arms.push(g);
    }

    // halo rings
    const rings: THREE.Mesh[] = [];
    [[2.5, 0.012, 0.4], [3.1, 0.01, -0.7], [3.8, 0.008, 1.0]].forEach(([r, t, tilt], i) => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(r, t, 8, 160), halo);
      m.rotation.x = Math.PI / 2 + tilt * 0.4;
      m.rotation.y = i;
      m.position.y = 0.4;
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
    floor.position.y = -2.6;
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
    let raf = 0, slow = 0, blink = 2;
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
      root.position.set(off, (wide ? 0 : 1.2) + Math.sin(t * 1.6) * 0.14, 0);
      camera.position.set(k.cam[0] + sm.x * 0.5, k.cam[1] - sm.y * 0.3, k.cam[2]);
      camera.lookAt(k.look[0], k.look[1], k.look[2]);
      rex.rotation.y = k.ry + sm.x * 0.25;
      rex.rotation.x = sm.y * 0.06;

      // pose
      const wave = THREE.MathUtils.smoothstep(smooth, 0.0, 0.1) * (1 - THREE.MathUtils.smoothstep(smooth, 0.16, 0.26));
      arms[1].rotation.z = -wave * (2.2 + Math.sin(t * 9) * 0.35) + Math.sin(t * 1.6) * 0.05;
      arms[0].rotation.z = Math.sin(t * 1.6 + 1) * 0.05;
      head.rotation.y = Math.sin(t * 0.8) * 0.12 + sm.x * 0.25;
      head.rotation.x = sm.y * 0.12;

      // glow states per chapter
      const coreBoost = THREE.MathUtils.smoothstep(smooth, 0.45, 0.6) * (1 - THREE.MathUtils.smoothstep(smooth, 0.66, 0.78));
      coreRing.rotation.z = t * (1 + coreBoost * 4);
      core.scale.setScalar(1 + coreBoost * 0.8 + Math.sin(t * 4) * 0.08);
      (coreGlow.material as THREE.SpriteMaterial).opacity = 0.5 + coreBoost * 0.5;
      const moving = THREE.MathUtils.smoothstep(smooth, 0.72, 0.85);
      flame.scale.set(1 + moving * 0.3, 0.8 + moving * 1.2 + Math.sin(t * 38) * 0.06, 1 + moving * 0.3);
      (thrGlow.material as THREE.SpriteMaterial).opacity = 0.5 + moving * 0.4;
      blink -= dt;
      const b = blink < 0.12 && blink > 0 ? 0.1 : 1;
      if (blink < 0) blink = 2 + Math.random() * 3;
      eyes.forEach((e) => (e.scale.y = b));
      bulb.scale.setScalar(1 + Math.sin(t * 5) * 0.2);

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
      [shell, dark, metal, orange, glow, halo].forEach((m) => m.dispose());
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
