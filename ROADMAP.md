# Raithamithra Client Roadmap

This roadmap explains the current delivery state, the client-ready setup path, and the next phases needed to turn the demo into a production-grade farmer assistance platform.

## Current Release

### Delivered

- Responsive farmer web portal with landing page, crop help, complaint portal, community feed, map, department directory, citizen dashboard, admin dashboard, and AI helpdesk screens.
- English, Kannada, and Hindi language support across major farmer workflows.
- Local seeded demo data for Mandya crop issues, departments, farmer profile, notifications, and public complaints.
- WhatsApp backend with Twilio webhook endpoint at `/api/whatsapp/webhook`.
- AI advisory fallback system for subsidies, mandi prices, crops, weather, and government links.
- Optional Ollama integration using `gemma2:2b` for dynamic local AI answers.
- Root-level setup automation so Antigravity or another coding agent can run `npm install` from the root and install both frontend and backend dependencies.

### Demo Architecture

```text
Farmer Web App
  React + Vite + localStorage seeded data

WhatsApp Backend
  Express + Twilio webhook + fallback advisory database + optional Ollama

Deployment
  Netlify-ready frontend, backend prepared for separate Node hosting
```

## Antigravity Import Plan

1. Import the GitHub repository into Antigravity.
2. Use Node.js 20 or newer.
3. Run:

```bash
npm install
```

4. The root `postinstall` script downloads dependencies for `app/` and `whatsapp-backend/`.
5. Run the frontend:

```bash
npm run dev
```

6. Run the backend in a second terminal:

```bash
npm run backend
```

7. Configure `whatsapp-backend/.env` from `whatsapp-backend/.env.example` when Twilio or Ollama testing is needed.

## Phase 1: Stabilize Demo for Client Review

- Confirm all major screens render correctly on mobile, tablet, and desktop.
- Polish copy for farmer, department, and administrator personas.
- Lock demo seed data to Mandya-specific crops, schemes, villages, departments, and phone numbers.
- Add short client demo script covering web app, AI helpdesk, WhatsApp flow, and admin review.
- Capture screenshots or a short walkthrough video after final UI approval.

## Phase 2: Backend and Data Persistence

- Replace browser-only local storage with a production database such as Supabase Postgres.
- Add database tables for farmers, complaints, departments, status updates, notifications, votes, and chat sessions.
- Add secure authentication for farmers, officers, and administrators.
- Add file storage for crop/complaint images with validation, compression, and access rules.
- Add audit logs for complaint status changes and officer actions.

## Phase 3: WhatsApp and AI Productionization

- Move from Twilio sandbox to an approved WhatsApp Business sender.
- Store WhatsApp conversation sessions in a database instead of memory.
- Add OTP verification for farmer phone login and complaint ownership.
- Add language-aware prompts for Kannada, Hindi, and English.
- Add official scheme data refresh process with source links and review dates.
- Decide whether production AI will run through Ollama, a hosted model, or a hybrid fallback approach.

## Phase 4: Department Operations

- Build role-based department login.
- Add complaint assignment, escalation, SLA timers, and resolution evidence upload.
- Add exportable reports for pending, resolved, overdue, high-priority, and taluk-wise complaints.
- Add officer notification channels through WhatsApp, SMS, or email.
- Add status lifecycle rules such as pending, accepted, in progress, need more info, resolved, rejected, and reopened.

## Phase 5: Live Integrations

- Integrate real mandi price feeds where available.
- Integrate weather alerts from a trusted provider.
- Add FRUITS, subsidy, or scheme portal linking where API access is not available.
- Add geocoding and taluk/village validation for Mandya district.
- Add analytics for crop issue trends, disease clusters, and department response performance.

## Phase 6: Deployment and Handover

- Deploy frontend to Netlify or Vercel.
- Deploy backend to a Node host such as Railway, Render, Fly.io, or a VPS.
- Add production environment variables and secret management.
- Add uptime monitoring, error logging, backup policy, and rollback process.
- Prepare administrator guide, farmer support guide, and developer maintenance guide.

## Success Criteria

- A farmer can ask a question in WhatsApp and receive a useful answer in the preferred language.
- A farmer can raise a complaint or advisory request from the web portal.
- A department officer can view, prioritize, and update assigned issues.
- The client can demo the project from a fresh machine using documented setup commands.
- Production data, secrets, and user identity are handled securely before public launch.
