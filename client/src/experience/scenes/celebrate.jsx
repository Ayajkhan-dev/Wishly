import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, animate } from "framer-motion";
import { useFx } from "../../lib/fx.jsx";
import { sfx, playBirthday, stopBirthday } from "../../lib/audio.js";

const Letters = ({ text, delay = 0, className }) => (
  <span className={className} aria-label={text} style={{ whiteSpace: "nowrap" }}>
    {[...text].map((c, i) => (
      <motion.span key={i} aria-hidden style={{ display: "inline-block" }} initial={{ y: 70, opacity: 0, rotate: 8 }} animate={{ y: 0, opacity: 1, rotate: 0 }} transition={{ type: "spring", damping: 14, stiffness: 160, delay: delay + i * 0.055 }}>
        {c}
      </motion.span>
    ))}
  </span>
);

/* ---------- 3. Reveal ---------- */
export function Reveal({ data, next, occ }) {
  const fx = useFx();
  const [step, setStep] = useState(0);
  const [n, setN] = useState(0);
  const num = occ.number && data.age ? data.age : null;
  const lines = occ.headline;
  const long = Math.max(...lines.map((l) => l.length)) > 8;

  useEffect(() => {
    sfx.chime();
    const t = setTimeout(() => setStep(1), 3400);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (step !== 1) return;
    sfx.sparkle();
    fx.cannons();
    if (!num) return;
    const c = animate(0, num, { duration: Math.min(2.2, 0.6 + num * 0.05), ease: "easeOut", delay: 1.1, onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const onTap = () => {
    if (step === 0) return setStep(1);
    sfx.tap();
    next();
  };

  return (
    <motion.div className="scene reveal-scene" onClick={onTap} exit={{ opacity: 0 }} transition={{ duration: 0.45 }} role="button" tabIndex={0}>
      <AnimatePresence mode="wait">
        {step === 0 ? (
          <motion.div key="a" className="reveal-a" exit={{ opacity: 0, scale: 0.94 }} transition={{ duration: 0.4 }}>
            <motion.p className="script" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>{occ.kicker}</motion.p>
            <h1 className={`mega display ${long ? "long" : ""}`}>
              <Letters text={lines[0]} delay={0.5} />
              <br />
              <Letters text={lines[1]} delay={0.9} />
            </h1>
            <motion.svg viewBox="0 0 220 16" className="squiggle" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}>
              <motion.path d="M4 10 C 50 2, 100 16, 216 6" fill="none" stroke="var(--accent)" strokeWidth="3.5" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 1.7, duration: 0.9 }} />
            </motion.svg>
            <motion.p className="script sub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.1 }}>{occ.teaser}</motion.p>
          </motion.div>
        ) : (
          <motion.div key="b" className="reveal-b" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            <motion.p className="script" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>{occ.id === "birthday" ? "it's officially your day" : "this one is for you"}</motion.p>
            <h1 className="name-line display">
              <motion.span initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>{occ.lead}</motion.span>
              <motion.em className="shimmer" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.75, type: "spring", damping: 12 }}>{data.receiverName}</motion.em>
            </h1>
            {num && (
              <motion.div className="age-badge" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1, type: "spring", damping: 12 }}>
                <small>{occ.number.intro}</small>
                <b className="display">{n}</b>
                {occ.number.outro && <small>{occ.number.outro}</small>}
              </motion.div>
            )}
            <motion.p className="tap-hint low" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: num ? 2.6 : 1.6 }}><i className="pulse-dot" /> tap anywhere to continue</motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ---------- 4. Cake ---------- */
const Flame = ({ x, y, on }) => (
  <g transform={`translate(${x} ${y})`} style={{ opacity: on ? 1 : 0, transition: "opacity .5s" }}>
    <circle r="22" cy="-8" fill="url(#flameGlow)" className="flame-glow" />
    <path className="flame" d="M0 -26 C 9 -14, 8 -4, 0 0 C -8 -4, -9 -14, 0 -26Z" fill="url(#flameFill)" />
    <path d="M0 -12 C 3 -8, 3 -4, 0 -2 C -3 -4, -3 -8, 0 -12Z" fill="#fff6c8" opacity=".9" />
  </g>
);

