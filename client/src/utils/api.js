/**
 * Sends the conversation to our Express backend (never directly to Gemini).
 * @param {{role: 'user'|'assistant', content: string}[]} messages
 * @param {AbortSignal} [signal]
 * @returns {Promise<string>} the AI reply text
 */
export async function sendChat(messages, signal) {
  let res;
  try {
    res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages }),
      signal,
    });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new Error("Cannot reach the server. Make sure the backend is running.");
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* ignore non-JSON */
  }

  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status}).`);
  }
  return data.reply;
}
