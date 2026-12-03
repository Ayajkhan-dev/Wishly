import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useFx } from "../../lib/fx.jsx";
import { sfx } from "../../lib/audio.js";

/* ---------- 6. Letter ---------- */
function useTypewriter(text, active, speed = 30) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!active) return;
    setN(0);
    let i = 0;
    const id = setInterval(() => {
      i++;
      setN(i);
      if (i % 3 === 0) sfx.tick();
      if (i >= text.length) clearInterval(id);
    }, speed);
    return () => clearInterval(id);
  }, [text, active, speed]);
  return [n, () => setN(text.length)];
}

export function LetterScene({ data, next, occ }) {
  const [phase, setPhase] = useState("closed"); // closed -> opening -> letter
  const body = `Dear ${data.receiverName},\n\n${occ.greeting}\n\n${data.message}`;
  const [n, skip] = useTypewriter(body, phase === "letter", 32);
  const done = n >= body.length;

  const open = () => {
    if (phase !== "closed") return;
    sfx.whoosh();
    setPhase("opening");
    setTimeout(() => setPhase("letter"), 1300);
  };

  return (
    <motion.div className="scene letter-scene" exit={{ opacity: 0 }} transition={{ duration: 0.45 }}>
      <AnimatePresence mode="wait">
        {phase !== "letter" ? (
          <motion.button key="env" className="envelope-btn" onClick={open} exit={{ opacity: 0, y: 80, scale: 0.9 }} transition={{ duration: 0.5 }} aria-label="Open the letter">
            <motion.p className="script big" initial={{ opacity: 0 }} animate={{ opacity: phase === "closed" ? 1 : 0 }}>One letter for {data.receiverName}…</motion.p>
            <motion.div className="envelope" animate={phase === "closed" ? { y: [0, -8, 0] } : { y: 0 }} transition={{ repeat: phase === "closed" ? Infinity : 0, duration: 2.8, ease: "easeInOut" }}>
              <svg viewBox="0 0 300 210" width="100%">
                <defs>
                  <linearGradient id="envB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4c15a" /><stop offset="1" stopColor="#d6962a" /></linearGradient>
                  <linearGradient id="envF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd77e" /><stop offset="1" stopColor="#e5a53a" /></linearGradient>
                </defs>
                <rect x="6" y="30" width="288" height="170" rx="12" fill="url(#envB)" />
                <motion.rect x="26" y="40" width="248" height="140" rx="6" fill="#fff8ea" initial={{ y: 0 }} animate={phase === "opening" ? { y: -56 } : { y: 0 }} transition={{ delay: 0.5, duration: 0.7, ease: "easeOut" }} />
                <path d="M6 42 L150 128 L294 42 L294 188 Q294 200 282 200 L18 200 Q6 200 6 188Z" fill="url(#envF)" />
                <path d="M6 200 L120 118 M294 200 L180 118" stroke="rgba(120,70,0,.18)" strokeWidth="2" />
                <motion.path d="M6 30 L150 128 L294 30Z" fill="#e0a032" style={{ transformBox: "fill-box", transformOrigin: "50% 0%" }} animate={phase === "opening" ? { scaleY: -0.85 } : { scaleY: 1 }} transition={{ duration: 0.55, ease: "easeInOut" }} />
                {phase === "closed" && <g><circle cx="150" cy="116" r="15" fill="#e11d48" /><path d="M150 124 c-9-6-10-12-5-14 3-1 5 1 5 3 0-2 2-4 5-3 5 2 4 8-5 14z" fill="#fff" /></g>}
              </svg>
            </motion.div>
            {phase === "closed" && <span className="tap-hint"><i className="pulse-dot" /> Tap to open</span>}
          </motion.button>
        ) : (
          <motion.div key="paper" className="paper-wrap" initial={{ opacity: 0, y: 70, scale: 0.7 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", damping: 18, stiffness: 110 }}>
            <div className="paper" onClick={skip}>
              <div className="paper-text">
                <span>{body.slice(0, n)}</span>
                <span className="ghost">{body.slice(n)}</span>
              </div>
              <motion.div className="signoff" initial={{ opacity: 0, y: 8 }} animate={{ opacity: done ? 1 : 0, y: done ? 0 : 8 }} transition={{ duration: 0.6 }}>
                <span>With all my love,</span>
                <b>— {data.senderName}</b>
              </motion.div>
            </div>
            <AnimatePresence>
              {done && (
                <motion.button className="btn btn-primary" onClick={() => { sfx.tap(); next(); }} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
                  {data.photos.length ? "One more thing 📸" : "Continue 🎉"}
                </motion.button>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ---------- 7. Photos ---------- */
function PhotoCard({ src, index, top, total, onSwipe }) {
  const x = useMotionValue(0);
  const rot = useTransform(x, [-200, 0, 200], [-14, 0, 14]);
  const tilt = (index % 2 ? 1 : -1) * (2 + index * 1.2);
  return (
    <motion.div className="polaroid" style={{ x: top ? x : 0, rotate: top ? rot : tilt, zIndex: total - index }} drag={top ? "x" : false} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.9}
      onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 90 || Math.abs(info.velocity.x) > 500) { animate(x, Math.sign(info.offset.x || 1) * 520, { duration: 0.28 }); setTimeout(onSwipe, 220); } }}
      initial={{ opacity: 0, y: 60, scale: 0.9 }} animate={{ opacity: 1, y: index * 10, scale: 1 - index * 0.04 }} exit={{ opacity: 0 }} transition={{ type: "spring", damping: 20, stiffness: 180 }}>
      <img src={src} alt="" draggable={false} />
    </motion.div>
  );
}

export function PhotosScene({ data, next }) {
  const [order, setOrder] = useState(() => data.photos.map((_, i) => i));
  const [seen, setSeen] = useState(1);
  const swipe = () => { sfx.tap(); setOrder((o) => [...o.slice(1), o[0]]); setSeen((s) => Math.min(data.photos.length, s + 1)); };
  const fx = useFx();
  useEffect(() => { sfx.chime(); fx.hearts({ x: 0.5, y: 0.5 }, 18); /* eslint-disable-next-line */ }, []);

  return (
    <motion.div className="scene photos-scene" exit={{ opacity: 0 }} transition={{ duration: 0.45 }}>
      <svg className="bunting" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden>
        <path d="M0 6 Q200 40 400 6" stroke="rgba(255,255,255,.5)" fill="none" strokeWidth="1.5" />
        {["#ffb454", "#ff6b9a", "#2fcfb5", "#9b7bf5", "#ffe29a", "#ff8a4c", "#ff6b9a", "#2fcfb5", "#ffb454"].map((c, i) => {
          const x = 24 + i * 44;
          const y = 6 + Math.sin((x / 400) * Math.PI) * 17;
          return <path key={i} d={`M${x - 14} ${y} L${x + 14} ${y} L${x} ${y + 26}Z`} fill={c} />;
        })}
      </svg>
      <h2 className="display scene-title">Moments with you</h2>
      <div className="polaroid-stack">
        {order.slice(0, 3).map((idx, i) => <PhotoCard key={idx} src={data.photos[idx]} index={i} top={i === 0} total={3} onSwipe={swipe} />)}
      </div>
      <p className="muted small">{data.photos.length > 1 ? `Swipe through · ${Math.min(seen, data.photos.length)}/${data.photos.length}` : "A moment worth keeping"}</p>
      <button className="btn btn-primary" onClick={() => { sfx.tap(); next(); }}>Continue 🎉</button>
    </motion.div>
  );
}

/* ---------- 8. Finale ---------- */
export function Finale({ data, occ, mode, replay, onEdit, onPublish, publishing, error }) {
  const fx = useFx();
  useEffect(() => {
    sfx.chime();
    fx.cannons();
    const stop = fx.fireworks(5000);
    const t = setTimeout(() => fx.rain(2200), 1400);
    return () => { stop?.(); clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.div className="scene finale-scene" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
      <motion.h1 className={`display finale-title ${Math.max(...occ.finale.map((l) => l.length)) > 8 ? "long" : ""}`} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", damping: 11, delay: 0.2 }}>
        {occ.finale[0]}{occ.finale[1] && <><br />{occ.finale[1]}</>}
        <em className="shimmer">{data.receiverName}!</em>
      </motion.h1>
      <motion.div className="cake-emoji" animate={{ rotate: [-8, 8, -8], y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}>{occ.emoji}</motion.div>
      <motion.p className="script big" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>
        Made with love, just for you — <b>{data.senderName}</b> 💛
      </motion.p>

      <motion.div className="finale-actions" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.3 }}>
        {mode === "preview" ? (
          <>
            <button className="btn btn-primary" onClick={onPublish} disabled={publishing}>{publishing ? "Creating your link…" : "Looks perfect — get my link 🎁"}</button>
            {error && <p className="error">{error}</p>}
            <div className="row">
              <button className="btn btn-ghost" onClick={replay} disabled={publishing}>↺ Replay</button>
              <button className="btn btn-ghost" onClick={onEdit} disabled={publishing}>✎ Edit</button>
            </div>
          </>
        ) : (
          <>
            <button className="btn btn-primary" onClick={replay}>↺ Watch again</button>
            <Link className="btn btn-ghost" to="/create">✨ Make one for someone you love</Link>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}
