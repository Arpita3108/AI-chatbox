/**
 * Gemini service – talks to Google's Generative Language REST API.
 * The API key is read from environment variables and never leaves the server.
 */

const API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

const SYSTEM_PROMPT =
  "You are AI ChatBox, a friendly, knowledgeable and concise AI assistant. " +
  "Answer clearly. Use Markdown for formatting, and fenced code blocks " +
  "(with a language tag) for any code.";

export class GeminiError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.name = "GeminiError";
    this.status = status;
  }
}

/** Convert [{role:'user'|'assistant', content}] to Gemini "contents". */
export function toGeminiContents(messages) {
  const contents = [];
  for (const m of messages) {
    const role = m.role === "assistant" ? "model" : "user";
    const last = contents[contents.length - 1];
    if (last && last.role === role) {
      // Gemini prefers alternating turns – merge consecutive same-role turns.
      last.parts[0].text += "\n\n" + m.content;
    } else {
      contents.push({ role, parts: [{ text: m.content }] });
    }
  }
  // The conversation must start with a user turn.
  while (contents.length && contents[0].role !== "user") contents.shift();
  return contents;
}

function friendlyError(status, apiMessage) {
  switch (status) {
    case 400:
      return apiMessage?.toLowerCase().includes("api key")
        ? "The Gemini API key is invalid. Check GEMINI_API_KEY in server/.env."
        : `The request was rejected by Gemini: ${apiMessage || "bad request"}`;
    case 401:
    case 403:
      return "Gemini rejected the API key or it lacks permission. Check GEMINI_API_KEY.";
    case 404:
      return "The configured Gemini model was not found. Check GEMINI_MODEL in server/.env.";
    case 429:
      return "Rate limit reached. Please wait a moment and try again.";
    default:
      return status >= 500
        ? "Gemini is temporarily unavailable. Please try again shortly."
        : apiMessage || "Unexpected error from Gemini.";
  }
}

export async function generateReply(messages) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    throw new GeminiError(
      "Server is missing GEMINI_API_KEY. Add it to server/.env and restart the server.",
      500
    );
  }

  const body = {
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents: toGeminiContents(messages),
    generationConfig: { temperature: 0.7, maxOutputTokens: 4096 },
  };

  let res;
  try {
    res = await fetch(`${API_BASE}/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(60_000),
    });
  } catch (err) {
    if (err.name === "TimeoutError" || err.name === "AbortError") {
      throw new GeminiError("The AI took too long to respond. Please try again.", 504);
    }
    throw new GeminiError("Could not reach the Gemini API. Check your internet connection.", 502);
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* non-JSON response */
  }

  if (!res.ok) {
    const status = res.status === 400 || res.status === 404 || res.status === 429 ? res.status : res.status >= 500 ? 502 : 500;
    throw new GeminiError(friendlyError(res.status, data?.error?.message), status);
  }

  if (data?.promptFeedback?.blockReason) {
    throw new GeminiError("Your message was blocked by Gemini's safety filters. Try rephrasing it.", 422);
  }

  const candidate = data?.candidates?.[0];
  const text = candidate?.content?.parts?.map((p) => p.text || "").join("").trim();

  if (!text) {
    if (candidate?.finishReason === "SAFETY") {
      throw new GeminiError("The response was blocked by safety filters. Try rephrasing.", 422);
    }
    throw new GeminiError("Gemini returned an empty response. Please try again.", 502);
  }
  return text;
}
