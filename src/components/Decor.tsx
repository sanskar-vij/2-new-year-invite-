import { useEffect, useMemo, useRef, type CSSProperties, type ReactElement } from "react";
import { ASSETS, IMG, mulberry32, u } from "../lib";

/** Shared SVG gradients referenced by every gold icon/ornament on the page. */
export function GoldDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden focusable="false">
      <defs>
        <linearGradient id="gold-d" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff2c4" />
          <stop offset="0.3" stopColor="#f0cf82" />
          <stop offset="0.55" stopColor="#d4a347" />
          <stop offset="0.78" stopColor="#b5852f" />
          <stop offset="1" stopColor="#f3d690" />
        </linearGradient>
        <linearGradient id="gold-v" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff0bd" />
          <stop offset="0.45" stopColor="#e6bd68" />
          <stop offset="1" stopColor="#b8862f" />
        </linearGradient>
        <linearGradient id="gold-line-l" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#e2b862" stopOpacity="0" />
          <stop offset="0.35" stopColor="#e2b862" stopOpacity="0.9" />
          <stop offset="1" stopColor="#f6dc98" />
        </linearGradient>
        <linearGradient id="gold-line-r" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f6dc98" />
          <stop offset="0.65" stopColor="#e2b862" stopOpacity="0.9" />
          <stop offset="1" stopColor="#e2b862" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

type Area = { x0: number; x1: number; y0: number; y1: number };

/** Twinkling star dust in a % based area of the panel. */
export function Stars({
  seed,
  count = 36,
  area = { x0: 3, x1: 97, y0: 2, y1: 55 },
}: {
  seed: number;
  count?: number;
  area?: Area;
}) {
  const stars = useMemo(() => {
    const r = mulberry32(seed);
    return Array.from({ length: count }, () => {
      const big = r() > 0.86;
      return {
        x: area.x0 + r() * (area.x1 - area.x0),
        y: area.y0 + r() * (area.y1 - area.y0),
        size: big ? 0.75 + r() * 0.5 : 0.28 + r() * 0.42,
        delay: -r() * 6,
        dur: 2.2 + r() * 3.6,
      };
    });
  }, [seed, count, area.x0, area.x1, area.y0, area.y1]);

  return (
    <>
      {stars.map((s, i) => (
        <span
          key={i}
          className="star"
          aria-hidden
          style={
            {
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: u(s.size),
              height: u(s.size),
              "--delay": `${s.delay}s`,
              "--dur": `${s.dur}s`,
            } as CSSProperties
          }
        />
      ))}
    </>
  );
}

type FireworkKind = "a" | "b" | "c" | "d" | "e" | "purple" | "cluster";

type FireworkProps = {
  /** a = gold+ruby, b = emerald+cyan+gold, c = sapphire+silver, d = golden willow, e = champagne+violet+gold, purple = magenta+rose-gold, cluster = grand multi-color bouquet */
  kind?: FireworkKind;
  /** CSS left (e.g. "30%") — the burst is centred on this point */
  x: string;
  /** CSS top — the burst is centred on this point */
  y: string;
  /** width in design units */
  size: number;
  delay?: number;
  dur?: number;
  rotate?: number;
  hue?: number;
  bright?: number;
  burst?: boolean;
  o1?: number;
  o2?: number;
  style?: CSSProperties;
};

type SpriteKey = "gold" | "champagne" | "ruby" | "emerald" | "sapphire" | "purple";
type FwSpriteSet = Record<SpriteKey, HTMLCanvasElement>;

let cachedSprites: FwSpriteSet | null = null;

function makeSprite(core: string, mid: string, outer: string) {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d");
  if (!g) return c;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, core);
  grad.addColorStop(0.12, core);
  grad.addColorStop(0.3, mid);
  grad.addColorStop(0.65, outer);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return c;
}

