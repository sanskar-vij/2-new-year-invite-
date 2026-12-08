import { useCallback, useEffect, useRef, useState, type PointerEvent, type TouchEvent, type WheelEvent } from "react";
import { ASSETS } from "../lib";
import { AmbientEmbers, Stars } from "./Decor";
import { EntryGate } from "./EntryGate";
import { FIREWORK_TRANSITION_MS, FireworkTransitionOverlay } from "./FireworkTransitionOverlay";
import { CelebratePanel, DetailsPanel, HeroPanel, PanelActiveContext, RsvpPanel } from "./Panels";

const PAGES = [
  { id: "cover", label: "Cover" },
  { id: "invite", label: "Invite" },
  { id: "details", label: "Details" },
  { id: "celebrate", label: "Celebrate" },
  { id: "rsvp", label: "RSVP" },
] as const;

type TransitionMode = "firework" | "simple";

type ActiveTransition = {
  from: number;
  to: number;
  mode: TransitionMode;
  duration: number;
};

function pickTransition(): { mode: TransitionMode; duration: number } {
  const reduced =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return reduced
    ? { mode: "simple", duration: 240 }
    : { mode: "firework", duration: FIREWORK_TRANSITION_MS };
}

export function CinematicStage({
  onRsvp,
  rsvpOpen,
  muted,
  onToggleMute,
}: {
  onRsvp: () => void;
  rsvpOpen: boolean;
  muted: boolean;
  onToggleMute: () => void;
}) {
  const [active, setActive] = useState(0);
  const [visited, setVisited] = useState<boolean[]>([true, false, false, false, false]);
  const [transition, setTransition] = useState<ActiveTransition | null>(null);
  const [hasSwiped, setHasSwiped] = useState(false);

  const timerRef = useRef<number | null>(null);
  const lastWheelRef = useRef(0);
  const swipeStartRef = useRef<{ x: number; y: number; time: number } | null>(null);

  const goTo = useCallback(
    (target: number) => {
      if (transition) return;
      const clamped = Math.max(0, Math.min(PAGES.length - 1, target));
      if (clamped === active) return;

      const { mode, duration } = pickTransition();
      if (active >= 1 && clamped !== active) setHasSwiped(true);

      // Mark next page active right away so its blurred preview shows full page visuals behind the firework
      setVisited((prev) => {
        if (prev[clamped]) return prev;
        const copy = [...prev];
        copy[clamped] = true;
        return copy;
      });

      setTransition({ from: active, to: clamped, mode, duration });

      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setActive(clamped);
        setTransition(null);
        timerRef.current = null;
      }, duration);
    },
    [active, transition]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  // Keyboard navigation
  useEffect(() => {
    if (rsvpOpen || active === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        goTo(active + 1);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        goTo(active - 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, goTo, rsvpOpen]);

  // Mouse-wheel / trackpad page navigation
  const handleWheel = (e: WheelEvent<HTMLElement>) => {
    if (rsvpOpen || transition || active === 0) return;
    const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (Math.abs(delta) < 24) return;

    const now = performance.now();
    if (now - lastWheelRef.current < 450) return;
    lastWheelRef.current = now;

    if (delta > 0 && active < PAGES.length - 1) {
      goTo(active + 1);
    } else if (delta < 0 && active > 0) {
      goTo(active - 1);
    }
  };

  const evaluateSwipe = useCallback(
    (endX: number, endY: number) => {
      const start = swipeStartRef.current;
      swipeStartRef.current = null;
      if (!start || rsvpOpen || transition || active === 0) return;

      const dx = endX - start.x;
      const dy = endY - start.y;
      const dt = Math.max(1, performance.now() - start.time);
      if (dt > 900) return;

      const absX = Math.abs(dx);
      const absY = Math.abs(dy);
      if (Math.max(absX, absY) < 34) return;

      const forward = absX >= absY ? dx < -34 : dy < -34;
      const backward = absX >= absY ? dx > 34 : dy > 34;

      if (forward && active < PAGES.length - 1) {
        goTo(active + 1);
      } else if (backward && active > 0) {
        goTo(active - 1);
      }
    },
    [active, goTo, rsvpOpen, transition]
  );

  // Touch swipe handlers (mobile primary)
  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (rsvpOpen || transition || active === 0 || e.touches.length !== 1) return;
    const t = e.touches[0];
    swipeStartRef.current = { x: t.clientX, y: t.clientY, time: performance.now() };
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (e.changedTouches.length === 0) return;
    const t = e.changedTouches[0];
    evaluateSwipe(t.clientX, t.clientY);
  };

  // Mouse drag swipe fallback (desktop)
  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || rsvpOpen || transition || active === 0 || e.button !== 0) return;
    swipeStartRef.current = { x: e.clientX, y: e.clientY, time: performance.now() };
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    evaluateSwipe(e.clientX, e.clientY);
  };

  const showChrome = active > 0 || (transition !== null && transition.to > 0);
  const currentStep = transition ? transition.to : active;

  const pageNodes = [
    <EntryGate
      key="cover"
      exiting={transition?.from === 0}
      onEnter={() => goTo(1)}
    />,
    <HeroPanel key="invite" />,
    <DetailsPanel key="details" />,
    <CelebratePanel key="celebrate" />,
    <RsvpPanel key="rsvp" onRsvp={onRsvp} />,
  ];

  return (
    <main
      className="c-stage"
      onWheel={handleWheel}
      aria-label="New Year Party 2027 Invitation"
    >
      {/* Atmospheric blurred starry backdrop visible around the card on desktop/tablet */}
      <div className="c-stage-bg" aria-hidden>
        <img src={ASSETS.scenes.entryTerrace} alt="" draggable={false} className="c-stage-bg-img" />
        <div className="c-stage-bg-stars" style={{ backgroundImage: `url(${ASSETS.hero.stars})` }} />
        <div className="c-stage-bg-vignette" />
        <Stars seed={83} count={32} area={{ x0: 2, x1: 98, y0: 4, y1: 94 }} />
      </div>
      {/* Floating New Year song control (visible after entering) */}
      {showChrome && (
        <button
          type="button"
          onClick={onToggleMute}
          className={`music-pill${muted ? " is-muted" : ""}`}
          aria-label={muted ? "Play New Year music" : "Mute New Year music"}
          title={muted ? "Play New Year song" : "Mute New Year song"}
        >
          <span className="music-eq" aria-hidden>
            <span />
            <span />
            <span />
          </span>
          <span className="music-pill-text">{muted ? "Sound Off" : "Playing"}</span>
        </button>
      )}

      {/* Viewport hosting pages */}
      <div
        className={`c-viewport${active === 0 && !transition ? " is-cover" : ""}${active >= 1 ? " is-swipeable" : ""}`}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => {
          swipeStartRef.current = null;
        }}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          swipeStartRef.current = null;
        }}
      >
        {pageNodes.map((node, i) => {
          const isFrom = transition?.from === i;
          const isTo = transition?.to === i;
          const isIdleCurrent = !transition && active === i;
          const isVisible = isIdleCurrent || isFrom || isTo;

          let animClass = "";
          if (transition) {
            if (isFrom) animClass = ` c-page--out-${transition.mode}`;
            if (isTo) animClass = ` c-page--in-${transition.mode}`;
          }

          return (
            <div
              key={PAGES[i].id}
              className={`c-page${isVisible ? " is-visible" : ""}${isIdleCurrent ? " is-current" : ""}${animClass}`}
              aria-hidden={!isIdleCurrent && !isTo}
            >
              {i === 0 ? (
                node
              ) : (
                <PanelActiveContext.Provider value={visited[i]}>{node}</PanelActiveContext.Provider>
              )}

              {i === 1 && active === 1 && !transition && !hasSwiped && (
                <div className="swipe-cue" aria-hidden>
                  <span>Swipe to turn page</span>
                </div>
              )}
            </div>
          );
        })}

        <AmbientEmbers />
        {transition?.mode === "firework" && <div className="c-blur-veil" aria-hidden />}
      </div>

      {/* Full-screen firework launch & explosion transition overlay */}
      {transition?.mode === "firework" && <FireworkTransitionOverlay />}

      {/* Bottom Page Indicator Dots (no arrows — swipe to change page) */}
      {showChrome && (
        <nav className="booklet-nav" aria-label="Invitation pages">
          <div className="booklet-tabs" role="tablist" aria-label="Page indicator">
            {PAGES.map((page, i) => (
              <button
                key={page.id}
                type="button"
                role="tab"
                aria-selected={currentStep === i}
                aria-label={`${page.label} (${i + 1} of ${PAGES.length})`}
                disabled={transition !== null}
                onClick={() => goTo(i)}
                className={`booklet-tab${currentStep === i ? " is-active" : ""}`}
              >
                <span className="booklet-tab-label">{page.label}</span>
              </button>
            ))}
          </div>
        </nav>
      )}
    </main>
  );
}
