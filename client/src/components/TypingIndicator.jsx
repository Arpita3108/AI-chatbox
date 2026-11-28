import { Bot } from "lucide-react";

export default function TypingIndicator() {
  return (
    <div className="msg msg-ai" aria-live="polite" aria-label="AI is typing">
      <div className="msg-avatar ai">
        <Bot size={17} />
      </div>
      <div className="msg-body">
        <div className="bubble typing">
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  );
}
