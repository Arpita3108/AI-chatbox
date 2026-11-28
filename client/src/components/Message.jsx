import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Bot, Check, Copy, RefreshCw, User } from "lucide-react";
import { copyText, formatTime } from "../utils/format.js";

function useCopy() {
  const [copied, setCopied] = useState(false);
  const copy = async (text) => {
    if (await copyText(text)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };
  return [copied, copy];
}

/** Fenced code block with language label + copy button. */
function CodeBlock({ children }) {
  const [copied, copy] = useCopy();
  const codeEl = children?.props;
  const raw = codeEl?.children;
  const text = String(Array.isArray(raw) ? raw.join("") : raw ?? "").replace(/\n$/, "");
  const lang = /language-([\w+-]+)/.exec(codeEl?.className || "")?.[1] || "code";

  return (
    <div className="codeblock">
      <div className="codeblock-head">
        <span>{lang}</span>
        <button onClick={() => copy(text)} aria-label="Copy code">
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre>
        <code className={codeEl?.className}>{raw}</code>
      </pre>
    </div>
  );
}

export default function Message({ message, isLast, onRegenerate }) {
  const [copied, copy] = useCopy();
  const isUser = message.role === "user";

  return (
    <div className={`msg ${isUser ? "msg-user" : "msg-ai"}`}>
      <div className={`msg-avatar ${isUser ? "user" : "ai"}`}>{isUser ? <User size={16} /> : <Bot size={17} />}</div>

      <div className="msg-body">
        <div className="bubble">
          {isUser ? (
            <p className="user-text">{message.content}</p>
          ) : (
            <div className="markdown">
              <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ pre: CodeBlock }}>
                {message.content}
              </ReactMarkdown>
            </div>
          )}
        </div>

        <div className="msg-meta">
          <time>{formatTime(message.timestamp)}</time>
          {!isUser && (
            <>
              <button className="meta-btn" onClick={() => copy(message.content)} title="Copy response">
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? "Copied" : "Copy"}
              </button>
              {isLast && (
                <button className="meta-btn" onClick={onRegenerate} title="Regenerate response">
                  <RefreshCw size={13} /> Regenerate
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
