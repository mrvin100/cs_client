'use client';

import { useEffect, useRef } from 'react';
import {
  AdditiveBlending,
  AmbientLight,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  DynamicDrawUsage,
  InstancedMesh,
  MathUtils,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Scene,
  SphereGeometry,
  Timer,
  DoubleSide,
  WebGLRenderer,
  type Material,
} from 'three';
import type { GiftTheme } from '../constants';
import { GIFT_PALETTES } from '../themes';

const COWRIES = 14;
const POINTS = 420;
const CONFETTI = 180;
const CAMERA_Z = 9;

/** A soft round dot, so points read as snow or light rather than squares. */
function dotTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.4, 'rgba(255,255,255,0.7)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  return new CanvasTexture(canvas);
}

const random = (min: number, max: number) => min + Math.random() * (max - min);

/**
 * The 3D decor of an edition, for devices that can afford it: cowrie shells
 * turning slowly in the light, and the occasion's particles (snow, sparks,
 * confetti in the national colours, gold dust). The camera follows the
 * pointer a little. Rendering stops off screen and in a hidden tab.
 */
export default function GiftScene3D({ theme }: Readonly<{ theme: GiftTheme }>) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const { effect, particles: colours } = GIFT_PALETTES[theme];

    const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    host.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(45, 1, 0.1, 50);
    camera.position.z = CAMERA_Z;
    scene.add(new AmbientLight('#ffffff', 1.1));
    const sun = new DirectionalLight('#FFE9C2', 2.4);
    sun.position.set(3, 4, 6);
    scene.add(sun);

    const disposables: { dispose: () => void }[] = [renderer];
    const track = <T extends { dispose: () => void }>(item: T) => {
      disposables.push(item);
      return item;
    };

    // Visible half-extents of the plane z = 0.
    let halfW = 6;
    let halfH = 4;

    // Cowrie shells: an ivory ellipsoid with its dark slit.
    const shellGeometry = track(new SphereGeometry(1, 28, 18));
    const slitGeometry = track(new BoxGeometry(0.07, 1.55, 0.05));
    const shellMaterial = track(new MeshStandardMaterial({ color: '#F3E9D6', roughness: 0.32, metalness: 0.04 }));
    const slitMaterial = track(new MeshStandardMaterial({ color: '#4A3526', roughness: 0.8 }));
    const shells = new InstancedMesh(shellGeometry, shellMaterial, COWRIES);
    const slits = new InstancedMesh(slitGeometry, slitMaterial, COWRIES);
    scene.add(shells, slits);
    // Shells keep to the sides and to the back, clear of the heading and the cards.
    const cowries = Array.from({ length: COWRIES }, (_, i) => ({
      x: (i % 2 ? 1 : -1) * random(0.62, 1),
      y: random(-1, 1),
      z: random(-5, -1),
      size: random(0.16, 0.3),
      spin: random(-0.4, 0.4),
      tilt: random(0, Math.PI * 2),
      phase: random(0, Math.PI * 2),
    }));

    // Particles of the occasion.
    const dot = track(dotTexture());
    const positions = new Float32Array(POINTS * 3);
    const velocities = new Float32Array(POINTS * 3);
    const life = new Float32Array(POINTS);
    const pointColours = new Float32Array(POINTS * 3);
    const pointGeometry = track(new BufferGeometry());
    pointGeometry.setAttribute('position', new BufferAttribute(positions, 3).setUsage(DynamicDrawUsage));
    pointGeometry.setAttribute('color', new BufferAttribute(pointColours, 3));
    const pointMaterial = track(
      new PointsMaterial({
        size: effect === 'snow' ? 0.09 : 0.06,
        map: dot,
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        blending: effect === 'snow' ? undefined : AdditiveBlending,
      }),
    );
    const points = new Points(pointGeometry, pointMaterial);
    if (effect !== 'confetti') scene.add(points);

    const palette = colours.map((c) => new Color(c));
    const spawnPoint = (i: number, anywhere: boolean) => {
      const o = i * 3;
      const colour = palette[i % palette.length];
      pointColours.set([colour.r, colour.g, colour.b], o);
      if (effect === 'fireworks') {
        // Sparks of bursts around a few centres in the upper half.
        const centre = (i % 5) / 5;
        const angle = random(0, Math.PI * 2);
        const speed = random(0.6, 1.8);
        positions.set([MathUtils.lerp(-halfW, halfW, 0.15 + centre * 0.8), random(0, halfH * 0.8), random(-2, 0)], o);
        velocities.set([Math.cos(angle) * speed, Math.sin(angle) * speed, 0], o);
        life[i] = anywhere ? Math.random() : 1;
        return;
      }
      const rising = effect === 'dust';
      positions.set(
        [random(-halfW, halfW), anywhere ? random(-halfH, halfH) : rising ? -halfH - 0.2 : halfH + 0.2, random(-3, 2)],
        o,
      );
      velocities.set([random(-0.08, 0.08), rising ? random(0.08, 0.25) : -random(0.25, 0.6), 0], o);
      life[i] = 1;
    };

    // Confetti: small tumbling paper rectangles.
    const confettiGeometry = track(new PlaneGeometry(0.12, 0.06));
    const confettiMaterial = track(new MeshStandardMaterial({ side: DoubleSide, roughness: 0.6 }));
    const confetti = new InstancedMesh(confettiGeometry, confettiMaterial, CONFETTI);
    const flakes = Array.from({ length: CONFETTI }, (_, i) => ({
      x: 0,
      y: 0,
      z: 0,
      fall: 0,
      sway: random(0, Math.PI * 2),
      spin: random(1, 3),
      axis: random(0, Math.PI),
      colour: palette[i % palette.length],
    }));
    const spawnFlake = (flake: (typeof flakes)[number], anywhere: boolean) => {
      flake.x = random(-halfW, halfW);
      flake.y = anywhere ? random(-halfH, halfH) : halfH + 0.3;
      flake.z = random(-3, 2);
      flake.fall = random(0.35, 0.8);
    };
    if (effect === 'confetti') {
      flakes.forEach((flake, i) => confetti.setColorAt(i, flake.colour));
      scene.add(confetti);
    }

    const resize = () => {
      const { clientWidth: width, clientHeight: height } = host;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      halfH = Math.tan(MathUtils.degToRad(camera.fov / 2)) * CAMERA_Z;
      halfW = halfH * camera.aspect;
      for (let i = 0; i < POINTS; i++) spawnPoint(i, true);
      flakes.forEach((flake) => spawnFlake(flake, true));
    };
    resize();

    const pointer = { x: 0, y: 0 };
    const onPointer = (event: PointerEvent) => {
      pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    const dummy = new Object3D();
    const timer = new Timer();
    let frame = 0;
    let visible = false;

    const tick = (time: number) => {
      timer.update(time);
      const dt = Math.min(timer.getDelta(), 0.05);
      const t = timer.getElapsed();

      camera.position.x += (pointer.x * 0.6 - camera.position.x) * 0.04;
      camera.position.y += (-pointer.y * 0.4 - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);

      cowries.forEach((c, i) => {
        // Visible extents grow with depth: place each shell as a fraction of them.
        const depth = (CAMERA_Z - c.z) / CAMERA_Z;
        dummy.position.set(c.x * halfW * depth * 0.92, c.y * halfH * depth * 0.85 + Math.sin(t * 0.6 + c.phase) * 0.18, c.z);
        dummy.rotation.set(c.tilt + t * c.spin * 0.5, t * c.spin, c.tilt);
        // A narrow screen has little room at the sides: half the shells, smaller.
        const shown = camera.aspect >= 1 || i % 4 < 2 ? (camera.aspect >= 1 ? 1 : 0.7) : 0;
        dummy.scale.set(c.size * 0.68 * shown, c.size * shown, c.size * 0.42 * shown);
        dummy.updateMatrix();
        shells.setMatrixAt(i, dummy.matrix);
        dummy.translateZ(c.size * 0.41 * shown);
        dummy.updateMatrix();
        slits.setMatrixAt(i, dummy.matrix);
      });
      shells.instanceMatrix.needsUpdate = true;
      slits.instanceMatrix.needsUpdate = true;

      if (effect === 'confetti') {
        flakes.forEach((flake, i) => {
          flake.y -= flake.fall * dt;
          flake.x += Math.sin(t + flake.sway) * 0.004;
          if (flake.y < -halfH - 0.3) spawnFlake(flake, false);
          dummy.position.set(flake.x, flake.y, flake.z);
          dummy.rotation.set(t * flake.spin + flake.axis, t * flake.spin * 0.7, flake.axis);
          dummy.scale.setScalar(1);
          dummy.updateMatrix();
          confetti.setMatrixAt(i, dummy.matrix);
        });
        confetti.instanceMatrix.needsUpdate = true;
      } else {
        for (let i = 0; i < POINTS; i++) {
          const o = i * 3;
          if (effect === 'fireworks') {
            velocities[o + 1] -= 0.6 * dt;
            life[i] -= 0.45 * dt;
          } else if (effect === 'dust') {
            life[i] -= 0.08 * dt;
          }
          positions[o] += (velocities[o] + (effect === 'snow' ? Math.sin(t + i) * 0.05 : 0)) * dt;
          positions[o + 1] += velocities[o + 1] * dt;
          const gone = life[i] <= 0 || positions[o + 1] < -halfH - 0.5 || positions[o + 1] > halfH + 0.5;
          if (gone) spawnPoint(i, false);
        }
        pointGeometry.attributes.position.needsUpdate = true;
        pointGeometry.attributes.color.needsUpdate = true;
      }

      renderer.render(scene, camera);
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    visibility.observe(host);
    const onVisibilityChange = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVisibilityChange);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    return () => {
      stop();
      visibility.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pointermove', onPointer);
      shells.dispose();
      slits.dispose();
      confetti.dispose();
      disposables.forEach((item) => item.dispose());
      (points.material as Material).dispose();
      renderer.domElement.remove();
    };
  }, [theme]);

  return <div aria-hidden="true" className="pointer-events-none absolute inset-0" ref={hostRef} />;
}