function getSharedSprites(): FwSpriteSet {
  if (!cachedSprites) {
    cachedSprites = {
      gold: makeSprite("rgba(255,252,235,1)", "rgba(252,202,76,0.92)", "rgba(218,136,24,0.26)"),
      champagne: makeSprite("rgba(255,255,255,1)", "rgba(255,240,196,0.94)", "rgba(245,204,112,0.24)"),
      ruby: makeSprite("rgba(255,240,245,1)", "rgba(255,78,118,0.92)", "rgba(210,28,72,0.28)"),
      emerald: makeSprite("rgba(240,255,250,1)", "rgba(72,245,188,0.92)", "rgba(20,185,135,0.26)"),
      sapphire: makeSprite("rgba(242,250,255,1)", "rgba(92,175,255,0.94)", "rgba(38,108,255,0.28)"),
      purple: makeSprite("rgba(255,242,255,1)", "rgba(224,96,255,0.92)", "rgba(154,48,242,0.28)"),
    };
  }
  return cachedSprites;
}

const TRAIL_RGB: Record<SpriteKey, string> = {
  gold: "252,198,74",
  champagne: "255,244,210",
  ruby: "255,86,126",
  emerald: "82,242,190",
  sapphire: "104,182,255",
  purple: "226,108,255",
};

type FwParticle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  drag: number;
  gravity: number;
  life: number;
  maxLife: number;
  size: number;
  sprite: SpriteKey;
  trailRgb: string;
  trail: Array<{ x: number; y: number }>;
  maxTrail: number;
  twinklePhase: number;
  twinkleFreq: number;
  isCrackle: boolean;
  crackleAt: number;
};

type BurstSpec = {
  cx: number;
  cy: number;
  launchY: number;
  radius: number;
  outer: SpriteKey;
  inner: SpriteKey;
  accent: SpriteKey;
  count: number;
  droop: number;
  phaseOffset: number;
};

function spawnBurstParticles(spec: BurstSpec, seed: number, perfScale: number): FwParticle[] {
  const r = mulberry32(seed);
  const total = Math.max(48, Math.round(spec.count * perfScale));
  const list: FwParticle[] = [];

  for (let i = 0; i < total; i++) {
    // 3D spherical distribution projected to 2D for photographic depth
    const uSphere = r() * 2 - 1;
    const theta = r() * Math.PI * 2;
    const sinPhi = Math.sqrt(Math.max(0, 1 - uSphere * uSphere));
    const dx = sinPhi * Math.cos(theta);
    const dy = sinPhi * Math.sin(theta);

    const shellRoll = i % 10;
    const isPistil = shellRoll <= 1; // crisp inner ring (20% of particles)
    const isCrackle = shellRoll === 9; // crackling glitter burnout star
    const isAccent = shellRoll === 5 || shellRoll === 8;

    const speedFactor = isPistil ? 0.52 + r() * 0.18 : 0.84 + r() * 0.34;
    const speed = spec.radius * speedFactor * 2.02;

    const sprite: SpriteKey = isPistil ? spec.inner : isAccent ? spec.accent : spec.outer;
    const startOffset = spec.radius * 0.08;

    list.push({
      x: spec.cx + dx * startOffset,
      y: spec.cy + dy * startOffset,
      vx: dx * speed,
      vy: dy * speed - spec.radius * 0.12,
      drag: isPistil ? 0.958 : 0.967,
      gravity: spec.droop * spec.radius * (0.24 + r() * 0.1),
      life: 0,
      maxLife: isPistil ? 1.05 + r() * 0.3 : isCrackle ? 1.7 + r() * 0.5 : 1.55 + r() * 0.55,
      size: isPistil ? 2.0 + r() * 1.2 : 2.3 + r() * 1.6,
      sprite,
      trailRgb: TRAIL_RGB[sprite],
      trail: [{ x: spec.cx + dx * startOffset, y: spec.cy + dy * startOffset }],
      maxTrail: isPistil ? 5 : 7,
      twinklePhase: r() * Math.PI * 2,
      twinkleFreq: isCrackle ? 24 + r() * 14 : 6 + r() * 7,
      isCrackle,
      crackleAt: 0.54 + r() * 0.22,
    });
  }
  return list;
}

