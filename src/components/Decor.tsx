import { useMemo, type CSSProperties } from "react";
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

type FireworkProps = {
  /** a/b/d/e = gold bursts, c = violet burst, purple = magenta peony, cluster = wide multi-burst */
  kind?: "a" | "b" | "c" | "d" | "e" | "purple" | "cluster";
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

/** Photographic firework burst blended onto the sky with `screen`. */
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
  o1,
  o2,
  style,
}: FireworkProps) {
  const src = kind === "purple" ? IMG.fwPurple : kind === "cluster" ? IMG.fwCluster : IMG.fw[kind];
  const filter = hue || bright !== 1 ? `hue-rotate(${hue}deg) brightness(${bright})` : undefined;
  return (
    <img
      src={src}
      alt=""
      aria-hidden
      draggable={false}
      className={burst ? "fw burst" : "fw"}
      style={
        {
          left: x,
          top: y,
          width: u(size),
          height: "auto",
          rotate: `${rotate}deg`,
          filter,
          "--delay": `${delay}s`,
          "--dur": `${dur}s`,
          ...(o1 !== undefined ? { "--o1": o1 } : {}),
          ...(o2 !== undefined ? { "--o2": o2 } : {}),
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
