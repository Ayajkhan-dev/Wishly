import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { BRAND, getOccasion } from "../lib/config.js";
import { getSurprise } from "../lib/api.js";

// Digits only. A bare 10-digit number is assumed to be Indian (+91); otherwise it must include the country code.
const waNumber = (raw) => {
  const d = String(raw || "").replace(/\D/g, "");
  if (d.length === 10) return `91${d}`;
  return d.length >= 11 ? d : "";
};

export default function Share() {
  const { id } = useParams();
  const { state } = useLocation();
  const [info, setInfo] = useState(state || null); // opened in a new tab? fall back to the server
  const [copied, setCopied] = useState("");
  const [qr, setQr] = useState("");
  const url = `${window.location.origin}/s/${id}`;
  const token = state?.token || (() => { try { return localStorage.getItem(`wishly:manage:${id}`) || ""; } catch { return ""; } })();
  const manageUrl = token ? `${window.location.origin}/manage/${id}?t=${token}` : "";

  useEffect(() => {
    document.title = `Your link is ready — ${BRAND}`;
    confetti({ particleCount: 120, spread: 90, origin: { y: 0.4 }, disableForReducedMotion: true });
  }, []);

  useEffect(() => {
    if (info) return;
    getSurprise(id).then((s) => setInfo({ name: s.receiverName, sender: s.senderName, occasion: s.occasion, unlockAt: s.unlockAt || null })).catch(() => setInfo({}));
  }, [id, info]);

  useEffect(() => {
    let alive = true;
    import("qrcode").then((Q) => Q.toDataURL(url, { margin: 1, width: 240 })).then((d) => alive && setQr(d)).catch(() => {});
    return () => { alive = false; };
  }, [url]);

  const occ = getOccasion(info?.occasion);
  const name = info?.name || "them";
  const when = info?.unlockAt ? new Date(info.unlockAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "";
  const text = `I made you something special ${occ.emoji}✨ ${when ? `It opens on ${when}. ` : "Open it when you're ready: "}${url}`;
  const phone = waNumber(info?.phone);

  const copy = async (value, key) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const t = document.createElement("textarea");
      t.value = value;
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    setCopied(key);
    setTimeout(() => setCopied(""), 2000);
  };

  const nativeShare = () => navigator.share?.({ title: "A surprise for you", text, url }).catch(() => {});

  return (
    <div className="site center-page" data-theme="midnight">
      <div className="stage-bg fixed" />
      <motion.div className="card narrow" initial={{ opacity: 0, y: 30, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", damping: 20 }}>
        <div className="big-emoji">🎁</div>
        <h1 className="display h2">Your surprise for {name} is ready</h1>
        <p className="muted">Send this private link. Anyone with it can open the surprise, no app or sign-up needed.{when && <> It stays locked until <b>{when}</b>.</>}</p>

        <div className="linkbox">
          <input readOnly value={url} onFocus={(e) => e.target.select()} aria-label="Surprise link" />
          <button className="btn btn-small" onClick={() => copy(url, "link")}>{copied === "link" ? "Copied ✓" : "Copy"}</button>
        </div>

        <div className="share-actions">
          <a className="btn btn-primary" href={`https://wa.me/${phone}?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer">{phone ? "Send on WhatsApp to them" : "Send on WhatsApp"}</a>
          {typeof navigator !== "undefined" && navigator.share && <button className="btn btn-ghost" onClick={nativeShare}>More options…</button>}
          <Link className="btn btn-ghost" to={`/s/${id}`}>Open it myself</Link>
        </div>

        {qr && (
          <div className="qr-box">
            <img src={qr} width="150" height="150" alt="QR code for the surprise link" />
            <small className="muted">Scan to open, handy for a card or a screen.</small>
          </div>
        )}

        {manageUrl && (
          <div className="manage-box">
            <p className="small"><b>Your private manage link</b><br /><span className="muted">See how many times it was opened or delete it. Save it, it is only shown to you.</span></p>
            <div className="linkbox">
              <input readOnly value={manageUrl} onFocus={(e) => e.target.select()} aria-label="Manage link" />
              <button className="btn btn-small" onClick={() => copy(manageUrl, "manage")}>{copied === "manage" ? "Copied ✓" : "Copy"}</button>
            </div>
          </div>
        )}
        <Link to="/create" className="muted small underline">Make another one</Link>
      </motion.div>
    </div>
  );
}
