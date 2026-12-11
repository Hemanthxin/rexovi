"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * Rex, as a real 3D character: RobotExpressive.glb (CC0, Tomás Laulhé, from the
 * three.js examples) with its skeletal animations. Idles, waves, dances,
 * gives a thumbs-up on click; the body turns toward the pointer.
 * Image-based lighting, soft contact shadow, DPR up to 2.5 for 4K panels.
 */
const CLICK_ANIMS = ["Wave", "ThumbsUp", "Dance", "Jump", "Yes"];

export default function RobotModel({ className = "" }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return;
    }
    let dprCap = 2.5;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, dprCap));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block;touch-action:pan-y";

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(3, 6, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.radius = 6;
    key.shadow.camera.left = -4; key.shadow.camera.right = 4; key.shadow.camera.top = 4; key.shadow.camera.bottom = -4;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xf47b20, 1.6);
    rim.position.set(-4, 3, -3);
    scene.add(rim);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.22 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const pivot = new THREE.Group();
    scene.add(pivot);

    let mixer: THREE.AnimationMixer | null = null;
    const actions: Record<string, THREE.AnimationAction> = {};
    let current: THREE.AnimationAction | null = null;
    let idleTimer = 0;

    const play = (name: string, once = false) => {
      const next = actions[name];
      if (!next || next === current) return;
      next.reset().setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
      next.clampWhenFinished = once;
      next.fadeIn(0.3).play();
      current?.fadeOut(0.3);
      current = next;
      window.clearTimeout(idleTimer);
      if (once) idleTimer = window.setTimeout(() => play("Idle"), (next.getClip().duration * 1000) / (next.timeScale || 1) - 100);
    };

    new GLTFLoader().load("/models/rex.glb", (gltf) => {
      const model = gltf.scene;
      model.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) {
          m.castShadow = true;
          const mat = m.material as THREE.MeshStandardMaterial;
          if (mat?.isMeshStandardMaterial) mat.envMapIntensity = 1.1;
        }
      });
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const s = 4.2 / size.y;
      model.scale.setScalar(s);
      model.position.y = -box.min.y * s;
      pivot.add(model);
      mixer = new THREE.AnimationMixer(model);
      gltf.animations.forEach((c) => (actions[c.name] = mixer!.clipAction(c)));
      play("Idle");
      if (!reduce && actions.Wave) window.setTimeout(() => play("Wave", true), 900);
      setReady(true);
    });

    const resize = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const fit = 7.4 / Math.min(1, camera.aspect * 1.05);
      camera.position.set(0, 2.2, fit * 1.5);
      camera.lookAt(0, 1.85, 0);
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const mouse = new THREE.Vector2();
    const sm = new THREE.Vector2();
    const onMove = (e: PointerEvent) => mouse.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    window.addEventListener("pointermove", onMove, { passive: true });

    let n = 0;
    const onClick = () => play(CLICK_ANIMS[n++ % CLICK_ANIMS.length], true);
    renderer.domElement.addEventListener("click", onClick);
    renderer.domElement.style.cursor = "pointer";

    const applyTheme = () => {
      const dark = document.documentElement.dataset.theme === "dark";
      scene.environmentIntensity = dark ? 0.45 : 0.9;
      key.intensity = dark ? 1.6 : 2.2;
      (floor.material as THREE.ShadowMaterial).opacity = dark ? 0.5 : 0.22;
    };
    applyTheme();
    const mo = new MutationObserver(applyTheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    const clock = new THREE.Clock();
    let raf = 0;
    let slow = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden) return;
      const dt = Math.min(clock.getDelta(), 0.1);
      slow = dt > 0.034 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 40 && dprCap > 1) {
        dprCap -= 0.5;
        renderer.setPixelRatio(Math.min(devicePixelRatio, dprCap));
        resize();
        slow = 0;
      }
      mixer?.update(reduce ? 0 : dt);
      sm.lerp(mouse, 1 - Math.pow(0.002, dt));
      pivot.rotation.y = reduce ? 0 : sm.x * 0.55;
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(idleTimer);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", onMove);
      renderer.domElement.removeEventListener("click", onClick);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose?.();
      });
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={host} className={className} data-ready={ready} role="img" aria-label="Rex, a 3D robot. Click to make it wave, dance or give a thumbs up." />;
}