function Cake({ age, built, lit, smoke }) {
  const hasNum = age !== null && age !== undefined && age !== "";
  const digits = hasNum ? String(age).split("") : [];
  const size = digits.length > 2 ? 62 : 82;
  const gap = size * 0.62;
  const startX = 150 - ((digits.length - 1) * gap) / 2;
  // flame positions (number candle digits, or 4 plain candles when there is no number)
  const flames = hasNum ? digits.map((_, i) => ({ x: startX + i * gap, y: 88 - size * 0.64 - 8 })) : [100, 133, 167, 200].map((x) => ({ x, y: 66 }));
  const drips = [34, 62, 90, 118, 146, 174, 202, 230, 258];
  return (
    <svg viewBox="0 0 300 300" className="cake-svg" role="img" aria-label={hasNum ? `Cake with a ${age} candle` : "Cake with candles"}>
      <defs>
        <radialGradient id="flameGlow"><stop offset="0" stopColor="#ffd27a" stopOpacity=".75" /><stop offset="1" stopColor="#ffb454" stopOpacity="0" /></radialGradient>
        <linearGradient id="flameFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff2a8" /><stop offset=".55" stopColor="#ffb02e" /><stop offset="1" stopColor="#ff6a1a" /></linearGradient>
        <linearGradient id="choc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6b3b2a" /><stop offset="1" stopColor="#3e1f16" /></linearGradient>
        <linearGradient id="strawb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff9db9" /><stop offset="1" stopColor="#e8527e" /></linearGradient>
        <linearGradient id="cream" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffaf0" /><stop offset="1" stopColor="#f5e3c9" /></linearGradient>
        <pattern id="stripe" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
          <rect width="14" height="14" fill="#ff7aa6" /><rect width="7" height="14" fill="#fff4f7" />
        </pattern>
      </defs>
      <ellipse cx="150" cy="276" rx="132" ry="14" fill="rgba(0,0,0,.3)" />
      <ellipse cx="150" cy="268" rx="124" ry="12" fill="#f3e8da" />
      <ellipse cx="150" cy="264" rx="124" ry="12" fill="#fff7ec" />

      <motion.g initial={{ y: -260, opacity: 0 }} animate={built >= 1 ? { y: 0, opacity: 1 } : {}} transition={{ type: "spring", damping: 13, stiffness: 120 }}>
        <rect x="26" y="196" width="248" height="68" rx="14" fill="url(#choc)" />
        <rect x="26" y="196" width="248" height="14" rx="7" fill="url(#cream)" />
        {drips.map((x, i) => <rect key={x} x={x - 8} y="200" width="16" height={14 + (i % 3) * 8} rx="8" fill="url(#cream)" />)}
        {[52, 100, 150, 200, 248].map((x) => <circle key={x} cx={x} cy="246" r="7" fill="#ff7aa6" />)}
      </motion.g>
      <motion.g initial={{ y: -260, opacity: 0 }} animate={built >= 2 ? { y: 0, opacity: 1 } : {}} transition={{ type: "spring", damping: 13, stiffness: 120 }}>
        <rect x="56" y="140" width="188" height="62" rx="13" fill="url(#strawb)" />
        <rect x="56" y="140" width="188" height="13" rx="6.5" fill="url(#cream)" />
        {drips.slice(1, -1).map((x, i) => <rect key={x} x={x - 8} y="144" width="16" height={12 + ((i + 1) % 3) * 8} rx="8" fill="url(#cream)" />)}
        <rect x="56" y="176" width="188" height="5" fill="#fff" opacity=".35" />
      </motion.g>
      <motion.g initial={{ y: -260, opacity: 0 }} animate={built >= 3 ? { y: 0, opacity: 1 } : {}} transition={{ type: "spring", damping: 13, stiffness: 120 }}>
        <rect x="92" y="96" width="116" height="50" rx="12" fill="url(#choc)" />
        <rect x="92" y="96" width="116" height="12" rx="6" fill="url(#cream)" />
        {[112, 136, 160, 184].map((x, i) => <rect key={x} x={x - 7} y="100" width="14" height={12 + (i % 2) * 9} rx="7" fill="url(#cream)" />)}
        <circle cx="116" cy="94" r="8" fill="#e11d48" /><circle cx="150" cy="92" r="8" fill="#e11d48" /><circle cx="184" cy="94" r="8" fill="#e11d48" />
        <ellipse cx="113" cy="91" rx="2.6" ry="1.8" fill="#fff" opacity=".7" /><ellipse cx="147" cy="89" rx="2.6" ry="1.8" fill="#fff" opacity=".7" /><ellipse cx="181" cy="91" rx="2.6" ry="1.8" fill="#fff" opacity=".7" />
      </motion.g>

      {/* candles: a big number candle, or four plain ones */}
      <motion.g initial={{ opacity: 0, y: -20 }} animate={built >= 3 ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.35, duration: 0.5 }}>
        {hasNum
          ? digits.map((d, i) => {
              const cx = startX + i * gap;
              return (
                <g key={i}>
                  <text x={cx} y="88" textAnchor="middle" fontFamily="Fraunces Variable, Georgia, serif" fontWeight="900" fontSize={size} fill="url(#stripe)" stroke="#d63b72" strokeWidth="1.5" paintOrder="stroke">{d}</text>
                  <line x1={cx} x2={cx} y1={88 - size * 0.64} y2={88 - size * 0.64 - 8} stroke="#3b2a2a" strokeWidth="2.4" strokeLinecap="round" />
                  <Flame x={flames[i].x} y={flames[i].y} on={lit} />
                </g>
              );
            })
          : flames.map((f, i) => (
              <g key={i}>
                <rect x={f.x - 4} y={f.y} width="8" height="28" rx="3" fill="url(#stripe)" stroke="#d63b72" strokeWidth="1" />
                <line x1={f.x} x2={f.x} y1={f.y} y2={f.y - 4} stroke="#3b2a2a" strokeWidth="2" strokeLinecap="round" />
                <Flame x={f.x} y={f.y - 4} on={lit} />
              </g>
            ))}
      </motion.g>

      {/* smoke */}
      <AnimatePresence>
        {smoke && flames.map((f, i) =>
          [0, 1, 2].map((k) => (
            <motion.circle key={`${i}${k}`} cx={f.x} cy={f.y - 10} r="4" fill="rgba(255,255,255,.45)" initial={{ opacity: 0.7, y: 0, scale: 0.6 }} animate={{ opacity: 0, y: -60 - k * 14, x: (k - 1) * 12, scale: 2.4 }} transition={{ duration: 1.8, delay: k * 0.15, ease: "easeOut" }} />
          )),
        )}
      </AnimatePresence>
    </svg>
  );
}