/** Real-time 3D multi-color physics firework canvas blended onto the sky with `screen`. */
export function Firework({
  kind = "a",
  x,
  y,
  size,
  delay = 0,
  dur = 5,
  rotate = 0,
  hue = 0,
  bright = 1,
  burst = false,
  o1 = 0.8,
  o2 = 1,
  style,
}: FireworkProps): ReactElement {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isCluster = kind === "cluster";
  const boxWidth = isCluster ? size * 1.25 : size * 1.75;
  const boxHeight = isCluster ? size * 0.85 : size * 1.75;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const sprites = getSharedSprites();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cores = navigator.hardwareConcurrency ?? 4;
    const perfScale = cores <= 4 ? 0.56 : cores <= 6 ? 0.75 : 0.92;

    let cw = 180;
    let ch = 180;
    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      const nextW = rect.width > 8 ? rect.width : 180;
      const nextH = rect.height > 8 ? rect.height : 180;
      const changed = Math.abs(nextW - cw) > 2 || Math.abs(nextH - ch) > 2;
      cw = nextW;
      ch = nextH;
      const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 2);
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return changed;
    };
    syncSize();

    const seedBase =
      x.split("").reduce((acc, ch2) => acc + ch2.charCodeAt(0), 0) * 37 +
      kind.charCodeAt(0) * 101 +
      Math.round(size * 17);

    const buildSpecs = (): BurstSpec[] => {
      const minD = Math.min(cw, ch);
      if (isCluster) {
        return [
          {
            cx: cw * 0.25,
            cy: ch * 0.42,
            launchY: ch * 0.94,
            radius: minD * 0.34,
            outer: "purple",
            inner: "champagne",
            accent: "ruby",
            count: 105,
            droop: 0.62,
            phaseOffset: 0.45,
          },
          {
            cx: cw * 0.51,
            cy: ch * 0.32,
            launchY: ch * 0.96,
            radius: minD * 0.43,
            outer: "gold",
            inner: "ruby",
            accent: "champagne",
            count: 135,
            droop: 0.68,
            phaseOffset: 0,
          },
          {
            cx: cw * 0.77,
            cy: ch * 0.42,
            launchY: ch * 0.94,
            radius: minD * 0.33,
            outer: "sapphire",
            inner: "emerald",
            accent: "champagne",
            count: 105,
            droop: 0.6,
            phaseOffset: 0.85,
          },
        ];
      }

      const map: Record<Exclude<FireworkKind, "cluster">, Omit<BurstSpec, "cx" | "cy" | "launchY" | "radius" | "phaseOffset">> = {
        a: { outer: "gold", inner: "ruby", accent: "champagne", count: 88, droop: 0.62 },
        b: { outer: "emerald", inner: "champagne", accent: "sapphire", count: 78, droop: 0.54 },
        c: { outer: "sapphire", inner: "champagne", accent: "purple", count: 84, droop: 0.6 },
        d: { outer: "gold", inner: "champagne", accent: "emerald", count: 80, droop: 0.72 },
        e: { outer: "champagne", inner: "purple", accent: "gold", count: 96, droop: 0.6 },
        purple: { outer: "purple", inner: "gold", accent: "ruby", count: 88, droop: 0.62 },
      };

      const cfg = map[kind];
      return [
        {
          cx: cw * 0.5,
          cy: ch * 0.42,
          launchY: ch * 0.94,
          radius: minD * 0.44,
          phaseOffset: 0,
          ...cfg,
        },
      ];
    };

    const cycleSec = Math.max(2.8, dur);
    const launchSec = 0.38;
    const phaseInit = (((-delay) % cycleSec) + cycleSec) % cycleSec;

    type BurstState = {
      spec: BurstSpec;
      cycleCount: number;
      particles: FwParticle[];
    };

    let specs: BurstSpec[] = [];
    let states: BurstState[] = [];

    const stepBurst = (st: BurstState, cycleT: number, dt: number) => {
      if (cycleT < launchSec) return;
      const burstT = cycleT - launchSec;
      const activeDur = Math.min(cycleSec - launchSec, 2.35);
      if (burstT > activeDur) return;

      for (let i = 0; i < st.particles.length; i++) {
        const p = st.particles[i];
        p.life += dt;
        p.vx *= Math.pow(p.drag, dt * 60);
        p.vy = p.vy * Math.pow(p.drag, dt * 60) + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > p.maxTrail) p.trail.shift();
      }
    };

    const preWarm = (st: BurstState, targetT: number) => {
      if (targetT <= launchSec) return;
      const steps = Math.min(54, Math.floor((targetT - launchSec) / 0.025));
      for (let s = 0; s < steps; s++) {
        stepBurst(st, launchSec + (s + 1) * 0.025, 0.025);
      }
    };

    const rebuildSpecs = (currentTime: number) => {
      specs = buildSpecs();
      states = specs.map((spec, idx) => {
        const totalT = currentTime + spec.phaseOffset;
        const currentCycle = Math.floor(totalT / cycleSec);
        const cycleT = totalT - currentCycle * cycleSec;
        const st: BurstState = {
          spec,
          cycleCount: currentCycle,
          particles: spawnBurstParticles(spec, seedBase + idx * 19 + currentCycle * 53, perfScale),
        };
        preWarm(st, reduced ? launchSec + 0.55 : cycleT);
        return st;
      });
    };

    rebuildSpecs(phaseInit);

    let simTime = phaseInit;
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            if (syncSize()) {
              rebuildSpecs(simTime);
            }
          })
        : null;
    ro?.observe(canvas);

    const drawBurst = (st: BurstState, cycleT: number) => {
      const { spec, particles } = st;
      const peakAlpha = burst ? o2 : o1 + (o2 - o1) * 0.72;

      // Phase 1: Ascending glowing mortar rocket (0..launchSec)
      if (cycleT < launchSec) {
        const lp = cycleT / launchSec;
        const ease = 1 - Math.pow(1 - lp, 2.2);
        const rx = spec.cx + Math.sin(lp * Math.PI) * (spec.radius * 0.03);
        const ry = spec.launchY + (spec.cy - spec.launchY) * ease;
        const tailLen = spec.radius * 0.28 * (1 - lp * 0.35);

        ctx.lineCap = "round";
        ctx.strokeStyle = `rgba(${TRAIL_RGB[spec.inner]},${(0.65 * peakAlpha).toFixed(3)})`;
        ctx.lineWidth = Math.max(1.1, spec.radius * 0.035);
        ctx.beginPath();
        ctx.moveTo(rx, ry + tailLen);
        ctx.lineTo(rx, ry);
        ctx.stroke();

        const head = Math.max(8, spec.radius * 0.22);
        ctx.globalAlpha = 0.92 * peakAlpha;
        ctx.drawImage(sprites[spec.inner], rx - head * 0.5, ry - head * 0.5, head, head);
        return;
      }

      const burstT = cycleT - launchSec;
      const activeDur = Math.min(cycleSec - launchSec, 2.35);
      if (burstT > activeDur) return;

      // Phase 2: Brief soft detonation flash (keeps center airy so rays stay distinct)
      if (burstT < 0.28) {
        const fp = 1 - burstT / 0.28;
        const r = spec.radius * (0.14 + (1 - fp) * 0.26);
        ctx.globalAlpha = fp * fp * 0.36 * peakAlpha;
        ctx.drawImage(sprites[spec.inner], spec.cx - r, spec.cy - r, r * 2, r * 2);
      }

      // Phase 3: Crisp 2-pass luminous tapered rays + pinpoint star heads
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const lifeRatio = p.life / p.maxLife;
        if (lifeRatio >= 1) continue;

        let fade = lifeRatio < 0.1 ? lifeRatio / 0.1 : Math.pow(1 - (lifeRatio - 0.1) / 0.9, 1.35);
        let flicker = 0.76 + 0.24 * Math.sin(burstT * p.twinkleFreq + p.twinklePhase);

        if (p.isCrackle && lifeRatio >= p.crackleAt) {
          const crackleFlash = Math.sin((lifeRatio - p.crackleAt) * 42 + p.twinklePhase);
          flicker = crackleFlash > 0.25 ? 1.3 : 0.2;
          fade = Math.min(1, fade * 1.35);
        }

        const alpha = Math.max(0, Math.min(1, fade * flicker * peakAlpha));
        if (alpha <= 0.015) continue;

        if (p.trail.length > 1) {
          ctx.lineCap = "round";
          const lastIdx = p.trail.length - 1;
          const midIdx = lastIdx >> 1;
          const tailPt = p.trail[0];
          const midPt = p.trail[midIdx];
          const headPt = p.trail[lastIdx];

          // Fast 2-segment luminous trail (colored outer tail -> white-hot inner streak)
          ctx.strokeStyle = `rgba(${p.trailRgb},${(alpha * 0.42).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.85, p.size * 0.44);
          ctx.beginPath();
          ctx.moveTo(tailPt.x, tailPt.y);
          ctx.lineTo(headPt.x, headPt.y);
          ctx.stroke();

          ctx.strokeStyle = `rgba(255,252,242,${(alpha * 0.85).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.45, p.size * 0.18);
          ctx.beginPath();
          ctx.moveTo(midPt.x, midPt.y);
          ctx.lineTo(headPt.x, headPt.y);
          ctx.stroke();
        }

        const headSize = p.size * (1.5 - lifeRatio * 0.45);
        ctx.globalAlpha = alpha;
        ctx.drawImage(sprites[p.sprite], p.x - headSize * 0.5, p.y - headSize * 0.5, headSize, headSize);
      }
    };

    const renderFrame = (time: number, dt: number, advance: boolean) => {
      ctx.clearRect(0, 0, cw, ch);
      ctx.globalCompositeOperation = "lighter";

      for (let i = 0; i < states.length; i++) {
        const st = states[i];
        const totalT = time + st.spec.phaseOffset;
        const currentCycle = Math.floor(totalT / cycleSec);
        const cycleT = totalT - currentCycle * cycleSec;

        if (advance && currentCycle !== st.cycleCount) {
          st.cycleCount = currentCycle;
          st.particles = spawnBurstParticles(st.spec, seedBase + i * 19 + currentCycle * 53, perfScale);
        } else if (advance) {
          stepBurst(st, cycleT, dt);
        }

        drawBurst(st, cycleT);
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };

    if (reduced) {
      renderFrame(launchSec + 0.55, 0, false);
      return () => ro?.disconnect();
    }

    let raf = 0;
    let inView = true;
    const pageEl = canvas.closest(".c-page");
    let pageVisible = !pageEl || pageEl.classList.contains("is-visible");
    let lastNow = performance.now();

    const loop = (now: number) => {
      if (!inView || !pageVisible || document.hidden) {
        raf = 0;
        return;
      }
      const dt = Math.min(0.035, Math.max(0.004, (now - lastNow) / 1000));
      lastNow = now;
      simTime += dt;
      renderFrame(simTime, dt, true);
      raf = requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (raf || !inView || !pageVisible || document.hidden) return;
      lastNow = performance.now();
      raf = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
        if (inView) {
          startLoop();
        } else if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { threshold: 0 }
    );
    io.observe(canvas);

    const mo =
      pageEl && typeof MutationObserver !== "undefined"
        ? new MutationObserver(() => {
            pageVisible = pageEl.classList.contains("is-visible");
            if (pageVisible) {
              startLoop();
            } else if (raf) {
              cancelAnimationFrame(raf);
              raf = 0;
            }
          })
        : null;
    if (pageEl && mo) {
      mo.observe(pageEl, { attributes: true, attributeFilter: ["class"] });
    }

    const onVis = () => {
      if (!document.hidden && inView && pageVisible) startLoop();
    };
    document.addEventListener("visibilitychange", onVis);

    startLoop();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      mo?.disconnect();
      ro?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [burst, delay, dur, isCluster, kind, o1, o2, size, x]);

  const filter = hue || bright !== 1 ? `hue-rotate(${hue}deg) brightness(${bright})` : undefined;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="fw fw-canvas"
      style={
        {
          left: x,
          top: y,
          width: u(boxWidth),
          height: u(boxHeight),
          rotate: `${rotate}deg`,
          filter,
          ...style,
        } as CSSProperties
      }
    />
  );
}

