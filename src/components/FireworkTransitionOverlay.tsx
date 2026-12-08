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
  spriteIdx: number; // 0=gold, 1=champagne, 2=sapphire, 3=purple, 4=ruby, 5=emerald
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
  c.width = 96;
  c.height = 96;
  const g = c.getContext("2d");
  if (!g) return c;
  const grad = g.createRadialGradient(48, 48, 0, 48, 48, 48);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.18, mid);
  grad.addColorStop(0.55, outer);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 96, 96);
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
      const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1.25), 1.8);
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
      createGlowSprite("rgba(255,250,230,1)", "rgba(252,202,76,0.9)", "rgba(218,136,24,0.22)"),
      createGlowSprite("rgba(255,255,255,1)", "rgba(255,240,196,0.92)", "rgba(245,204,112,0.2)"),
      createGlowSprite("rgba(240,248,255,1)", "rgba(92,175,255,0.92)", "rgba(38,108,255,0.24)"),
      createGlowSprite("rgba(255,242,255,1)", "rgba(224,96,255,0.9)", "rgba(154,48,242,0.24)"),
      createGlowSprite("rgba(255,240,245,1)", "rgba(255,78,118,0.9)", "rgba(210,28,72,0.24)"),
      createGlowSprite("rgba(240,255,250,1)", "rgba(72,245,188,0.9)", "rgba(20,185,135,0.22)"),
    ];
    const trailRgb = [
      "252,198,74",
      "255,244,210",
      "104,182,255",
      "226,108,255",
      "255,86,126",
      "82,242,190",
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
      outerIdx: number,
      innerIdx: number,
      accentIdx: number
    ) => {
      for (let i = 0; i < count; i++) {
        const ringRoll = i % 10;
        const uSphere = Math.random() * 2 - 1;
        const theta = Math.random() * Math.PI * 2;
        const sinPhi = Math.sqrt(Math.max(0, 1 - uSphere * uSphere));
        const dx = sinPhi * Math.cos(theta);
        const dy = sinPhi * Math.sin(theta);

        const speedBase = minDim * radiusScale;
        const speed =
          ringRoll < 5
            ? speedBase * (0.94 + Math.random() * 0.5)
            : ringRoll < 8
              ? speedBase * (0.56 + Math.random() * 0.36)
              : speedBase * (0.28 + Math.random() * 0.24);

        const spriteIdx = ringRoll >= 8 ? innerIdx : ringRoll === 5 || ringRoll === 7 ? accentIdx : outerIdx;

        burstParticles.push({
          x: cx + dx * 6,
          y: cy + dy * 6,
          vx: dx * speed,
          vy: dy * speed - minDim * 0.04,
          size: ringRoll < 5 ? 3.2 + Math.random() * 2.6 : 2.5 + Math.random() * 2.2,
          alpha: 0.94 + Math.random() * 0.06,
          decay: ringRoll < 5 ? 0.48 + Math.random() * 0.24 : 0.62 + Math.random() * 0.28,
          drag: ringRoll < 5 ? 0.968 : 0.958,
          gravity: minDim * (0.22 + Math.random() * 0.1),
          spriteIdx,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.015 + Math.random() * 0.025,
          trail: [{ x: cx + dx * 6, y: cy + dy * 6 }],
          maxTrail: ringRoll < 5 ? 13 : 8,
          spawnTime,
        });
      }
    };

    // Main gold + ruby + champagne explosion, left purple + rose-gold, right sapphire + emerald
    addBurst(originX, originY, Math.round(440 * perf), 0.84, 1180, 0, 4, 1);
    addBurst(w * 0.22, h * 0.19, Math.round(145 * perf), 0.4, 1440, 3, 1, 4);
    addBurst(w * 0.78, h * 0.22, Math.round(145 * perf), 0.38, 1640, 2, 5, 1);

    // Secondary crackling star-cluster sub-pops (1.76s - 2.05s)
    const crackleCenters = [
      { x: w * 0.36, y: h * 0.31, t: 1760, o: 0, i: 1, a: 4 },
      { x: w * 0.64, y: h * 0.3, t: 1880, o: 2, i: 1, a: 5 },
      { x: w * 0.5, y: h * 0.18, t: 1980, o: 3, i: 1, a: 0 },
    ];
    for (const cc of crackleCenters) {
      addBurst(cc.x, cc.y, Math.round(54 * perf), 0.26, cc.t, cc.o, cc.i, cc.a);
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
      if (elapsed >= 1180 && elapsed <= 1560) {
        const fp = (elapsed - 1180) / 380;
        const flashAlpha = Math.pow(1 - fp, 2.2) * 0.42;
        const flashRadius = minDim * (0.14 + fp * 0.28);
        ctx.globalAlpha = flashAlpha;
        ctx.drawImage(sprites[1], originX - flashRadius, originY - flashRadius, flashRadius * 2, flashRadius * 2);

        // Soft expanding golden shockwave ring
        if (fp < 0.85) {
          const ringP = fp / 0.85;
          const ringR = minDim * (0.06 + ringP * 0.42);
          ctx.strokeStyle = `rgba(255, 232, 168, ${((1 - ringP) * 0.28).toFixed(3)})`;
          ctx.lineWidth = 1.8 * (1 - ringP * 0.6);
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
            const rgb = trailRgb[pt.spriteIdx] ?? trailRgb[0];
            const lastIdx = pt.trail.length - 1;
            const midIdx = lastIdx >> 1;
            const tailPt = pt.trail[0];
            const midPt = pt.trail[midIdx];
            const headPt = pt.trail[lastIdx];

            ctx.strokeStyle = `rgba(${rgb},${(a * 0.44).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.95, pt.size * 0.46);
            ctx.beginPath();
            ctx.moveTo(tailPt.x, tailPt.y);
            ctx.lineTo(headPt.x, headPt.y);
            ctx.stroke();

            ctx.strokeStyle = `rgba(255,252,242,${(a * 0.86).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.48, pt.size * 0.18);
            ctx.beginPath();
            ctx.moveTo(midPt.x, midPt.y);
            ctx.lineTo(headPt.x, headPt.y);
            ctx.stroke();
          }

          ctx.globalAlpha = a;
          const head = pt.size * 1.65;
          ctx.drawImage(sprites[pt.spriteIdx], pt.x - head * 0.5, pt.y - head * 0.5, head, head);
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
