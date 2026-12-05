import type { CSSProperties, ReactNode } from "react";
import { ASSETS, u } from "../lib";

type IconProps = { size: number; style?: CSSProperties; className?: string };

const S = ASSETS.svg;

/** Square icon box; children are stacked asset layers that animate individually. */
function Box({ size, style, className = "", children }: IconProps & { children: ReactNode }) {
  return (
    <span
      className={`ico ${className}`}
      style={{ width: u(size), height: u(size), ...style }}
      aria-hidden
    >
      {children}
    </span>
  );
}

function Layer({ src, className = "", style }: { src: string; className?: string; style?: CSSProperties }) {
  return <img src={src} alt="" draggable={false} className={`ico-layer ${className}`} style={style} />;
}

export function CalendarIcon(p: IconProps) {
  return (
    <Box {...p} className={`ico-calendar ${p.className ?? ""}`}>
      <Layer src={S.calendar} />
    </Box>
  );
}

export function ClockIcon(p: IconProps) {
  return (
    <Box {...p} className={`ico-clock ${p.className ?? ""}`}>
      <Layer src={S.clockFace} />
      <Layer src={S.clockHour} className="clock-hour" />
      <Layer src={S.clockMinute} className="clock-minute" />
    </Box>
  );
}

export function PinIcon(p: IconProps) {
  return (
    <Box {...p} className={`ico-pin ${p.className ?? ""}`}>
      <span className="pin-pulse" />
      <Layer src={S.pin} className="pin-body" />
    </Box>
  );
}

export function PhoneIcon(p: IconProps) {
  return (
    <Box {...p} className={`ico-phone ${p.className ?? ""}`}>
      <Layer src={S.phone} className="phone-body" />
      <Layer src={S.phoneWaves} className="phone-waves" />
    </Box>
  );
}

export function MailIcon(p: IconProps) {
  return (
    <Box {...p} className={`ico-mail ${p.className ?? ""}`}>
      <Layer src={S.mail} />
    </Box>
  );
}

/* ---------- Medallion glyphs (Let's Celebrate) ---------- */

export function CheersIcon(p: IconProps) {
  return (
    <Box {...p} className={`ico-cheers ${p.className ?? ""}`}>
      <Layer src={S.cheers} className="cheers-glasses" />
      <Layer src={S.cheersSparkle} className="cheers-sparkle" />
    </Box>
  );
}

export function DinnerIcon(p: IconProps) {
  return (
    <Box {...p} className={`ico-dinner ${p.className ?? ""}`}>
      <Layer src={S.dinner} />
    </Box>
  );
}

export function MusicIcon(p: IconProps) {
  return (
    <Box {...p} className={`ico-music ${p.className ?? ""}`}>
      <Layer src={S.music} />
    </Box>
  );
}

export function GiftIcon(p: IconProps) {
  return (
    <Box {...p} className={`ico-gift ${p.className ?? ""}`}>
      <Layer src={S.giftBox} />
      <Layer src={S.giftBow} className="gift-bow" />
    </Box>
  );
}

export function CloseIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden focusable="false">
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
