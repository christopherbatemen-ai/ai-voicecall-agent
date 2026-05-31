# Raithamithra Technical Specification

## 1. Product Summary

Raithamithra KisaanVani is a farmer support platform for Mandya, Karnataka. The project provides a web portal for farmer services and a WhatsApp backend for conversational crop, subsidy, mandi, weather, and scheme assistance.

## 2. Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite |
| Styling | Tailwind CSS, Radix UI, shadcn-style components |
| Motion | Framer Motion |
| Maps | Leaflet, React Leaflet |
| Charts | Recharts |
| Backend | Node.js, Express |
| Messaging | Twilio WhatsApp webhooks |
| Optional AI | Ollama with `gemma2:2b` |
| Demo Data | Browser localStorage seeded from `app/src/lib/api.ts` |
| Frontend Deploy | Netlify via `netlify.toml` |

## 3. Repository Layout

```text
.
├── app/                 # React/Vite frontend
├── whatsapp-backend/    # Express backend for WhatsApp and AI advisory
├── README.md            # Setup and handoff guide
├── ROADMAP.md           # Client delivery roadmap
├── GEMINI.md            # AI agent context
├── netlify.toml         # Frontend deployment config
└── package.json         # Root setup scripts
```

## 4. Runtime Requirements

- Node.js 20 or newer.
- npm 10 or newer.
- Optional: Ollama for dynamic local AI.
- Optional: ngrok for Twilio sandbox webhook testing.
- Optional: Twilio account for WhatsApp sandbox or production sender.

## 5. Root Automation

The root `package.json` includes:

```json
{
  "postinstall": "npm run install:all",
  "install:all": "npm install --prefix app && npm install --prefix whatsapp-backend"
}
```

This allows Antigravity or another development environment to run `npm install` once from the project root and download the essential packages for the full project.

## 6. Main Commands

```bash
npm install      # Install all project dependencies
npm run dev      # Start frontend on localhost:5173
npm run backend  # Start WhatsApp backend
npm run build    # Build frontend
npm run lint     # Run frontend linting
```

## 7. Frontend Modules

- `app/src/pages/ComplaintPortal.tsx`: Farmer issue/advisory submission flow.
- `app/src/pages/AIHelpDesk.tsx`: In-app AI assistant experience.
- `app/src/pages/CommunityFeed.tsx`: Public issue feed.
- `app/src/pages/MapPage.tsx`: Location-based issue visualization.
- `app/src/pages/DepartmentDirectory.tsx`: Department contacts and services.
- `app/src/pages/CitizenDashboard.tsx`: Farmer dashboard.
- `app/src/pages/AdminDashboard.tsx`: Department/admin concept dashboard.
- `app/src/lib/api.ts`: Seeded local data API.
- `app/src/lib/translations.ts`: Multilingual UI content.

## 8. Backend Modules

- `whatsapp-backend/index.js`: Express server, Twilio webhook, language handling, fallback advisory database, OTP helpers, and Ollama integration.
- `whatsapp-backend/.env.example`: Safe environment variable template.
- `whatsapp-backend/TWILIO_SETUP.md`: Twilio sandbox setup guide.

## 9. Production Readiness Notes

The current frontend is demo-ready and local-first. Before public launch, add:

- Persistent database and user authentication.
- Secure file upload storage.
- Role-based department workflows.
- Production WhatsApp Business sender approval.
- Persistent chat session storage.
- Live mandi price, weather, and scheme data integrations.
- Monitoring, logging, backups, and deployment rollback process.

See `ROADMAP.md` for the client-facing phased plan.