// Opt-in microphone "blow out the candles". Always falls back to the tap button.
function useBlow(onBlow) {
  const [state, setState] = useState("off"); // off | asking | on | denied
  const cb = useRef(onBlow);
  const mounted = useRef(false);
  const stopRef = useRef(() => {});
  useEffect(() => { cb.current = onBlow; });
  useEffect(() => {
    mounted.current = true; // set in the effect body so React StrictMode's double-mount keeps working
    return () => { mounted.current = false; stopRef.current(); };
  }, []);

  const start = async () => {
    if (state === "on" || state === "asking") return;
    if (!navigator.mediaDevices?.getUserMedia) return setState("denied");
    setState("asking");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const AC = window.AudioContext || window.webkitAudioContext;
      const ac = new AC();
      await ac.resume?.();
      let raf = 0;
      let closed = false;
      const stop = () => {
        if (closed) return;
        closed = true;
        cancelAnimationFrame(raf);
        stream.getTracks().forEach((t) => t.stop());
        ac.close?.();
      };
      if (!mounted.current) return stop();
      stopRef.current = stop;
      const an = ac.createAnalyser();
      an.fftSize = 512;
      ac.createMediaStreamSource(stream).connect(an);
      const buf = new Uint8Array(an.fftSize);
      let hot = 0;
      const loop = () => {
        an.getByteTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
        const rms = Math.sqrt(sum / buf.length);
        hot = rms > 0.18 ? hot + 1 : Math.max(0, hot - 1); // ~8 loud frames in a row (~130ms) = a blow
        if (hot >= 8) { stop(); cb.current(); return; }
        raf = requestAnimationFrame(loop);
      };
      setState("on");
      loop();
    } catch {
      if (mounted.current) setState("denied");
    }
  };
  return [state, start, () => stopRef.current()];
}

