# Raithamithra WhatsApp Bot - Twilio Setup & Testing Guide

Follow these steps to connect the local KisaanVani backend to WhatsApp via Twilio.

---

## Step 1: Set Up Twilio WhatsApp Sandbox
1. Go to [Twilio Console](https://console.twilio.com/) and sign up / log in.
2. Search for **WhatsApp Sandbox** in the search bar or go to **Messaging > Try it Out > Send a WhatsApp Message**.
3. You will see a phone number (usually `+1 415 523 8886`) and a join code like `join rapidly-eager` (or another unique phrase).
4. Send that join code to the WhatsApp number from your phone to opt-in.

---

## Step 2: Install Backend Dependencies
Navigate to the `whatsapp-backend` folder on your local machine and run:
```bash
cd whatsapp-backend
npm install
```

---

## Step 3: Start the Backend Server
Run the startup script:
```bash
npm start
```
The server will start listening on port `5005` (by default).

---

## Step 4: Expose the Local Server using ngrok
To allow Twilio to send incoming messages (webhooks) to your local machine, you need a public URL.
1. Download and install [ngrok](https://ngrok.com/) if you haven't already.
2. In a separate terminal window, expose port 5005:
   ```bash
   ngrok http 5005
   ```
3. Copy the **Forwarding** URL (it starts with `https://` and looks like `https://a1b2-34-56-78.ngrok-free.app`).

---

## Step 5: Configure the Webhook in Twilio
1. Go back to the **Twilio Console > Messaging > Senders > WhatsApp Sandbox Settings**.
2. Paste your ngrok URL with `/api/whatsapp/webhook` appended in the **"WHEN A MESSAGE COMES IN"** input field.
   - Example: `https://a1b2-34-56-78.ngrok-free.app/api/whatsapp/webhook`
3. Ensure the dropdown next to it is set to **HTTP POST**.
4. Click **Save** at the bottom of the page.

---

## Step 6: Start Chatting!
Send a WhatsApp message to the Twilio number.
- **English Query Example**: `"What subsidies are available for drip irrigation?"`
- **Kannada Query Example**: `"ಸಬ್ಸಿಡಿ ಬಗ್ಗೆ ಮಾಹಿತಿ ಕೊಡಿ"` (Give info about subsidies)
- **Ollama Mode**: If you have Ollama running locally with `gemma2:2b`, the bot will reply dynamically using the AI consultant prompt!
- **Fallback Mode**: If Ollama is offline, the backend will automatically process keywords and return structured replies with official registration links.
