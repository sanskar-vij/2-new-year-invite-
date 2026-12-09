import { createContext, useContext, type CSSProperties, type ReactNode } from "react";
import { useInView } from "../hooks/useInView";
import { ASSETS, EVENT, IMG, MAPS_HREF, downloadCalendarInvite, u } from "../lib";

const H = ASSETS.hero;
import { BottomFlourish, Divider, Firework, Frame, Lantern, Spark, Stars } from "./Decor";
import {
  CalendarIcon,
  CheersIcon,
  ClockIcon,
  DinnerIcon,
  GiftIcon,
  MailIcon,
  MusicIcon,
  PhoneIcon,
  PinIcon,
} from "./Icons";

/** Flexible vertical spacer: shrinks to `min` units on short screens, grows by weight on tall ones. */
function Gap({ min, grow = 1 }: { min: number; grow?: number }) {
  return <div aria-hidden style={{ flex: `${grow} 1 0px`, minHeight: u(min), width: 1 }} />;
}

const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

export const PanelActiveContext = createContext<boolean | null>(null);

function Panel({
  className = "",
  label,
  children,
}: {
  className?: string;
  label: string;
  children: ReactNode;
}) {
  const stageInView = useContext(PanelActiveContext);
  const { ref, inView } = useInView<HTMLElement>(0.2);
  const active = stageInView !== null ? stageInView : inView;
  return (
    <section ref={ref} data-inview={active} className={`panel ${className}`} aria-label={label}>
      {children}
    </section>
  );
}

interface LampSpec {
  x: string;
  y: string;
  size: number;
  delay: number;
  dur: number;
  swing?: boolean;
}

