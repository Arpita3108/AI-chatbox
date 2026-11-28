import { useEffect, useState } from "react";
import { Moon, Sun, Trash2, X } from "lucide-react";

export default function SettingsModal({ theme, onToggleTheme, onClearAll, onClose }) {
  const [status, setStatus] = useState({ state: "checking" });

  useEffect(() => {
    let alive = true;
    fetch("/api/health")
      .then((r) => r.json())
      .then((d) => alive && setStatus({ state: "ok", ...d }))
      .catch(() => alive && setStatus({ state: "down" }));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="Settings" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>Settings</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close settings">
            <X size={18} />
          </button>
        </div>

        <div className="setting-row">
          <div>
            <strong>Appearance</strong>
            <p>Currently using {theme} mode.</p>
          </div>
          <button className="btn btn-ghost" onClick={onToggleTheme}>
            {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
            {theme === "dark" ? "Light" : "Dark"}
          </button>
        </div>

        <div className="setting-row">
          <div>
            <strong>Server status</strong>
            <p>
              {status.state === "checking" && "Checking…"}
              {status.state === "down" && "Backend is not reachable."}
              {status.state === "ok" &&
                (status.keyConfigured ? `Connected · model ${status.model}` : "Backend running, but GEMINI_API_KEY is missing.")}
            </p>
          </div>
          <span className={`dot ${status.state === "ok" && status.keyConfigured ? "good" : status.state === "checking" ? "" : "bad"}`} />
        </div>

        <div className="setting-row">
          <div>
            <strong>Delete all conversations</strong>
            <p>Removes every saved chat from this browser.</p>
          </div>
          <button className="btn btn-danger" onClick={onClearAll}>
            <Trash2 size={15} /> Delete all
          </button>
        </div>

        <p className="modal-foot">AI ChatBox · React + Express + Google Gemini</p>
      </div>
    </div>
  );
}
