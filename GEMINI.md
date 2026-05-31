# Raithamithra KisaanVani - GEMINI.md

This document provides foundational context and instructions for AI agents working on Raithamithra KisaanVani. Raithamithra is a farmer assistance platform and AI helpdesk for Mandya, Karnataka.

## 🌟 Project Overview

Raithamithra bridges the gap between farmers, agricultural departments, market information, and local support services through a modern React frontend and a WhatsApp-ready Node.js backend.

### Core Technologies
- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS, Framer Motion, Radix UI, Lucide Icons, Leaflet (Maps).
- **Backend**: Node.js, Express.js, Twilio webhooks.
- **AI/Communication**: `gemma2:2b` via Ollama when available, with fallback advisory responses.

### Key Features
- **Farmer Portal**: Farmers can review crop issues, department support, complaint/advisory flows, and dashboards.
- **AI HelpDesk**: Local-first Q&A for subsidies, crops, mandi prices, weather, and scheme links in English, Kannada, and Hindi.
- **Community Feed**: Public view of crop and farmer issues with priority signals.
- **Admin Dashboard**: Department-level management concepts and status visibility.
- **WhatsApp Integration**: Farmers can ask questions via Twilio WhatsApp webhooks.

---

## 🎨 Visual & Functional Overview

NagaraVaani features a premium, modern UI designed with a "Heritage Tech" aesthetic, blending traditional Mandya sensibilities with high-performance React interactions.

### 🌈 Color Scheme & Typography
- **Core Palette**: 
  - **Cream (#F8F6F2)**: Primary background for a warm, paper-like feel.
  - **Charcoal (#2D2A26)**: Primary text and high-contrast elements.
  - **Teal (#5BB3A4)**: Action buttons and primary accents.
  - **Sand (#C4A574)**: Subtle borders and secondary UI elements.
- **Dark Mode**: Fully supported via Tailwind's `dark` class, switching to a deep charcoal/blue background (`#0d1117`) with light-gray text for night-time accessibility.
- **Typography**: 
  - **Playfair Display (Serif)**: For elegant, authoritative headings.
  - **Inter (Sans)**: For crisp, readable body text and functional UI.

### ✨ Animations & Motion
- **Framer Motion**: Extensive use of entrance animations (`fade-up`), staggered list items, and smooth page transitions.
- **Hero Collage**: Floating, interactive PNG cutouts of civic workers (traffic police, linemen, etc.) that subtly drift using sine-wave animations.
- **Waveform UI**: A dynamic, scale-based CSS animation used in the AI HelpDesk to indicate active listening or processing.
- **Interaction**: Smooth-scroll behavior, hover-triggered link underlines, and glassmorphism overlays on fixed map backgrounds.

### 📄 Page-by-Page Breakdown

#### 1. Landing Page (`/`)
- **Hero**: High-impact bilingual headline ("Your City. Your Voice. Your Fix.") with a dynamic collage of Mandya's civic heroes.
- **Fixed Map Background**: A low-opacity Leaflet map of Mandya follows the user's scroll, creating a sense of local groundedness.
- **Service Sections**: Highlights for "Specialties" (Roads, Water, Power) and "How it Works."

#### 2. Complaint Portal (`/raise`)
- **Wizard Flow**: A 4-step reporting process (Location -> Evidence -> Details -> Confirmation).
- **Geo-tagging**: Integrated Leaflet picker for precise issue marking, supporting auto-GPS detection.
- **Media Upload**: Multi-file photo uploader with real-time previews.

#### 3. Live City Map (`/map`)
- **Real-time Visualization**: Interactive markers for all public complaints, color-coded by category (e.g., Red for Roads, Blue for Water).
- **Filtering**: Sidebars or headers to filter by Status (Pending, Resolved) and Department.

#### 4. AI HelpDesk (`/ai`)
- **Conversational UI**: A modern chat interface powered by the local Gemma 2B model.
- **Voice Features**: Integrated Speech-to-Text for reporting issues via voice.
- **Live Translation**: Toggle between English and Kannada for all AI responses.

#### 5. Community Feed (`/feed`)
- **Public Ledger**: A chronological list of civic issues with upvoting capabilities to show community priority.
- **Status Badges**: High-visibility tags showing the lifecycle of a complaint (e.g., "In Progress," "Resolved").

#### 6. Admin & User Dashboards
- **Citizen Profile**: Personal history of reported issues and their resolution status.
- **Admin Panel**: Backend-access for department heads to manage incoming reports and update statuses.

---

## Building and Running

### Prerequisites
- **Node.js**: v20 or higher.
- **Ollama**: Optional for local AI functionality (`ollama pull gemma2:2b`).
- **Twilio**: Optional for WhatsApp sandbox testing.

### Commands

#### Root Directory
Run root setup first. This installs both frontend and backend dependencies and is designed for Antigravity imports.

```bash
npm install
npm run dev
npm run backend
```

#### Frontend (`app/`)
```bash
cd app
npm install     # Install dependencies
npm run dev     # Start Vite development server (http://localhost:5173)
npm run build   # Build for production
npm run lint    # Run ESLint
```

#### WhatsApp Backend (`whatsapp-backend/`)
```bash
cd whatsapp-backend
npm install     # Install dependencies
npm start       # Start server (http://localhost:5005 when PORT=5005)
```

---

## 📂 Project Structure

- `app/`: React Vite application.
  - `src/components/ui/`: shadcn/ui and custom UI components.
  - `src/sections/`: High-level landing page sections.
  - `src/pages/`: Main application routes (Map, Feed, Portal, AI, etc.).
  - `src/lib/`: Utilities and translations.
- `whatsapp-backend/`: Express.js server for Twilio WhatsApp, voice helpers, fallback advisory data, OTP helpers, and Ollama integration.

---

## 🛠️ Development Conventions

- **Frontend Styling**: Use Tailwind CSS for styling. For animations, prefer Framer Motion.
- **Components**: Follow the `shadcn/ui` pattern. Keep components surgical and modular.
- **Types**: Use TypeScript for all frontend code. Ensure Zod schemas match the backend expectations.
- **Backend**: Current WhatsApp backend uses CommonJS. Keep new backend edits consistent unless migrating the whole service intentionally.
- **AI Interactions**: Prefer the backend Ollama helper and fallback data pattern for farmer-facing answers.
- **Local First**: The frontend is currently demo-ready with local seeded data. Production persistence is covered in `ROADMAP.md`.

## 📝 Note on AI Support
When responding to queries or assisting with code, prioritize the **Premium UI/UX** aesthetic (glassmorphism, smooth transitions) and ensure **Mandya-specific** context (latitude: 12.5218, longitude: 76.8951) is maintained for mapping features.
