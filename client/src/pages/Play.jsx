import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import Experience from "../experience/Experience.jsx";
import { draft } from "../lib/draft.js";
import { getSurprise, publishSurprise } from "../lib/api.js";
import { getOccasion } from "../lib/config.js";

/* Sender previews before publishing */
export function Preview() {
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const hasDraft = draft.data.receiverName && draft.data.senderName;

  const surprise = useMemo(
    () => ({ ...draft.data, age: draft.data.showNumber ? draft.data.age : null, photos: draft.photos.map((p) => p.url) }),
    [],
  );

  if (!hasDraft) return <Navigate to="/create" replace />;

  const publish = async () => {
    setBusy(true);
    setError("");
    try {
      const d = draft.data;
      const { id, manageToken } = await publishSurprise(d, draft.photos.map((p) => p.blob));
      try { localStorage.setItem(`wishly:manage:${id}`, manageToken); } catch { /* private mode */ }
      const state = { name: d.receiverName, sender: d.senderName, phone: d.receiverPhone, occasion: d.occasion, unlockAt: d.unlockAt ? new Date(d.unlockAt).toISOString() : null, token: manageToken };
      nav(`/share/${id}`, { replace: true, state });
      draft.reset(); // fresh form for "Make another one"
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  return <Experience surprise={surprise} mode="preview" onExit={() => nav("/create")} onPublish={publish} publishing={busy} error={error} />;
}

const pad = (n) => String(n).padStart(2, "0");

/* Shown instead of the surprise while it is still locked (server sends no content until then) */
function Locked({ s, onOpen }) {
  const occ = getOccasion(s.occasion);
  const target = new Date(s.unlockAt).getTime();
  const [left, setLeft] = useState(() => target - Date.now());
  const lastTry = useRef(0);

  useEffect(() => {
    const tick = () => {
      const l = target - Date.now();
      setLeft(l);
      if (l <= 0 && Date.now() - lastTry.current > 3000) { lastTry.current = Date.now(); onOpen(); }
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [target, onOpen]);

  const sec = Math.max(0, Math.floor(left / 1000));
  const d = Math.floor(sec / 86400), h = Math.floor((sec % 86400) / 3600), m = Math.floor((sec % 3600) / 60), x = sec % 60;
  const cells = [d > 0 && [d, "days"], [pad(h), "hours"], [pad(m), "mins"], [pad(x), "secs"]].filter(Boolean);

  return (
    <div className="site center-page" data-theme={s.theme}>
      <div className="stage-bg fixed" />
      <motion.div className="card narrow" initial={{ opacity: 0, y: 30, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", damping: 20 }}>
        <motion.div className="big-emoji" animate={{ rotate: [-6, 6, -6], y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}>🎁</motion.div>
        <p className="eyebrow">{s.senderName} made something</p>
        <h1 className="display h2">for <em className="shimmer">{s.receiverName}</em></h1>
        <p className="muted">{left > 0 ? "It's locked for now. Come back when the timer hits zero." : "Opening…"}</p>
        <div className="countdown" role="timer" aria-live="off">
          {cells.map(([v, label]) => <div key={label}><b className="display">{v}</b><small>{label}</small></div>)}
        </div>
        <p className="muted small">Opens {new Date(s.unlockAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })} {occ.emoji}</p>
      </motion.div>
    </div>
  );
}

/* Receiver opens the private link */
export function Play() {
  const { id } = useParams();
  const [s, setS] = useState(null);
  const [err, setErr] = useState("");

  const load = useCallback(() => getSurprise(id).then(setS).catch((e) => setErr(e.message)), [id]);
  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (s) document.title = `A surprise for ${s.receiverName} 🎁`;
  }, [s]);

  if (err) return <Missing message={err} />;
  if (!s) return <div className="boot" data-theme="midnight"><div className="stage-bg fixed" /><span className="spinner" aria-label="Loading" /></div>;
  if (s.locked) return <Locked s={s} onOpen={load} />;
  return <Experience surprise={s} mode="view" />;
}

export function Missing({ message = "That page doesn't exist." }) {
  return (
    <div className="site center-page" data-theme="midnight">
      <div className="stage-bg fixed" />
      <div className="card narrow">
        <div className="big-emoji">🎈</div>
        <h1 className="display h2">Oops</h1>
        <p className="muted">{message}</p>
        <Link to="/create" className="btn btn-primary">Create a surprise</Link>
      </div>
    </div>
  );
}
