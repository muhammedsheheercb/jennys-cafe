"use client";

import { motion, useInView, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Heading } from "@/components/ui/heading";
import { useReduced } from "@/lib/hooks";

type RGB = readonly [number, number, number];

/** The additive glow pass renders at a third of the canvas resolution. */
const GLOW_SCALE = 1 / 3;
const ROLL_OMEGA = (2 * Math.PI) / 1.7;
const PITCH_OMEGA = (2 * Math.PI) / 1.3;

const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));
const scaled = ([r, g, b]: RGB, k: number, a = 1) =>
  `rgba(${Math.round(r * k)},${Math.round(g * k)},${Math.round(b * k)},${a})`;

function make2d(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  return [canvas, canvas.getContext("2d") as CanvasRenderingContext2D];
}

/** A lit glass globe sprite. `soft` gives the blurrier, distant variant. */
function globeSprite(
  size: number,
  k: number,
  soft: boolean,
): HTMLCanvasElement {
  const [canvas, ctx] = make2d(size);
  const r = size / 2;
  const g = ctx.createRadialGradient(r, 1.05 * r, 0, r, r, r);
  g.addColorStop(0, scaled([255, 255, 251], k));
  g.addColorStop(0.4, scaled([255, 248, 230], k));
  g.addColorStop(0.7, scaled([255, 228, 176], k));
  if (soft) {
    g.addColorStop(0.8, scaled([240, 190, 112], k));
    g.addColorStop(1, scaled([226, 162, 84], k, 0));
  } else {
    g.addColorStop(0.9, scaled([238, 184, 106], k));
    g.addColorStop(0.97, scaled([206, 140, 64], k));
    g.addColorStop(1, scaled([206, 140, 64], k, 0));
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

/** An unlit frosted globe, shown while a bulb is still flickering on. */
function unlitSprite(size: number): HTMLCanvasElement {
  const [canvas, ctx] = make2d(size);
  const r = size / 2;
  const body = ctx.createRadialGradient(0.78 * r, 0.72 * r, 0, r, r, r);
  body.addColorStop(0, "rgb(232,226,214)");
  body.addColorStop(0.6, "rgb(190,181,164)");
  body.addColorStop(0.96, "rgb(132,120,100)");
  body.addColorStop(1, "rgba(132,120,100,0)");
  ctx.fillStyle = body;
  ctx.fillRect(0, 0, size, size);
  const spec = ctx.createRadialGradient(
    0.66 * r,
    0.58 * r,
    0,
    0.66 * r,
    0.58 * r,
    0.34 * r,
  );
  spec.addColorStop(0, "rgba(255,255,255,0.75)");
  spec.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = spec;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

function haloSprite(): HTMLCanvasElement {
  const [canvas, ctx] = make2d(128);
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,242,218,1)");
  g.addColorStop(0.1, "rgba(255,224,172,0.72)");
  g.addColorStop(0.24, "rgba(255,198,124,0.34)");
  g.addColorStop(0.48, "rgba(248,162,82,0.11)");
  g.addColorStop(0.75, "rgba(236,138,60,0.03)");
  g.addColorStop(1, "rgba(236,138,60,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return canvas;
}

const BRASS: readonly RGB[] = [
  [30, 20, 8],
  [86, 60, 24],
  [164, 122, 56],
  [222, 178, 102],
  [255, 238, 190],
];

/** Brass ramp from shadow (0) to highlight (1). */
function brass(t: number, a = 1): string {
  const x = Math.max(0, Math.min(1, t)) * (BRASS.length - 1);
  const i = Math.min(BRASS.length - 2, Math.floor(x));
  const f = x - i;
  const lo = BRASS[i];
  const hi = BRASS[i + 1];
  return `rgba(${Math.round(lo[0] + (hi[0] - lo[0]) * f)},${Math.round(lo[1] + (hi[1] - lo[1]) * f)},${Math.round(lo[2] + (hi[2] - lo[2]) * f)},${a})`;
}

const FLICKER = [0.55, 0.08, 0.85, 0.25, 0.95, 0.6, 1];

/** Brightness of a bulb `t` seconds after its ignition time. */
function ignition(t: number): number {
  if (t <= 0) return 0;
  if (t > 0.34) return 1;
  return FLICKER[
    Math.min(FLICKER.length - 1, Math.floor((t / 0.34) * FLICKER.length))
  ];
}

type Arm = {
  x: number;
  y: number;
  z: number;
  len: number;
  ignite: number;
  phase: number;
  speed: number;
};

/** 44 arms on a Fibonacci sphere, seeded so the chandelier is the same every visit. */
function buildArms(): Arm[] {
  let seed = 2014;
  const rand = () => {
    seed += 0x6d2b79f5;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), 1 | t);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 0x100000000;
  };
  const arms: Arm[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < 48; i++) {
    const y = 1 - (i / 47) * 2;
    const ring = Math.sqrt(1 - y * y);
    const theta = golden * i;
    if (y > 0.86) continue;
    arms.push({
      x: Math.cos(theta) * ring,
      y: -y,
      z: Math.sin(theta) * ring,
      len: 0.62 + 0.38 * rand(),
      ignite: 0,
      phase: rand() * Math.PI * 2,
      speed: 0.6 + 1.1 * rand(),
    });
  }
  arms
    .map((a, i) => ({ i, k: 2.2 * a.y + Math.atan2(a.z, a.x) / Math.PI }))
    .sort((a, b) => a.k - b.k)
    .forEach((o, rank) => {
      arms[o.i].ignite = 0.45 + (rank / arms.length) * 1.5;
    });
  return arms.slice(0, 44);
}

type Projected = {
  ux: number;
  uy: number;
  sx: number;
  sy: number;
  z: number;
  s: number;
  on: number;
  glow: number;
  near: number;
};

function ChandelierCanvas({
  className,
  onFirstSpin,
  bleed = 0,
}: {
  className?: string;
  onFirstSpin?: () => void;
  bleed?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const firstSpin = useRef(onFirstSpin);
  useEffect(() => {
    firstSpin.current = onFirstSpin;
  }, [onFirstSpin]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const arms = buildArms();

    let dpr = Math.min(2, window.devicePixelRatio || 1);
    let width = 0;
    let height = 0;
    let spriteBack: HTMLCanvasElement | null = null;
    let spriteMid: HTMLCanvasElement | null = null;
    let spriteFront: HTMLCanvasElement | null = null;
    let spriteUnlit: HTMLCanvasElement | null = null;
    let spriteSize = 0;
    const glowCanvas = document.createElement("canvas");
    const glowCtx = glowCanvas.getContext("2d");
    const halo = haloSprite();

    let yaw = 0.6;
    let spinVel = 0.14;
    let tilt = 0.32;
    let tiltTarget = 0.32;
    let pulseAt = -10;
    let start = performance.now();
    let last = start;
    let raf = 0;
    let inView = true;
    let dragging = false;
    let lastX = 0;
    let lastT = 0;
    let spun = false;
    let roll = 0;
    let rollVel = 0;
    let rollTarget = 0;
    let deviceTilt = 0;
    let pitch = 0;
    let pitchVel = 0;
    let flare = 0;
    let lastScrollY = window.scrollY;
    let lastKick = performance.now();
    let kickAccum = 0;

    const radius = () => Math.min(0.37 * width, (height / (1 + bleed)) * 0.36);

    const draw = (now: number) => {
      const t = reduced ? 10 : (now - start) / 1000;
      const a = radius();
      const cx = width / 2;
      const cy = (height / (1 + bleed)) * 0.54;
      const hubR = 0.075 * a;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";
      const cosYaw = Math.cos(yaw);
      const sinYaw = Math.sin(yaw);
      const cosPitch = Math.cos(tilt + pitch);
      const sinPitch = Math.sin(tilt + pitch);
      const cosRoll = Math.cos(roll);
      const sinRoll = Math.sin(roll);
      // Swing the whole fitting around its ceiling mount at (cx, 2).
      const swing = (px: number, py: number): [number, number] => [
        cx + (px - cx) * cosRoll - (py - 2) * sinRoll,
        2 + (px - cx) * sinRoll + (py - 2) * cosRoll,
      ];
      const [hubX, hubY] = swing(cx, cy);
      let lit = 0;
      const pts: Projected[] = arms.map((arm) => {
        const rx = arm.x * cosYaw - arm.z * sinYaw;
        const rz = arm.x * sinYaw + arm.z * cosYaw;
        const ry = arm.y * cosPitch - rz * sinPitch;
        const depth = arm.y * sinPitch + rz * cosPitch;
        const project = (len: number): [number, number, number] => {
          const p = 4.2 / (4.2 + depth * len);
          return [...swing(cx + rx * len * a * p, cy + ry * len * a * p), p];
        };
        const [ux, uy] = project(arm.len);
        const [sx, sy, s] = project(arm.len + 0.0702);
        const on = reduced ? 1 : ignition(t - arm.ignite);
        let glow =
          on *
          (reduced ? 1 : 0.95 + 0.05 * Math.sin(t * arm.speed + arm.phase));
        const wave = t - pulseAt - (arm.y + 1) * 0.25;
        if (wave > 0 && wave < 0.6)
          glow += 0.6 * Math.sin((wave / 0.6) * Math.PI);
        lit += on / arms.length;
        return { ux, uy, sx, sy, z: depth, s, on, glow, near: (1 - depth) / 2 };
      });
      pts.sort((p, q) => q.z - p.z);
      const light = 0.45 + 0.55 * lit;

      const rod = (
        x1: number,
        y1: number,
        x2: number,
        y2: number,
        w: number,
        from: number,
        to: number,
        shine: number,
      ) => {
        const body = ctx.createLinearGradient(x1, y1, x2, y2);
        body.addColorStop(0, brass(from));
        body.addColorStop(1, brass(to));
        ctx.strokeStyle = body;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        const sheen = ctx.createLinearGradient(x1, y1, x2, y2);
        sheen.addColorStop(0.15, brass(to, 0));
        sheen.addColorStop(0.7, brass(to + 0.25, 0.5 * shine));
        sheen.addColorStop(1, brass(to + 0.4, 0.95 * shine));
        ctx.strokeStyle = sheen;
        ctx.lineWidth = Math.max(0.45, 0.36 * w);
        ctx.stroke();
      };

      // Ceiling canopy.
      const canopy = ctx.createLinearGradient(0, -2, 0, 11);
      canopy.addColorStop(0, brass(0.04));
      canopy.addColorStop(0.6, brass(0.2 * light));
      canopy.addColorStop(0.9, brass(0.38 * light));
      canopy.addColorStop(1, brass(0.5 + 0.3 * lit));
      ctx.fillStyle = canopy;
      ctx.beginPath();
      ctx.ellipse(cx, 2, 24, 9, 0, 0, Math.PI);
      ctx.fill();

      // Drop rod.
      const [rodX1, rodY1] = swing(cx, 9);
      const [rodX2, rodY2] = swing(cx, cy - 0.7 * hubR);
      rod(rodX1, rodY1, rodX2, rodY2, 2.6, 0.16 * light, 0.42 * light, 0.6);

      const drawArm = (p: Projected) => {
        rod(
          hubX,
          hubY,
          p.ux,
          p.uy,
          Math.max(0.9, 1.75 * p.s),
          (0.08 + 0.12 * p.near) * light,
          (0.26 + 0.22 * p.near) * light + 0.12 * p.on,
          0.3 + 0.7 * p.near,
        );
        const cup = Math.max(1.3, 0.032 * a * p.s);
        ctx.fillStyle = brass((0.22 + 0.22 * p.near) * light);
        ctx.beginPath();
        ctx.arc(p.ux, p.uy, cup, 0, 2 * Math.PI);
        ctx.fill();
        if (p.on > 0) {
          ctx.fillStyle = brass(0.95, 0.85 * p.on);
          ctx.beginPath();
          ctx.arc(
            p.ux + (p.sx - p.ux) * 0.4,
            p.uy + (p.sy - p.uy) * 0.4,
            0.55 * cup,
            0,
            2 * Math.PI,
          );
          ctx.fill();
        }
      };

      const drawBulb = (p: Projected) => {
        const r = 0.078 * a * p.s;
        const sprite =
          p.z > 0.4 ? spriteFront : p.z > -0.1 ? spriteMid : spriteBack;
        if (p.on < 1 && spriteUnlit)
          ctx.drawImage(spriteUnlit, p.sx - r, p.sy - r, 2 * r, 2 * r);
        if (p.on > 0 && sprite) {
          ctx.globalAlpha = p.on;
          ctx.drawImage(sprite, p.sx - r, p.sy - r, 2 * r, 2 * r);
          ctx.globalAlpha = 1;
        }
      };

      const drawHub = () => {
        const g = ctx.createRadialGradient(
          hubX - 0.38 * hubR,
          hubY - 0.42 * hubR,
          0.05 * hubR,
          hubX,
          hubY,
          hubR,
        );
        g.addColorStop(0, brass(0.98));
        g.addColorStop(0.32, brass(0.68 * light));
        g.addColorStop(0.78, brass(0.3));
        g.addColorStop(1, brass(0.1));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(hubX, hubY, hubR, 0, 2 * Math.PI);
        ctx.fill();
        // Reflections of the nearest bulbs on the polished hub.
        for (const p of pts.slice(-6)) {
          if (p.on <= 0) continue;
          const dx = p.sx - hubX;
          const dy = p.sy - hubY;
          const d = Math.hypot(dx, dy) || 1;
          ctx.fillStyle = `rgba(255,246,222,${0.85 * p.on})`;
          ctx.beginPath();
          ctx.arc(
            hubX + (dx / d) * hubR * 0.6,
            hubY + (dy / d) * hubR * 0.6,
            0.1 * hubR,
            0,
            2 * Math.PI,
          );
          ctx.fill();
        }
      };

      let hubDrawn = false;
      for (const p of pts) {
        if (!hubDrawn && p.z < 0) {
          drawHub();
          hubDrawn = true;
        }
        drawArm(p);
        drawBulb(p);
      }
      if (!hubDrawn) drawHub();

      if (glowCtx) {
        glowCtx.setTransform(GLOW_SCALE, 0, 0, GLOW_SCALE, 0, 0);
        glowCtx.globalCompositeOperation = "source-over";
        glowCtx.clearRect(0, 0, width, height);
        glowCtx.globalCompositeOperation = "lighter";
        const bloom = glowCtx.createRadialGradient(
          hubX,
          hubY,
          0,
          hubX,
          hubY,
          1.5 * a,
        );
        bloom.addColorStop(0, `rgba(255,190,110,${0.13 * lit * (1 + flare)})`);
        bloom.addColorStop(0.45, `rgba(240,150,70,${0.05 * lit})`);
        bloom.addColorStop(1, "rgba(240,150,70,0)");
        glowCtx.fillStyle = bloom;
        glowCtx.fillRect(0, 0, width, height);
        for (const p of pts) {
          if (p.glow <= 0) continue;
          const r = 0.078 * a * p.s;
          const strength = p.glow * (1 + flare) * (0.55 + 0.45 * p.near);
          const wide = 8 * r;
          glowCtx.globalAlpha = Math.min(1, 0.2 * strength);
          glowCtx.drawImage(halo, p.sx - wide, p.sy - wide, 2 * wide, 2 * wide);
          const tight = 2.5 * r;
          glowCtx.globalAlpha = Math.min(1, 0.55 * strength);
          glowCtx.drawImage(
            halo,
            p.sx - tight,
            p.sy - tight,
            2 * tight,
            2 * tight,
          );
        }
        glowCtx.globalAlpha = 1;
        ctx.globalCompositeOperation = "lighter";
        ctx.drawImage(
          glowCanvas,
          0,
          0,
          glowCanvas.width / GLOW_SCALE,
          glowCanvas.height / GLOW_SCALE,
        );
        ctx.globalCompositeOperation = "source-over";
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      glowCanvas.width = Math.max(1, Math.ceil(width * GLOW_SCALE));
      glowCanvas.height = Math.max(1, Math.ceil(height * GLOW_SCALE));
      const size = Math.max(16, Math.round(0.078 * radius() * 2.7 * dpr));
      if (size !== spriteSize) {
        spriteSize = size;
        spriteBack = globeSprite(size, 1, false);
        spriteMid = globeSprite(size, 0.92, false);
        spriteFront = globeSprite(size, 0.8, true);
        spriteUnlit = unlitSprite(size);
      }
      if (reduced || !inView) draw(performance.now());
    };

    const kick = (delta: number, at: number) => {
      rollVel += clamp(24e-5 * delta, 0.9);
      pitchVel += clamp(2e-4 * delta, 0.8);
      spinVel = clamp(spinVel + 28e-5 * delta, 3);
      flare = Math.min(0.4, flare + 9e-5 * Math.abs(delta));
      kickAccum += delta;
      lastKick = at;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!dragging) {
        spinVel +=
          (0.14 * Math.sign(spinVel || 1) - spinVel) * Math.min(1, 1.6 * dt);
        yaw += spinVel * dt;
      }
      tilt += (tiltTarget - tilt) * Math.min(1, 3 * dt);
      if (kickAccum && now - lastKick > 90) kick(-kickAccum, now);
      rollTarget += (deviceTilt - rollTarget) * Math.min(1, 5 * dt);
      rollVel +=
        (-ROLL_OMEGA * ROLL_OMEGA * (roll - rollTarget) -
          0.18 * ROLL_OMEGA * rollVel) *
        dt;
      roll = clamp(roll + rollVel * dt, 0.5);
      pitchVel +=
        (-PITCH_OMEGA * PITCH_OMEGA * pitch - 0.28 * PITCH_OMEGA * pitchVel) *
        dt;
      pitch = clamp(pitch + pitchVel * dt, 0.32);
      flare *= Math.exp(-(2.5 * dt));
      draw(now);
      raf = requestAnimationFrame(tick);
    };

    // Scrolling nudges the fitting so it sways and brightens.
    const onScroll = () => {
      const now = performance.now();
      const y = window.scrollY;
      const dt = now - lastKick;
      if (dt > 90) kickAccum = 0;
      const velocity = ((y - lastScrollY) / Math.max(8, dt)) * 1000;
      lastScrollY = y;
      if (inView) kick(clamp(velocity, 6000) - kickAccum, now);
      else {
        lastKick = now;
        kickAccum = 0;
      }
    };

    const onMotion = (e: DeviceMotionEvent) => {
      const g = e.accelerationIncludingGravity;
      if (!g || g.x == null || g.y == null) return;
      deviceTilt =
        (screen.orientation?.angle ?? 0) === 0 && Math.hypot(g.x, g.y) > 3
          ? clamp(Math.atan2(g.x, g.y), 0.35)
          : 0;
    };

    const restart = () => {
      cancelAnimationFrame(raf);
      if (reduced || !inView || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const onDown = (e: PointerEvent) => {
      if (reduced) return;
      dragging = true;
      lastX = e.clientX;
      lastT = performance.now();
      spinVel = 0;
    };

    const onMove = (e: PointerEvent) => {
      if (finePointer && !dragging) {
        const rect = canvas.getBoundingClientRect();
        tiltTarget = 0.32 + ((e.clientY - rect.top) / rect.height - 0.5) * 0.35;
      }
      if (!dragging) return;
      const now = performance.now();
      const dx = e.clientX - lastX;
      const dt = Math.max(0.008, (now - lastT) / 1000);
      const step = 0.009 * dx;
      yaw += step;
      spinVel = 0.4 * spinVel + (step / dt) * 0.6;
      lastX = e.clientX;
      lastT = now;
      if (!spun && Math.abs(dx) > 2) {
        spun = true;
        firstSpin.current?.();
      }
    };

    const onUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      // A tap (no fling) sends a wave of light down the globes.
      if (Math.abs(spinVel) < 0.4 && e.type === "pointerup")
        pulseAt = (performance.now() - start) / 1000;
      spinVel = Math.max(-9, Math.min(9, spinVel));
      if (Math.abs(spinVel) < 0.14) spinVel = 0.14 * (spinVel < 0 ? -1 : 1);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    let started = false;
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView && !started) {
        started = true;
        start = performance.now();
      }
      restart();
    });
    io.observe(canvas);
    const onVisibility = () => restart();
    document.addEventListener("visibilitychange", onVisibility);
    canvas.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    const useMotion =
      !reduced && !finePointer && typeof DeviceMotionEvent !== "undefined";
    if (!reduced)
      window.addEventListener("scroll", onScroll, { passive: true });
    if (useMotion) window.addEventListener("devicemotion", onMotion);
    resize();
    start = performance.now();
    restart();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("devicemotion", onMotion);
    };
  }, [bleed]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ touchAction: "pan-y" }}
      aria-hidden
    />
  );
}

