import { useEffect, useRef, useState } from "react";
import { ArrowUp, FileText, Mic, Paperclip, X } from "lucide-react";

const MAX_FILE_CHARS = 15000;
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

export default function InputBox({ onSend, disabled }) {
  const [text, setText] = useState("");
  const [file, setFile] = useState(null); // { name, content }
  const [listening, setListening] = useState(false);
  const [notice, setNotice] = useState("");
  const taRef = useRef(null);
  const fileRef = useRef(null);
  const recRef = useRef(null);

  // Auto-grow textarea
  useEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 180) + "px";
  }, [text]);

  useEffect(() => () => recRef.current?.stop(), []);

  const flash = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(""), 3500);
  };

  const canSend = (text.trim() || file) && !disabled;

  const submit = () => {
    if (!canSend) return;
    let message = text.trim();
    if (file) {
      message += `${message ? "\n\n" : ""}Attached file "${file.name}":\n\`\`\`\n${file.content}\n\`\`\``;
    }
    onSend(message);
    setText("");
    setFile(null);
  };

  const onKeyDown = (e) => {
    // Enter = send, Shift+Enter = new line
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  const onFile = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (f.size > 1024 * 1024) return flash("File is too large (max 1 MB).");
    try {
      const content = await f.text();
      if (content.includes("\u0000")) return flash("Only text-based files are supported.");
      setFile({ name: f.name, content: content.slice(0, MAX_FILE_CHARS) });
    } catch {
      flash("Could not read that file.");
    }
  };

  const toggleMic = () => {
    if (!SpeechRecognition) return flash("Voice input is not supported in this browser.");
    if (listening) {
      recRef.current?.stop();
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = navigator.language || "en-US";
    rec.interimResults = false;
    rec.onresult = (ev) => {
      const spoken = Array.from(ev.results)
        .map((r) => r[0].transcript)
        .join(" ");
      setText((t) => (t ? t + " " : "") + spoken);
    };
    rec.onerror = () => flash("Microphone error. Check permissions.");
    rec.onend = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    rec.start();
  };

  return (
    <footer className="composer-wrap">
      <div className="composer">
        {file && (
          <div className="attachment">
            <FileText size={14} />
            <span>{file.name}</span>
            <button onClick={() => setFile(null)} aria-label="Remove attachment">
              <X size={13} />
            </button>
          </div>
        )}

        <div className="composer-row">
          <input ref={fileRef} type="file" hidden onChange={onFile} accept=".txt,.md,.csv,.json,.js,.jsx,.ts,.tsx,.py,.java,.c,.cpp,.h,.html,.css,.xml,.yml,.yaml,.log" />
          <button className="icon-btn" onClick={() => fileRef.current?.click()} aria-label="Attach a text file" title="Attach a text file">
            <Paperclip size={19} />
          </button>

          <textarea
            ref={taRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Ask anything..."
            rows={1}
            aria-label="Message"
          />

          <button
            className={`icon-btn ${listening ? "mic-on" : ""}`}
            onClick={toggleMic}
            aria-label="Voice input"
            title={listening ? "Stop listening" : "Voice input"}
          >
            <Mic size={19} />
          </button>

          <button className="send-btn" onClick={submit} disabled={!canSend} aria-label="Send message" title="Send">
            <ArrowUp size={18} />
          </button>
        </div>
      </div>
      <p className="composer-hint">{notice || "Enter to send · Shift + Enter for a new line · AI can make mistakes."}</p>
    </footer>
  );
}
