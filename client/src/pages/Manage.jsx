import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { BRAND, getOccasion } from "../lib/config.js";
import { deleteSurprise, getManage } from "../lib/api.js";

export default function Manage() {
  const { id } = useParams();
  const [sp] = useSearchParams();
  const token = sp.get("t") || "";
  const [s, setS] = useState(null);
  const [err, setErr] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [gone, setGone] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => { document.title = `Manage — ${BRAND}`; }, []);
  useEffect(() => {
    getManage(id, token).then(setS).catch(() => setErr("This manage link isn't valid, or the surprise was already deleted."));
  }, [id, token]);

  const remove = async () => {
    setBusy(true);
    try { await deleteSurprise(id, token); setGone(true); try { localStorage.removeItem(`wishly:manage:${id}`); } catch { /* ignore */ } }
    catch { setErr("Couldn't delete it. Try again."); }
    setBusy(false);
  };

  const fmt = (d) => new Date(d).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
  return (
    <div className="site center-page" data-theme="midnight">
      <div className="stage-bg fixed" />
      <div className="card narrow">
        {gone ? (
          <>
            <div className="big-emoji">🗑️</div>
            <h1 className="display h2">Deleted</h1>
            <p className="muted">The link no longer works and the photos were removed.</p>
            <Link to="/create" className="btn btn-primary">Create a new surprise</Link>
          </>
        ) : err && !s ? (
          <>
            <div className="big-emoji">🎈</div>
            <p className="muted">{err}</p>
          </>
        ) : !s ? (
          <span className="spinner" aria-label="Loading" />
        ) : (
          <>
            <div className="big-emoji">{getOccasion(s.occasion).emoji}</div>
            <h1 className="display h2">Surprise for {s.receiverName}</h1>
            <div className="stat"><b className="display">{s.views}</b><small>{s.views === 1 ? "time opened" : "times opened"}</small></div>
            <p className="muted small">Created {fmt(s.createdAt)}{s.unlockAt && <><br />Unlocks {fmt(s.unlockAt)}</>}</p>
            <div className="share-actions">
              <Link className="btn btn-ghost" to={`/s/${s.id}`}>Open it</Link>
              {!confirm ? (
                <button className="btn btn-ghost" onClick={() => setConfirm(true)}>Delete this surprise</button>
              ) : (
                <button className="btn btn-primary" onClick={remove} disabled={busy}>{busy ? "Deleting…" : "Yes, delete it for good"}</button>
              )}
            </div>
            {err && <p className="error">{err}</p>}
          </>
        )}
      </div>
    </div>
  );
}
