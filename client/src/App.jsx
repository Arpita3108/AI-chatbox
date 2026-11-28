import { useState } from "react";
import Header from "./components/Header.jsx";
import Sidebar from "./components/Sidebar.jsx";
import ChatWindow from "./components/ChatWindow.jsx";
import InputBox from "./components/InputBox.jsx";
import SettingsModal from "./components/SettingsModal.jsx";
import { useChats } from "./hooks/useChats.js";
import { useTheme } from "./hooks/useTheme.js";

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const chat = useChats();
  const [sidebarOpen, setSidebarOpen] = useState(false); // mobile drawer
  const [settingsOpen, setSettingsOpen] = useState(false);

  const messages = chat.activeChat?.messages ?? [];

  const handleNew = () => {
    chat.newChat();
    setSidebarOpen(false);
  };

  const handleSelect = (id) => {
    chat.selectChat(id);
    setSidebarOpen(false);
  };

  const handleDelete = (id) => {
    if (window.confirm("Delete this conversation? This cannot be undone.")) chat.deleteChat(id);
  };

  const handleClear = () => {
    if (window.confirm("Clear all messages in this conversation?")) chat.clearCurrent();
  };

  return (
    <div className="app">
      <Sidebar
        chats={chat.chats}
        activeId={chat.activeId}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNew={handleNew}
        onSelect={handleSelect}
        onDelete={handleDelete}
        onOpenSettings={() => {
          setSettingsOpen(true);
          setSidebarOpen(false);
        }}
      />

      <div className="main">
        <Header
          theme={theme}
          onToggleTheme={toggleTheme}
          onToggleSidebar={() => setSidebarOpen((o) => !o)}
          onNew={handleNew}
          onClear={handleClear}
          canClear={messages.length > 0}
        />

        <ChatWindow
          messages={messages}
          isLoading={chat.isLoading}
          error={chat.error}
          onDismissError={chat.dismissError}
          onRegenerate={chat.regenerate}
          onPickPrompt={chat.sendMessage}
        />

        <InputBox onSend={chat.sendMessage} disabled={chat.isBusy} />
      </div>

      {settingsOpen && (
        <SettingsModal
          theme={theme}
          onToggleTheme={toggleTheme}
          onClearAll={() => {
            if (window.confirm("Delete ALL conversations? This cannot be undone.")) {
              chat.clearAll();
              setSettingsOpen(false);
            }
          }}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  );
}
