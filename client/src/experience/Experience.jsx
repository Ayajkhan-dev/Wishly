import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FxProvider } from "../lib/fx.jsx";
import * as audio from "../lib/audio.js";
import { DEFAULT_REASONS, getDefaultMessage, getOccasion } from "../lib/config.js";
import { Gate, Loading, HeartPull } from "./scenes/intro.jsx";
import { Reveal, CakeScene, LampsScene, ScratchScene, BalloonsScene } from "./scenes/celebrate.jsx";
import { LetterScene, PhotosScene, Finale } from "./scenes/closing.jsx";

const Stars = () => {
  const stars = useMemo(() => Array.from({ length: 46 }, (_, i) => ({ i, x: Math.random() * 100, y: Math.random() * 100, s: 1 + Math.random() * 2.2, d: Math.random() * 5, t: 2 + Math.random() * 4 })), []);
  return (
    <div className="stars" aria-hidden>
      {stars.map((s) => <i key={s.i} style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animationDelay: `${s.d}s`, animationDuration: `${s.t}s` }} />)}
      <span className="orb o1" /><span className="orb o2" />
    </div>
  );
};

// mode: "view" (receiver) | "preview" (sender, before publishing)
export default function Experience({ surprise, mode = "view", onExit, onPublish, publishing, error }) {
  const occ = getOccasion(surprise.occasion);
  const data = useMemo(() => {
    const reasons = (surprise.reasons || []).filter(Boolean);
    return {
      ...surprise,
      age: surprise.age ? Number(surprise.age) : null,
      secret: (surprise.secret || "").trim(),
      message: (surprise.message || "").trim() || getDefaultMessage(occ.id),
      reasons: (reasons.length ? reasons : DEFAULT_REASONS).slice(0, 4),
      photos: surprise.photos || [],
    };
  }, [surprise, occ.id]);

  const [idx, setIdx] = useState(0);
  const [muted, setMuted] = useState(audio.isMuted());
  const [run, setRun] = useState(0);

  const scenes = useMemo(() => {
    const s = ["gate", "loading", "heart", "reveal", occ.centerpiece === "cake" ? "cake" : "lamps", "balloons"];
    if (data.secret) s.push("scratch");
    s.push("letter");
    if (data.photos.length) s.push("photos");
    s.push("finale");
    return s;
  }, [data.photos.length, data.secret, occ.centerpiece]);

  const next = () => setIdx((i) => Math.min(i + 1, scenes.length - 1));
  const current = scenes[idx];

  useEffect(() => () => { audio.stopAmbient(); audio.stopBirthday(); }, []);
  useEffect(() => { if (current === "finale") audio.stopAmbient(); }, [current]);

  const replay = () => { setIdx(1); setRun((r) => r + 1); audio.startAmbient(); };
  const toggleMute = () => { const m = !muted; audio.setMuted(m); setMuted(m); };

  const props = { data, next, occ };
  return (
    <div className="stage-shell">
      <div className="stage" data-theme={data.theme}>
        <div className="stage-bg" />
        <Stars />
        <FxProvider>
          {current !== "gate" && (
            <div className="chrome">
              <div className="story-bar">{scenes.slice(1).map((_, i) => <i key={i} className={i < idx ? "on" : i === idx - 1 ? "on" : ""} style={{ opacity: i < idx ? 1 : 0.28 }} />)}</div>
              <div className="chrome-row">
                {mode === "preview" ? <button className="pill" onClick={onExit}>← Back</button> : <span />}
                {mode === "preview" && <span className="pill gold">👁 Preview mode</span>}
                <button className="pill round" onClick={toggleMute} aria-label={muted ? "Unmute" : "Mute"}>{muted ? "🔇" : "🔊"}</button>
              </div>
            </div>
          )}
          <AnimatePresence mode="wait">
            {current === "gate" && <Gate key={`g${run}`} {...props} />}
            {current === "loading" && <Loading key={`l${run}`} {...props} />}
            {current === "heart" && <HeartPull key={`h${run}`} {...props} />}
            {current === "reveal" && <Reveal key={`r${run}`} {...props} />}
            {current === "cake" && <CakeScene key={`c${run}`} {...props} />}
            {current === "lamps" && <LampsScene key={`m${run}`} {...props} />}
            {current === "scratch" && <ScratchScene key={`x${run}`} {...props} />}
            {current === "balloons" && <BalloonsScene key={`b${run}`} {...props} />}
            {current === "letter" && <LetterScene key={`t${run}`} {...props} />}
            {current === "photos" && <PhotosScene key={`p${run}`} {...props} />}
            {current === "finale" && <Finale key={`f${run}`} data={data} occ={occ} mode={mode} replay={replay} onEdit={onExit} onPublish={onPublish} publishing={publishing} error={error} />}
          </AnimatePresence>
        </FxProvider>
      </div>
    </div>
  );
}
