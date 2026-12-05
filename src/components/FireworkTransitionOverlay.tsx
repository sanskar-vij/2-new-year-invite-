import { useEffect, useRef } from "react";

export const FIREWORK_TRANSITION_MS = 3200;
export const FIREWORK_REVEAL_AT_MS = 2150;

type TrailPt = { x: number; y: number };

type RocketDef = {
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  launchAt: number;
  burstAt: number;
  scale: number;
  trail: TrailPt[];
  nextSparkAt: number;
};

type BurstParticle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  drag: number;
  gravity: number;
  spriteIdx: 0 | 1 | 2; // 0 = metallic gold, 1 = champagne white-gold, 2 = deep azure accent
  twinklePhase: number;
  twinkleSpeed: number;
  trail: TrailPt[];
  maxTrail: number;
  spawnTime: number;
};

type SparkParticle = {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  spriteIdx: 0 | 1;
};

function createGlowSprite(inner: string, mid: string, outer: string) {
  const c = document.createElement("canvas");
  c.width = 48;
  c.height = 48;
  const g = c.getContext("2d");
  if (!g) return c;
  const grad = g.createRadialGradient(24, 24, 0, 24, 24, 24);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.22, mid);
  grad.addColorStop(0.55, outer);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 48, 48);
  return c;
}

function getPerformanceScale() {
  if (typeof navigator === "undefined") return 1;
  const cores = navigator.hardwareConcurrency ?? 4;
  const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 4;
  if (cores <= 4 || mem <= 2) return 0.45;
  if (cores <= 6 || mem <= 4) return 0.72;
  return 1;
}