export function CakeScene({ data, next, occ }) {
  const fx = useFx();
  const [phase, setPhase] = useState("bake"); // bake -> light -> wish -> blown
  const [built, setBuilt] = useState(0);
  const [canBlow, setCanBlow] = useState(false);
  const [smoke, setSmoke] = useState(false);
  const dead = useRef(false);
  const blowing = useRef(false);
  const [mic, startMic, stopMic] = useBlow(() => blow());
  const micOk = typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia;

  useEffect(() => {
    dead.current = false; // StrictMode double-mount: the ref must be reset or every timer below is skipped
    const T = [];
    const at = (ms, fn) => T.push(setTimeout(() => !dead.current && fn(), ms));
    at(350, () => { setBuilt(1); sfx.tap(); });
    at(900, () => { setBuilt(2); sfx.tap(); });
    at(1450, () => { setBuilt(3); sfx.tap(); });
    at(2600, () => {
      setPhase("light");
      sfx.sparkle();
      if (occ.tune) playBirthday(undefined);
    });
    at(4400, () => { setPhase("wish"); setCanBlow(true); });
    return () => { dead.current = true; T.forEach(clearTimeout); stopBirthday(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function blow() {
    if (blowing.current || dead.current) return;
    blowing.current = true;
    stopMic();
    setCanBlow(false);
    setPhase("blown");
    stopBirthday();
    sfx.blow();
    const later = (ms, fn) => setTimeout(() => !dead.current && fn(), ms);
    later(350, () => setSmoke(true));
    later(700, () => { sfx.chime(); fx.burst({ origin: { x: 0.5, y: 0.5 } }); fx.cannons(); });
    later(3200, next);
  }
  const tapBlow = () => { if (canBlow) blow(); };

  const label = { bake: "Baking something sweet…", light: "Make a wish ✨", wish: mic === "on" ? "Now blow! 🌬️" : "Make a wish ✨", blown: "Wish made 💫" }[phase];

  return (
    <motion.div className="scene cake-scene" onClick={tapBlow} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
      <motion.h2 className="display scene-title" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>{occ.centerTitle}</motion.h2>
      <div className="cake-wrap"><Cake age={occ.number ? data.age : null} built={built} lit={phase === "light" || phase === "wish"} smoke={smoke} /></div>
      <div className="cake-foot">
        <AnimatePresence mode="wait">
          <motion.p key={label} className="script big" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>{label}</motion.p>
        </AnimatePresence>
        <AnimatePresence>
          {canBlow && (
            <motion.div key="blow-actions" className="blow-actions" initial={{ opacity: 0, y: 14, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}>
              <button className="btn btn-primary" onClick={(e) => { e.stopPropagation(); blow(); }}>Blow out the candles 💨</button>
              {micOk && mic !== "denied" && mic !== "on" && (
                <button className="btn btn-ghost btn-mic" disabled={mic === "asking"} onClick={(e) => { e.stopPropagation(); startMic(); }}>{mic === "asking" ? "Allow the mic…" : "🎤 Or blow into your phone"}</button>
              )}
              {mic === "denied" && <small className="muted">Mic isn't available here, just tap the button 🙂</small>}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

/* ---------- 4b. Lamps (diya / lantern / star / heart): tap each one to light it ---------- */
function Lamp({ kind, lit, i }) {
  const glow = (
    <motion.circle cx="50" cy="48" r="46" fill={`url(#lampGlow${i})`} initial={false} animate={{ opacity: lit ? 1 : 0 }} transition={{ duration: 0.5 }} />
  );
  const defs = (
    <defs>
      <radialGradient id={`lampGlow${i}`}><stop offset="0" stopColor="#ffd27a" stopOpacity=".8" /><stop offset="1" stopColor="#ffb454" stopOpacity="0" /></radialGradient>
      <linearGradient id={`clay${i}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e07a3a" /><stop offset="1" stopColor="#9a3d14" /></linearGradient>
      <linearGradient id={`paper${i}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe29a" /><stop offset="1" stopColor="#ff8a4c" /></linearGradient>
      <linearGradient id={`fl${i}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff2a8" /><stop offset=".55" stopColor="#ffb02e" /><stop offset="1" stopColor="#ff6a1a" /></linearGradient>
    </defs>
  );
  const Fl = ({ x, y }) => (
    <motion.g initial={false} animate={{ opacity: lit ? 1 : 0, scale: lit ? 1 : 0.4 }} style={{ transformOrigin: `${x}px ${y}px` }} transition={{ type: "spring", damping: 12 }}>
      <path className="flame" d={`M${x} ${y - 26} C ${x + 9} ${y - 14}, ${x + 8} ${y - 4}, ${x} ${y} C ${x - 8} ${y - 4}, ${x - 9} ${y - 14}, ${x} ${y - 26}Z`} fill={`url(#fl${i})`} />
    </motion.g>
  );
  let body;
  if (kind === "diya") {
    body = (
      <>
        {glow}
        <path d="M8 56 Q50 108 92 56 Q50 68 8 56Z" fill={`url(#clay${i})`} />
        <ellipse cx="50" cy="57" rx="42" ry="7" fill="#c25a22" />
        <ellipse cx="50" cy="57" rx="30" ry="4" fill="#5a2208" opacity=".6" />
        <rect x="48.5" y="50" width="3" height="8" rx="1.5" fill="#3b2a2a" />
        <Fl x={50} y={52} />
      </>
    );
  } else if (kind === "lantern") {
    body = (
      <>
        {glow}
        <line x1="50" y1="2" x2="50" y2="22" stroke="#d9b36a" strokeWidth="2" />
        <rect x="34" y="20" width="32" height="7" rx="3" fill="#8a5a14" />
        <path d="M30 28 Q18 52 30 76 L70 76 Q82 52 70 28Z" fill="rgba(255,255,255,.14)" stroke="rgba(255,255,255,.35)" strokeWidth="1.5" />
        <motion.path d="M30 28 Q18 52 30 76 L70 76 Q82 52 70 28Z" fill={`url(#paper${i})`} initial={false} animate={{ opacity: lit ? 0.95 : 0 }} transition={{ duration: 0.5 }} />
        <rect x="34" y="76" width="32" height="7" rx="3" fill="#8a5a14" />
        <line x1="42" y1="28" x2="40" y2="76" stroke="rgba(120,60,0,.25)" /><line x1="58" y1="28" x2="60" y2="76" stroke="rgba(120,60,0,.25)" />
      </>
    );
  } else if (kind === "heart") {
    body = (
      <>
        {glow}
        <path d="M50 86C12 58 6 34 22 22 34 13 46 20 50 31 54 20 66 13 78 22 94 34 88 58 50 86Z" fill="rgba(255,255,255,.14)" stroke="rgba(255,255,255,.4)" strokeWidth="1.5" />
        <motion.path d="M50 86C12 58 6 34 22 22 34 13 46 20 50 31 54 20 66 13 78 22 94 34 88 58 50 86Z" fill="#ff3d7f" initial={false} animate={{ opacity: lit ? 1 : 0 }} transition={{ duration: 0.5 }} />
        <ellipse cx="34" cy="30" rx="8" ry="4.5" fill="#fff" opacity=".5" transform="rotate(-30 34 30)" />
      </>
    );
  } else {
    body = (
      <>
        {glow}
        <path d="M50 10 L61 38 L91 40 L68 59 L76 88 L50 72 L24 88 L32 59 L9 40 L39 38Z" fill="rgba(255,255,255,.14)" stroke="rgba(255,255,255,.4)" strokeWidth="1.5" strokeLinejoin="round" />
        <motion.path d="M50 10 L61 38 L91 40 L68 59 L76 88 L50 72 L24 88 L32 59 L9 40 L39 38Z" fill="#ffd84a" stroke="#ffb02e" strokeWidth="2" strokeLinejoin="round" initial={false} animate={{ opacity: lit ? 1 : 0 }} transition={{ duration: 0.5 }} />
      </>
    );
  }
  return <svg viewBox="0 0 100 110" className="lamp-svg" aria-hidden>{defs}{body}</svg>;
}

export function LampsScene({ next, occ }) {
  const fx = useFx();
  const COUNT = 5;
  const [lit, setLit] = useState([]);
  const all = lit.length === COUNT;

  const light = (i, e) => {
    e.stopPropagation();
    if (lit.includes(i)) return;
    sfx.sparkle();
    const b = e.currentTarget.getBoundingClientRect();
    const s = document.querySelector(".fx-canvas")?.getBoundingClientRect();
    if (s) fx.pop((b.left + b.width / 2 - s.left) / s.width, (b.top + b.height / 2 - s.top) / s.height, "#ffd27a");
    setLit((l) => (l.includes(i) ? l : [...l, i]));
  };

  useEffect(() => {
    if (!all) return;
    sfx.chime();
    fx.burst({ origin: { x: 0.5, y: 0.5 } });
    fx.cannons();
    const t = setTimeout(next, 2800);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [all]);

  return (
    <motion.div className="scene lamps-scene" exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
      <motion.h2 className="display scene-title" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>{occ.centerTitle}</motion.h2>
      <div className="lamps-field">
        {Array.from({ length: COUNT }, (_, i) => (
          <motion.button key={i} className={`lamp ${lit.includes(i) ? "on" : ""}`} onClick={(e) => light(i, e)} aria-label={`Light ${i + 1} of ${COUNT}`} aria-pressed={lit.includes(i)}
            initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.12, type: "spring", damping: 14 }}>
            <motion.span style={{ display: "block" }} animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 3 + i * 0.4, ease: "easeInOut", delay: i * 0.3 }}>
              <Lamp kind={occ.lamp} lit={lit.includes(i)} i={i} />
            </motion.span>
          </motion.button>
        ))}
      </div>
      <p className="script big">{all ? "All lit ✨" : lit.length ? `${lit.length} of ${COUNT} lit…` : "Tap each one to light it"}</p>
    </motion.div>
  );
}

/* ---------- 4c. Scratch card (only shown when the sender wrote a secret) ---------- */
export function ScratchScene({ data, next }) {
  const fx = useFx();
  const cv = useRef(null);
  const cells = useRef(new Set());
  const last = useRef(null);
  const moves = useRef(0);
  const [done, setDone] = useState(false);
  const [rescue, setRescue] = useState(false);
  const COLS = 12, ROWS = 6;

  useEffect(() => {
    const c = cv.current;
    const r = c.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.round(r.width * dpr);
    c.height = Math.round(r.height * dpr);
    const g = c.getContext("2d");
    const grad = g.createLinearGradient(0, 0, c.width, c.height);
    grad.addColorStop(0, "#d9d9e3"); grad.addColorStop(0.5, "#f7f7fb"); grad.addColorStop(1, "#b9bac8");
    g.fillStyle = grad;
    g.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < 90; i++) { // glitter
      g.fillStyle = `rgba(255,255,255,${0.3 + Math.random() * 0.5})`;
      g.fillRect(Math.random() * c.width, Math.random() * c.height, 2 * dpr, 2 * dpr);
    }
    g.fillStyle = "#6b6c80";
    g.font = `800 ${Math.round(22 * dpr)}px "Plus Jakarta Sans Variable", system-ui, sans-serif`;
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("SCRATCH HERE ✨", c.width / 2, c.height / 2);
    const t = setTimeout(() => setRescue(true), 6000);
    return () => clearTimeout(t);
  }, []);

  const reveal = () => {
    if (done) return;
    setDone(true);
    sfx.chime();
    fx.burst({ origin: { x: 0.5, y: 0.45 } });
  };

  const pos = (e) => {
    const c = cv.current;
    const r = c.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (c.width / r.width), y: (e.clientY - r.top) * (c.height / r.height), fx: (e.clientX - r.left) / r.width, fy: (e.clientY - r.top) / r.height };
  };

  const down = (e) => { cv.current.setPointerCapture?.(e.pointerId); last.current = pos(e); scratch(e); };
  const up = () => { last.current = null; };
  const scratch = (e) => {
    if (!last.current || done) return;
    const c = cv.current;
    const p = pos(e);
    const g = c.getContext("2d");
    g.globalCompositeOperation = "destination-out";
    g.lineWidth = (c.width / 320) * 40;
    g.lineCap = "round"; g.lineJoin = "round";
    g.beginPath(); g.moveTo(last.current.x, last.current.y); g.lineTo(p.x, p.y); g.stroke();
    last.current = p;
    // cheap coverage estimate: which grid cells has the brush touched?
    for (let cx = 0; cx < COLS; cx++) for (let cy = 0; cy < ROWS; cy++) {
      const dx = (cx + 0.5) / COLS - p.fx, dy = (cy + 0.5) / ROWS - p.fy;
      if (Math.hypot(dx * 320, dy * 170) < 34) cells.current.add(cx * ROWS + cy);
    }
    if (++moves.current % 4 === 0) sfx.tick();
    if (cells.current.size / (COLS * ROWS) > 0.6) reveal();
  };

  return (
    <motion.div className="scene scratch-scene" exit={{ opacity: 0 }} transition={{ duration: 0.45 }}>
      <motion.h2 className="display scene-title" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>A little gift 🎁</motion.h2>
      <p className="muted">Scratch the card to see what's hiding.</p>
      <motion.div className="scratch-card" initial={{ opacity: 0, scale: 0.9, rotate: -2 }} animate={{ opacity: 1, scale: 1, rotate: -1.5 }} transition={{ type: "spring", damping: 14 }}>
        <div className="scratch-prize"><span aria-hidden>💌</span><b className="display">{data.secret}</b></div>
        <canvas ref={cv} className={`scratch-cv ${done ? "gone" : ""}`} onPointerDown={down} onPointerMove={scratch} onPointerUp={up} onPointerCancel={up} aria-label="Scratch card" />
      </motion.div>
      <div className="scratch-foot">
        <AnimatePresence>
          {done ? (
            <motion.button key="go" className="btn btn-primary" onClick={() => { sfx.tap(); next(); }} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>Open your letter 💌</motion.button>
          ) : rescue ? (
            <motion.button key="rescue" className="btn btn-ghost" onClick={reveal} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Reveal it for me</motion.button>
          ) : null}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

/* ---------- 5. Balloons ---------- */
const BALLOONS = [
  { x: 6, y: 6, c: ["#ffc2d6", "#ff6b9a", "#d6336c"], d: 0 },
  { x: 54, y: 0, c: ["#a8f0e2", "#2fcfb5", "#139a86"], d: 0.6 },
  { x: 30, y: 40, c: ["#d9c8ff", "#9b7bf5", "#6a45d8"], d: 1.1 },
  { x: 62, y: 44, c: ["#ffd0a8", "#ff8a4c", "#d9531a"], d: 0.3 },
];

const Balloon = ({ i, c, onPop }) => (
  <svg viewBox="0 0 80 132" className="balloon-svg" aria-hidden>
    <defs>
      <radialGradient id={`b${i}`} cx="35%" cy="28%" r="80%"><stop offset="0" stopColor={c[0]} /><stop offset=".55" stopColor={c[1]} /><stop offset="1" stopColor={c[2]} /></radialGradient>
    </defs>
    <path d="M40 94 l-7 10 h14z" fill={c[2]} />
    <path d="M40 104 C 33 113, 47 121, 40 131" stroke="rgba(255,255,255,.55)" strokeWidth="1.4" fill="none" />
    <path d="M40 3 C 13 3, 2 30, 7 53 C 12 77, 30 93, 40 95 C 50 93, 68 77, 73 53 C 78 30, 67 3, 40 3Z" fill={`url(#b${i})`} />
    <ellipse cx="26" cy="26" rx="8" ry="14" fill="#fff" opacity=".42" transform="rotate(24 26 26)" />
  </svg>
);

export function BalloonsScene({ data, next, occ }) {
  const fx = useFx();
  const reasons = data.reasons;
  const [popped, setPopped] = useState([]);
  const seen = useRef(new Set());
  const all = popped.length === reasons.length;

  useEffect(() => { sfx.whoosh(); }, []);

  const pop = (i, e) => {
    if (seen.current.has(i)) return;
    seen.current.add(i);
    const b = e.currentTarget.getBoundingClientRect();
    const s = document.querySelector(".fx-canvas").getBoundingClientRect();
    sfx.pop();
    fx.pop((b.left + b.width / 2 - s.left) / s.width, (b.top + b.height / 2 - s.top) / s.height, BALLOONS[i].c[1]);
    setTimeout(() => sfx.sparkle(), 120);
    setPopped((p) => (p.includes(i) ? p : [...p, i]));
  };

  return (
    <motion.div className="scene balloons-scene" exit={{ opacity: 0 }} transition={{ duration: 0.45 }}>
      <div className="bal-head">
        <h2 className="display scene-title">Pop the balloons <span aria-hidden>🎈</span></h2>
        <p className="muted">{reasons.length} balloon{reasons.length > 1 ? "s" : ""}. {occ.balloonSub}</p>
      </div>

      <div className={`bal-field ${all ? "done" : ""}`}>
        <AnimatePresence>
          {reasons.map((_, i) =>
            popped.includes(i) ? null : (
              <motion.button key={i} className="balloon" style={{ left: `${BALLOONS[i].x}%`, top: `${BALLOONS[i].y}%` }} onClick={(e) => pop(i, e)} aria-label={`Pop balloon ${i + 1}`}
                initial={{ y: 400, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ scale: 1.6, opacity: 0 }} transition={{ type: "spring", damping: 14, stiffness: 70, delay: BALLOONS[i].d * 0.5, exit: { duration: 0.14 } }}>
                <motion.span animate={{ y: [0, -12, 0], rotate: [-3, 3, -3] }} transition={{ repeat: Infinity, duration: 3.4 + i * 0.5, ease: "easeInOut", delay: BALLOONS[i].d }} style={{ display: "block" }}>
                  <Balloon i={i} c={BALLOONS[i].c} />
                </motion.span>
              </motion.button>
            ),
          )}
        </AnimatePresence>
      </div>

      <div className="reasons">
        <AnimatePresence>
          {popped.map((i, n) => (
            <motion.div layout key={i} className="reason" style={{ "--rc": BALLOONS[i].c[1] }} initial={{ opacity: 0, y: 30, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", damping: 18, stiffness: 220 }}>
              <span className="caps tag">{occ.reasonTag}{n + 1} 💖</span>
              <p>{reasons[i]}</p>
              <motion.span className="spark" animate={{ rotate: [0, 20, 0], scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 2 }}>✨</motion.span>
            </motion.div>
          ))}
        </AnimatePresence>
        <AnimatePresence>
          {all && (
            <motion.button className="btn btn-primary" onClick={() => { sfx.tap(); next(); }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
              Open your letter 💌
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
