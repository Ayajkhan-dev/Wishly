import { useEffect, useRef, useState } from "react";
import { motion, animate, useMotionValue, useTransform } from "framer-motion";
import { useFx } from "../../lib/fx.jsx";
import { sfx, unlock, startAmbient } from "../../lib/audio.js";

/* ---------- 0. Gate: the tap that unlocks audio ---------- */
export function Gate({ data, next }) {
  const fx = useFx();
  const [open, setOpen] = useState(false);

  const go = () => {
    if (open) return;
    unlock();
    startAmbient();
    sfx.whoosh();
    setOpen(true);
    setTimeout(() => fx.burst({ origin: { x: 0.5, y: 0.45 }, particleCount: 70, spread: 100 }), 250);
    setTimeout(() => sfx.sparkle(), 300);
    setTimeout(next, 1100);
  };

  return (
    <motion.div role="button" tabIndex={0} className="scene gate" onClick={go} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && go()} aria-label="Open your surprise" exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
      <motion.p className="eyebrow" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        {data.senderName} made something
      </motion.p>
      <motion.h1 className="display gate-title" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
        for <em>{data.receiverName}</em>
      </motion.h1>

      <motion.div className="gift" animate={open ? {} : { y: [0, -10, 0], rotate: [-2, 2, -2] }} transition={{ repeat: Infinity, duration: 3.2, ease: "easeInOut" }}>
        <svg viewBox="0 0 200 200" width="100%" height="100%">
          <defs>
            <linearGradient id="gbox" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ff8fb3" />
              <stop offset="1" stopColor="#e0245e" />
            </linearGradient>
            <linearGradient id="gribbon" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffe29a" />
              <stop offset="1" stopColor="#ffb454" />
            </linearGradient>
          </defs>
          <ellipse cx="100" cy="186" rx="64" ry="9" fill="rgba(0,0,0,.28)" />
          <rect x="30" y="86" width="140" height="94" rx="10" fill="url(#gbox)" />
          <rect x="90" y="86" width="20" height="94" fill="url(#gribbon)" />
          <motion.g animate={open ? { y: -70, rotate: -14, opacity: 0 } : { y: 0, rotate: 0 }} transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }} style={{ transformOrigin: "100px 80px" }}>
            <rect x="22" y="66" width="156" height="30" rx="9" fill="url(#gbox)" />
            <rect x="90" y="66" width="20" height="30" fill="url(#gribbon)" />
            <path d="M100 66C80 30 46 38 62 60c8 9 26 6 38 6z" fill="url(#gribbon)" />
            <path d="M100 66C120 30 154 38 138 60c-8 9-26 6-38 6z" fill="url(#gribbon)" />
            <circle cx="100" cy="66" r="9" fill="#ffb454" />
          </motion.g>
          <rect x="30" y="86" width="140" height="10" fill="rgba(0,0,0,.14)" />
        </svg>
        {open && <div className="gift-glow" />}
      </motion.div>

      <motion.span className="tap-hint" initial={{ opacity: 0 }} animate={{ opacity: open ? 0 : 1 }} transition={{ delay: open ? 0 : 0.9 }}>
        <i className="pulse-dot" /> Tap to open
      </motion.span>
    </motion.div>
  );
}

/* ---------- 1. Loading checklist ---------- */
export function Loading({ data, next, occ }) {
  const items = [
    { t: occ.loadFirst, e: occ.emoji },
    data.age && occ.number ? { t: `Lighting candles for ${data.age}`, e: "🕯️" } : { t: "Setting the mood", e: "🕯️" },
    { t: `Filling ${data.reasons.length} balloon${data.reasons.length > 1 ? "s" : ""} with your words`, e: "🎈" },
    { t: "Sealing your letter inside the card", e: "💌" },
    { t: `Signed with love — ${data.senderName}`, e: "✍️" },
  ];
  const [done, setDone] = useState(0);

  useEffect(() => {
    const timers = items.map((_, i) =>
      setTimeout(() => {
        setDone(i + 1);
        sfx.tap();
      }, 700 + i * 780),
    );
    const end = setTimeout(next, 700 + items.length * 780 + 700);
    return () => [...timers, end].forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.div className="scene loading-scene" exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.45 }}>
      <motion.div className="load-card" initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", damping: 22, stiffness: 180 }}>
        <motion.div className="load-cake" animate={{ rotate: [-6, 6, -6] }} transition={{ repeat: Infinity, duration: 2.4, ease: "easeInOut" }}>{occ.emoji}</motion.div>
        <h2 className="display load-title">Crafting {data.receiverName}'s surprise…</h2>
        <ul className="checklist">
          {items.map((it, i) => (
            <motion.li key={i} initial={{ opacity: 0.35 }} animate={{ opacity: i < done ? 1 : 0.35, x: i < done ? 0 : 0 }} className={i < done ? "on" : ""}>
              <span className="check">
                {i < done ? (
                  <motion.svg viewBox="0 0 20 20" width="14" height="14" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 18 }}>
                    <path d="M4 10.5l4 4 8-9" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  </motion.svg>
                ) : null}
              </span>
              <span className="check-text">{it.t} <span aria-hidden>{it.e}</span></span>
            </motion.li>
          ))}
        </ul>
        <div className="bar"><motion.i animate={{ width: `${(done / items.length) * 100}%` }} transition={{ type: "spring", damping: 24, stiffness: 120 }} /></div>
      </motion.div>
    </motion.div>
  );
}

