import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { ASSETS, EVENT, u } from "../lib";
import { newYearMusic } from "../utils/newYearMusic";
import { Firework, Lantern, Spark, Stars } from "./Decor";
import { CalendarIcon, ClockIcon, PinIcon } from "./Icons";

const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

type EntryLamp = {
  x: string;
  y: string;
  size: number;
  swing?: boolean;
  delay: number;
  dur: number;
};

const ENTRY_LAMPS: EntryLamp[] = [
  // Top-right draped curtain hanging lanterns
  { x: "84.5%", y: "19.5%", size: 22, swing: true, delay: -0.4, dur: 4.8 },
  { x: "90.8%", y: "27.2%", size: 23, swing: true, delay: -2.1, dur: 5.4 },
  // Left golden tree hanging lanterns
  { x: "6.5%", y: "55.2%", size: 17, swing: true, delay: -1.1, dur: 5.0 },
  { x: "12.1%", y: "51.6%", size: 16, swing: true, delay: -2.8, dur: 4.6 },
  { x: "16.9%", y: "53.5%", size: 15, swing: true, delay: -0.7, dur: 5.6 },
  // Foreground terrace & balustrade lanterns + lotus candles
  { x: "4.8%", y: "76.8%", size: 22, delay: -0.5, dur: 3.1 },
  { x: "13.8%", y: "79.0%", size: 14, delay: -1.7, dur: 2.8 },
  { x: "58.6%", y: "71.5%", size: 13, delay: -0.9, dur: 3.4 },
  { x: "70.6%", y: "71.5%", size: 14, delay: -2.2, dur: 3.0 },
  { x: "86.7%", y: "71.6%", size: 15, delay: -1.3, dur: 3.2 },
  { x: "97.5%", y: "71.5%", size: 13, delay: -2.6, dur: 2.9 },
  { x: "75.5%", y: "84.2%", size: 16, delay: -0.6, dur: 3.5 },
  { x: "92.5%", y: "85.0%", size: 18, delay: -1.9, dur: 3.3 },
  { x: "80.2%", y: "95.3%", size: 20, delay: -2.5, dur: 3.6 },
];

function FleurDivider({ width = 46, delay = 0 }: { width?: number; delay?: number }) {
  return (
    <img
      src={ASSETS.svg.fleurDivider}
      alt=""
      aria-hidden
      draggable={false}
      className="reveal entry-fleur"
      style={{ ...d(delay), width: u(width), height: "auto" }}
    />
  );
}

