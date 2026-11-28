import { useEffect, useRef } from "react";
import { AlertTriangle, RefreshCw, X } from "lucide-react";
import Message from "./Message.jsx";
import TypingIndicator from "./TypingIndicator.jsx";
import Welcome from "./Welcome.jsx";

export default function ChatWindow({ messages, isLoading, error, onDismissError, onRegenerate, onPickPrompt }) {
  const endRef = useRef(null);

  // Auto-scroll to the latest message
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, isLoading, error]);

  if (messages.length === 0 && !isLoading) {
    return (
      <main className="chat">
        <Welcome onPick={onPickPrompt} />
      </main>
    );
  }

  return (
    <main className="chat">
      <div className="messages">
        {messages.map((m, i) => (
          <Message
            key={m.id}
            message={m}
            isLast={i === messages.length - 1 && !isLoading}
            onRegenerate={onRegenerate}
          />
        ))}

        {isLoading && <TypingIndicator />}

        {error && (
          <div className="error-banner" role="alert">
            <AlertTriangle size={18} />
            <span>{error}</span>
            <button className="btn btn-small" onClick={onRegenerate}>
              <RefreshCw size={13} /> Retry
            </button>
            <button className="icon-btn" onClick={onDismissError} aria-label="Dismiss error">
              <X size={15} />
            </button>
          </div>
        )}

        <div ref={endRef} />
      </div>
    </main>
  );
}
