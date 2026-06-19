# Client Setup Guide: Running Raithamithra KisaanVani on a Mac

This guide is designed to help you set up and run the Raithamithra KisaanVani farmer assistance platform on your Mac from scratch. 

The application is built to run **directly on your Mac** with **no complex AI models (like Ollama) or databases required**. It includes a built-in local knowledge base that automatically handles questions in English, Kannada, and Hindi.

---

## 🛠️ Step 1: Install System Prerequisites

Open the **Terminal** app (Press `Cmd + Space`, type `Terminal`, and press `Enter`).

### 1. Install Homebrew (Mac Package Manager)
If you do not have Homebrew installed, copy and paste the following command into your terminal and press `Enter`:
```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```
*Note: Follow the on-screen instructions if it asks you to run 2-3 additional commands to add Homebrew to your PATH.*

### 2. Install Node.js
Install Node.js (version 20 or higher) using Homebrew:
```bash
brew install node@20
```

Verify the installation:
```bash
node --version
npm --version
```
Both commands should return version numbers (Node should be v20.x or higher).

---

## 📥 Step 2: Clone and Install the Project

Run these commands in your Terminal:

### 1. Clone the Repository
```bash
git clone https://github.com/christopherbatemen-ai/ai-voicecall-agent.git
cd ai-voicecall-agent
```

### 2. Install Dependencies
Run this single command from the project root. It will automatically install all dependencies for both the frontend web portal and the WhatsApp/Voice backend:
```bash
npm install
```
*This may take 2-3 minutes as it downloads packages for all parts of the application.*

---

## ⚙️ Step 3: Configure Environment Variables

1. Copy the sample environment file to create your active backend environment file:
   ```bash
   cp whatsapp-backend/.env.example whatsapp-backend/.env
   ```

2. Open the `.env` file for editing:
   ```bash
   nano whatsapp-backend/.env
   ```

3. Update the credentials using your Twilio Sandbox details:
   ```env
   PORT=5005
   TWILIO_ACCOUNT_SID=your_actual_twilio_sid_here
   TWILIO_AUTH_TOKEN=your_actual_twilio_auth_token_here
   TWILIO_PHONE_NUMBER=your_twilio_phone_number_here
   ```
   *To save and exit in Nano: Press `Ctrl + O`, hit `Enter` to confirm, then press `Ctrl + X`.*

---

## 🚀 Step 4: Run the Application

You will need **two terminal tabs** to run the frontend and backend simultaneously.

### Terminal Tab 1: Start the Frontend Web Portal
From the `ai-voicecall-agent` folder, run:
```bash
npm run dev
```
- The frontend will compile and start.
- Open your browser and go to: **[http://localhost:5173](http://localhost:5173)**
- You can now interact with the Farmer Portal, Live map, Community feed, and AI Helpdesk.

### Terminal Tab 2: Start the WhatsApp & Voice Backend
Open a new Terminal tab (Press `Cmd + T` in Terminal), navigate to the project directory, and start the backend:
```bash
cd ai-voicecall-agent
npm run backend
```
- The backend will start on: **[http://localhost:5005](http://localhost:5005)**

---

## 📱 Step 5: Test the WhatsApp and Voice Channels

To connect your local running backend to Twilio for WhatsApp and Calls, you need to expose your local port `5005` to the internet using a tool like **ngrok**.

### 1. Install and Start ngrok
In a new terminal window/tab, run:
```bash
brew install ngrok/ngrok/ngrok
ngrok http 5005
```

Copy the forwarding URL starting with `https://` (e.g., `https://a1b2-34-56-78.ngrok-free.app`).

### 2. Configure Twilio WhatsApp Sandbox
- Go to your Twilio Console → **Messaging** → **Send a WhatsApp Message**.
- Join the sandbox on your phone by sending the opt-in code (e.g., `join rapidly-eager`) to the sandbox number.
- Under **Sandbox Settings**, paste your ngrok URL with `/api/whatsapp/webhook` added at the end in the **"WHEN A MESSAGE COMES IN"** field.
  *Example:* `https://a1b2-34-56-78.ngrok-free.app/api/whatsapp/webhook`
- Click **Save**.
- Send any message to the WhatsApp number (like "hi" or "hello") to start the multilingual farmer consultant bot.

### 3. Configure Twilio Voice Call
- Buy or select a phone number in your Twilio Console.
- Under **Active Numbers** → Click your number → Scroll to **Voice & Fax**.
- Under **"A CALL COMES IN"**, paste your ngrok URL with `/api/voice/init` added at the end.
  *Example:* `https://a1b2-34-56-78.ngrok-free.app/api/voice/init`
- Ensure the method is set to **HTTP POST** and click **Save**.
- Call the phone number from your mobile. You will hear the IVR asking to select English (1), Kannada (2), or Hindi (3), transcribing your spoken question, and answering back with agricultural advice.

---

## 💡 Key Reminders for the Client

- **No Ollama Required:** When a question comes in, the backend checks if Ollama is running. If not, it seamlessly uses the built-in, local Kannada/Hindi/English agricultural database containing Mandya crop recommendations, live mandi prices, schemes, and weather alerts.
- **Local Data Only:** All data on the web dashboard (complaints raised, upvotes, maps) is saved to the browser's local storage. This makes the demo extremely clean, fast, and testable without setting up a backend database.