export function Chandeliers() {
  const ref = useRef<HTMLElement>(null);
  const lit = useInView(ref, { once: true, margin: "0px 0px -30% 0px" });
  const [spun, setSpun] = useState(false);
  const reduced = useReduced();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-9%", "9%"]);

  return (
    <section
      ref={ref}
      id="chandeliers"
      data-lit={lit ? "on" : "off"}
      className="relative isolate overflow-clip bg-night-950"
    >
      <motion.div
        style={reduced ? undefined : { y }}
        className="absolute inset-x-0 -inset-y-[12%] -z-20 will-change-transform"
      >
        <picture>
          <source media="(min-width: 768px)" srcSet="/photos/hero-room.jpg" />
          <img
            src="/photos/hero-room-sm.jpg"
            alt=""
            loading="lazy"
            className="hero-room absolute inset-0 h-full w-full object-cover"
          />
        </picture>
      </motion.div>
      <div aria-hidden className="hero-wash absolute inset-0 -z-10" />
      <div className="relative h-[48svh] min-h-[320px] md:h-[62vh]">
        <div aria-hidden className="hero-pool absolute inset-0" />
        <ChandelierCanvas
          bleed={0.35}
          className="absolute inset-x-0 top-0 h-[135%] w-full cursor-grab [mask-image:linear-gradient(#000_74%,transparent)] active:cursor-grabbing"
          onFirstSpin={() => setSpun(true)}
        />
        <p
          aria-hidden
          className={`pointer-events-none absolute right-5 top-4 flex items-center gap-2 rounded-full border border-line bg-night-900/60 px-3 py-1.5 text-[12px] font-medium tracking-wide text-mute transition-opacity duration-700 md:right-[calc(50%-380px)] md:top-[40%] ${spun || !lit ? "opacity-0" : ""}`}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M5 4 2 8l3 4M11 4l3 4-3 4M2 8h12"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Give it a spin
        </p>
      </div>
      <div className="pointer-events-none relative z-10 mx-auto max-w-[1320px] px-5 pb-14 pt-6 md:px-8 md:pb-24">
        <Heading
          center
          eyebrow="Café · Restaurant · Bar"
          lines={["Pull up a chair"]}
          accent="under the chandeliers."
        />
      </div>
    </section>
  );
}