/** Four-point twinkle sparkle (svg asset). */
export function Spark({
  x,
  y,
  size = 6,
  delay = 0,
  dur = 3.2,
}: {
  x: string;
  y: string;
  size?: number;
  delay?: number;
  dur?: number;
}) {
  return (
    <img
      src={ASSETS.svg.sparkle}
      alt=""
      aria-hidden
      draggable={false}
      className="spark"
      style={
        {
          left: x,
          top: y,
          width: u(size),
          height: u(size),
          "--delay": `${delay}s`,
          "--dur": `${dur}s`,
        } as CSSProperties
      }
    />
  );
}

/** Thin double gold border with baroque filigree corners. */
export function Frame({ corners = ["tl", "tr", "bl", "br"] }: { corners?: Array<"tl" | "tr" | "bl" | "br"> }) {
  return (
    <>
      <div className="frame" aria-hidden />
      {corners.map((c) => (
        <img key={c} src={IMG.corner} alt="" aria-hidden draggable={false} className={`corner ${c}`} />
      ))}
    </>
  );
}

/** Gold divider: line asset draws outward from the centre, centre ornament asset spins in and twinkles. */
export function Divider({
  width = 62,
  variant = "star",
  className = "",
  style,
}: {
  width?: number;
  variant?: "star" | "flourish";
  className?: string;
  style?: CSSProperties;
}) {
  const line = variant === "star" ? ASSETS.svg.dividerStar : ASSETS.svg.dividerFlourish;
  const center = variant === "star" ? ASSETS.svg.dividerStarCenter : ASSETS.svg.dividerFlourishCenter;
  return (
    <div className={`divider ${className}`} style={{ width: u(width), ...style }} aria-hidden>
      <img src={line} alt="" draggable={false} className="divider-line" />
      <img src={center} alt="" draggable={false} className="divider-center" />
    </div>
  );
}