export function EntryGate({
  onEnter,
  exiting = false,
}: {
  onEnter: () => void;
  exiting?: boolean;
}) {
  const [lampFlare, setLampFlare] = useState(false);

  useEffect(() => {
    if (!lampFlare) return;
    const t = window.setTimeout(() => setLampFlare(false), 750);
    return () => window.clearTimeout(t);
  }, [lampFlare]);

  const handleEnter = useCallback(() => {
    if (exiting) return;
    setLampFlare(true);
    newYearMusic.start();
    onEnter();
  }, [exiting, onEnter]);

  return (
    <div
      className={`entry-backdrop entry-backdrop--embedded${exiting ? " is-exiting" : ""}${lampFlare || exiting ? " is-lamp-flare" : ""}`}
      onPointerDown={() => setLampFlare(true)}
    >
      <Stars seed={91} count={28} area={{ x0: 2, x1: 98, y0: 2, y1: 98 }} />

      <section
        className="panel entry-panel"
        data-inview="true"
        aria-label="New Year Party 2027 — Tap to Enter"
      >
        {/* Clean lakeside terrace background illustration */}
        <img
          src={ASSETS.scenes.entryTerrace}
          alt=""
          aria-hidden
          draggable={false}
          className="entry-bg"
        />
        {/* Soft vignette behind central typography for crisp legibility */}
        <div className="entry-scrim" aria-hidden />
        {/* Gentle reflective floor shimmer */}
        <div className="entry-floor-shimmer" aria-hidden />

        {/* Twinkling night sky stars */}
        <Stars seed={7} count={36} area={{ x0: 4, x1: 96, y0: 2, y1: 52 }} />

        {/* Animated sky fireworks matching the reference composition */}
        <Firework kind="e" x="18%" y="8.5%" size={28} delay={-0.6} dur={5.4} o1={0.78} o2={1} />
        <Firework kind="c" x="7%" y="16.5%" size={20} hue={-55} bright={1.2} delay={-2.2} dur={5.8} o1={0.68} o2={0.95} />
        <Firework kind="purple" x="8.5%" y="25.5%" size={17} delay={-1.4} dur={6.2} o1={0.65} o2={0.95} />
        <Firework kind="b" x="67%" y="10.5%" size={25} hue={175} bright={1.15} delay={-3.1} dur={5.6} o1={0.72} o2={1} />
        <Firework kind="a" x="90%" y="42%" size={24} hue={175} bright={1.2} delay={-1.1} dur={6} o1={0.72} o2={1} />

        {/* Swaying golden lantern accent in upper-left sky */}
        <Lantern left="3.5%" chain={10} width={7.2} delay={-1.4} dur={6.4} />

        {/* Swinging & glowing lamp halos + candle cores across curtain, tree, terrace & lotus lamps */}
        {ENTRY_LAMPS.map((lamp, idx) => (
          <span
            key={idx}
            className={`entry-lantern-glow${lamp.swing ? " is-swinging" : ""}`}
            style={
              {
                left: lamp.x,
                top: lamp.y,
                width: u(lamp.size),
                height: u(lamp.size),
                "--delay": `${lamp.delay}s`,
                "--dur": `${lamp.dur}s`,
              } as CSSProperties
            }
            aria-hidden
          >
            <span className="entry-lamp-core" />
          </span>
        ))}

        {/* Twinkling glints on floor & water */}
        <Spark x="18%" y="76%" size={4.5} delay={0.4} dur={3.4} />
        <Spark x="74%" y="72%" size={4.5} delay={1.9} dur={3.8} />
        <Spark x="81%" y="95%" size={5.2} delay={1.1} dur={3.2} />

        {/* Main vertical invitation gate layout */}
        <div className="entry-col">
          <div aria-hidden style={{ flex: "1.9 1 0px", minHeight: u(15) }} />

          <FleurDivider width={48} delay={0.05} />

          <p
            className="reveal gold-soft font-serif uppercase"
            style={{ ...d(0.15), fontSize: u(3.35), letterSpacing: "0.14em", lineHeight: 1.2, marginTop: u(1.4) }}
          >
            You&rsquo;re invited to our
          </p>

          <h1 className="flex flex-col items-center" style={{ marginTop: u(1) }}>
            <span className="reveal block" style={d(0.25)}>
              <span
                className="gold-text embolden bleed inline-block font-serif"
                style={{ fontSize: u(14.8), lineHeight: 0.98, letterSpacing: "-0.005em" }}
              >
                New Year
              </span>
            </span>
            <span className="reveal relative block" style={{ ...d(0.4), marginTop: u(-1.2) }}>
              <span
                className="gold-text bleed inline-block font-script write-on"
                style={{ fontSize: u(25.5), lineHeight: 0.98 }}
              >
                Party
              </span>
              <img
                src={ASSETS.svg.partySwash}
                alt=""
                aria-hidden
                draggable={false}
                className="entry-swash"
              />
              <Spark x="18%" y="56%" size={5.2} delay={0.6} dur={3} />
              <Spark x="14%" y="80%" size={4.2} delay={1.5} dur={3.5} />
              <Spark x="64%" y="76%" size={4.6} delay={2.2} dur={3.2} />
            </span>
          </h1>

          <p
            className="reveal cream-text font-serif uppercase"
            style={{
              ...d(0.55),
              fontSize: u(3.25),
              letterSpacing: "0.14em",
              lineHeight: 1.48,
              marginTop: u(1.2),
            }}
          >
            Let&rsquo;s welcome
            <br />
            the new year together
          </p>

          <div style={{ marginTop: u(2.2) }}>
            <FleurDivider width={50} delay={0.65} />
          </div>

          {/* 3-column summary matching reference layout */}
          <div className="reveal entry-meta" style={{ ...d(0.75), marginTop: u(2.6) }}>
            <div className="entry-meta-cell">
              <CalendarIcon size={7.2} />
              <p>
                {EVENT.dateLine1}
                <br />
                31st December
                <br />
                2026
              </p>
            </div>
            <span className="entry-meta-sep" aria-hidden />
            <div className="entry-meta-cell">
              <ClockIcon size={7.2} />
              <p>
                7:00 PM
                <br />
                Onwards
              </p>
            </div>
            <span className="entry-meta-sep" aria-hidden />
            <div className="entry-meta-cell">
              <PinIcon size={7.2} />
              <p>
                The Grand
                <br />
                Celebration Hall
                <br />
                New Delhi - 110001
              </p>
            </div>
          </div>

          {/* Open showcase space over the lounge, skyline & lotus floor */}
          <div aria-hidden style={{ flex: "3.2 1 0px", minHeight: u(20) }} />

          {/* Ornate TAP TO ENTER button */}
          <div className="reveal reveal-zoom relative" style={d(0.9)}>
            <button
              type="button"
              onClick={handleEnter}
              className={`tap-enter-btn${exiting ? " is-tapped" : ""}`}
              aria-label="Tap to enter the New Year Party 2027 invitation"
            >
              <span className="tap-enter-glow" aria-hidden />
              <img
                src={ASSETS.svg.tapEnterFrame}
                alt=""
                aria-hidden
                draggable={false}
                className="tap-enter-frame"
              />
              <span className="tap-enter-sheen" aria-hidden />
              <span className="tap-enter-inner">
                <span className="tap-hand-wrap" aria-hidden>
                  <span className="tap-ring" />
                  <span className="tap-ring tap-ring-2" />
                  <img src={ASSETS.svg.tapHand} alt="" draggable={false} className="tap-hand-ico" />
                </span>
                <span className="gold-text font-serif uppercase tap-enter-label">
                  Tap to Enter
                </span>
              </span>
            </button>
            <Spark x="11%" y="25%" size={4.8} delay={0.3} dur={2.8} />
            <Spark x="89%" y="25%" size={4.8} delay={1.4} dur={3.1} />
            <Spark x="14%" y="80%" size={4.2} delay={2.1} dur={3.4} />
            <Spark x="86%" y="80%" size={4.5} delay={0.8} dur={2.9} />
          </div>

          <div aria-hidden style={{ flex: "0.45 1 0px", minHeight: u(1.6) }} />

          <FleurDivider width={46} delay={1.0} />

          <p
            className="reveal gold-soft font-serif uppercase"
            style={{
              ...d(1.08),
              fontSize: u(2.85),
              letterSpacing: "0.24em",
              lineHeight: 1.3,
              marginTop: u(1.2),
            }}
          >
            Celebrate <span className="entry-dot">&bull;</span> Dance <span className="entry-dot">&bull;</span> Enjoy
          </p>

          <div aria-hidden style={{ flex: "0.9 1 0px", minHeight: u(4.5) }} />
        </div>
      </section>
    </div>
  );
}
