const MAX_MESSAGES = 40; // conversation turns forwarded to Gemini
const MAX_CHARS = 20000; // per message

/** Validates and sanitises the body of POST /api/chat */
export function validateChat(req, res, next) {
  const { messages } = req.body || {};

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "`messages` must be a non-empty array." });
  }

  const clean = [];
  for (const m of messages.slice(-MAX_MESSAGES)) {
    if (!m || (m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string") {
      return res.status(400).json({ error: "Each message needs a valid `role` and string `content`." });
    }
    const content = m.content.trim().slice(0, MAX_CHARS);
    if (content) clean.push({ role: m.role, content });
  }

  if (clean.length === 0 || clean[clean.length - 1].role !== "user") {
    return res.status(400).json({ error: "The last message must be a non-empty user message." });
  }

  req.chatMessages = clean;
  next();
}
