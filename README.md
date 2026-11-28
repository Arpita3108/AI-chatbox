# AI ChatBox – Smart AI Chatbot Web Application

A modern, responsive, ChatGPT‑inspired chatbot built with **React**, **Node.js/Express** and the **Google Gemini API**.
Suitable as a college mini‑project or final‑year project.

## Features

- Real-time AI conversations with context (full history is sent to the backend)
- Chat bubbles, timestamps, typing/loading animation, auto-scroll
- Markdown rendering with code blocks (language label + copy button)
- Copy and **Regenerate** AI responses, Retry on errors
- Chat history sidebar: new chat, switch, delete, clear current, delete all
- Conversations auto-saved (browser `localStorage`)
- Light / dark theme (remembers choice, follows system on first visit)
- Welcome screen with suggested prompts
- `Enter` to send, `Shift + Enter` for a new line
- Optional: voice input (Web Speech API) and text-file attachment
- Responsive: desktop, tablet and mobile (sidebar becomes a slide-in drawer)
- Secure: API key lives only in `server/.env`; the browser talks only to your Express server
- Server-side validation, rate limiting and friendly error messages

## Project Structure

```
ai-chatbox/
├── package.json            # root scripts (run client + server together)
├── server/                 # Node + Express backend
│   ├── .env.example        # copy to .env and add your key
│   └── src/
│       ├── index.js            # app entry
│       ├── routes/chat.js      # POST /api/chat, GET /api/health
│       ├── middleware/validate.js
│       └── services/gemini.js  # Gemini API integration
└── client/                 # React (Vite) frontend
    └── src/
        ├── App.jsx
        ├── components/     # Header, Sidebar, ChatWindow, Message, InputBox, Welcome, TypingIndicator, SettingsModal
        ├── hooks/          # useChats (state + persistence), useTheme
        ├── utils/          # api.js, format.js
        └── styles/index.css
```

## Prerequisites

- **Node.js 18 or newer** (https://nodejs.org)
- A free **Gemini API key**: https://aistudio.google.com/apikey

## Setup & Run

```bash
# 1. Install everything (root + server + client)
npm run install:all

# 2. Add your API key
cd server
cp .env.example .env        # Windows: copy .env.example .env
#   then open .env and set GEMINI_API_KEY=...
cd ..

# 3. Start both servers
npm run dev
```

Open **http://localhost:5173**. The backend runs on http://localhost:5000.

> If a model name stops working, change `GEMINI_MODEL` in `server/.env`
> (e.g. `gemini-2.5-flash`, `gemini-2.5-pro`) and restart the server.

### Production build

```bash
npm run build     # builds client/dist
npm start         # Express serves the API and the built app on http://localhost:5000
```

## API

| Method | Route         | Description                                                    |
| ------ | ------------- | -------------------------------------------------------------- |
| POST   | `/api/chat`   | Body: `{ messages: [{ role: "user"\|"assistant", content }] }` → `{ reply }` |
| GET    | `/api/health` | Server status, model name and whether the key is configured    |

## How it works

1. The user types a message; `useChats` appends it and calls `sendChat()` with the whole conversation.
2. Vite (dev) proxies `/api/*` to Express. Express validates the payload and calls Gemini with the key from `.env`.
3. The reply is stored in the chat and rendered as Markdown; errors appear as a retryable banner.

## Optional extensions (ideas for your report)

- Persist chats in **MongoDB** or **Firebase** (replace the `localStorage` code in `client/src/hooks/useChats.js`)
- User login (Firebase Auth / JWT)
- Streaming responses (`streamGenerateContent`)
- Image upload (Gemini multimodal input)

## Troubleshooting

| Problem                                | Fix                                                                 |
| -------------------------------------- | ------------------------------------------------------------------- |
| "Server is missing GEMINI_API_KEY"     | Create `server/.env` from `.env.example`, add key, restart          |
| "Cannot reach the server"              | Make sure the backend is running (`npm run dev` starts both)        |
| "model was not found"                  | Change `GEMINI_MODEL` in `server/.env`                              |
| "Rate limit reached"                   | Wait a minute (free-tier quota) and retry                           |

## License

MIT – free to use for learning and academic projects.
