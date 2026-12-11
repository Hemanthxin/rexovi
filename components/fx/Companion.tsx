"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * "Rex" — a cute, glossy hover-bot that flows through the page with you.
 * Procedural three.js (no model file): clear-coated white shell, dark visor,
 * glowing orange eyes, thruster. A spring pulls it along a scroll-driven
 * S-path; velocity squashes/stretches it and leaves a liquid orange trail.
 * Full-viewport transparent canvas, pointer-events: none.
 */
const TRAIL = 150;

export default function Companion() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return;
    }
    let dprCap = 2;
    renderer.setPixelRatio(Math.min(devicePixelRatio, dprCap));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block";

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(3, 5, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xff8a3d, 2.2);
    rim.position.set(-5, 2, -3);
    scene.add(rim);

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    const CAM_Z = 20;
    let ppu = 60; // pixels per world unit at z = 0

    // ---- materials
    const shell = new THREE.MeshPhysicalMaterial({ color: 0xf6f6f4, roughness: 0.22, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.08 });
    const visorM = new THREE.MeshPhysicalMaterial({ color: 0x0b0d12, roughness: 0.06, metalness: 0.6, clearcoat: 1, clearcoatRoughness: 0.02 });
    const glow = new THREE.MeshBasicMaterial({ color: 0xffa24d });
    const accent = new THREE.MeshPhysicalMaterial({ color: 0xf47b20, roughness: 0.25, clearcoat: 1 });
    const goo = new THREE.MeshPhysicalMaterial({ color: 0xf47b20, roughness: 0.12, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, emissive: 0xf47b20, emissiveIntensity: 0.12 });

    // ---- robot
    const root = new THREE.Group();
    scene.add(root);
    const body = new THREE.Group(); // squash/stretch + tilt applied here
    root.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), shell);
    head.scale.set(1.15, 0.95, 1.0);
    head.position.y = 0.55;
    body.add(head);
    const visor = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), visorM);
    visor.scale.set(0.92, 0.6, 0.5);
    visor.position.set(0, 0.55, 0.62);
    body.add(visor);
    const eyes: THREE.Mesh[] = [];
    for (const sx of [-0.38, 0.38]) {
      const eye = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.16, 8, 16), glow);
      eye.position.set(sx, 0.58, 1.06);
      eye.scale.z = 0.5;
      body.add(eye);
      eyes.push(eye);
    }
    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 32), accent);
      ear.rotation.z = Math.PI / 2;
      ear.position.set(sx * 1.15, 0.55, 0);
      body.add(ear);
    }
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 12), shell);
    stem.position.set(0, 1.7, 0);
    body.add(stem);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 16), glow);
    bulb.position.set(0, 2.0, 0);
    body.add(bulb);

    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.62, 40, 28), shell);
    torso.scale.set(1, 0.9, 0.9);
    torso.position.y = -0.85;
    body.add(torso);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 16), glow);
    core.position.set(0, -0.8, 0.52);
    body.add(core);
    const arms: THREE.Mesh[] = [];
    for (const sx of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), shell);
      arm.position.set(sx * 0.82, -0.8, 0.05);
      body.add(arm);
      arms.push(arm);
    }
    const thruster = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.2, 0.18, 32), accent);
    thruster.position.y = -1.42;
    body.add(thruster);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.7, 24), glow);
    flame.rotation.x = Math.PI;
    flame.position.y = -1.85;
    body.add(flame);

    // ---- liquid trail (metaball-ish chain of tapered spheres)
    const trail = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 20, 14), goo, TRAIL);
    trail.frustumCulled = false;
    scene.add(trail);
    const path: { p: THREE.Vector3; t: number }[] = []; // newest first
    const dummy = new THREE.Object3D();

    // ---- sizing
    const resize = () => {
      const w = innerWidth, h = innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = (2 * Math.atan(h / ppu / 2 / CAM_Z) * 180) / Math.PI;
      camera.position.set(0, 0, CAM_Z);
      camera.updateProjectionMatrix();
      const s = w < 700 ? 0.4 : w < 1100 ? 0.5 : 0.62;
      root.scale.setScalar(s);
    };
    ppu = 60;
    resize();
    addEventListener("resize", resize);

    // ---- motion state
    const pos = new THREE.Vector2(); // px
    const vel = new THREE.Vector2();
    const ptr = new THREE.Vector2(innerWidth / 2, innerHeight / 2);
    let ptrActive = 0;
    // Docks at a screen edge (clear of the copy) and, once per segment of scroll,
    // swoops across to the other edge in a high arc, trailing liquid behind it.
    const target = () => {
      const w = innerWidth, h = innerHeight;
      const seg = scrollY / (h * 1.3);
      const idx = Math.floor(seg);
      const f = seg - idx;
      const t = THREE.MathUtils.smoothstep(f, 0.62, 0.95); // swap happens late in the segment
      const from = idx % 2 === 0 ? 1 : -1;
      const side = from * (1 - 2 * t);
      const edge = w < 700 ? 0.86 : 0.94;
      const x = w * (0.5 + (edge - 0.5) * side);
      const arc = Math.sin(t * Math.PI) * h * 0.22;
      const y = h * (0.74 + 0.04 * Math.sin(seg * Math.PI * 2)) - arc;
      return [x + (ptr.x - w / 2) * 0.02 * ptrActive, y];
    };
    {
      const [tx, ty] = target();
      pos.set(tx, ty);
    }
    const onMove = (e: PointerEvent) => { ptr.set(e.clientX, e.clientY); ptrActive = 1; };
    addEventListener("pointermove", onMove, { passive: true });
    let spin = 0;
    const onClick = (e: MouseEvent) => {
      if (Math.hypot(e.clientX - pos.x, e.clientY - pos.y) < 120) spin = 1;
    };
    addEventListener("click", onClick);

    const applyTheme = () => {
      const dark = document.documentElement.dataset.theme === "dark";
      scene.environmentIntensity = dark ? 0.55 : 1.0;
      shell.color.set(dark ? 0xe9eaee : 0xfafaf8);
    };
    applyTheme();
    const mo = new MutationObserver(applyTheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const clock = new THREE.Clock();
    let raf = 0, slow = 0, blinkAt = 2, tAcc = 0;
    const tmp = new THREE.Vector3();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (document.hidden) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      tAcc += dt;
      slow = dt > 0.034 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 50 && dprCap > 1) { dprCap = 1; renderer.setPixelRatio(1); resize(); slow = 0; }

      const [tx, ty] = target();
      // critically-underdamped spring → soft, liquid lag
      const k = reduce ? 60 : 14, c = reduce ? 14 : 5.2;
      vel.x += ((tx - pos.x) * k - vel.x * c) * dt;
      vel.y += ((ty - pos.y) * k - vel.y * c) * dt;
      pos.x += vel.x * dt;
      pos.y += vel.y * dt;

      const wx = (pos.x - innerWidth / 2) / ppu;
      const wy = (innerHeight / 2 - pos.y) / ppu;
      const bob = reduce ? 0 : Math.sin(tAcc * 2.2) * 0.12;
      root.position.set(wx, wy + bob, 0);

      // squash & stretch along travel direction, lean into it
      const sp = Math.min(vel.length() / 1400, 1);
      const stretch = 1 + sp * 0.28;
      body.scale.set(1 / Math.sqrt(stretch), stretch, 1 / Math.sqrt(stretch));
      const lean = THREE.MathUtils.clamp(-vel.x / 1200, -0.5, 0.5);
      body.rotation.z += (lean - body.rotation.z) * Math.min(1, dt * 8);
      // look toward pointer / travel direction
      const lookX = THREE.MathUtils.clamp((ptr.x - pos.x) / innerWidth, -0.5, 0.5) * ptrActive;
      const lookY = THREE.MathUtils.clamp((ptr.y - pos.y) / innerHeight, -0.5, 0.5) * ptrActive;
      spin = Math.max(0, spin - dt * 0.9);
      const ease = spin > 0 ? 1 - Math.pow(1 - spin, 3) : 0;
      body.rotation.y += ((reduce ? 0 : lookX * 0.9 + ease * Math.PI * 2) - body.rotation.y) * Math.min(1, dt * 6);
      if (spin <= 0 && Math.abs(body.rotation.y) > Math.PI) body.rotation.y %= Math.PI * 2;
      body.rotation.x += (lookY * 0.4 - body.rotation.x) * Math.min(1, dt * 6);

      // life: blink, thruster flicker, arm swing, antenna glow
      blinkAt -= dt;
      const blink = blinkAt < 0.12 && blinkAt > 0 ? 0.1 : 1;
      if (blinkAt < 0) blinkAt = 2 + Math.random() * 3;
      for (const e of eyes) e.scale.y = blink * (1 + (spin > 0 ? 0.3 : 0));
      flame.scale.set(1, 0.8 + sp * 0.9 + Math.sin(tAcc * 40) * 0.08, 1);
      arms[0].position.y = -0.8 + Math.sin(tAcc * 2.2 + 1) * 0.06 + sp * 0.15;
      arms[1].position.y = -0.8 + Math.sin(tAcc * 2.2 + 2.2) * 0.06 + sp * 0.15;
      bulb.scale.setScalar(1 + Math.sin(tAcc * 5) * 0.2);

      // trail: polyline of recent thruster positions (expires after ~0.7 s so it
      // retracts when still), re-sampled at even arc-length so it stays one
      // continuous liquid ribbon at any speed.
      tmp.set(wx, wy - 1.9 * root.scale.y, -0.4);
      path.unshift({ p: tmp.clone(), t: tAcc });
      while (path.length > 1 && tAcc - path[path.length - 1].t > 0.7) path.pop();
      const R = 0.62 * root.scale.y;
      const step = R * 0.3;
      let carry = 0, seg = 0, k2 = 0;
      const cur = path[0].p.clone();
      while (k2 < TRAIL) {
        const t = k2 / (TRAIL - 1);
        const age = path.length > 1 ? 1 : 0;
        let remain = step - carry;
        // advance along polyline by `step`
        let out = false;
        while (remain > 0) {
          if (seg >= path.length - 1) { out = true; break; }
          const nxt = path[seg + 1].p;
          const d = cur.distanceTo(nxt);
          if (d <= remain) { remain -= d; cur.copy(nxt); seg++; } else { cur.lerp(nxt, remain / d); remain = 0; }
        }
        carry = 0;
        const wob = reduce ? 0 : Math.sin(tAcc * 5 + k2 * 0.6) * 0.04 * t;
        const sc = out || !age ? 0.0001 : R * Math.pow(1 - t, 0.9) * (0.3 + sp * 0.9);
        dummy.position.set(cur.x + wob, cur.y, cur.z);
        dummy.scale.setScalar(Math.max(sc, 0.0001));
        dummy.updateMatrix();
        trail.setMatrixAt(k2, dummy.matrix);
        k2++;
      }
      trail.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      removeEventListener("pointermove", onMove);
      removeEventListener("click", onClick);
      mo.disconnect();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
      });
      [shell, visorM, glow, accent, goo].forEach((m) => m.dispose());
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={host} className="companion" aria-hidden />;
}
