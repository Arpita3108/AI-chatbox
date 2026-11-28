import { Sparkles, Brain, Code2, Lightbulb, Braces } from "lucide-react";

const SUGGESTIONS = [
  { icon: Brain, text: "Explain Artificial Intelligence." },
  { icon: Code2, text: "Write a C++ program." },
  { icon: Lightbulb, text: "Generate a project idea." },
  { icon: Braces, text: "Explain JavaScript." },
];

export default function Welcome({ onPick }) {
  return (
    <div className="welcome">
      <div className="welcome-logo">
        <Sparkles size={30} />
      </div>
      <h1>
        Hello! I'm your <span className="gradient-text">AI Assistant.</span>
      </h1>
      <p>How can I help you today?</p>

      <div className="suggestions">
        {SUGGESTIONS.map(({ icon: Icon, text }) => (
          <button key={text} className="suggestion" onClick={() => onPick(text)}>
            <Icon size={18} />
            <span>{text}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