function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function FireworkTransitionOverlay() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const updateSize = () => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, rect.width || window.innerWidth);
      const h = Math.max(1, rect.height || window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w, h };
    };

    let { w, h } = updateSize();
    const onResize = () => {
      ({ w, h } = updateSize());
    };
    window.addEventListener("resize", onResize, { passive: true });

    const sprites = [
      createGlowSprite("rgba(255,244,200,1)", "rgba(242,194,82,0.8)", "rgba(212,154,42,0.18)"),
      createGlowSprite("rgba(255,255,250,1)", "rgba(255,236,184,0.85)", "rgba(255,214,120,0.16)"),
      createGlowSprite("rgba(230,242,255,0.95)", "rgba(120,170,255,0.55)", "rgba(50,95,210,0.1)"),
    ];

    const perf = getPerformanceScale();
    const minDim = Math.min(w, h);
    const originX = w * 0.5;
    const originY = h * 0.27;

    // ------------------------------------------------------------------
    // 1. Three ascending firework rockets (main center + 2 flanking)
    // ------------------------------------------------------------------
    const rockets: RocketDef[] = [
      {
        startX: w * 0.5,
        startY: h * 0.96,
        targetX: originX,
        targetY: originY,
        launchAt: 340,
        burstAt: 1180,
        scale: 1,
        trail: [],
        nextSparkAt: 340,
      },
      {
        startX: w * 0.28,
        startY: h * 0.98,
        targetX: w * 0.22,
        targetY: h * 0.19,
        launchAt: 640,
        burstAt: 1440,
        scale: 0.72,
        trail: [],
        nextSparkAt: 640,
      },
      {
        startX: w * 0.72,
        startY: h * 0.98,
        targetX: w * 0.78,
        targetY: h * 0.22,
        launchAt: 820,
        burstAt: 1640,
        scale: 0.72,
        trail: [],
        nextSparkAt: 820,
      },
    ];

    // ------------------------------------------------------------------
    // 2. Explosion bursts + secondary crackling glitter pops
    // ------------------------------------------------------------------
    const burstParticles: BurstParticle[] = [];

    const addBurst = (
      cx: number,
      cy: number,
      count: number,
      radiusScale: number,
      spawnTime: number,
      allowBlueAccent: boolean
    ) => {
      for (let i = 0; i < count; i++) {
        const ringRoll = i % 10;
        const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
        const speedBase = minDim * radiusScale;
        const speed =
          ringRoll < 5
            ? speedBase * (0.72 + Math.random() * 0.48)
            : ringRoll < 8
              ? speedBase * (0.42 + Math.random() * 0.34)
              : speedBase * (0.14 + Math.random() * 0.28);

        const spriteIdx: 0 | 1 | 2 =
          ringRoll >= 8
            ? 1
            : allowBlueAccent && ringRoll === 6 && Math.random() > 0.45
              ? 2
              : Math.random() > 0.26
                ? 0
                : 1;

        burstParticles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - minDim * 0.04,
          size: ringRoll < 5 ? 6 + Math.random() * 6 : 4 + Math.random() * 5,
          alpha: 0.94 + Math.random() * 0.06,
          decay: ringRoll < 5 ? 0.52 + Math.random() * 0.26 : 0.66 + Math.random() * 0.32,
          drag: ringRoll < 5 ? 0.952 : 0.942,
          gravity: minDim * (0.28 + Math.random() * 0.12),
          spriteIdx,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.015 + Math.random() * 0.025,
          trail: [{ x: cx, y: cy }],
          maxTrail: ringRoll < 5 ? 7 : 4,
          spawnTime,
        });
      }
    };

    // Main golden explosion + 2 flanking explosions
    addBurst(originX, originY, Math.round(420 * perf), 0.82, 1180, false);
    addBurst(w * 0.22, h * 0.19, Math.round(135 * perf), 0.38, 1440, true);
    addBurst(w * 0.78, h * 0.22, Math.round(135 * perf), 0.36, 1640, true);

    // Secondary crackling star-cluster sub-pops inside the golden canopy (1.76s - 2.05s)
    const crackleCenters = [
      { x: w * 0.36, y: h * 0.31, t: 1760 },
      { x: w * 0.64, y: h * 0.3, t: 1880 },
      { x: w * 0.5, y: h * 0.18, t: 1980 },
    ];
    for (const cc of crackleCenters) {
      addBurst(cc.x, cc.y, Math.round(48 * perf), 0.24, cc.t, false);
    }

    // Lingering champagne-gold bokeh embers during page reveal (2.15s - 3.20s)
    const revealEmbers: SparkParticle[] = [];
    const emberCount = Math.round(65 * perf);
    for (let i = 0; i < emberCount; i++) {
      const ex = w * (0.12 + Math.random() * 0.76);
      const ey = h * (0.16 + Math.random() * 0.64);
      revealEmbers.push({
        x: ex,
        y: ey,
        px: ex,
        py: ey,
        vx: (Math.random() - 0.5) * 26,
        vy: -14 - Math.random() * 34,
        size: 5 + Math.random() * 9,
        alpha: 0.65 + Math.random() * 0.35,
        life: -Math.random() * 0.35,
        maxLife: 0.65 + Math.random() * 0.45,
        spriteIdx: Math.random() > 0.35 ? 1 : 0,
      });
    }

    const launchSparks: SparkParticle[] = [];
    let raf = 0;
    const start = performance.now();
    let prev = start;

    const frame = (now: number) => {
      const elapsed = now - start;
      const dt = Math.min(0.035, (now - prev) / 1000);
      prev = now;

      ctx.clearRect(0, 0, w, h);

      // ----------------------------------------------------------------
      // A. Subtle Translucent Midnight Vignette (lets blurred next page shine through)
      // ----------------------------------------------------------------
      let veilAlpha = 0;
      if (elapsed < 420) {
        veilAlpha = lerp(0, 0.36, elapsed / 420);
      } else if (elapsed < 1200) {
        veilAlpha = lerp(0.36, 0.44, (elapsed - 420) / 780);
      } else if (elapsed < 2200) {
        veilAlpha = lerp(0.44, 0.24, (elapsed - 1200) / 1000);
      } else {
        const outT = clamp01((elapsed - 2200) / 800);
        veilAlpha = 0.24 * (1 - outT * outT);
      }

      if (veilAlpha > 0.005) {
        const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.3, 0, w * 0.5, h * 0.45, Math.max(w, h) * 0.85);
        bgGrad.addColorStop(0, `rgba(9, 22, 68, ${(veilAlpha * 0.72).toFixed(3)})`);
        bgGrad.addColorStop(0.55, `rgba(4, 11, 40, ${veilAlpha.toFixed(3)})`);
        bgGrad.addColorStop(1, `rgba(2, 6, 22, ${Math.min(1, veilAlpha * 1.15).toFixed(3)})`);
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);
      }

      ctx.globalCompositeOperation = "lighter";

      // ----------------------------------------------------------------
      // B. Launch Projectiles
      // ----------------------------------------------------------------
      for (const rk of rockets) {
        if (elapsed < rk.launchAt || elapsed > rk.burstAt + 60) continue;

        const p = clamp01((elapsed - rk.launchAt) / (rk.burstAt - rk.launchAt));
        const ease = 1 - Math.pow(1 - p, 2.3);
        const rx = lerp(rk.startX, rk.targetX, p) + Math.sin(p * Math.PI * 1.4) * (w * 0.012);
        const ry = lerp(rk.startY, rk.targetY, ease);

        if (elapsed <= rk.burstAt) {
          rk.trail.push({ x: rx, y: ry });
          if (rk.trail.length > 16) rk.trail.shift();

          if (elapsed >= rk.nextSparkAt) {
            rk.nextSparkAt = elapsed + (perf < 0.6 ? 26 : 16);
            launchSparks.push({
              x: rx + (Math.random() - 0.5) * 4,
              y: ry + 4,
              px: rx,
              py: ry + 4,
              vx: (Math.random() - 0.5) * 42,
              vy: 45 + Math.random() * 88,
              size: (3.2 + Math.random() * 4.2) * rk.scale,
              alpha: 0.9 * rk.scale,
              life: 0,
              maxLife: 0.32 + Math.random() * 0.26,
              spriteIdx: Math.random() > 0.35 ? 0 : 1,
            });
          }
        }

        if (rk.trail.length > 1) {
          for (let i = 1; i < rk.trail.length; i++) {
            const a = rk.trail[i - 1];
            const b = rk.trail[i];
            const ratio = i / rk.trail.length;
            const fade = elapsed > rk.burstAt ? Math.max(0, 1 - (elapsed - rk.burstAt) / 60) : 1;
            ctx.strokeStyle = `rgba(255, 224, 145, ${(ratio * 0.72 * fade * rk.scale).toFixed(3)})`;
            ctx.lineWidth = (1 + ratio * 2.6) * rk.scale;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        if (elapsed <= rk.burstAt) {
          const headSize = 25 * rk.scale * (1 - p * 0.25);
          ctx.globalAlpha = 0.95;
          ctx.drawImage(sprites[1], rx - headSize * 0.5, ry - headSize * 0.5, headSize, headSize);
          ctx.globalAlpha = 0.38 * rk.scale;
          ctx.drawImage(sprites[0], rx - 22 * rk.scale, ry - 22 * rk.scale, 44 * rk.scale, 44 * rk.scale);
        }
      }

      // Launch sparks
      for (let i = launchSparks.length - 1; i >= 0; i--) {
        const sp = launchSparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          launchSparks.splice(i, 1);
          continue;
        }
        sp.px = sp.x;
        sp.py = sp.y;
        sp.vy += 120 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        const a = (1 - sp.life / sp.maxLife) * sp.alpha;
        ctx.strokeStyle = `rgba(246, 206, 110, ${(a * 0.65).toFixed(3)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(sp.px, sp.py);
        ctx.lineTo(sp.x, sp.y);
        ctx.stroke();

        ctx.globalAlpha = a;
        ctx.drawImage(sprites[sp.spriteIdx], sp.x - sp.size * 0.5, sp.y - sp.size * 0.5, sp.size, sp.size);
      }

      // ----------------------------------------------------------------
      // C. Detonation Core Flash + Expanding Golden Shockwave Halo
      // ----------------------------------------------------------------
      if (elapsed >= 1180 && elapsed <= 1820) {
        const fp = (elapsed - 1180) / 640;
        const flashAlpha = Math.pow(1 - fp, 2.2) * 0.74;
        const flashRadius = minDim * (0.24 + fp * 0.48);
        ctx.globalAlpha = flashAlpha;
        ctx.drawImage(sprites[1], originX - flashRadius, originY - flashRadius, flashRadius * 2, flashRadius * 2);
        ctx.globalAlpha = flashAlpha * 0.65;
        ctx.drawImage(
          sprites[0],
          originX - flashRadius * 1.4,
          originY - flashRadius * 1.4,
          flashRadius * 2.8,
          flashRadius * 2.8
        );

        // Soft expanding golden shockwave ring
        if (fp < 0.78) {
          const ringP = fp / 0.78;
          const ringR = minDim * (0.06 + ringP * 0.42);
          ctx.strokeStyle = `rgba(255, 232, 168, ${((1 - ringP) * 0.32).toFixed(3)})`;
          ctx.lineWidth = 2.2 * (1 - ringP * 0.6);
          ctx.beginPath();
          ctx.arc(originX, originY, ringR, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // ----------------------------------------------------------------
      // D. Main, Flanking & Crackle Explosion Particles
      // ----------------------------------------------------------------
      if (elapsed >= 1180 && elapsed <= FIREWORK_TRANSITION_MS) {
        const fadeMaster = elapsed > 2560 ? clamp01(1 - (elapsed - 2560) / 620) : 1;

        for (let i = 0; i < burstParticles.length; i++) {
          const pt = burstParticles[i];
          if (elapsed < pt.spawnTime || pt.alpha <= 0.015) continue;

          pt.vx *= Math.pow(pt.drag, dt * 60);
          pt.vy = pt.vy * Math.pow(pt.drag, dt * 60) + pt.gravity * dt;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.alpha -= pt.decay * dt;
          if (pt.alpha <= 0.015) continue;

          pt.trail.push({ x: pt.x, y: pt.y });
          if (pt.trail.length > pt.maxTrail) pt.trail.shift();

          const twinkle = 0.62 + 0.38 * Math.sin(elapsed * pt.twinkleSpeed + pt.twinklePhase);
          const a = clamp01(pt.alpha * twinkle * fadeMaster);

          if (pt.trail.length > 1) {
            ctx.lineCap = "round";
            ctx.lineWidth = Math.max(0.8, pt.size * 0.22);
            ctx.strokeStyle =
              pt.spriteIdx === 2
                ? `rgba(145, 190, 255, ${(a * 0.55).toFixed(3)})`
                : pt.spriteIdx === 1
                  ? `rgba(255, 244, 205, ${(a * 0.72).toFixed(3)})`
                  : `rgba(242, 195, 88, ${(a * 0.68).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(pt.trail[0].x, pt.trail[0].y);
            for (let t = 1; t < pt.trail.length; t++) {
              ctx.lineTo(pt.trail[t].x, pt.trail[t].y);
            }
            ctx.stroke();
          }

          ctx.globalAlpha = a;
          const half = pt.size * 0.5;
          ctx.drawImage(sprites[pt.spriteIdx], pt.x - half, pt.y - half, pt.size, pt.size);
        }
      }

      // ----------------------------------------------------------------
      // E. Lingering Golden Reveal Sparkles (2.15s – 3.20s)
      // ----------------------------------------------------------------
      if (elapsed >= FIREWORK_REVEAL_AT_MS && elapsed <= FIREWORK_TRANSITION_MS) {
        const spOut = elapsed > 2780 ? clamp01(1 - (elapsed - 2780) / 420) : 1;
        for (let i = 0; i < revealEmbers.length; i++) {
          const em = revealEmbers[i];
          em.life += dt;
          if (em.life < 0 || em.life >= em.maxLife) continue;
          em.x += em.vx * dt;
          em.y += em.vy * dt;
          const env = Math.sin((em.life / em.maxLife) * Math.PI);
          ctx.globalAlpha = clamp01(env * em.alpha * spOut);
          const half = em.size * 0.5;
          ctx.drawImage(sprites[em.spriteIdx], em.x - half, em.y - half, em.size, em.size);
        }
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";

      if (elapsed < FIREWORK_TRANSITION_MS) {
        raf = requestAnimationFrame(frame);
      }
    };

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="c-firework-stage" aria-hidden />;
}
