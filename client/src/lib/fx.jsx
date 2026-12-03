import { createContext, useContext, useEffect, useMemo, useRef } from "react";
import confetti from "canvas-confetti";

const FxContext = createContext(null);
export const useFx = () => useContext(FxContext);

const COLORS = ["#ff6b9a", "#ffb454", "#7be0d0", "#a78bfa", "#ffe29a", "#ff8a4c", "#ffffff"];

// A confetti canvas scoped to the stage (so it never spills over the desktop background).
export function FxProvider({ children }) {
  const ref = useRef(null);
  const inst = useRef(null);

  useEffect(() => {
    inst.current = confetti.create(ref.current, { resize: true, useWorker: false, disableForReducedMotion: true });
    return () => {
      inst.current?.reset();
    };
  }, []);

  const api = useMemo(() => {
    const fire = (o) => inst.current?.({ colors: COLORS, ticks: 220, gravity: 0.95, ...o });
    return {
      burst: (o = {}) => fire({ particleCount: 110, spread: 85, startVelocity: 42, origin: { x: 0.5, y: 0.65 }, ...o }),
      pop: (x, y, color) =>
        fire({ particleCount: 26, spread: 360, startVelocity: 18, scalar: 0.8, ticks: 60, gravity: 0.7, origin: { x, y }, colors: [color, "#ffffff"] }),
      cannons: () => {
        fire({ particleCount: 90, angle: 60, spread: 65, origin: { x: 0, y: 0.85 }, startVelocity: 58 });
        fire({ particleCount: 90, angle: 120, spread: 65, origin: { x: 1, y: 0.85 }, startVelocity: 58 });
      },
      hearts: (origin = { x: 0.5, y: 0.6 }, count = 36) => {
        const shape = confetti.shapeFromText({ text: "❤️", scalar: 2 });
        fire({ shapes: [shape], scalar: 2, particleCount: count, spread: 120, startVelocity: 34, origin, ticks: 160, gravity: 0.6, flat: true });
      },
      rain: (ms = 3500) => {
        const end = Date.now() + ms;
        (function frame() {
          fire({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0, y: 0.7 }, startVelocity: 45 });
          fire({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1, y: 0.7 }, startVelocity: 45 });
          if (Date.now() < end) requestAnimationFrame(frame);
        })();
      },
      fireworks: (ms = 4000) => {
        const end = Date.now() + ms;
        const id = setInterval(() => {
          if (Date.now() > end) return clearInterval(id);
          fire({ particleCount: 50, startVelocity: 28, spread: 360, ticks: 80, origin: { x: 0.15 + Math.random() * 0.7, y: 0.1 + Math.random() * 0.35 }, scalar: 0.9 });
        }, 380);
        return () => clearInterval(id);
      },
    };
  }, []);

  return (
    <FxContext.Provider value={api}>
      {children}
      <canvas ref={ref} className="fx-canvas" aria-hidden="true" />
    </FxContext.Provider>
  );
}
