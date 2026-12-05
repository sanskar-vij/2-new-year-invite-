import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { EVENT } from "../lib";
import { Divider, Frame } from "./Decor";
import { CloseIcon } from "./Icons";

type Rsvp = {
  name: string;
  attending: "yes" | "no";
  guests: number;
  message: string;
};

const STORAGE_KEY = "nyp2027-rsvp";

function loadSaved(): Rsvp | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Rsvp) : null;
  } catch {
    return null;
  }
}

function summary(r: Rsvp) {
  return r.attending === "yes"
    ? `Hello ${EVENT.host}! This is ${r.name} — joyfully accepting your New Year Party invitation for ${r.guests} guest${r.guests > 1 ? "s" : ""} on 31st December 2026.${r.message ? ` ${r.message}` : ""}`
    : `Hello ${EVENT.host}! This is ${r.name} — regretfully, I won't be able to attend the New Year Party on 31st December 2026.${r.message ? ` ${r.message}` : ""}`;
}

export function RsvpModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [saved, setSaved] = useState<Rsvp | null>(() => (typeof window === "undefined" ? null : loadSaved()));
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Rsvp>(() => saved ?? { name: "", attending: "yes", guests: 2, message: "" });
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => nameRef.current?.focus(), 250);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      clearTimeout(t);
    };
  }, [open, onClose]);

  if (!open) return null;

  const showForm = !saved || editing;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const clean = { ...form, name: form.name.trim(), message: form.message.trim() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    setSaved(clean);
    setEditing(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#020719]/80 p-4 backdrop-blur-[6px]"
      style={{ animation: "fade-in .3s ease both" }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="rsvp-title"
    >
      <div
        className="relative isolate my-auto w-full max-w-[400px] overflow-hidden rounded-[3px] px-7 pb-12 pt-10 text-center sm:px-9"
        style={
          {
            "--u": "2.9px",
            animation: "modal-in .45s cubic-bezier(.2,.75,.25,1) both",
            background: "radial-gradient(130% 80% at 50% 30%, #13296f 0%, #0b1b55 45%, #050d33 100%)",
            boxShadow: "0 30px 80px -20px rgba(0,0,0,.9), 0 0 0 1px rgba(233,196,114,.25)",
          } as CSSProperties
        }
        onClick={(e) => e.stopPropagation()}
      >
        <Frame />
        <button
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 z-10 grid h-9 w-9 place-items-center rounded-full text-[#e9c472] transition hover:bg-white/10"
          aria-label="Close"
        >
          <CloseIcon className="h-5 w-5" />
        </button>

        <h2 id="rsvp-title" className="gold-text font-caps text-[38px] font-semibold leading-none tracking-[0.06em]">
          RSVP
        </h2>
        <div className="mt-3 flex justify-center">
          <Divider width={52} />
        </div>

        {showForm ? (
          <form onSubmit={submit} className="relative z-[1] mt-5 space-y-5 text-left">
            <p className="cream-text text-center font-serif text-[15px] leading-snug">
              Kindly confirm your presence by <span className="whitespace-nowrap text-[#f3d891]">{EVENT.rsvpBy}</span>
            </p>

            <label className="block">
              <span className="font-caps text-[11px] font-semibold tracking-[0.18em] text-[#e9c472]">YOUR NAME</span>
              <input
                ref={nameRef}
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Priya Sharma"
                className="mt-1.5 w-full border-0 border-b border-[#e9c472]/50 bg-transparent px-0 py-2 font-serif text-[17px] text-[#f6ead2] placeholder:text-[#f6ead2]/35 focus:border-[#f3d891] focus:outline-none"
              />
            </label>

            <div>
              <span className="font-caps text-[11px] font-semibold tracking-[0.18em] text-[#e9c472]">WILL YOU JOIN US?</span>
              <div className="mt-2 grid grid-cols-2 gap-2.5">
                {(
                  [
                    ["yes", "Joyfully Accept"],
                    ["no", "Regretfully Decline"],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setForm({ ...form, attending: value })}
                    aria-pressed={form.attending === value}
                    className={`rounded-[3px] border px-2 py-2.5 font-swash text-[16px] transition ${
                      form.attending === value
                        ? "border-[#f3d891] bg-[#e9c472]/15 text-[#fbe7b0] shadow-[0_0_18px_-4px_rgba(233,196,114,.6)]"
                        : "border-[#e9c472]/30 text-[#f6ead2]/70 hover:border-[#e9c472]/60"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {form.attending === "yes" && (
              <div className="flex items-center justify-between">
                <span className="font-caps text-[11px] font-semibold tracking-[0.18em] text-[#e9c472]">NUMBER OF GUESTS</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, guests: Math.max(1, form.guests - 1) })}
                    className="grid h-8 w-8 place-items-center rounded-full border border-[#e9c472]/50 text-lg leading-none text-[#f3d891] transition hover:bg-[#e9c472]/15"
                    aria-label="Fewer guests"
                  >
                    &minus;
                  </button>
                  <span className="w-6 text-center font-serif text-xl text-[#f6ead2]" aria-live="polite">
                    {form.guests}
                  </span>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, guests: Math.min(10, form.guests + 1) })}
                    className="grid h-8 w-8 place-items-center rounded-full border border-[#e9c472]/50 text-lg leading-none text-[#f3d891] transition hover:bg-[#e9c472]/15"
                    aria-label="More guests"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            <label className="block">
              <span className="font-caps text-[11px] font-semibold tracking-[0.18em] text-[#e9c472]">A NOTE FOR THE HOSTS</span>
              <textarea
                rows={2}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Optional"
                className="mt-1.5 w-full resize-none border-0 border-b border-[#e9c472]/50 bg-transparent px-0 py-2 font-serif text-[16px] text-[#f6ead2] placeholder:text-[#f6ead2]/35 focus:border-[#f3d891] focus:outline-none"
              />
            </label>

            <button
              type="submit"
              className="mx-auto block w-[88%] rounded-full py-3 font-caps text-[14px] font-bold tracking-[0.2em] text-[#1a1206] shadow-[0_8px_24px_-8px_rgba(233,196,114,.7)] transition hover:brightness-110 active:scale-[.98]"
              style={{ background: "linear-gradient(180deg,#fff0c0 0%,#f0cf82 35%,#d6a64b 70%,#b98a35 100%)" }}
            >
              SEND RSVP
            </button>
          </form>
        ) : (
          saved && (
            <div className="relative z-[1] mt-6">
              <p className="gold-text font-script text-[46px] leading-tight">Thank you!</p>
              <p className="cream-text mt-3 font-serif text-[16px] leading-relaxed">
                {saved.attending === "yes" ? (
                  <>
                    Dear {saved.name}, we can&rsquo;t wait to celebrate with you
                    {saved.guests > 1 ? ` and your party of ${saved.guests}` : ""}!
                  </>
                ) : (
                  <>Dear {saved.name}, you&rsquo;ll be missed — thank you for letting us know.</>
                )}
              </p>
              <p className="mt-4 font-serif text-[13px] text-[#f6ead2]/60">Send your reply to the hosts:</p>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <a
                  href={`https://wa.me/${EVENT.whatsapp}?text=${encodeURIComponent(summary(saved))}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full py-2.5 font-caps text-[12px] font-bold tracking-[0.14em] text-[#1a1206] transition hover:brightness-110"
                  style={{ background: "linear-gradient(180deg,#fff0c0 0%,#f0cf82 35%,#d6a64b 70%,#b98a35 100%)" }}
                >
                  WHATSAPP
                </a>
                <a
                  href={`mailto:${EVENT.email}?subject=${encodeURIComponent(`RSVP · ${saved.name}`)}&body=${encodeURIComponent(summary(saved))}`}
                  className="rounded-full border border-[#e9c472]/70 py-2.5 font-caps text-[12px] font-bold tracking-[0.14em] text-[#f3d891] transition hover:bg-[#e9c472]/10"
                >
                  EMAIL
                </a>
              </div>
              <button
                type="button"
                onClick={() => {
                  setForm(saved);
                  setEditing(true);
                }}
                className="mt-5 font-serif text-[14px] text-[#e9c472] underline decoration-[#e9c472]/40 underline-offset-4 hover:decoration-[#e9c472]"
              >
                Edit my response
              </button>
            </div>
          )
        )}
      </div>
    </div>
  );
}
