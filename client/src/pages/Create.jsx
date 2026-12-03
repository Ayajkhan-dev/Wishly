import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { BRAND, OCCASIONS, THEMES, getOccasion, getTemplates } from "../lib/config.js";
import { compressImage, draft } from "../lib/draft.js";

const MAX_MSG = 600;
const MAX_PHOTOS = 6;

// value for <input type="datetime-local"> (local time, no seconds)
const localInput = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

export default function Create() {
  const nav = useNavigate();
  const [f, setF] = useState(() => ({ ...draft.data, reasons: [...draft.data.reasons] }));
  const [photos, setPhotos] = useState(draft.photos);
  const [lock, setLock] = useState(!!draft.data.unlockAt);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);
  const occ = getOccasion(f.occasion);

  useEffect(() => { document.title = `Create a surprise — ${BRAND}`; }, []);
  // keep the draft (text fields) saved, so a refresh doesn't lose it
  useEffect(() => { draft.data = f; draft.save(); }, [f]);

  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const setReason = (i, v) => setF((p) => ({ ...p, reasons: p.reasons.map((r, j) => (j === i ? v : r)) }));
  const stepAge = (d) => set("age", Math.max(1, Math.min(120, (Number(f.age) || 0) + d)));
  const pickOccasion = (o) => setF((p) => ({ ...p, occasion: o.id, showNumber: !!o.number, age: o.number ? o.number.def : p.age }));

  const addPhotos = async (e) => {
    const files = [...e.target.files].slice(0, MAX_PHOTOS - photos.length);
    e.target.value = "";
    if (!files.length) return;
    setBusy(true);
    setErrors((x) => ({ ...x, photos: "" }));
    try {
      const added = [];
      for (const file of files) {
        const blob = await compressImage(file);
        added.push({ blob, url: URL.createObjectURL(blob) });
      }
      const all = [...photos, ...added].slice(0, MAX_PHOTOS);
      setPhotos(all);
      draft.photos = all;
    } catch {
      setErrors((x) => ({ ...x, photos: "Couldn't read that image. Try a JPG or PNG." }));
    }
    setBusy(false);
  };

  const removePhoto = (i) => {
    const all = photos.filter((_, j) => j !== i);
    setPhotos(all);
    draft.photos = all;
  };

  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (!f.receiverName.trim()) er.receiverName = "Who is this for?";
    if (!f.senderName.trim()) er.senderName = "Add your name so they know who it's from.";
    const age = Number(f.age);
    if (occ.number && f.showNumber && (!Number.isInteger(age) || age < 1 || age > 120)) er.age = "Enter a number between 1 and 120.";
    if (lock) {
      const t = new Date(f.unlockAt).getTime();
      if (!f.unlockAt || Number.isNaN(t) || t < Date.now() + 60000) er.unlockAt = "Pick a time in the future.";
    }
    setErrors(er);
    if (Object.keys(er).length) {
      setTimeout(() => document.querySelector(".field.bad")?.scrollIntoView({ behavior: "smooth", block: "center" }), 0);
      return;
    }
    draft.data = {
      ...f,
      receiverName: f.receiverName.trim(),
      senderName: f.senderName.trim(),
      showNumber: !!occ.number && f.showNumber,
      age: occ.number && f.showNumber ? age : f.age,
      unlockAt: lock ? f.unlockAt : "",
    };
    draft.save();
    nav("/preview");
  };

  const remaining = MAX_MSG - f.message.length;
  const templates = getTemplates(occ.id);

  return (
    <div className="site form-page" data-theme={f.theme}>
      <div className="stage-bg fixed" />
      <header className="nav">
        <Link to="/" className="brand"><span className="brand-mark">♥</span> {BRAND}</Link>
      </header>

      <motion.form className="form" onSubmit={submit} noValidate initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="display h1">Let's make someone's day</h1>
        <p className="lede">Only the names are required. Everything else is optional.</p>

        <section className="card">
          <h2 className="card-title"><span>1</span> What's the occasion?</h2>
          <div className="occ-row" role="radiogroup" aria-label="Occasion">
            {OCCASIONS.map((o) => (
              <button type="button" key={o.id} role="radio" aria-checked={f.occasion === o.id} className={`chip btn-chip occ ${f.occasion === o.id ? "on" : ""}`} onClick={() => pickOccasion(o)}>
                <span aria-hidden>{o.emoji}</span> {o.label}
              </button>
            ))}
          </div>
        </section>

        <section className="card">
          <h2 className="card-title"><span>2</span> Who's it for?</h2>
          <label className={`field ${errors.receiverName ? "bad" : ""}`}>
            <span>Their name</span>
            <input value={f.receiverName} onChange={(e) => set("receiverName", e.target.value)} maxLength={30} placeholder="Their name" autoComplete="off" enterKeyHint="next" />
            {errors.receiverName && <em>{errors.receiverName}</em>}
          </label>

          {occ.number && (
            <div className={`field ${errors.age ? "bad" : ""}`}>
              <span>{occ.number.label}</span>
              <label className="switch">
                <input type="checkbox" checked={f.showNumber} onChange={(e) => set("showNumber", e.target.checked)} />
                <i aria-hidden /> Show this number in the surprise
              </label>
              {f.showNumber && (
                <div className="stepper">
                  <button type="button" onClick={() => stepAge(-1)} aria-label="Decrease">−</button>
                  <input inputMode="numeric" value={f.age} onChange={(e) => set("age", e.target.value.replace(/\D/g, "").slice(0, 3))} aria-label={occ.number.label} />
                  <button type="button" onClick={() => stepAge(1)} aria-label="Increase">+</button>
                </div>
              )}
              {errors.age && <em>{errors.age}</em>}
            </div>
          )}

          <label className={`field ${errors.senderName ? "bad" : ""}`}>
            <span>From (your name)</span>
            <input value={f.senderName} onChange={(e) => set("senderName", e.target.value)} maxLength={30} placeholder="Your name" autoComplete="off" enterKeyHint="next" />
            {errors.senderName && <em>{errors.senderName}</em>}
          </label>
          <label className="field">
            <span>Their WhatsApp number <small className="opt">optional</small></span>
            <input type="tel" inputMode="tel" value={f.receiverPhone} onChange={(e) => set("receiverPhone", e.target.value.replace(/[^\d+\s-]/g, "").slice(0, 18))} placeholder="e.g. 919876543210" autoComplete="off" />
            <small className="muted">Only used to open their chat when you share. It is not saved on our server.</small>
          </label>
        </section>

        <section className="card">
          <h2 className="card-title"><span>3</span> Your letter <small>optional</small></h2>
          <div className="tpl-row">
            {templates.map((t) => <button type="button" key={t.id} className="chip btn-chip" onClick={() => set("message", t.text)}>{t.label}</button>)}
          </div>
          <label className="field">
            <textarea rows={6} value={f.message} maxLength={MAX_MSG} onChange={(e) => set("message", e.target.value)} placeholder="Write from the heart, or tap a style above. Leave empty and we'll add a lovely default." />
            <small className={`count ${remaining < 40 ? "warn" : ""}`}>{remaining} left</small>
          </label>
        </section>

        <section className="card">
          <h2 className="card-title"><span>4</span> {occ.reasonsLabel} <small>optional</small></h2>
          <p className="muted small">Each one hides inside a balloon they get to pop.</p>
          {f.reasons.map((r, i) => (
            <label className="field" key={i}>
              <input value={r} maxLength={120} onChange={(e) => setReason(i, e.target.value)} placeholder={["You always make me laugh", "You're the kindest person I know", "You never give up", "You make every day better"][i]} />
            </label>
          ))}
        </section>

        <section className="card">
          <h2 className="card-title"><span>5</span> Scratch-card gift <small>optional</small></h2>
          <p className="muted small">A hidden line they scratch off, like a coupon or a promise. Leave empty to skip this step.</p>
          <label className="field">
            <input value={f.secret} maxLength={100} onChange={(e) => set("secret", e.target.value)} placeholder="e.g. Dinner is on me this weekend 🍕" />
          </label>
        </section>

        <section className="card">
          <h2 className="card-title"><span>6</span> Photos <small>optional · up to {MAX_PHOTOS}</small></h2>
          <div className="photo-grid">
            <AnimatePresence>
              {photos.map((p, i) => (
                <motion.div key={p.url} className="thumb" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}>
                  <img src={p.url} alt={`Photo ${i + 1}`} />
                  <button type="button" onClick={() => removePhoto(i)} aria-label="Remove photo">×</button>
                </motion.div>
              ))}
            </AnimatePresence>
            {photos.length < MAX_PHOTOS && (
              <button type="button" className="thumb add" onClick={() => fileRef.current?.click()} disabled={busy}>{busy ? "…" : "+"}<small>Add photo</small></button>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={addPhotos} />
          {errors.photos && <em className="err">{errors.photos}</em>}
        </section>

        <section className="card">
          <h2 className="card-title"><span>7</span> Mood</h2>
          <div className="themes">
            {THEMES.map((t) => (
              <button type="button" key={t.id} className={`theme ${f.theme === t.id ? "on" : ""}`} onClick={() => set("theme", t.id)} aria-pressed={f.theme === t.id}>
                <i style={{ background: `linear-gradient(135deg, ${t.swatch[0]}, ${t.swatch[1]} 70%, ${t.swatch[2]})` }} />
                {t.label}
              </button>
            ))}
          </div>
        </section>

        <section className="card">
          <h2 className="card-title"><span>8</span> Timing <small>optional</small></h2>
          <label className="switch">
            <input type="checkbox" checked={lock} onChange={(e) => { setLock(e.target.checked); if (e.target.checked && !f.unlockAt) set("unlockAt", localInput(new Date(Date.now() + 3600000))); }} />
            <i aria-hidden /> Keep it locked until a date and time
          </label>
          {lock && (
            <div className={`field ${errors.unlockAt ? "bad" : ""}`}>
              <input type="datetime-local" value={f.unlockAt} min={localInput(new Date())} onChange={(e) => set("unlockAt", e.target.value)} aria-label="Unlock at" />
              {errors.unlockAt ? <em>{errors.unlockAt}</em> : <small className="muted">Before this time they only see a countdown. Perfect for a midnight surprise.</small>}
            </div>
          )}
        </section>

        <div className="submit-bar">
          <button className="btn btn-primary wide" type="submit">Preview the surprise 👀</button>
        </div>
      </motion.form>
    </div>
  );
}
