"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

/**
 * Rexovi "core" — a physically-based 3D hero.
 *
 * - Transmissive glass icosahedron with an emissive orange kernel (the brand mark, in 3D)
 * - Three gyroscopic metal rings on independent axes
 * - ~4k-point orbital particle field + a faint wireframe lattice shell
 * - Image-based lighting (RoomEnvironment PMREM) + ACES output
 * - Pointer parallax, scroll-linked camera pull, DPR up to 2.5 for 4K panels,
 *   adaptive quality drop if frames run long, pauses off-screen.
 */
export default function HeroScene({ className = "" }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.matchMedia("(max-width: 760px)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return; // no WebGL — CSS fallback glow stays visible
    }
    let dprCap = small ? 1.5 : 2.5;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, dprCap));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block";

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.9;

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 0, 9.2);

    const root = new THREE.Group();
    scene.add(root);

    /* --- glass shell --- */
    const glass = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0,
      roughness: 0.06,
      transmission: 1,
      thickness: 1.6,
      ior: 1.45,
      attenuationColor: new THREE.Color(0xf47b20),
      attenuationDistance: 2.2,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      iridescence: 0.6,
      iridescenceIOR: 1.3,
      envMapIntensity: 1.4,
      flatShading: true,
    });
    const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.75, 1), glass);
    root.add(shell);

    /* --- emissive kernel --- */
    const kernelMat = new THREE.MeshStandardMaterial({
      color: 0xf47b20,
      emissive: 0xf47b20,
      emissiveIntensity: 1.6,
      roughness: 0.3,
      metalness: 0.1,
    });
    const kernel = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 3), kernelMat);
    root.add(kernel);
    const light = new THREE.PointLight(0xf47b20, 38, 12, 1.6);
    root.add(light);

    /* --- rings --- */
    const metal = new THREE.MeshStandardMaterial({ color: 0x2a2d34, metalness: 1, roughness: 0.2, envMapIntensity: 1.6 });
    const orangeMetal = new THREE.MeshStandardMaterial({ color: 0xf9a340, metalness: 1, roughness: 0.22, envMapIntensity: 1.6 });
    const rings: THREE.Mesh[] = [];
    const ringSpec: [number, number, THREE.Material, [number, number, number]][] = [
      [2.55, 0.022, metal, [Math.PI / 2.4, 0, 0]],
      [3.05, 0.016, orangeMetal, [Math.PI / 3, Math.PI / 5, 0]],
      [3.6, 0.012, metal, [Math.PI / 1.7, -Math.PI / 4, 0.3]],
    ];
    ringSpec.forEach(([r, t, m, rot]) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, t, 24, 256), m);
      ring.rotation.set(...rot);
      root.add(ring);
      rings.push(ring);
      // a small satellite riding each ring
      const sat = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 24), kernelMat);
      sat.userData.r = r;
      ring.add(sat);
    });

    /* --- lattice shell --- */
    const lattice = new THREE.LineSegments(
      new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(4.2, 2)),
      new THREE.LineBasicMaterial({ color: 0xf47b20, transparent: true, opacity: 0.16 }),
    );
    root.add(lattice);

    /* --- particles --- */
    const N = small ? 1800 : 4200;
    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    const c1 = new THREE.Color(0xf47b20);
    const c2 = new THREE.Color(0x4a6bff);
    const c3 = new THREE.Color(0x2a2d34);
    for (let i = 0; i < N; i++) {
      const r = 3.2 + Math.pow(Math.random(), 0.7) * 7;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = (r * Math.sin(ph) * Math.sin(th)) * 0.62;
      pos[i * 3 + 2] = r * Math.cos(ph);
      const k = Math.random();
      const c = k < 0.55 ? c1 : k < 0.8 ? c2 : c3;
      col.set([c.r, c.g, c.b], i * 3);
    }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    pg.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const dot = document.createElement("canvas");
    dot.width = dot.height = 64;
    const g = dot.getContext("2d")!;
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, "rgba(255,255,255,1)");
    grd.addColorStop(0.35, "rgba(255,255,255,.5)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 64, 64);
    const points = new THREE.Points(
      pg,
      new THREE.PointsMaterial({
        size: 0.06,
        map: new THREE.CanvasTexture(dot),
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
        sizeAttenuation: true,
      }),
    );
    scene.add(points);

    /* --- theme sync (light default, dark via toggle) --- */
    const pm = points.material as THREE.PointsMaterial;
    const applyTheme = () => {
      const dark = document.documentElement.dataset.theme === "dark";
      metal.color.set(dark ? 0xd6d9e0 : 0x2a2d34);
      pm.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
      pm.opacity = dark ? 0.9 : 0.8;
      pm.needsUpdate = true;
      renderer.toneMappingExposure = dark ? 1.0 : 1.15;
      scene.environmentIntensity = dark ? 0.55 : 0.9;
    };
    applyTheme();
    const mo = new MutationObserver(applyTheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    /* --- post --- */
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new OutputPass());

    const resize = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      composer.setSize(w, h);
      camera.aspect = w / h;
      // keep the core framed on narrow / portrait viewports
      camera.position.z = w / h < 0.9 ? 12.5 : w / h < 1.3 ? 10.5 : 9.2;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const mouse = new THREE.Vector2();
    const smooth = new THREE.Vector2();
    const onMove = (e: PointerEvent) => {
      mouse.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let scrollP = 0;
    const onScroll = () => {
      scrollP = Math.min(window.scrollY / Math.max(el.clientHeight, 1), 1.4);
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0 });
    io.observe(el);

    const clock = new THREE.Clock();
    let raf = 0;
    let slow = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden) return;
      const dt = Math.min(clock.getDelta(), 0.1);
      const t = clock.elapsedTime;

      // adaptive quality: step the pixel ratio down if frames stay long
      slow = dt > 0.034 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 40 && dprCap > 1) {
        dprCap = Math.max(1, dprCap - 0.5);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, dprCap));
        resize();
        slow = 0;
      }

      smooth.lerp(mouse, 1 - Math.pow(0.0015, dt));
      const s = reduce ? 0 : 1;
      root.rotation.y = t * 0.16 * s + smooth.x * 0.45;
      root.rotation.x = smooth.y * 0.28 + Math.sin(t * 0.4) * 0.05 * s;
      shell.rotation.y = -t * 0.12 * s;
      shell.rotation.x = t * 0.07 * s;
      kernel.scale.setScalar(1 + Math.sin(t * 1.6) * 0.06 * s);
      kernelMat.emissiveIntensity = 1.5 + Math.sin(t * 1.6) * 0.4 * s;
      lattice.rotation.y = t * 0.03 * s;
      lattice.rotation.z = t * 0.02 * s;
      rings.forEach((r, i) => {
        r.rotation.z += dt * (0.22 + i * 0.12) * (i % 2 ? -1 : 1) * s;
        const sat = r.children[0] as THREE.Mesh;
        const a = t * (0.6 + i * 0.25) * s + i * 2;
        sat.position.set(Math.cos(a) * sat.userData.r, Math.sin(a) * sat.userData.r, 0);
      });
      points.rotation.y = t * 0.025 * s;
      points.rotation.x = Math.sin(t * 0.1) * 0.08 * s;

      root.position.y = -scrollP * 1.1;
      root.scale.setScalar(1 - Math.min(scrollP, 1) * 0.25);
      camera.position.x = smooth.x * 0.35;
      camera.position.y = -smooth.y * 0.25;
      camera.lookAt(0, 0, 0);

      composer.render();
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose?.();
      });
      composer.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={host} className={className} aria-hidden />;
}
