import { MessageSquare, Plus, Settings, Trash2, X, Sparkles } from "lucide-react";
import { dateGroup } from "../utils/format.js";

const ORDER = ["Today", "Yesterday", "Previous 7 days", "Older"];

export default function Sidebar({ chats, activeId, open, onClose, onNew, onSelect, onDelete, onOpenSettings }) {
  const groups = {};
  for (const c of chats) (groups[dateGroup(c.updatedAt)] ||= []).push(c);

  return (
    <>
      <div className={`overlay ${open ? "show" : ""}`} onClick={onClose} />
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="sidebar-top">
          <div className="brand">
            <span className="brand-logo">
              <Sparkles size={16} />
            </span>
            <span className="brand-name">AI ChatBox</span>
          </div>
          <button className="icon-btn close-btn" onClick={onClose} aria-label="Close sidebar">
            <X size={18} />
          </button>
        </div>

        <button className="btn btn-primary new-chat" onClick={onNew}>
          <Plus size={16} /> New Chat
        </button>

        <nav className="history" aria-label="Chat history">
          {chats.length === 0 && <p className="history-empty">No conversations yet. Say hello!</p>}

          {ORDER.filter((g) => groups[g]).map((g) => (
            <div key={g} className="history-group">
              <h4>{g}</h4>
              {groups[g].map((c) => (
                <div
                  key={c.id}
                  className={`history-item ${c.id === activeId ? "active" : ""}`}
                  onClick={() => onSelect(c.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onSelect(c.id)}
                >
                  <MessageSquare size={15} className="hi-icon" />
                  <span className="hi-title">{c.title}</span>
                  <button
                    className="hi-delete"
                    aria-label={`Delete ${c.title}`}
                    title="Delete conversation"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(c.id);
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button className="settings-btn" onClick={onOpenSettings}>
            <Settings size={16} /> Settings
          </button>
        </div>
      </aside>
    </>
  );
}