/** Ornamental scroll that sits on the bottom border (Let's Celebrate screen). */
export function BottomFlourish({ width = 30, style }: { width?: number; style?: CSSProperties }) {
  return (
    <img
      src={ASSETS.svg.bottomFlourish}
      alt=""
      aria-hidden
      draggable={false}
      className="bottom-flourish"
      style={{ width: u(width), height: "auto", display: "block", ...style }}
    />
  );
}

/** Glowing golden lantern hanging on a chain from the top border. */
export function Lantern({
  left,
  right,
  chain,
  width = 10,
  delay = 0,
  dur = 7,
}: {
  left?: string;
  right?: string;
  /** chain length in design units */
  chain: number;
  width?: number;
  delay?: number;
  dur?: number;
}) {
  const imgH = (width * 649) / 220;
  return (
    <div
      className="lantern"
      aria-hidden
      style={
        {
          left,
          right,
          width: u(width),
          "--delay": `${delay}s`,
          "--dur": `${dur}s`,
        } as CSSProperties
      }
    >
      <span className="lantern-chain" style={{ height: u(chain) }} />
      <img
        src={IMG.lantern}
        alt=""
        draggable={false}
        style={{ width: u(width), height: u(imgH), marginTop: u(-0.4), filter: "drop-shadow(0 2px 3px rgba(0,0,0,.55))" }}
      />
      <span
        className="lantern-glow"
        style={{ top: u(chain + imgH * 0.52), width: u(width * 3.6), height: u(width * 3.6) }}
      />
    </div>
  );
}

/** Slow-rising golden champagne dust motes layered over the night sky. */
export function AmbientEmbers({ seed = 55, count = 14 }: { seed?: number; count?: number }) {
  const embers = useMemo(() => {
    const r = mulberry32(seed);
    return Array.from({ length: count }, () => ({
      left: 6 + r() * 88,
      bottom: -4 + r() * 32,
      size: 2.5 + r() * 4,
      dur: 7.5 + r() * 6.5,
      delay: -r() * 12,
      drift: (r() - 0.5) * 28,
    }));
  }, [seed, count]);

  return (
    <div className="ambient-embers" aria-hidden>
      {embers.map((e, i) => (
        <span
          key={i}
          className="ambient-ember"
          style={
            {
              left: `${e.left}%`,
              bottom: `${e.bottom}%`,
              width: `${e.size}px`,
              height: `${e.size}px`,
              "--dur": `${e.dur}s`,
              "--delay": `${e.delay}s`,
              "--drift": `${e.drift}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
