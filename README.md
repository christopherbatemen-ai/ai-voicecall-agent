# Raithamithra KisaanVani

Raithamithra KisaanVani is a farmer-first digital assistance platform for Mandya, Karnataka. It combines a React web app with a WhatsApp and voice-ready backend so farmers can check crop guidance, mandi prices, subsidies, weather advisories, complaint status, and department support in English, Kannada, and Hindi.

## What Is Included

- Farmer web portal built with React 19, Vite, TypeScript, Tailwind CSS, Framer Motion, Radix UI, Leaflet maps, and Recharts.
- Local mock data layer for demos, dashboards, crop issues, departments, community feed, and complaint flows.
- WhatsApp backend built with Express and Twilio webhook support.
- Optional local AI through Ollama using `gemma2:2b`, with structured fallback answers when Ollama is unavailable.
- Netlify-ready frontend configuration through `netlify.toml`.
- Client roadmap in `ROADMAP.md`.

## One-Command Setup

Use Node.js 20 or newer. From the project root:

```bash
npm install
```

The root `postinstall` script automatically installs dependencies for both:

- `app/`
- `whatsapp-backend/`

This is intended for Antigravity or any agentic IDE import flow: when the project is opened and dependencies are installed from the root, the essential packages are downloaded for the full project.

## Run Locally

Start the web app:

```bash
npm run dev
```

The Vite app runs at `http://localhost:5173`.

Start the WhatsApp backend in another terminal:

```bash
npm run backend
```

The backend runs on `http://localhost:5005` when `PORT=5005` is set in `whatsapp-backend/.env`.

## WhatsApp Backend Setup

1. Copy `whatsapp-backend/.env.example` to `whatsapp-backend/.env`.
2. Add Twilio credentials if using the Twilio sandbox.
3. Install and run Ollama if AI responses are required:

```bash
ollama pull gemma2:2b
ollama serve
```

4. Start the backend:

```bash
npm run backend
```

5. Expose the backend for Twilio webhook testing:

```bash
ngrok http 5005
```

6. In Twilio WhatsApp Sandbox settings, set the incoming message webhook to:

```text
https://YOUR-NGROK-URL/api/whatsapp/webhook
```

See `whatsapp-backend/TWILIO_SETUP.md` for the full walkthrough.

## Project Structure

```text
.
├── app/                 # React/Vite frontend
│   ├── src/components/  # Shared UI and app navigation
│   ├── src/pages/       # Portal, map, feed, dashboard, AI helpdesk
│   ├── src/sections/    # Landing and product sections
│   └── src/lib/         # Local data API, translations, utilities
├── whatsapp-backend/    # Express + Twilio + Ollama backend
├── ROADMAP.md           # Client-facing delivery roadmap
├── GEMINI.md            # Agent/AI development context
├── netlify.toml         # Frontend deployment config
└── package.json         # Root setup and orchestration scripts
```

## Client Handoff Notes

- The frontend currently uses local browser storage and seeded demo data, which makes demos reliable without a production database.
- The WhatsApp backend can answer from fallback knowledge immediately and can use Ollama when available.
- Production readiness work is listed in `ROADMAP.md`, including persistent database integration, authentication, department workflows, deployment hardening, and live data integrations.

## Useful Commands

```bash
npm run setup     # Install frontend and WhatsApp backend dependencies
npm run dev       # Start frontend
npm run backend   # Start WhatsApp backend
npm run build     # Build frontend
npm run lint      # Run frontend linting
```
