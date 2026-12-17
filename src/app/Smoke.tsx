"use client";

import { useEffect, useRef } from "react";

const SPRITE_PX = 72;
const SPRITE_COUNT = 5;
const MAX_PUFFS = 180;
const MAX_SPARKS = 60;
const BURST_END = 0.8; // s: full-energy burst
const STOP_AT = 4; // s: emission stops, motion settles and halts
const ORIGIN_Y = 0.65; // fraction of height where smoke wells up

type Puff = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  wob: number;
  phase: number;
  sprite: HTMLCanvasElement;
};

type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  r: number;
};

// Shared across mounts: built once per page load, never rebuilt.
let spriteCache: HTMLCanvasElement[] | null = null;

const hash = (x: number, y: number, seed: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
};

const valueNoise = (x: number, y: number, seed: number) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, seed);
  const b = hash(xi + 1, yi, seed);
  const c = hash(xi, yi + 1, seed);
  const d = hash(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};

// Noisy radial alpha blobs: peach core → deeper orange where density is high.
const getSprites = () => {
  if (spriteCache) return spriteCache;
  spriteCache = Array.from({ length: SPRITE_COUNT }, (_, seed) => {
    const canvas = document.createElement("canvas");
    canvas.width = SPRITE_PX;
    canvas.height = SPRITE_PX;
    const g = canvas.getContext("2d");
    if (!g) return canvas;
    const img = g.createImageData(SPRITE_PX, SPRITE_PX);
    for (let py = 0; py < SPRITE_PX; py++) {
      for (let px = 0; px < SPRITE_PX; px++) {
        const nx = (px / SPRITE_PX) * 4;
        const ny = (py / SPRITE_PX) * 4;
        const n =
          valueNoise(nx, ny, seed) * 0.55 +
          valueNoise(nx * 2.3, ny * 2.3, seed + 9) * 0.3 +
          valueNoise(nx * 5.1, ny * 5.1, seed + 17) * 0.15;
        const r = Math.hypot((px / SPRITE_PX) * 2 - 1, (py / SPRITE_PX) * 2 - 1);
        const alpha =
          Math.min(1, Math.max(0, n * 1.3 - 0.2)) * Math.max(0, 1 - r) ** 1.6;
        const i = (py * SPRITE_PX + px) * 4;
        img.data[i] = 255;
        img.data[i + 1] = 200 - n * 80;
        img.data[i + 2] = 160 - n * 100;
        img.data[i + 3] = alpha * 255;
      }
    }
    g.putImageData(img, 0, 0);
    return canvas;
  });
  return spriteCache;
};

export default function Smoke() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;
    const sprites = getSprites();
    const puffs: Puff[] = [];
    const sparks: Spark[] = [];
    let w = 0;
    let h = 0;
    let t = 0;
    let emitAcc = 0;
    let sparkAcc = 0;
    let last = 0;
    let raf = 0;
    let done = false;
    let visible = false;

    const spawnPuff = (energy: number) => {
      if (puffs.length >= MAX_PUFFS) return;
      const dir = Math.random() < 0.5 ? -1 : 1;
      puffs.push({
        x: w / 2 + (Math.random() - 0.5) * w * 0.06,
        y: h * ORIGIN_Y + (Math.random() - 0.5) * h * 0.04,
        vx: dir * w * (0.08 + Math.random() * 0.19) * energy,
        vy: -h * (0.025 + Math.random() * 0.055) * energy,
        age: 0,
        life: 3.2 + Math.random() * 1.6,
        size: Math.min(w, h) * (0.35 + Math.random() * 0.25),
        wob: 15 + Math.random() * 35,
        phase: Math.random() * Math.PI * 2,
        sprite: sprites[(Math.random() * sprites.length) | 0],
      });
    };

    const spawnSpark = () => {
      if (sparks.length >= MAX_SPARKS) return;
      sparks.push({
        x: w / 2 + (Math.random() - 0.5) * w * 0.2,
        y: h * ORIGIN_Y,
        vx: (Math.random() - 0.5) * w * 1.45,
        vy: -h * (0.2 + Math.random() * 0.77),
        age: 0,
        life: 1.2 + Math.random() * 1.6,
        r: 0.8 + Math.random() * 1.4,
      });
    };

    const step = (dt: number) => {
      t += dt;
      const settle = Math.min(1, Math.max(0, (t - BURST_END) / (STOP_AT - BURST_END)));
      const emitting = t < STOP_AT;

      if (emitting) {
        const rate = t < BURST_END ? 32 : 15 * (1 - settle);
        const energy = t < BURST_END ? 1.5 : 1.5 - settle * 0.9;
        emitAcc += rate * dt;
        while (emitAcc >= 1) {
          spawnPuff(energy);
          emitAcc -= 1;
        }
      }
      if (t > 0.3 && t < BURST_END) {
        sparkAcc += 120 * dt;
        while (sparkAcc >= 1) {
          spawnSpark();
          sparkAcc -= 1;
        }
      }

      const k = Math.exp(-dt * (0.7 + settle * 1.1)); // drag rises as it settles
      let j = 0;
      for (let i = 0; i < puffs.length; i++) {
        const p = puffs[i];
        p.age += dt;
        if (p.age >= p.life) continue;
        p.vx *= k;
        p.vy = p.vy * k - 8 * dt; // slow buoyant rise
        p.x += (p.vx + Math.sin(p.age * 2.2 + p.phase) * p.wob) * dt;
        p.y += p.vy * dt;
        puffs[j++] = p;
      }
      puffs.length = j;

      j = 0;
      for (let i = 0; i < sparks.length; i++) {
        const s = sparks[i];
        s.age += dt;
        if (s.age >= s.life) continue;
        s.vx *= Math.exp(-dt * 0.8);
        s.vy += h * 0.58 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        sparks[j++] = s;
      }
      sparks.length = j;
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";
      for (const p of puffs) {
        const q = p.age / p.life;
        const size = p.size * (0.55 + q * 1.1);
        ctx.globalAlpha = Math.min(1, p.age / 0.5) * (1 - q) ** 1.3 * 0.9;
        ctx.drawImage(p.sprite, p.x - size / 2, p.y - size / 2, size, size);
      }
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = "#ffd3a0";
      for (const s of sparks) {
        ctx.globalAlpha = 1 - s.age / s.life;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };

    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const frame = (now: number) => {
      step(Math.min(0.05, (now - last) / 1000));
      last = now;
      draw();
      if (t >= STOP_AT) {
        done = true;
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (raf || done || !visible || motionQuery.matches) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    // Reduced motion: jump to the settled state once, no animation.
    const renderStatic = () => {
      stop();
      while (t < STOP_AT) step(1 / 30);
      done = true;
      draw();
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(1, 900 / Math.max(rect.width, rect.height));
      for (const particle of [...puffs, ...sparks]) {
        particle.x *= rect.width / w;
        particle.y *= rect.height / h;
      }
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!raf) draw();
    };

    const onMotionChange = () => {
      if (motionQuery.matches) renderStatic();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    motionQuery.addEventListener("change", onMotionChange);

    // Pause whenever off screen; resume where the timeline left off.
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(canvas);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
