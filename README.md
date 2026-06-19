# Raithamithra KisaanVani — AI Voice Call & WhatsApp Farmer Assistant

> A farmer-first digital assistance platform for Mandya, Karnataka.  
> Combines a React web portal with a WhatsApp + Voice AI backend so farmers can get crop guidance, mandi prices, subsidies, weather advisories, and department support in English, Kannada, and Hindi.

---

## 📋 Table of Contents

- [What's Included](#whats-included)
- [Architecture Overview](#architecture-overview)
- [Prerequisites](#prerequisites)
- [Quick Start (Fresh Mac Setup)](#quick-start-fresh-mac-setup)
- [Running the Frontend](#running-the-frontend)
- [Running the WhatsApp & Voice Backend](#running-the-whatsapp--voice-backend)
- [Environment Variables](#environment-variables)
- [Project Structure](#project-structure)
- [Available Commands](#available-commands)
- [Key Features](#key-features)
- [Twilio WhatsApp Setup](#twilio-whatsapp-setup)
- [Twilio Voice Call Setup](#twilio-voice-call-setup)
- [Troubleshooting](#troubleshooting)
- [Roadmap](#roadmap)

---

## What's Included

| Component | Description |
| --- | --- |
| **Farmer Web Portal** | React 19 + Vite + TypeScript + Tailwind CSS + Framer Motion + Radix UI + Leaflet maps + Recharts |
| **WhatsApp AI Bot** | Express.js backend with Twilio webhook — answers farmer questions via keyword matching + built-in agriculture knowledge base |
| **Voice Call AI** | Twilio-powered IVR that accepts spoken questions in English, Kannada, and Hindi and responds with agricultural advice |
| **Built-in Knowledge Base** | Comprehensive fallback answers for subsidies, mandi prices, crops, weather, and government scheme links — **works without any AI model installed** |
| **Optional AI Enhancement** | Can optionally connect to Ollama (local LLM) for dynamic answers, but **not required** — the system works fully without it |
| **Demo Data** | Local browser storage seeded with Mandya-specific data for reliable demos without a production database |
| **Deployment Ready** | Netlify-ready frontend via `netlify.toml`, backend prepared for separate Node hosting |

---

## Architecture Overview

```
┌──────────────────────────────────────────────────────────────┐
│                    FARMER INTERACTIONS                        │
│                                                              │
│   📱 WhatsApp ──► Twilio ──► Backend (port 5005)             │
│   📞 Voice Call ──► Twilio ──► Backend (port 5005)           │
│   🌐 Web Browser ──► Frontend (port 5173)                    │
└──────────────────────────────────────────────────────────────┘

┌──────────────────────┐    ┌──────────────────────────────────┐
│   Frontend (app/)    │    │  Backend (whatsapp-backend/)      │
│                      │    │                                  │
│  React + Vite + TS   │    │  Express.js + Twilio SDK         │
│  Tailwind CSS        │    │                                  │
│  Leaflet Maps        │    │  ✅ Built-in Knowledge Base      │
│  Framer Motion       │    │     (subsidies, mandi prices,    │
│  Radix UI            │    │      crops, weather, schemes)    │
│  Recharts            │    │                                  │
│  localStorage data   │    │  🔌 Optional: Ollama LLM         │
│                      │    │     (gemma2:2b for dynamic AI)   │
│  Port: 5173          │    │                                  │
└──────────────────────┘    │  Port: 5005                      │
                            └──────────────────────────────────┘
```

> **Important**: The backend works fully **without Ollama or any AI model installed**. It uses a built-in knowledge base with curated agricultural data for Mandya. Ollama is only an optional enhancement for dynamic answers.

---

## Prerequisites

You need **only two things** installed on the Mac:

### 1. Node.js (v20 or newer)

Check if already installed:
```bash
node --version
```

If not installed or version is below 20, install via Homebrew:
```bash
# Install Homebrew (if not installed)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Node.js
brew install node@20
```

Or download directly from: https://nodejs.org/ (choose the LTS version)

### 2. Git

Check if already installed:
```bash
git --version
```

macOS usually comes with Git pre-installed. If not:
```bash
brew install git
```

### NOT Required

- ❌ **No Ollama** — the backend has a built-in knowledge base
- ❌ **No Python** — everything runs on Node.js
- ❌ **No Docker** — runs directly on the system
- ❌ **No database** — uses browser localStorage for demos

---

## Quick Start (Fresh Mac Setup)

Open **Terminal** (press `Cmd + Space`, type "Terminal", hit Enter) and run these commands one by one:

### Step 1: Clone the repository

```bash
git clone https://github.com/christopherbatemen-ai/ai-voicecall-agent.git
cd ai-voicecall-agent
```

### Step 2: Install ALL dependencies (frontend + backend)

```bash
npm install
```

> This single command installs dependencies for the root project, the `app/` frontend, and the `whatsapp-backend/`. It may take 2-3 minutes on first run.

### Step 3: Set up environment variables for the backend

```bash
cp whatsapp-backend/.env.example whatsapp-backend/.env
```

Then edit the `.env` file with your Twilio credentials:
```bash
nano whatsapp-backend/.env
```

Fill in:
```
PORT=5005
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number
```

Save with `Ctrl+O`, then `Enter`, then exit with `Ctrl+X`.

### Step 4: Start the frontend

```bash
npm run dev
```

Open **http://localhost:5173** in your browser. 🎉

### Step 5: Start the backend (in a NEW terminal tab)

Press `Cmd + T` to open a new terminal tab, then:

```bash
cd ai-voicecall-agent
npm run backend
```

The backend starts on **http://localhost:5005**. ✅

---

## Running the Frontend

```bash
npm run dev
```

- Opens at: **http://localhost:5173**
- Hot-reloads on file changes
- Uses seeded demo data in localStorage (no database needed)

### Frontend Pages

| Page | URL | Description |
| --- | --- | --- |
| Landing | `/` | Hero section with bilingual headline, floating civic worker collage, and Mandya map |
| Complaint Portal | `/raise` | 4-step wizard: Location → Evidence → Details → Confirmation |
| Live Map | `/map` | Interactive Leaflet map with color-coded issue markers |
| AI HelpDesk | `/ai` | Chat interface with speech-to-text and language toggle |
| Community Feed | `/feed` | Public issue feed with upvoting and status badges |
| Citizen Dashboard | `/dashboard` | Personal issue history and resolution status |
| Admin Dashboard | `/admin` | Department management and status visibility |
| Department Directory | `/departments` | Department contacts and services |

---

## Running the WhatsApp & Voice Backend

```bash
npm run backend
```

- Runs on: **http://localhost:5005**
- Endpoints:
  - `POST /api/whatsapp/webhook` — Twilio WhatsApp incoming message handler
  - `POST /api/voice/init` — Voice call IVR entry point
  - `POST /api/voice/language` — Language selection handler
  - `POST /api/voice/webhook` — Speech processing and AI response
  - `POST /api/auth/send-otp` — OTP delivery via SMS + WhatsApp
  - `POST /api/auth/verify-otp` — OTP verification

### How the Backend Answers Questions (No AI Model Needed)

The backend has a **three-tier response system**:

1. **Scheme Overrides** — Exact matches for specific government schemes (PM Kisan, FRUITS, Drip Irrigation, etc.) return detailed info with official URLs
2. **Quick Advisory** — Pattern matches for crop + fertilizer/subsidy questions return comprehensive farming plans
3. **Fallback Knowledge Base** — Curated answers for subsidies, mandi prices, paddy, ragi, weather in English, Kannada, and Hindi
4. **Optional Ollama** — If Ollama is running locally with `gemma2:2b`, it provides dynamic AI answers. If Ollama is offline, the system **automatically falls back** to the built-in knowledge base

---

## Environment Variables

### Frontend (`app/.env`)

```bash
VITE_API_URL=http://localhost:5005
```

This is already set up. Only change if your backend runs on a different port.

### Backend (`whatsapp-backend/.env`)

Copy from the example template:
```bash
cp whatsapp-backend/.env.example whatsapp-backend/.env
```

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | Yes | Server port (default: `5005`) |
| `TWILIO_ACCOUNT_SID` | For WhatsApp/Voice | Your Twilio Account SID |
| `TWILIO_AUTH_TOKEN` | For WhatsApp/Voice | Your Twilio Auth Token |
| `TWILIO_PHONE_NUMBER` | For Voice/SMS | Your Twilio phone number |
| `OLLAMA_HOST` | No | Ollama server URL (default: `http://127.0.0.1:11434`). **Not needed** — backend works without it |

> **Note**: If you're only testing the frontend web app, you don't need Twilio credentials at all. Twilio is only needed for WhatsApp bot and voice call features.

---

## Project Structure

```
ai-voicecall-agent/
├── app/                          # React/Vite frontend
│   ├── src/
│   │   ├── components/           # Shared UI components (shadcn/ui pattern)
│   │   │   └── ui/               # Base UI primitives
│   │   ├── pages/                # Application pages
│   │   │   ├── ComplaintPortal.tsx
│   │   │   ├── AIHelpDesk.tsx
│   │   │   ├── CommunityFeed.tsx
│   │   │   ├── MapPage.tsx
│   │   │   ├── DepartmentDirectory.tsx
│   │   │   ├── CitizenDashboard.tsx
│   │   │   └── AdminDashboard.tsx
│   │   ├── sections/             # Landing page sections
│   │   ├── context/              # React context providers
│   │   ├── hooks/                # Custom React hooks
│   │   ├── lib/                  # Utilities, API, translations
│   │   │   ├── api.ts            # Seeded local data API
│   │   │   └── translations.ts   # Multilingual content (EN/KN/HI)
│   │   ├── App.tsx               # Root app with routing
│   │   └── main.tsx              # Entry point
│   ├── public/                   # Static assets
│   ├── index.html                # HTML template
│   ├── tailwind.config.js        # Tailwind configuration
│   ├── vite.config.ts            # Vite configuration
│   ├── tsconfig.json             # TypeScript configuration
│   └── package.json              # Frontend dependencies
│
├── whatsapp-backend/             # Express backend
│   ├── index.js                  # Server: Twilio webhooks, voice AI, 
│   │                             #   knowledge base, OTP, Ollama integration
│   ├── .env.example              # Environment variable template
│   ├── TWILIO_SETUP.md           # Step-by-step Twilio sandbox guide
│   └── package.json              # Backend dependencies
│
├── notes/                        # Development notes
├── CLIENT_SETUP.md               # Detailed Mac setup guide for clients
├── ROADMAP.md                    # Client-facing delivery roadmap
├── GEMINI.md                     # AI agent development context
├── tech-spec.md                  # Technical specification
├── netlify.toml                  # Frontend deployment config (Netlify)
├── .gitignore                    # Git ignore rules
└── package.json                  # Root orchestration scripts
```

---

## Available Commands

Run these from the **project root** directory:

| Command | What It Does |
| --- | --- |
| `npm install` | Installs ALL dependencies (root + frontend + backend) |
| `npm run dev` | Starts the frontend dev server at http://localhost:5173 |
| `npm run backend` | Starts the WhatsApp/Voice backend at http://localhost:5005 |
| `npm run build` | Builds the frontend for production |
| `npm run lint` | Runs ESLint on the frontend code |
| `npm run setup` | Reinstalls frontend and backend dependencies |

---

## Key Features

### 🌾 WhatsApp Bot
- Farmers text questions to the Twilio WhatsApp number
- Supports **English**, **Kannada**, and **Hindi**
- Returns curated answers about subsidies, mandi prices, crop diseases, weather, and government schemes
- Includes official registration links for Karnataka schemes (FRUITS, PM Kisan, etc.)

### 📞 Voice Call AI
- Farmers call the Twilio phone number
- IVR language selection: Press 1 (English), 2 (Kannada), 3 (Hindi)
- Speech-to-text transcription of farmer's question
- Text-to-speech response with agricultural advice
- Automatic follow-up question gathering

### 🌐 Web Portal
- Premium UI with glassmorphism, Framer Motion animations, and dark mode
- Complaint submission with geo-tagging and photo upload
- Interactive Mandya map with color-coded issue markers
- AI chat helpdesk with voice input
- Community feed with upvoting
- Citizen and admin dashboards

---

## Twilio WhatsApp Setup

See [whatsapp-backend/TWILIO_SETUP.md](whatsapp-backend/TWILIO_SETUP.md) for the full walkthrough.

**Quick summary:**
1. Sign up at [Twilio Console](https://console.twilio.com/)
2. Go to **Messaging → Try it Out → WhatsApp Sandbox**
3. Join the sandbox from your phone
4. Add Twilio credentials to `whatsapp-backend/.env`
5. Start the backend: `npm run backend`
6. Expose locally with ngrok: `ngrok http 5005`
7. Set the webhook URL in Twilio: `https://YOUR-NGROK-URL/api/whatsapp/webhook`

---

## Twilio Voice Call Setup

1. Get a Twilio phone number from the Twilio Console
2. Add it to `whatsapp-backend/.env` as `TWILIO_PHONE_NUMBER`
3. Start the backend: `npm run backend`
4. Expose locally with ngrok: `ngrok http 5005`
5. In Twilio Console → Phone Numbers → Configure:
   - Set **Voice Webhook** to: `https://YOUR-NGROK-URL/api/voice/init`
   - Method: **HTTP POST**
6. Call the Twilio number — the IVR will answer

---

## Troubleshooting

### "npm install" fails
```bash
# Clear npm cache and retry
npm cache clean --force
rm -rf node_modules app/node_modules whatsapp-backend/node_modules
npm install
```

### Port already in use
```bash
# Find and kill the process using port 5173 or 5005
lsof -i :5173
kill -9 <PID>
```

### Frontend loads but shows blank page
- Check browser console for errors (`Cmd + Option + I`)
- Make sure you ran `npm install` from the project root

### Backend starts but WhatsApp doesn't respond
- Verify Twilio credentials in `whatsapp-backend/.env`
- Check that ngrok is running and the webhook URL is set correctly in Twilio
- Check terminal output for error logs

### "Node version too old" error
```bash
node --version    # Should be v20+
brew install node@20
```

---

## Roadmap

See [ROADMAP.md](ROADMAP.md) for the full client-facing delivery roadmap covering:
- Phase 1: Demo stabilization
- Phase 2: Database & authentication
- Phase 3: WhatsApp & AI productionization
- Phase 4: Department operations
- Phase 5: Live integrations
- Phase 6: Deployment & handover