/* ---------- 2. Pull & release ---------- */
export function HeartPull({ data, next }) {
  const fx = useFx();
  const y = useMotionValue(0);
  const scale = useTransform(y, [-700, 0, 150], [0.25, 1, 1.12]);
  const band = useTransform(y, (v) => `M 10 6 Q 170 ${6 + Math.max(0, v) * 1.9} 330 6`);
  const glow = useTransform(y, [0, 150], [0.5, 1]);
  const fired = useRef(false);
  const [hint, setHint] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setHint(true), 4500);
    return () => clearTimeout(t);
  }, []);

  const release = async () => {
    if (fired.current) return;
    fired.current = true;
    sfx.whoosh();
    await animate(y, -720, { duration: 0.65, ease: [0.5, 0, 0.9, 0.4] }).finished;
    sfx.heart();
    fx.hearts({ x: 0.5, y: 0.12 }, 44);
    fx.burst({ origin: { x: 0.5, y: 0.12 }, particleCount: 60, spread: 160 });
    setTimeout(next, 1100);
  };

  const onDragEnd = () => {
    if (y.get() > 70) release();
    else animate(y, 0, { type: "spring", stiffness: 400, damping: 18 });
  };

  const autoPull = async () => {
    if (fired.current) return;
    await animate(y, 150, { duration: 0.35, ease: "easeOut" }).finished;
    release();
  };

  return (
    <motion.div className="scene heart-scene" exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
      <motion.p className="script top-line" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        a little something, for you
      </motion.p>

      <div className="sling">
        <svg className="band" viewBox="0 0 340 12" preserveAspectRatio="none" aria-hidden>
          <motion.path d={band} fill="none" stroke="rgba(255,236,214,.85)" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="10" cy="6" r="6" fill="#ffb454" />
          <circle cx="330" cy="6" r="6" fill="#ffb454" />
        </svg>
        <motion.div className="heart-wrap" style={{ y, scale }} drag="y" dragConstraints={{ top: 0, bottom: 150 }} dragElastic={0.04} dragMomentum={false} onDragEnd={onDragEnd} onTap={() => { if (Math.abs(y.get()) < 4) autoPull(); }} whileTap={{ cursor: "grabbing" }}>
          <motion.div className="heart-glow" style={{ opacity: glow }} />
          <motion.svg viewBox="0 0 100 90" className="heart-svg" animate={{ scale: [1, 1.06, 1] }} transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}>
            <defs>
              <radialGradient id="hg" cx="35%" cy="28%" r="85%">
                <stop offset="0" stopColor="#ffb3cf" />
                <stop offset=".5" stopColor="#ff3d7f" />
                <stop offset="1" stopColor="#b3124f" />
              </radialGradient>
            </defs>
            <path d="M50 86C9 56 0 30 18 14 32 2 46 10 50 22 54 10 68 2 82 14 100 30 91 56 50 86Z" fill="url(#hg)" />
            <ellipse cx="31" cy="24" rx="10" ry="5.5" fill="#fff" opacity=".6" transform="rotate(-32 31 24)" />
          </motion.svg>
        </motion.div>
      </div>

      <div className="pull-hint">
        <motion.div animate={{ y: [0, 10, 0], opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1.6 }}>↓</motion.div>
        <span className="caps">Pull &amp; release</span>
        {hint && <motion.small initial={{ opacity: 0 }} animate={{ opacity: 0.8 }}>or just tap the heart</motion.small>}
      </div>
    </motion.div>
  );
}
