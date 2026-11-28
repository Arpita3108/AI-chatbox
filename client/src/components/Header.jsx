import { Menu, MessageSquarePlus, Moon, Sun, Trash2, User, Sparkles } from "lucide-react";

export default function Header({ theme, onToggleTheme, onToggleSidebar, onNew, onClear, canClear }) {
  return (
    <header className="header">
      <div className="header-left">
        <button className="icon-btn menu-btn" onClick={onToggleSidebar} aria-label="Open sidebar">
          <Menu size={20} />
        </button>
        <div className="brand">
          <span className="brand-logo">
            <Sparkles size={16} />
          </span>
          <span className="brand-name">AI ChatBox</span>
        </div>
      </div>

      <div className="header-right">
        <button className="btn btn-ghost hide-sm" onClick={onNew}>
          <MessageSquarePlus size={16} /> New Chat
        </button>
        <button className="icon-btn show-sm" onClick={onNew} aria-label="New chat" title="New chat">
          <MessageSquarePlus size={19} />
        </button>
        {canClear && (
          <button className="icon-btn" onClick={onClear} aria-label="Clear conversation" title="Clear conversation">
            <Trash2 size={18} />
          </button>
        )}
        <button
          className="icon-btn"
          onClick={onToggleTheme}
          aria-label="Toggle theme"
          title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <div className="avatar" title="Profile" aria-label="User profile">
          <User size={16} />
        </div>
      </div>
    </header>
  );
}