function PageLamps({ lamps }: { lamps: readonly LampSpec[] }) {
  return (
    <>
      {lamps.map((lamp, idx) => (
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
    </>
  );
}

/* =====================================================================
   1 · YOU'RE INVITED — golden arch, New Year Party, glitter 2027
   ===================================================================== */
const HERO_LAMPS: readonly LampSpec[] = [
  // Swinging ambient halos behind the left & right column sconces
  { x: "8.3%", y: "calc(100% - 78.5cqw)", size: 22, delay: -0.3, dur: 3.4, swing: true },
  { x: "91.8%", y: "calc(100% - 78.5cqw)", size: 22, delay: -1.9, dur: 3.7, swing: true },
  // Archway eave uplights & column capital glows
  { x: "23%", y: "calc(100% - 108cqw)", size: 11, delay: -0.7, dur: 2.8 },
  { x: "77%", y: "calc(100% - 108cqw)", size: 11, delay: -1.6, dur: 3.0 },
  { x: "7.2%", y: "calc(100% - 54cqw)", size: 13, delay: -1.1, dur: 2.9 },
  { x: "92.8%", y: "calc(100% - 54cqw)", size: 13, delay: -2.4, dur: 3.1 },
  // Foreground golden terrace floor diya / lantern glows
  { x: "11.5%", y: "calc(100% - 14cqw)", size: 12, delay: -0.5, dur: 2.6 },
  { x: "88.5%", y: "calc(100% - 14cqw)", size: 12, delay: -1.8, dur: 2.8 },
  { x: "26%", y: "calc(100% - 25cqw)", size: 9, delay: -1.2, dur: 2.5 },
  { x: "74%", y: "calc(100% - 25cqw)", size: 9, delay: -2.2, dur: 2.7 },
];

export function HeroPanel() {
  return (
    <Panel className="panel-hero" label="You're invited to our New Year Party 2027">
      {/* ---- Layered scene: every piece is its own asset and animates independently ---- */}
      <div className="hero-sky" aria-hidden />
      <div className="hero-stars" style={{ backgroundImage: `url(${H.stars})` }} aria-hidden />
      <img className="hero-floor enter-floor" src={H.floor} alt="" aria-hidden draggable={false} />
      <div className="hero-floor-sweep" aria-hidden />
      <div className="hero-col l enter-col-l" aria-hidden>
        <img className="hero-shaft" src={H.shaftL} alt="" draggable={false} />
        <img className="hero-base" src={H.baseL} alt="" draggable={false} />
      </div>
      <div className="hero-col r enter-col-r" aria-hidden>
        <img className="hero-shaft" src={H.shaftR} alt="" draggable={false} />
        <img className="hero-base" src={H.baseR} alt="" draggable={false} />
      </div>
      <img className="hero-arch enter-arch" src={H.arch} alt="" aria-hidden draggable={false} />
      <img className="hero-fairy" src={H.fairy} alt="" aria-hidden draggable={false} />
      <span className="hero-lamp l" aria-hidden />
      <span className="hero-lamp r" aria-hidden />
      <PageLamps lamps={HERO_LAMPS} />
      <div className="hero-lantern-wrap l enter-lantern" aria-hidden>
        <img className="hero-lantern" src={H.lanternL} alt="" draggable={false} />
        <span className="entry-lamp-core hero-sconce-core" />
      </div>
      <div className="hero-lantern-wrap r enter-lantern" aria-hidden style={{ "--delay": "-2.4s" } as CSSProperties}>
        <img className="hero-lantern" src={H.lanternR} alt="" draggable={false} />
        <span className="entry-lamp-core hero-sconce-core" style={{ "--delay": "-1.2s" } as CSSProperties} />
      </div>

      <Stars seed={11} count={24} area={{ x0: 22, x1: 78, y0: 14, y1: 56 }} />
      <Stars seed={12} count={10} area={{ x0: 2, x1: 98, y0: 1, y1: 12 }} />

      {/* Center sanctuary radial aura & inner hairline arch framing */}
      <div className="hero-sanctuary-aura" aria-hidden />
      <div className="hero-inner-arch" aria-hidden />

      <Firework kind="b" x="10%" y="8cqw" size={18} delay={-1} o1={0.6} o2={1} />
      <Firework kind="a" x="90%" y="10cqw" size={17} delay={-2.6} o1={0.6} o2={1} />
      <Firework kind="purple" x="50%" y="31cqw" size={24} delay={-0.4} dur={6} o1={0.5} o2={0.92} />

      {/* small bursts flanking 2027 */}
      <Firework kind="b" x="20%" y="calc(100% - 48.6cqw - var(--u) * 35)" size={16} delay={-1.8} o1={0.7} />
      <Firework kind="d" x="81%" y="calc(100% - 48.6cqw - var(--u) * 37)" size={15} delay={-3.4} o1={0.7} />

      <div className="hero-content">
        <Gap min={1.5} grow={1.8} />

        <div className="reveal hero-kicker" style={d(0.08)}>
          <span className="hero-kicker-line" aria-hidden />
          <span className="gold-soft font-caps">The Mehta Family Invites You</span>
          <span className="hero-kicker-line" aria-hidden />
        </div>

        <h1 className="flex flex-col items-center" style={{ marginTop: u(1.4) }}>
          <span className="reveal block" style={d(0.22)}>
            <span
              className="gold-text embolden bleed inline-block font-serif"
              style={{ fontSize: u(14.6), lineHeight: 0.98, letterSpacing: "-0.005em" }}
            >
              New Year
            </span>
          </span>
          <span className="reveal relative block" style={{ ...d(0.38), marginTop: u(-1.2) }}>
            <span className="gold-text bleed inline-block font-script write-on" style={{ fontSize: u(26.5), lineHeight: 0.98 }}>
              Party
            </span>
            <img
              src={ASSETS.svg.partySwash}
              alt=""
              aria-hidden
              draggable={false}
              className="hero-title-swash"
            />
          </span>
        </h1>

        <div style={{ marginTop: u(1.2) }}>
          <Divider width={54} variant="flourish" className="reveal" style={d(0.52)} />
        </div>

        <Gap min={1.5} grow={1} />

        <div className="reveal hero-year-stage" style={d(0.68)}>
          <Year2027 />
          <span className="hero-year-pedestal" aria-hidden />
        </div>

        <Gap min={1.5} grow={0.9} />

        <p
          className="reveal gold-soft bleed font-swash"
          style={{ ...d(0.82), fontSize: u(5.15), lineHeight: 1.28 }}
        >
          Let&rsquo;s welcome the new year together
        </p>

        <div className="reveal hero-date-pill font-caps" style={{ ...d(0.92), marginTop: u(1.8) }}>
          <span>31st Dec 2026</span>
          <span className="hero-date-dot" aria-hidden>&bull;</span>
          <span>7:00 PM Onwards</span>
        </div>

        <Gap min={2} grow={1.2} />
      </div>

      {/* glints on the golden floor */}
      <Spark x="16%" y="calc(100% - 31cqw)" size={6} delay={0.6} dur={3.6} />
      <Spark x="40%" y="calc(100% - 17cqw)" size={5} delay={2.1} dur={3.1} />
      <Spark x="63%" y="calc(100% - 36cqw)" size={6} delay={1.2} dur={4} />
      <Spark x="84%" y="calc(100% - 22cqw)" size={7} delay={2.8} dur={3.4} />
      <Spark x="30%" y="calc(100% - 8cqw)" size={5} delay={3.4} dur={3.8} />

      <div className="hero-frame" aria-hidden />
      <img src={IMG.corner} alt="" aria-hidden draggable={false} className="corner bl hero-corner" />
      <img src={IMG.corner} alt="" aria-hidden draggable={false} className="corner br hero-corner" />
    </Panel>
  );
}

function Year2027() {
  return (
    <div className="relative" style={{ "--glitter": `url(${IMG.glitter})` } as CSSProperties}>
      <span className="y2027-glow" aria-hidden />
      <div className="y2027" role="img" aria-label="2027">
        {["2", "0", "2", "7"].map((ch, i) => (
          <span key={i} className="y-digit" style={{ "--i": i } as CSSProperties} aria-hidden>
            <span className="y2027-depth">{ch}</span>
            <span className="y2027-face">{ch}</span>
          </span>
        ))}
      </div>
      <Spark x="45%" y="4%" size={10} delay={0.3} dur={3.4} />
      <Spark x="90%" y="12%" size={6} delay={1.7} dur={3.9} />
      <Spark x="6%" y="70%" size={5} delay={2.5} dur={3.1} />
      <Spark x="66%" y="90%" size={7} delay={1} dur={4.2} />
    </div>
  );
}

/* =====================================================================
   2 · UNFORGETTABLE EVENING — palace by the lake + event details
   ===================================================================== */
const DETAILS_FRAME_LAMPS: readonly LampSpec[] = [
  // Swinging halos aligned with DetailsPanel's hanging left & right lanterns
  { x: "10.7%", y: "calc(var(--u) * 26.5)", size: 16, delay: -1.2, dur: 4.4, swing: true },
  { x: "87.8%", y: "calc(var(--u) * 22.0)", size: 16, delay: -3.1, dur: 4.8, swing: true },
  // Warm lower terrace corner lamps flanking the closing invitation line
  { x: "9.2%", y: "88.2%", size: 13, delay: -0.6, dur: 2.9 },
  { x: "90.8%", y: "88.2%", size: 13, delay: -1.9, dur: 3.1 },
];

const DETAILS_LAKE_LAMPS: readonly LampSpec[] = [
  // Illuminated lake palace dome, spires, and waterfront arcade lamps
  { x: "50.0%", y: "44.0%", size: 10, delay: -0.3, dur: 2.7 },
  { x: "34.5%", y: "53.0%", size: 8, delay: -1.4, dur: 3.0 },
  { x: "71.8%", y: "48.0%", size: 9, delay: -2.1, dur: 2.8 },
  { x: "30.5%", y: "86.0%", size: 8, delay: -0.8, dur: 2.5 },
  { x: "40.0%", y: "86.5%", size: 9, delay: -1.7, dur: 2.6 },
  { x: "50.0%", y: "85.5%", size: 11, delay: -0.4, dur: 2.4 },
  { x: "60.0%", y: "86.5%", size: 9, delay: -2.3, dur: 2.7 },
  { x: "69.5%", y: "86.0%", size: 8, delay: -1.1, dur: 2.5 },
];

export function DetailsPanel() {
  return (
    <Panel label="Event details">
      <Stars seed={23} count={34} area={{ x0: 4, x1: 96, y0: 2, y1: 36 }} />

      <Firework kind="purple" x="71%" y={u(11)} size={34} dur={6} o1={0.72} />
      <Firework kind="e" x="25%" y={u(27)} size={22} delay={-2} o1={0.75} />
      <Firework kind="a" x="9%" y={u(86)} size={16} delay={-1.2} o1={0.7} />
      <Firework kind="d" burst x="88%" y={u(46)} size={17} delay={2.2} dur={6.5} />

      <Lantern left="calc(10.7cqw - var(--u) * 5)" chain={21} width={10} delay={-1.2} />
      <Lantern right="calc(12.2cqw - var(--u) * 5)" chain={16.5} width={10} delay={-4} dur={8} />
      <PageLamps lamps={DETAILS_FRAME_LAMPS} />

      <div className="col">
        <Gap min={31} grow={3.8} />
        <p className="reveal gold-soft relative z-[1]" style={{ ...d(0.1), fontSize: u(5.9), lineHeight: 1.2 }}>
          Join us for an
        </p>
        <h2 className="relative z-[1] flex flex-col items-center" style={{ marginTop: u(0.6) }}>
          <span className="reveal block" style={d(0.25)}>
            <span className="gold-text bleed inline-block font-script write-on" style={{ fontSize: u(13.6), lineHeight: 1.12 }}>
              Unforgettable
            </span>
          </span>
          <span className="reveal block" style={d(0.4)}>
            <span className="gold-text bleed inline-block font-script write-on" style={{ fontSize: u(13.6), lineHeight: 1.12 }}>
              Evening
            </span>
          </span>
        </h2>

        <div className="palace-block" style={{ height: u(51) }}>
          <div className="palace-img palace-lake enter-palace" role="img" aria-label="An illuminated palace reflected in a calm lake on a winter night">
            <img src={ASSETS.scenes.palaceLakeReflection} alt="" draggable={false} className="lake-reflection" />
            <span className="lake-shimmer" aria-hidden />
            <img src={ASSETS.scenes.palaceLakeBuilding} alt="" draggable={false} className="lake-building" />
            <PageLamps lamps={DETAILS_LAKE_LAMPS} />
          </div>
        </div>

        <ul className="details relative z-[1]" style={{ width: u(74), rowGap: u(3.4), marginTop: u(-1) }}>
          <li className="reveal reveal-left" style={d(0.3)}>
            <button type="button" className="row tap" onClick={downloadCalendarInvite} title="Add to calendar">
              <span className="icon-cell">
                <CalendarIcon size={10.2} />
              </span>
              <span style={{ fontSize: u(4.9), lineHeight: 1.42 }}>
                {EVENT.dateLine1}
                <br />
                {EVENT.dateLine2}
              </span>
            </button>
          </li>
          <li className="reveal reveal-left" style={d(0.42)}>
            <div className="row">
              <span className="icon-cell">
                <ClockIcon size={9.6} />
              </span>
              <span style={{ fontSize: u(4.9), lineHeight: 1.42 }}>{EVENT.time}</span>
            </div>
          </li>
          <li className="reveal reveal-left" style={d(0.54)}>
            <a className="row tap" href={MAPS_HREF} target="_blank" rel="noreferrer" title="Open in Google Maps">
              <span className="icon-cell">
                <PinIcon size={9.8} />
              </span>
              <span style={{ fontSize: u(4.45), lineHeight: 1.38 }}>
                {EVENT.venue[0]}
                <br />
                {EVENT.venue[1]}
                <br />
                {EVENT.venue[2]}
              </span>
            </a>
          </li>
        </ul>

        <Gap min={4} grow={1} />
        <Divider width={66} className="reveal relative z-[1]" style={d(0.6)} />
        <Gap min={2.6} grow={0.6} />
        <p className="reveal relative z-[1]" style={d(0.7)}>
          <span className="gold-text bleed inline-block font-swash write-on" style={{ fontSize: u(7.5), lineHeight: 1.2 }}>
            Dinner<span className="bullet">&bull;</span>Dance<span className="bullet">&bull;</span>Music
            <br />
            &amp; Lots of Fun!
          </span>
        </p>
        <Gap min={9} grow={1.4} />
      </div>

      <Frame />
    </Panel>
  );
}

/* =====================================================================
   3 · LET'S CELEBRATE — highlights
   ===================================================================== */
const HIGHLIGHTS = [
  { label: "DJ & Dance", Icon: CheersIcon },
  { label: "Gourmet Dinner", Icon: DinnerIcon },
  { label: "Live Music", Icon: MusicIcon },
  { label: "Exciting Games\n& Prizes", Icon: GiftIcon },
];

const CHANDELIERS = [
  { x: "4.5%", y: "9.5%", size: 17, delay: -0.5, dur: 5.4 },
  { x: "20.5%", y: "18.2%", size: 17, delay: -1.8, dur: 4.8 },
  { x: "50.2%", y: "11.8%", size: 22, delay: -0.9, dur: 5.8 },
  { x: "80.5%", y: "19.2%", size: 17, delay: -2.4, dur: 5.1 },
  { x: "95.5%", y: "10.5%", size: 17, delay: -1.3, dur: 5.5 },
];

const CELEBRATE_LAMPS = [
  // Left & right balustrade pedestal Moroccan lanterns
  { x: "9.0%", y: "66.8%", size: 19, delay: -0.4, dur: 3.1 },
  { x: "91.2%", y: "66.8%", size: 19, delay: -1.7, dur: 3.3 },
  // Left & right marble floor lanterns
  { x: "20.8%", y: "84.5%", size: 16, delay: -0.9, dur: 2.9 },
  { x: "79.8%", y: "84.5%", size: 16, delay: -2.1, dur: 3.2 },
  // Left & right pillar candles on marble terrace
  { x: "15.6%", y: "86.2%", size: 9, delay: -0.6, dur: 2.5 },
  { x: "29.0%", y: "87.2%", size: 8, delay: -1.4, dur: 2.7 },
  { x: "74.2%", y: "86.5%", size: 8, delay: -2.5, dur: 2.6 },
  { x: "84.4%", y: "85.8%", size: 9, delay: -1.1, dur: 2.8 },
];

const FLAME_OFFSETS = [
  { x: "24%", y: "52%", d: -0.2 },
  { x: "42%", y: "48%", d: -1.1 },
  { x: "58%", y: "48%", d: -0.7 },
  { x: "76%", y: "52%", d: -1.6 },
];

export function CelebratePanel() {
  return (
    <Panel label="Let's celebrate — what to expect">
      <img
        src={ASSETS.scenes.celebrateBg}
        alt=""
        aria-hidden
        draggable={false}
        className="celebrate-bg"
      />
      <div className="celebrate-scrim" aria-hidden />
      <div className="celebrate-water-shimmer" aria-hidden />
      <Stars seed={37} count={26} area={{ x0: 8, x1: 92, y0: 14, y1: 72 }} />

      {/* Animated swinging chandeliers & flickering candle flames */}
      {CHANDELIERS.map((ch, idx) => (
        <div
          key={idx}
          className="celebrate-chandelier"
          style={
            {
              left: ch.x,
              top: ch.y,
              width: u(ch.size),
              height: u(ch.size),
              "--delay": `${ch.delay}s`,
              "--dur": `${ch.dur}s`,
            } as CSSProperties
          }
          aria-hidden
        >
          <span className="celebrate-chandelier-glow" />
          {FLAME_OFFSETS.map((fl, fIdx) => (
            <span
              key={fIdx}
              className="chandelier-flame"
              style={{ left: fl.x, top: fl.y, "--delay": `${ch.delay + fl.d}s` } as CSSProperties}
            />
          ))}
        </div>
      ))}

      {/* Animated terrace & balustrade lanterns and pillar candles */}
      <PageLamps lamps={CELEBRATE_LAMPS} />

      {/* Archway fairy-light sparkles */}
      <Spark x="36%" y="7%" size={4.2} delay={0.3} dur={2.8} />
      <Spark x="64%" y="7%" size={4.2} delay={1.6} dur={3.1} />
      <Spark x="15%" y="14%" size={3.8} delay={0.9} dur={3.3} />
      <Spark x="86%" y="14%" size={3.8} delay={2.1} dur={2.9} />

      <Firework kind="e" x="29%" y={u(26)} size={28} dur={5.6} o1={0.8} />
      <Firework kind="c" x="73%" y={u(24)} size={26} delay={-2} dur={6.2} o1={0.8} />
      <Firework kind="purple" x="14%" y={u(48)} size={20} delay={-1.4} o1={0.72} />
      <Firework kind="a" x="88%" y={u(56)} size={20} delay={-3} o1={0.72} />

      <div className="col">
        <Gap min={35} grow={3} />
        <h2 className="reveal relative z-[1]" style={d(0.1)}>
          <span className="gold-text bleed inline-block font-swash write-on" style={{ fontSize: u(11.2), lineHeight: 1.1 }}>
            Let&rsquo;s Celebrate
          </span>
        </h2>
        <Gap min={2.4} grow={0.3} />
        <Divider variant="flourish" width={58} className="reveal relative z-[1]" style={d(0.2)} />
        <Gap min={6.5} grow={1} />

        <ul className="relative z-[1] grid" style={{ width: u(62), rowGap: u(4.2) }}>
          {HIGHLIGHTS.map(({ label, Icon }, i) => (
            <li key={label} className="reveal reveal-left flex items-center text-left" style={{ ...d(0.25 + i * 0.12), gap: u(4.9) }}>
              <span className="medallion" style={{ "--i": i } as CSSProperties}>
                <img src={ASSETS.svg.medallionRing} alt="" draggable={false} className="medallion-ring" />
                <img src={ASSETS.svg.medallionShine} alt="" draggable={false} className="medallion-shine" />
                <Icon size={9.4} className="medallion-icon" />
              </span>
              <span className="cream-text whitespace-pre-line" style={{ fontSize: u(5.4), lineHeight: 1.3 }}>
                {label}
              </span>
            </li>
          ))}
        </ul>

        <Gap min={5} grow={1} />
        <Divider width={58} className="reveal relative z-[1]" style={d(0.75)} />
        <Gap min={3} grow={0.6} />
        <p className="reveal relative z-[1]" style={d(0.85)}>
          <span className="gold-text bleed inline-block font-swash write-on" style={{ fontSize: u(7.4), lineHeight: 1.16 }}>
            Wishing you a year
            <br />
            filled with love,
            <br />
            laughter, and
            <br />
            golden memories!
          </span>
        </p>
        <Gap min={15} grow={1.4} />
      </div>

      <Frame />
      <div className="absolute left-1/2 -translate-x-1/2" style={{ bottom: u(0.42), zIndex: 7 }}>
        <BottomFlourish width={30} />
      </div>
    </Panel>
  );
}

/* =====================================================================
   4 · RSVP — contact + palace + regards
   ===================================================================== */
const RSVP_FRAME_LAMPS: readonly LampSpec[] = [
  // Swinging upper lantern halos flanking the RSVP medallion
  { x: "8.1%", y: "calc(var(--u) * 16.5)", size: 15, delay: -0.8, dur: 4.5, swing: true },
  { x: "91.9%", y: "calc(var(--u) * 19.5)", size: 15, delay: -2.7, dur: 4.9, swing: true },
  // Mid-card sconce lamps flanking the contact section
  { x: "8.5%", y: "54.5%", size: 12, delay: -1.1, dur: 3.0 },
  { x: "91.5%", y: "54.5%", size: 12, delay: -2.3, dur: 3.2 },
];

const RSVP_PALACE_LAMPS: readonly LampSpec[] = [
  // Palace dome & upper facade arch warm lamp glows
  { x: "50.0%", y: "43.0%", size: 12, delay: -0.5, dur: 2.8 },
  { x: "35.5%", y: "56.0%", size: 9, delay: -1.6, dur: 3.1 },
  { x: "64.5%", y: "56.0%", size: 9, delay: -2.4, dur: 2.9 },
];

export function RsvpPanel({ onRsvp }: { onRsvp: () => void }) {
  return (
    <Panel label="RSVP">
      <Stars seed={41} count={30} area={{ x0: 4, x1: 96, y0: 2, y1: 60 }} />

      <Lantern left="4%" chain={12} width={8.2} delay={-0.8} dur={6.8} />
      <Lantern right="4%" chain={15} width={8.2} delay={-3.2} dur={7.2} />
      <PageLamps lamps={RSVP_FRAME_LAMPS} />

      <Firework
        kind="cluster"
        x="50%"
        y={u(24)}
        size={132}
        dur={7}
        o1={0.82}
        o2={1}
        style={{
          WebkitMaskImage: "linear-gradient(180deg, #000 72%, transparent 97%)",
          maskImage: "linear-gradient(180deg, #000 72%, transparent 97%)",
        }}
      />
      <Firework kind="d" x="94%" y={u(63)} size={22} delay={-2} o1={0.7} />
      <Firework kind="b" x="6%" y={u(80)} size={19} delay={-1} o1={0.7} />
      <Firework kind="c" x="93%" y={u(30)} size={18} delay={-3} o1={0.65} />

      <div className="col">
        <Gap min={31} grow={3} />
        <button
          type="button"
          onClick={onRsvp}
          className="rsvp-btn reveal reveal-zoom relative z-[1]"
          style={{ ...d(0.1), width: u(55), height: u(22) }}
          aria-label="RSVP — confirm your presence"
        >
          <RsvpFrame />
          <span className="gold-text relative font-caps font-semibold" style={{ fontSize: u(11.6), letterSpacing: "0.05em", lineHeight: 1 }}>
            RSVP
          </span>
        </button>
        <Gap min={8} grow={1} />
        <p className="reveal cream-text relative z-[1]" style={{ ...d(0.25), fontSize: u(5.6), lineHeight: 1.4 }}>
          Kindly confirm your
          <br />
          presence by
          <br />
          {EVENT.rsvpBy}
        </p>
        <Gap min={7.5} grow={1} />

        <ul className="details relative z-[1]" style={{ width: u(66), rowGap: u(3.2) }}>
          <li className="reveal reveal-left" style={d(0.4)}>
            <a className="row row-sm tap" href={EVENT.phoneHref} title="Call us">
              <span className="icon-cell">
                <PhoneIcon size={7.2} />
              </span>
              <span style={{ fontSize: u(5.45), lineHeight: 1.3 }}>{EVENT.phone}</span>
            </a>
          </li>
          <li className="reveal reveal-left" style={d(0.5)}>
            <a
              className="row row-sm tap"
              href={`mailto:${EVENT.email}?subject=${encodeURIComponent("RSVP · New Year Party 2027")}`}
              title="Email us"
            >
              <span className="icon-cell">
                <MailIcon size={7.6} />
              </span>
              <span style={{ fontSize: u(5), lineHeight: 1.3 }}>{EVENT.email}</span>
            </a>
          </li>
        </ul>

        <Gap min={2} grow={0.7} />
        <div className="palace-block" style={{ height: u(47) }}>
          <div className="palace-img palace-india enter-palace" role="img" aria-label="A grand illuminated palace with gardens at night">
            <img src={IMG.palaceIndia} alt="" draggable={false} className="india-building" />
            <PageLamps lamps={RSVP_PALACE_LAMPS} />
            {[
              [30.7, 94],
              [39.3, 80.6],
              [42.8, 75.5],
              [56.1, 75.5],
              [59.9, 80.6],
              [68.5, 94],
            ].map(([x, y], i) => (
              <span
                key={i}
                className="garden-lamp"
                style={{ left: `${x}%`, top: `${y}%`, "--delay": `${-i * 0.55}s` } as CSSProperties}
                aria-hidden
              >
                <span className="entry-lamp-core" />
              </span>
            ))}
          </div>
        </div>
        <Divider width={66} className="reveal relative z-[1]" style={{ ...d(0.6), marginTop: u(1) }} />
        <Gap min={2.4} grow={0.4} />
        <p className="reveal cream-text relative z-[1]" style={{ ...d(0.7), fontSize: u(6), lineHeight: 1.25 }}>
          With warm regards,
        </p>
        <p className="reveal relative z-[1]" style={{ ...d(0.8), marginTop: u(0.6) }}>
          <span className="gold-text bleed inline-block font-swash write-on" style={{ fontSize: u(8), lineHeight: 1.15 }}>
            {EVENT.host}
          </span>
        </p>
        <Gap min={2.2} grow={0.4} />
        <a
          href="https://patrikastudio.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="reveal tap credit-pill relative z-[2]"
          style={d(0.9)}
        >
          Design by Patrika Studio
        </a>
        <Gap min={4.8} grow={0.6} />
      </div>

      <Frame />
    </Panel>
  );
}

function RsvpFrame() {
  return (
    <>
      <span className="rsvp-glow" aria-hidden />
      <img src={ASSETS.svg.rsvpFrame} alt="" aria-hidden draggable={false} className="rsvp-frame absolute inset-0 h-full w-full" />
    </>
  );
}
