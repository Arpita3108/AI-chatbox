import { Router } from "express";
import rateLimit from "express-rate-limit";
import { validateChat } from "../middleware/validate.js";
import { generateReply, GeminiError } from "../services/gemini.js";

const router = Router();

// Basic protection against abuse / accidental quota burn.
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please slow down." },
});

router.get("/health", (_req, res) => {
  res.json({
    ok: true,
    model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
    keyConfigured: Boolean(process.env.GEMINI_API_KEY) && process.env.GEMINI_API_KEY !== "your_gemini_api_key_here",
  });
});

router.post("/chat", limiter, validateChat, async (req, res) => {
  try {
    const reply = await generateReply(req.chatMessages);
    res.json({ reply });
  } catch (err) {
    if (err instanceof GeminiError) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error("Unexpected error:", err);
    res.status(500).json({ error: "Something went wrong on the server." });
  }
});

export default router;
