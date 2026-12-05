import { useCallback, useState } from "react";
import { CinematicStage } from "./components/CinematicStage";
import { GoldDefs } from "./components/Decor";
import { RsvpModal } from "./components/RsvpModal";
import { newYearMusic } from "./utils/newYearMusic";

export default function App() {
  const [rsvpOpen, setRsvpOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const close = useCallback(() => setRsvpOpen(false), []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      newYearMusic.setMuted(next);
      return next;
    });
  }, []);

  return (
    <>
      <GoldDefs />
      <CinematicStage
        onRsvp={() => setRsvpOpen(true)}
        rsvpOpen={rsvpOpen}
        muted={muted}
        onToggleMute={handleToggleMute}
      />
      <RsvpModal open={rsvpOpen} onClose={close} />
    </>
  );
}
