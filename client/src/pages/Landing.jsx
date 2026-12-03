import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { BRAND, OCCASIONS } from "../lib/config.js";

const steps = [
  { n: "1", t: "Pick the occasion", d: "Birthday, anniversary, Diwali, Eid, congrats or just because. Add their name, your name, and optionally a letter, reasons, photos and a scratch-card gift." },
  { n: "2", t: "Preview it", d: "Watch the full surprise yourself first, so you know it's perfect before it goes out." },
  { n: "3", t: "Send the link", d: "Share a private link on WhatsApp, Instagram or anywhere. No app or sign-up needed to open it." },
];

const scenes = ["Tap-to-open gift", "Pull & release heart", "Blow out the candles (mic or tap)", "Light the diyas & lanterns", "Pop-the-balloon reasons", "Scratch-card gift", "Typed love letter", "Photo polaroids", "Timed unlock countdown", "Confetti finale"];

// demo names so the landing page isn't about any one person
const DEMO = [
  { name: "Riya", n: 21, label: "turning" },
  { name: "Arjun", n: 30, label: "turning" },
  { name: "Sana", n: 25, label: "turning" },
  { name: "Maa", n: 50, label: "turning" },
];

const fade = (d = 0) => ({ initial: { opacity: 0, y: 22 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.6, delay: d } });

export default function Landing() {
  const [k, setK] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setK((v) => (v + 1) % DEMO.length), 2600);
    return () => clearInterval(id);
  }, []);
  const demo = DEMO[k];
  return (
    <div className="site" data-theme="midnight">
      <div className="stage-bg fixed" />
      <header className="nav">
        <Link to="/" className="brand"><span className="brand-mark">♥</span> {BRAND}</Link>
        <Link to="/create" className="btn btn-small">Create</Link>
      </header>

      <main>
        <section className="hero">
          <motion.p className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>Interactive surprises · free</motion.p>
          <motion.h1 className="display hero-title" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.7 }}>
            Turn a few kind words into a moment <em>they'll never forget.</em>
          </motion.h1>
          <motion.p className="lede" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }}>
            Pick an occasion, add a name and a few kind words. {BRAND} turns it into a cinematic, interactive surprise they open from a single private link.
          </motion.p>
          <motion.div className="hero-cta" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
            <Link to="/create" className="btn btn-primary">Create a surprise 🎁</Link>
            <span className="muted small">Takes under a minute · No sign-up</span>
          </motion.div>

          <motion.div className="phone" initial={{ opacity: 0, y: 50, rotate: 4 }} animate={{ opacity: 1, y: 0, rotate: -3 }} transition={{ delay: 0.5, duration: 0.9, type: "spring", damping: 18 }}>
            <div className="phone-screen">
              <p className="script">make a wish…</p>
              <div className="mini-title display">Happy<br />Birthday</div>
              <div className="mini-name display">
                <AnimatePresence mode="wait">
                  <motion.em key={demo.name} className="shimmer" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>{demo.name}</motion.em>
                </AnimatePresence>
              </div>
              <div className="mini-age">{demo.label} <b className="display">{demo.n}</b></div>
              <div className="mini-balloons">
                {["#ff6b9a", "#2fcfb5", "#9b7bf5", "#ff8a4c"].map((c, i) => <motion.i key={c} style={{ background: c }} animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 3 + i * 0.4, delay: i * 0.3, ease: "easeInOut" }} />)}
              </div>
            </div>
          </motion.div>
        </section>

        <section className="section">
          <motion.h2 className="display h2" {...fade()}>How it works</motion.h2>
          <div className="steps">
            {steps.map((s, i) => (
              <motion.div className="step" key={s.n} {...fade(i * 0.1)}>
                <span className="step-n display">{s.n}</span>
                <h3>{s.t}</h3>
                <p className="muted">{s.d}</p>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="section">
          <motion.h2 className="display h2" {...fade()}>A little film, not a card</motion.h2>
          <motion.p className="lede center" {...fade(0.1)}>Every surprise plays out as a short interactive story, built for phones.</motion.p>
          <div className="chips occ-demo">
            {OCCASIONS.map((o) => <span key={o.id} className="chip">{o.emoji} {o.label}</span>)}
          </div>
          <div className="chips">
            {scenes.map((s, i) => <motion.span key={s} className="chip" {...fade(i * 0.05)}>{s}</motion.span>)}
          </div>
          <motion.div className="cta-block" {...fade(0.1)}>
            <Link to="/create" className="btn btn-primary">Make yours now ✨</Link>
          </motion.div>
        </section>
      </main>

      <footer className="foot">
        <span>{BRAND} · made with ♥</span>
        <span className="muted small">Surprises are private links — only people you share them with can open them.</span>
      </footer>
    </div>
  );
}
