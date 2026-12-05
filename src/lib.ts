import { ASSETS } from "./assets";

export { ASSETS };

export const IMG = {
  palaceIndia: ASSETS.scenes.palaceIndia,
  fw: ASSETS.fireworks,
  fwPurple: ASSETS.fireworks.purple,
  fwCluster: ASSETS.fireworks.cluster,
  glitter: ASSETS.ornaments.glitter,
  corner: ASSETS.ornaments.corner,
  lantern: ASSETS.ornaments.lantern,
};

/** Design unit: 1u ≈ 1% of the panel width (see --u in index.css). */
export const u = (n: number) => `calc(var(--u) * ${n})`;

/** Small deterministic PRNG so decorative stars are stable between renders. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const EVENT = {
  host: "The Mehta Family",
  dateLine1: "Wednesday,",
  dateLine2: "31st December 2026",
  time: "7:00 PM Onwards",
  venue: ["The Grand Celebration Hall", "123 Celebration Avenue,", "New Delhi - 110001"],
  rsvpBy: "25th December 2026",
  phone: "+91 98765 43210",
  phoneHref: "tel:+919876543210",
  whatsapp: "919876543210",
  email: "you@celebration.com",
};

export const MAPS_HREF = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  EVENT.venue.join(" ")
)}`;

/** Builds and downloads an .ics file so guests can save the party to their calendar. */
export function downloadCalendarInvite() {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//The Mehta Family//New Year Party 2027//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    "UID:new-year-party-2027-mehta@celebration.com",
    "DTSTAMP:20261201T000000Z",
    "DTSTART:20261231T133000Z",
    "DTEND:20261231T193000Z",
    "SUMMARY:New Year Party 2027 · The Mehta Family",
    "LOCATION:The Grand Celebration Hall\\, 123 Celebration Avenue\\, New Delhi - 110001",
    "DESCRIPTION:Dinner • Dance • Music & Lots of Fun! Kindly RSVP by 25th December 2026 (+91 98765 43210).",
    "BEGIN:VALARM",
    "TRIGGER:-PT3H",
    "ACTION:DISPLAY",
    "DESCRIPTION:New Year Party tonight!",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "new-year-party-2027.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/** SVG path for an n-point star. */
export function starPath(cx: number, cy: number, outer: number, inner: number, points = 5) {
  let d = "";
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    d += `${i === 0 ? "M" : "L"}${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
  }
  return `${d}Z`;
}
