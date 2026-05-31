// ─────────────────────────────────────────────────────────
//  index.js  —  Raithamithra WhatsApp & Voice Backend Server
// ─────────────────────────────────────────────────────────

const express = require('express');
const cors = require('cors');
const twilio = require('twilio');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const OTP_STORE = new Map();
const OTP_EXPIRY_MS = Number(process.env.OTP_EXPIRY_MINUTES || 5) * 60 * 1000;

// Enable CORS and Urlencoded parser (Twilio requests are Urlencoded POST)
app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

function getTwilioClient() {
  return twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

function normalizeIndianPhone(phoneNumber = '') {
  const digits = String(phoneNumber).replace(/\D/g, '');
  const withoutPrefix = digits.startsWith('91') && digits.length > 10 ? digits.slice(2) : digits;
  if (withoutPrefix.length !== 10) return null;
  return `+91${withoutPrefix}`;
}

function createOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// ── Schemes / Subsidy Data (with Official URLs) ───────────
const SCHEMES_DATABASE = {
  pmKisan: {
    name: {
      en: "PM Kisan Samman Nidhi + FRUITS Karnataka",
      kn: "ಪಿಎಂ ಕಿಸಾನ್ ಸಮ್ಮಾನ್ ನಿಧಿ + ಕರ್ನಾಟಕ ಫ್ರೂಟ್ಸ್"
    },
    url: "https://fruits.karnataka.gov.in/",
    desc: {
      en: "Provides ₹6,000/year from Central Government + ₹4,000/year from Karnataka Government directly to Aadhaar-seeded accounts via DBT.",
      kn: "ಕೇಂದ್ರದ ₹೬,೦೦೦ ಮತ್ತು ರಾಜ್ಯದ ಹೆಚ್ಚುವರಿ ₹೪,೦೦೦ ಹಣವನ್ನು ನೇರವಾಗಿ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ಜಮೆ ಮಾಡಲಾಗುತ್ತದೆ."
    },
    docs: {
      en: "FRUITS FID Number, Aadhaar Card, Land RTC (Pahani), Aadhaar-linked Bank Passbook.",
      kn: "ಫ್ರೂಟ್ಸ್ FID ಸಂಖ್ಯೆ, ಆಧಾರ್ ಕಾರ್ಡ್ ಪ್ರತಿ, ಭೂಮಿಯ ಪಹಣಿ (RTC), ಆಧಾರ್ ಜೋಡಣೆಯ ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್."
    }
  },
  vidyaNidhi: {
    name: {
      en: "Chief Minister Raitha Vidya Nidhi Scholarship",
      kn: "ಮುಖ್ಯಮಂತ್ರಿ ರೈತ ವಿದ್ಯಾನಿಧಿ ವಿದ್ಯಾರ್ಥಿವೇತನ"
    },
    url: "https://ssp.postmatric.karnataka.gov.in/",
    desc: {
      en: "Annual scholarship ranging from ₹2,000 to ₹11,000 for children of registered farmers pursuing higher education.",
      kn: "ನೋಂದಾಯಿತ ರೈತರ ಮಕ್ಕಳು ಉನ್ನತ ಶಿಕ್ಷಣವನ್ನು ಮುಂದುವರಿಸಲು ವಾರ್ಷಿಕ ₹೨,೦೦ ರಿಂದ ₹೧೧,೦೦೦ ರವರೆಗೆ ಪ್ರೋತ್ಸಾಹಧನ."
    },
    docs: {
      en: "State Scholarship Portal (SSP) ID, FRUITS Farmer FID, Aadhaar, College Fee Receipt.",
      kn: "ರಾಜ್ಯ ವಿದ್ಯಾರ್ಥಿವೇತನ ಪೋರ್ಟಲ್ (SSP) ಐಡಿ, ಪೋಷಕರ ಫ್ರೂಟ್ಸ್ FID, ಆಧಾರ್ ಕಾರ್ಡ್, ಕಾಲೇಜು ಪ್ರವೇಶ ರಶೀದಿ."
    }
  },
  dripIrrigation: {
    name: {
      en: "Karnataka Micro-Irrigation Drip Subsidy",
      kn: "ಹನಿ ಮತ್ತು ತುಂತುರು ನೀರಾವರಿ ಸಬ್ಸಿಡಿ ಯೋಜನೆ"
    },
    url: "https://krishimaratavahini.karnataka.gov.in/",
    desc: {
      en: "Provides up to 90% subsidy for SC/ST farmers and 75% for general category farmers on premium drip and sprinkler equipment.",
      kn: "ಹನಿ ನೀರಾವರಿ ಅಳವಡಿಕೆಗೆ ಪರಿಶಿಷ್ಟ ಜಾತಿ/ಪಂಗಡದ ರೈತರಿಗೆ ಶೇ. ೯೦ ಹಾಗೂ ಇತರ ರೈತರಿಗೆ ಶೇ. ೭೫ ರಷ್ಟು ಸಬ್ಸಿಡಿ ನೀಡುತ್ತದೆ."
    },
    docs: {
      en: "Land RTC (Pahani), Water Source Certificate, Soil/Water Test Report, FRUITS FID.",
      kn: "ಭೂಮಿಯ ಪಹಣಿ (RTC), ನೀರಾವರಿ ಮೂಲ ಪತ್ರ, ಮಣ್ಣು ಮತ್ತು ನೀರು ಪರೀಕ್ಷಾ ವರದಿ, ಫ್ರೂಟ್ಸ್ FID."
    }
  },
  krishiBhagya: {
    name: {
      en: "Krishi Bhagya Yojana",
      kn: "ಕೃಷಿ ಭಾಗ್ಯ ಯೋಜನೆ"
    },
    url: "https://kaebg.karnataka.gov.in/",
    desc: {
      en: "80% to 90% subsidy for constructing farm ponds (Krishi Honda), polythene linings, and purchasing diesel/solar pump sets in rain-fed areas.",
      kn: "ಮಳೆ ಆಶ್ರಿತ ಒಣ ಕೃಷಿ ಪ್ರದೇಶಗಳಲ್ಲಿ ಕೃಷಿ ಹೊಂಡ ನಿರ್ಮಾಣ ಮತ್ತು ಪಂಪ್‌ಸೆಟ್‌ಗಳಿಗೆ ಶೇ. ೮೦ ರಿಂದ ಶೇ. ೯೦ ರಷ್ಟು ಸಹಾಯಧನ."
    },
    docs: {
      en: "Pahani (RTC), FRUITS FID, Bank Passbook, Aadhaar Copy.",
      kn: "ಭೂಮಿಯ ಪಹಣಿ (RTC), ಫ್ರೂಟ್ಸ್ FID, ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ ಪ್ರತಿ, ಆಧಾರ್ ಕಾರ್ಡ್."
    }
  },
  ksheeraDhare: {
    name: {
      en: "Ksheera Dhare Scheme (KMF Support)",
      kn: "ಕ್ಷೀರೆ ಧಾರೆ ಯೋಜನೆ (KMF ಬೆಂಬಲ)"
    },
    url: "https://www.manmul.coop/",
    desc: {
      en: "Provides an additional government cash bonus of ₹5 per liter of milk supplied to KMF cooperative societies.",
      kn: "ಕೆಎಂಎಫ್ ಸಹಕಾರಿ ಸಂಘಗಳಿಗೆ ಸರಬರಾಜು ಮಾಡುವ ಹಾಲಿನ ಮೇಲೆ ಪ್ರತಿ ಲೀಟರ್‌ಗೆ ಹೆಚ್ಚುವರಿ ₹೫ ಪ್ರೋತ್ಸಾಹಧನ ನೀಡಲಾಗುತ್ತದೆ."
    },
    docs: {
      en: "Milk Cooperative Society Passbook, KMF Member Card, Bank account details, Aadhaar Card.",
      kn: "ಹಾಲು ಸಹಕಾರ ಸಂಘದ ಪಾಸ್‌ಬುಕ್, ಕೆಎಂಎಫ್ ಸದಸ್ಯತ್ವ ಕಾರ್ಡ್, ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ ಪ್ರತಿ, ಆಧಾರ್ ಕಾರ್ಡ್."
    }
  }
};

// ── In-Memory Session Store (per WhatsApp number) ─────────
const USER_SESSIONS = {};

function getSession(phone) {
  if (!USER_SESSIONS[phone]) USER_SESSIONS[phone] = { state: 'new', lang: null };
  return USER_SESSIONS[phone];
}

// ── Fallback Q&A Database (If Ollama is Offline) ─────────
const FALLBACK_ANSWERS = {
  en: {
    welcome: "Welcome to KisaanVani AI Bot! 🌾 I am your senior agricultural consultant for Mandya.\n\nYou can ask me about:\n1. Subsidies (e.g. 'Drip Irrigation subsidy', 'Scholarship')\n2. Mandi Prices (e.g. 'Live Paddy prices')\n3. Crop Diseases (e.g. 'Paddy Blast treatment')\n4. Weather warnings\n\nReply with what you want to grow or check today!",
    mandi: "Mandya Mandi Live Prices (Updated 11:00 AM daily):\n🌾 *Paddy (Jyothi)*: ₹2,350 - ₹2,580 / Quintal\n🌾 *Ragi*: ₹3,850 - ₹4,100 / Quintal\n🌽 *Maize*: ₹1,950 - ₹2,100 / Quintal\n🎋 *Sugarcane (FRP)*: ₹3,150 / Ton\n🍯 *Jaggery (Mandya Spl)*: ₹4,200 - ₹4,600 / Quintal",
    paddy: "🌾 Paddy Crop Advisory:\n• *Sowing Period*: June - July (Kharif).\n• *Varieties*: Jaya, Bheema, Jyothi, MTU 1001.\n• *Disease*: Blast Disease (grey spindle-shaped lesions on leaves).\n• *Control*: Spray Tricyclazole 75 WP @ 0.6g per liter of water.",
    ragi: "🌾 Ragi Crop Advisory (Mandya dry tracts):\n• *Sowing Period*: July - August.\n• *Varieties*: GPU 28, GPU 48, Indaf 9.\n• *Fertilizer*: Apply 50:40:25 NPK per hectare. Seeds available at RSK with subsidy.",
    weather: "🌦️ Mandya Taluk Weather Warning:\n• Rainfall expected in Maddur and Malavalli taluks in the next 48 hours.\n• *Advisory*: Ensure proper field drainage, postpone fertilizer application by 2 days.",
    subsidies: `Active Subsidies in Karnataka:\n\n1. *PM Kisan + FRUITS*\nLink: ${SCHEMES_DATABASE.pmKisan.url}\n\n2. *CM Raitha Vidya Nidhi Scholarship*\nLink: ${SCHEMES_DATABASE.vidyaNidhi.url}\n\n3. *Drip Irrigation Subsidy*\nLink: ${SCHEMES_DATABASE.dripIrrigation.url}\n\n4. *Krishi Bhagya Yojana*\nLink: ${SCHEMES_DATABASE.krishiBhagya.url}\n\n5. *Ksheera Dhare (KMF Bonus)*\nLink: ${SCHEMES_DATABASE.ksheeraDhare.url}\n\nTo view documentation and details for a specific scheme, reply with the scheme name!`
  },
  kn: {
    welcome: "ಕಿಸಾನ್‌ವಾಣಿ AI ಸಹಾಯಕ್ಕೆ ಸ್ವಾಗತ! 🌾 ನಾನು ನಿಮ್ಮ ಮಂಡ್ಯದ ಹಿರಿಯ ಕೃಷಿ ಸಲಹೆಗಾರ.\n\nನೀವು ಈ ಕೆಳಗಿನವುಗಳ ಬಗ್ಗೆ ಕೇಳಬಹುದು:\n1. ಸಬ್ಸಿಡಿ ಯೋಜನೆಗಳು (ಉದಾ: 'ಹನಿ ನೀರಾವರಿ ಸಬ್ಸಿಡಿ', 'ವಿದ್ಯಾರ್ಥಿವೇತನ')\n2. ಮಾರುಕಟ್ಟೆ ಧಾರಣೆ (ಉದಾ: 'ಭತ್ತದ ಬೆಲೆ')\n3. ಬೆಳೆ ರೋಗಗಳು (ಉದಾ: 'ಭತ್ತದ ಬೆಂಕಿ ರೋಗ ನಿಯಂತ್ರಣ')\n4. ಹವಾಮಾನ ಮಾಹಿತಿ\n\nಇಂದು ಯಾವ ಮಾಹಿತಿಯನ್ನು ತಿಳಿಯಲು ಬಯಸುತ್ತೀರಿ?",
    mandi: "ಮಂಡ್ಯ ಮಾರುಕಟ್ಟೆ ಲೈವ್ ಬೆಲೆಗಳು (ಪ್ರತಿದಿನ ಬೆಳಿಗ್ಗೆ 11:00 ಕ್ಕೆ ಅಪ್‌ಡೇಟ್ ಆಗುತ್ತದೆ):\n🌾 *ಭತ್ತ (ಜ್ಯೋತಿ)*: ₹೨,೩೫೦ - ₹೨,೫೮೦ / ಕ್ವಿಂಟಲ್\n🌾 *ರಾಗಿ*: ₹೩,೮೫೦ - ₹೪,೧೦೦ / ಕ್ವಿಂಟಲ್\n🌽 *ಜೋಳ*: ₹೧,೯೫೦ - ₹೨,೧೦೦ / ಕ್ವಿಂಟಲ್\n🎋 *ಕಬ್ಬು*: ₹೩,೧೫೦ / ಟನ್\n🍯 *ಬೆಲ್ಲ (ಮಂಡ್ಯ ವಿಶೇಷ)*: ₹೪,೨೦೦ - ₹೪,೬೦೦ / ಕ್ವಿಂಟಲ್",
    paddy: "🌾 ಭತ್ತದ ಬೆಳೆ ಸಲಹೆಗಳು:\n• *ಬಿತ್ತನೆ ಕಾಲ*: ಜೂನ್ - ಜುಲೈ (ಮುಂಗಾರು).\n• *ಬೀಜಗಳು*: ಜಯ, ಭೀಮಾ, ಜ್ಯೋತಿ, ಎಂಟಿಯು ೧೦೦೧.\n• *ರೋಗ*: ಬೆಂಕಿ ರೋಗ (Blast). ಎಲೆಗಳ ಮೇಲೆ ನೂಲಿನ ಆಕಾರದ ಬೂದು ಚುಕ್ಕೆಗಳು.\n• *ನಿಯಂತ್ರಣ*: ಟ್ರೈಸೈಕ್ಲಾಜೋಲ್ ೭೫ WP ಅನ್ನು ಪ್ರತಿ ಲೀಟರ್ ನೀರಿಗೆ ೦.೬ ಗ್ರಾಂ ನಂತೆ ಮಿಶ್ರಣ ಮಾಡಿ ಸಿಂಪಡಿಸಿ.",
    ragi: "🌾 ರಾಗಿ ಬೆಳೆ ಸಲಹೆಗಳು (ಮಂಡ್ಯ ಒಣ ವಲಯಗಳು):\n• *ಬಿತ್ತನೆ ಕಾಲ*: ಜುಲೈ - ಆಗಸ್ಟ್.\n• *ಬೀಜಗಳು*: ಜಿಪಿಯು ೨೮, ಜಿಪಿಯು ೪೮, ಇಂದಾಫ್ ೯.\n• *ಗೊಬ್ಬರ*: ಹೆಕ್ಟೇರ್‌ಗೆ ೫೦:೪೦:೨೫ NPK ಒದಗಿಸಿ. ಆರ್.ಎಸ್.ಕೆ ಯಲ್ಲಿ ಸಬ್ಸಿಡಿ ದರದಲ್ಲಿ ಬೀಜಗಳು ಲಭ್ಯವಿವೆ.",
    weather: "🌦️ ಮಂಡ್ಯ ತಾಲೂಕು ಹವಾಮಾನ ಸಲಹೆ:\n• ಮುಂದಿನ ೪೮ ಗಂಟೆಗಳಲ್ಲಿ ಮದ್ದೂರು ಮತ್ತು ಮಳವಳ್ಳಿ ತಾಲೂಕಿನಲ್ಲಿ ಮಳೆಯಾಗುವ ಸಾಧ್ಯತೆ ಇದೆ.\n• *ಸಲಹೆ*: ಹೊಲದಲ್ಲಿ ನೀರು ನಿಲ್ಲದಂತೆ ಕಾಲುವೆಗಳನ್ನು ಸ್ವಚ್ಛಗೊಳಿಸಿ. ಗೊಬ್ಬರವನ್ನು ೨ ದಿನ ತಡೆದು ಹಾಕಿ.",
    subsidies: `ಕರ್ನಾಟಕದ ಸಕ್ರಿಯ ಸಬ್ಸಿಡಿ ಮತ್ತು ಯೋಜನೆಗಳು:\n\n1. *ಪಿಎಂ ಕಿಸಾನ್ + ಫ್ರೂಟ್ಸ್*\nಲಿಂಕ್: ${SCHEMES_DATABASE.pmKisan.url}\n\n2. *CM ರೈತ ವಿದ್ಯಾನಿಧಿ ವಿದ್ಯಾರ್ಥಿವೇತನ*\nಲಿಂಕ್: ${SCHEMES_DATABASE.vidyaNidhi.url}\n\n3. *ಹನಿ ನೀರಾವರಿ ಸಬ್ಸಿಡಿ*\nಲಿಂಕ್: ${SCHEMES_DATABASE.dripIrrigation.url}\n\n4. *ಕೃಷಿ ಭಾಗ್ಯ ಯೋಜನೆ*\nಲಿಂಕ್: ${SCHEMES_DATABASE.krishiBhagya.url}\n\n5. *ಕ್ಷೀರೆ ಧಾರೆ (ಹಾಲಿನ ಪ್ರೋತ್ಸಾಹಧನ)*\nಲಿಂಕ್: ${SCHEMES_DATABASE.ksheeraDhare.url}\n\nಯಾವುದೇ ನಿರ್ದಿಷ್ಟ ಯೋಜನೆಯ ದಾಖಲೆಗಳು ಮತ್ತು ವಿವರಗಳನ್ನು ಪಡೆಯಲು ಆ ಯೋಜನೆಯ ಹೆಸರನ್ನು ಟೈಪ್ ಮಾಡಿ!`
  },
  hi: {
    welcome: "किसानवाणी AI बॉट में आपका स्वागत है! 🌾 मैं मंड्या के लिए आपका वरिष्ठ कृषि सलाहकार हूं।\n\nआप इनके बारे में पूछ सकते हैं:\n1. *सब्सिडी योजनाएं* (जैसे 'ड्रिप सिंचाई सब्सिडी', 'छात्रवृत्ति')\n2. *मंडी भाव* (जैसे 'धान का भाव')\n3. *फसल रोग* (जैसे 'धान ब्लास्ट उपचार')\n4. *मौसम चेतावनी*\n\nआज आप क्या जानना चाहते हैं? पूछिए!",
    mandi: "मंड्या मंडी के ताजा भाव (प्रतिदिन सुबह 11:00 बजे अपडेट):\n🌾 *धान (ज्योति)*: ₹2,350 - ₹2,580 / क्विंटल\n🌾 *रागी*: ₹3,850 - ₹4,100 / क्विंटल\n🌽 *मक्का*: ₹1,950 - ₹2,100 / क्विंटल\n🎋 *गन्ना (FRP)*: ₹3,150 / टन\n🍯 *गुड़ (मंड्या विशेष)*: ₹4,200 - ₹4,600 / क्विंटल",
    paddy: "🌾 मंड्या के लिए धान की सलाह:\n• *बुआयी का समय*: जून-जुलाई (खरीफ)।\n• *किस्में*: जया, भीमा, ज्योति, MTU 1001।\n• *ब्लास्ट रोग*: पत्तियों पर धुरी के आकार के धब्बे।\n• *उपचार*: ट्राईसाइक्लाज़ोल 75 WP 0.6 ग्राम/लीटर पानी में घोलकर छिड़काव करें।",
    ragi: "🌾 मंड्या शुष्क क्षेत्रों के लिए रागी की सलाह:\n• *बुआयी का समय*: जुलाई-अगस्त।\n• *किस्में*: GPU 28, GPU 48, Indaf 9।\n• *खाद*: प्रति हेक्टेयर 50:40:25 NPK।\n• राइता संपर्क केंद्र से सब्सिडी दर पर प्रमाणित बीज लें।",
    weather: "🌦️ मंड्या तालुक मौसम सलाह:\n• अगले 48 घंटों में मद्दूर और मलावल्लि तालुकों में बारिश की संभावना।\n• *सुझाव*: जल निकासी चैनल साफ करें। 2 दिन बाद खाद डालें।",
    subsidies: `कर्नाटक में उपलब्ध सब्सिडी और योजनाएं:\n\n1. *PM किसान + FRUITS*\nलिंक: ${SCHEMES_DATABASE.pmKisan.url}\n\n2. *CM रैथा विद्या निधि छात्रवृत्ति*\nलिंक: ${SCHEMES_DATABASE.vidyaNidhi.url}\n\n3. *ड्रिप सिंचाई सब्सिडी*\nलिंक: ${SCHEMES_DATABASE.dripIrrigation.url}\n\n4. *कृषि भाग्य योजना*\nलिंक: ${SCHEMES_DATABASE.krishiBhagya.url}\n\n5. *क्षीरे धारे (KMF बोनस)*\nलिंक: ${SCHEMES_DATABASE.ksheeraDhare.url}\n\nकिसी विशेष योजना की जानकारी के लिए उसका नाम टाइप करें!`
  }
};

// Helper: Detect script of incoming message
function detectScript(text) {
  if (/[\u0C80-\u0CFF]/.test(text)) return 'kn'; // Kannada Unicode block
  if (/[\u0900-\u097F]/.test(text)) return 'hi'; // Devanagari / Hindi Unicode block
  return 'en';
}

// Helper: Clean formatting for text-to-speech
function makeVoiceFriendly(text) {
  if (!text) return '';
  return text
    .replace(/\*/g, '')                      // Remove asterisks
    .replace(/#/g, '')                      // Remove hashes
    .replace(/https?:\/\/\S+/g, '')          // Remove URLs
    .replace(/•/g, '')                      // Remove bullet points
    .replace(/[\n\r]+/g, ' ')               // Replace newlines with spaces
    .trim();
}

function makeWhatsAppSafe(text, maxLength = 1400) {
  if (!text) return '';
  const cleaned = text.trim();
  if (cleaned.length <= maxLength) return cleaned;

  const suffix = "\n\nReply with a specific crop, subsidy, or cost question for more details.";
  return `${cleaned.slice(0, maxLength - suffix.length - 3).trim()}...${suffix}`;
}

function getQuickWhatsAppAdvisory(query, lang) {
  const isRagi = query.includes('ragi') || query.includes('millet') || query.includes('ರಾಗಿ') || query.includes('बाजरा');
  const wantsPlan = query.includes('fertilizer') || query.includes('fertiliser') || query.includes('fretilizer') ||
    query.includes('subsidy') || query.includes('subcid') || query.includes('hectare') || query.includes('cultivat') ||
    query.includes('ಗೊಬ್ಬರ') || query.includes('ಸಬ್ಸಿಡಿ') || query.includes('खाद') || query.includes('सब्सिडी');

  if (!isRagi || !wantsPlan) return null;

  if (lang === 'kn') {
    return "🌾 *ರಾಗಿ ಯೋಜನೆ - 2 ಹೆಕ್ಟೇರ್*\n• ಮೊದಲು ಮಣ್ಣು ಪರೀಕ್ಷೆ ಮಾಡಿಸಿ; ಅದಕ್ಕೆ ತಕ್ಕಂತೆ ಗೊಬ್ಬರ ಪ್ರಮಾಣ ಸರಿಪಡಿಸಿ.\n• ಸಾಮಾನ್ಯವಾಗಿ ಹೆಕ್ಟೇರ್‌ಗೆ 50:40:25 NPK ಶಿಫಾರಸು. ಬಿತ್ತುವಾಗ ಪೂರ್ಣ P,K + ಅರ್ಧ N ನೀಡಿ; ಉಳಿದ N ಅನ್ನು 25-30 ದಿನಗಳಲ್ಲಿ ನೀಡಿ.\n• ಉತ್ತಮ ತಳಿಗಳು: GPU 28, GPU 48. ಜುಲೈ-ಆಗಸ್ಟ್ ಬಿತ್ತನೆ ಸೂಕ್ತ.\n• ಕಳೆ ನಿಯಂತ್ರಣ: 20 ಮತ್ತು 35 ದಿನಗಳಲ್ಲಿ ಒಂದು ಬಾರಿ ಕಳೆ ತೆಗೆಯಿರಿ.\n• ಸಬ್ಸಿಡಿ: ಬೀಜ/ಯಂತ್ರೋಪಕರಣ/ನೀರಾವರಿಗಾಗಿ ಹತ್ತಿರದ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರ ಅಥವಾ FRUITS FID ಮೂಲಕ ವಿಚಾರಿಸಿ.\n🔗 https://fruits.karnataka.gov.in/";
  }

  if (lang === 'hi') {
    return "🌾 *रागी योजना - 2 हेक्टेयर*\n• पहले मिट्टी की जांच कराएं; उसी के हिसाब से खाद तय करें.\n• सामान्य सलाह: 50:40:25 NPK प्रति हेक्टेयर. बुआई के समय पूरा P,K + आधा N दें; बाकी N 25-30 दिन बाद दें.\n• अच्छी किस्में: GPU 28, GPU 48. जुलाई-अगस्त बुआई के लिए अच्छा समय है.\n• खरपतवार नियंत्रण: 20 और 35 दिन पर निराई करें.\n• सब्सिडी: बीज/उपकरण/सिंचाई के लिए नजदीकी Raitha Samparka Kendra या FRUITS FID से आवेदन करें.\n🔗 https://fruits.karnataka.gov.in/";
  }

  return "🌾 *Ragi plan for 2 hectares*\n• First do a soil test; adjust fertilizer from that report.\n• General dose: 50:40:25 NPK per hectare. Apply full P,K + half N at sowing; apply remaining N after 25-30 days.\n• Good varieties for Karnataka dry zones: GPU 28, GPU 48. Best sowing window: July-August.\n• Weed control: hand weed/intercultivate around 20 and 35 days.\n• Subsidies: check seed, equipment, and irrigation support through your nearest Raitha Samparka Kendra using FRUITS FID.\n🔗 https://fruits.karnataka.gov.in/";
}

// Helper: Query Ollama Gemma 2B local instance
async function queryOllama(prompt, systemPrompt, timeoutMs = 8000) {
  const host = process.env.OLLAMA_HOST || 'http://127.0.0.1:11434';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${host}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model: 'gemma2:2b',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt }
        ],
        stream: false
      })
    });
    if (response.ok) {
      const data = await response.json();
      return data.message?.content || null;
    }
  } catch (err) {
    console.warn('[Ollama unavailable or slow] Connecting to fallback mock database.');
  } finally {
    clearTimeout(timeout);
  }
  return null;
}

// Language selection prompt (sent after welcome)
const LANG_SELECT_PROMPT = `🌐 *Please select your preferred language / ಭಾಷೆ ಆಯ್ಕೆ ಮಾಡಿ / भाषा चुनें:*

Reply with:
*1* → 🇬🇧 English
*2* → 🇮🇳 ಕನ್ನಡ (Kannada)
*3* → 🇮🇳 हिंदी (Hindi)`;

// ── Webhook Endpoint ──────────────────────────────────────
app.post('/api/whatsapp/webhook', async (req, res) => {
  const twiml = new twilio.twiml.MessagingResponse();
  const userMessage = req.body.Body || '';
  const fromWhatsAppNumber = req.body.From || '';
  const profileName = req.body.ProfileName || 'Farmer';

  console.log(`[WhatsApp Incoming] Message from ${fromWhatsAppNumber} (${profileName}): "${userMessage}"`);

  const session = getSession(fromWhatsAppNumber);
  const trimmedMsg = userMessage.trim();
  const trimmedLower = trimmedMsg.toLowerCase();

  // ── STEP 1: Greeting → Send welcome + language prompt ────
  const GREETINGS = [
    'hi', 'hello', 'hey', 'greetings', 'namaste', 'namaskara', 'start',
    'ಹಾಯ್', 'ಹಲೋ', 'ನಮಸ್ಕಾರ', 'ನಮಸ್ತೆ', 'ನಮಸ್ಕಾರಗಳು',
    'नमस्ते', 'हाय', 'नमस्कार', 'शुरू'
  ];
  if (GREETINGS.includes(trimmedLower)) {
    session.state = 'awaiting_lang';
    session.lang = null;
    twiml.message(LANG_SELECT_PROMPT);
    res.type('text/xml');
    return res.send(twiml.toString());
  }

  // ── STEP 2: Language selection reply (1 / 2 / 3) ─────────
  if (session.state === 'awaiting_lang') {
    const langMap = { '1': 'en', '2': 'kn', '3': 'hi' };
    const chosen = langMap[trimmedMsg];
    if (chosen) {
      session.lang = chosen;
      session.state = 'active';
      twiml.message(FALLBACK_ANSWERS[chosen].welcome);
      res.type('text/xml');
      return res.send(twiml.toString());
    } else {
      // Invalid selection — re-prompt
      twiml.message("❌ Invalid choice. Please reply *1* for English, *2* for ಕನ್ನಡ, or *3* for हिंदी.");
      res.type('text/xml');
      return res.send(twiml.toString());
    }
  }

  // ── STEP 3: Active conversation — use session language ───
  const lang = session.lang || detectScript(userMessage);
  const query = userMessage.toLowerCase();
  
  let responseText = '';
  let urlToAppend = '';

  if (query.includes('pm kisan') || query.includes('fruits') || query.includes('ಫ್ರೂಟ್ಸ್') || query.includes('ಕಿಸಾನ್ ಸಮ್ಮಾನ್') || query.includes('पीएम किसान') || query.includes('फ्रूट्स')) {
    urlToAppend = SCHEMES_DATABASE.pmKisan.url;
    responseText = lang === 'kn'
      ? `📄 *${SCHEMES_DATABASE.pmKisan.name.kn}*:\n• ವಿವರ: ${SCHEMES_DATABASE.pmKisan.desc.kn}\n• ಅಗತ್ಯ ದಾಖಲೆಗಳು: ${SCHEMES_DATABASE.pmKisan.docs.kn}\n\n🔗 ಅರ್ಜಿ ಲಿಂಕ್: ${urlToAppend}`
      : lang === 'hi'
      ? `📄 *${SCHEMES_DATABASE.pmKisan.name.en}*:\n• विवरण: ${SCHEMES_DATABASE.pmKisan.desc.en}\n• आवश्यक दस्तावेज़: ${SCHEMES_DATABASE.pmKisan.docs.en}\n\n🔗 आवेदन लिंक: ${urlToAppend}`
      : `📄 *${SCHEMES_DATABASE.pmKisan.name.en}*:\n• Description: ${SCHEMES_DATABASE.pmKisan.desc.en}\n• Required Documents: ${SCHEMES_DATABASE.pmKisan.docs.en}\n\n🔗 Application Link: ${urlToAppend}`;
  } else if (query.includes('vidya') || query.includes('scholarship') || query.includes('ವಿದ್ಯಾರ್ಥಿವೇತನ') || query.includes('ವಿದ್ಯಾನಿಧಿ') || query.includes('छात्रवृत्ति') || query.includes('विद्यानिधि')) {
    urlToAppend = SCHEMES_DATABASE.vidyaNidhi.url;
    responseText = lang === 'kn'
      ? `📄 *${SCHEMES_DATABASE.vidyaNidhi.name.kn}*:\n• ವಿವರ: ${SCHEMES_DATABASE.vidyaNidhi.desc.kn}\n• ಅಗತ್ಯ ದಾಖಲೆಗಳು: ${SCHEMES_DATABASE.vidyaNidhi.docs.kn}\n\n🔗 ವಿದ್ಯಾರ್ಥಿವೇತನ ಲಿಂಕ್: ${urlToAppend}`
      : lang === 'hi'
      ? `📄 *${SCHEMES_DATABASE.vidyaNidhi.name.en}*:\n• विवरण: ${SCHEMES_DATABASE.vidyaNidhi.desc.en}\n• आवश्यक दस्तावेज़: ${SCHEMES_DATABASE.vidyaNidhi.docs.en}\n\n🔗 छात्रवृत्ति पोर्टल लिंक: ${urlToAppend}`
      : `📄 *${SCHEMES_DATABASE.vidyaNidhi.name.en}*:\n• Description: ${SCHEMES_DATABASE.vidyaNidhi.desc.en}\n• Required Documents: ${SCHEMES_DATABASE.vidyaNidhi.docs.en}\n\n🔗 Scholarship Portal Link: ${urlToAppend}`;
  } else if (query.includes('drip') || query.includes('irrigation') || query.includes('ಹನಿ ನೀರಾವರಿ') || query.includes('ತುಂತುರು') || query.includes('ड्रिप') || query.includes('सिंचाई')) {
    urlToAppend = SCHEMES_DATABASE.dripIrrigation.url;
    responseText = lang === 'kn'
      ? `📄 *${SCHEMES_DATABASE.dripIrrigation.name.kn}*:\n• ವಿವರ: ${SCHEMES_DATABASE.dripIrrigation.desc.kn}\n• ಅಗತ್ಯ ದಾಖಲೆಗಳು: ${SCHEMES_DATABASE.dripIrrigation.docs.kn}\n\n🔗 ಸಬ್ಸಿಡಿ ನೋಂದಣಿ ಲಿಂಕ್: ${urlToAppend}`
      : lang === 'hi'
      ? `📄 *${SCHEMES_DATABASE.dripIrrigation.name.en}*:\n• विवरण: ${SCHEMES_DATABASE.dripIrrigation.desc.en}\n• आवश्यक दस्तावेज़: ${SCHEMES_DATABASE.dripIrrigation.docs.en}\n\n🔗 सब्सिडी पंजीकरण लिंक: ${urlToAppend}`
      : `📄 *${SCHEMES_DATABASE.dripIrrigation.name.en}*:\n• Description: ${SCHEMES_DATABASE.dripIrrigation.desc.en}\n• Required Documents: ${SCHEMES_DATABASE.dripIrrigation.docs.en}\n\n🔗 Subsidy Registration Link: ${urlToAppend}`;
  } else if (query.includes('bhagya') || query.includes('pond') || query.includes('ಭಾಗ್ಯ') || query.includes('ಹೊಂಡ') || query.includes('कृषि भाग्य') || query.includes('तालाब')) {
    urlToAppend = SCHEMES_DATABASE.krishiBhagya.url;
    responseText = lang === 'kn'
      ? `📄 *${SCHEMES_DATABASE.krishiBhagya.name.kn}*:\n• ವಿವರ: ${SCHEMES_DATABASE.krishiBhagya.desc.kn}\n• ಅಗತ್ಯ ದಾಖಲೆಗಳು: ${SCHEMES_DATABASE.krishiBhagya.docs.kn}\n\n🔗 ಕೃಷಿಭಾಗ್ಯ ಪೋರ್ಟಲ್ ಲಿಂಕ್: ${urlToAppend}`
      : lang === 'hi'
      ? `📄 *${SCHEMES_DATABASE.krishiBhagya.name.en}*:\n• विवरण: ${SCHEMES_DATABASE.krishiBhagya.desc.en}\n• आवश्यक दस्तावेज़: ${SCHEMES_DATABASE.krishiBhagya.docs.en}\n\n🔗 कृषि भाग्य पोर्टल लिंक: ${urlToAppend}`
      : `📄 *${SCHEMES_DATABASE.krishiBhagya.name.en}*:\n• Description: ${SCHEMES_DATABASE.krishiBhagya.desc.en}\n• Required Documents: ${SCHEMES_DATABASE.krishiBhagya.docs.en}\n\n🔗 Krishi Bhagya Portal Link: ${urlToAppend}`;
  } else if (query.includes('ksheera') || query.includes('milk') || query.includes('ಹಾಲು') || query.includes('ಕ್ಷೀರೆ ಧಾರೆ') || query.includes('दूध') || query.includes('क्षीरे धारे')) {
    urlToAppend = SCHEMES_DATABASE.ksheeraDhare.url;
    responseText = lang === 'kn'
      ? `📄 *${SCHEMES_DATABASE.ksheeraDhare.name.kn}*:\n• ವಿವರ: ${SCHEMES_DATABASE.ksheeraDhare.desc.kn}\n• ಅಗತ್ಯ ದಾಖಲೆಗಳು: ${SCHEMES_DATABASE.ksheeraDhare.docs.kn}\n\n🔗 ಸಹಕಾರಿ ಒಕ್ಕೂಟ ಲಿಂಕ್: ${urlToAppend}`
      : lang === 'hi'
      ? `📄 *${SCHEMES_DATABASE.ksheeraDhare.name.en}*:\n• विवरण: ${SCHEMES_DATABASE.ksheeraDhare.desc.en}\n• आवश्यक दस्तावेज़: ${SCHEMES_DATABASE.ksheeraDhare.docs.en}\n\n🔗 सहकारी लिंक: ${urlToAppend}`
      : `📄 *${SCHEMES_DATABASE.ksheeraDhare.name.en}*:\n• Description: ${SCHEMES_DATABASE.ksheeraDhare.desc.en}\n• Required Documents: ${SCHEMES_DATABASE.ksheeraDhare.docs.en}\n\n🔗 Cooperative Link: ${urlToAppend}`;
  }

  // If a scheme matched, send the responseText immediately
  if (responseText) {
    twiml.message(makeWhatsAppSafe(responseText));
    res.type('text/xml');
    return res.send(twiml.toString());
  }

  const quickAdvisory = getQuickWhatsAppAdvisory(query, lang);
  if (quickAdvisory) {
    twiml.message(makeWhatsAppSafe(quickAdvisory));
    res.type('text/xml');
    return res.send(twiml.toString());
  }

  // If it wasn't a specific scheme override, run Ollama or fallback matches
  const systemPrompt = `You are KisaanVani, a senior agricultural consultant for Raithamithra in Mandya, Karnataka.
Your job is to assist farmers with detailed, professional, and practical advice on crop diseases, mandi prices, subsidies, and cultivation techniques.
Respond in the same language as the user query (English, Kannada, or Hindi).
Keep your answer under 900 characters for WhatsApp. Use 4-6 short bullets. Avoid long links unless they are official scheme links.
${lang === 'kn' ? 'IMPORTANT: When responding in Kannada, you must use PURE and NATIVE Kannada script only. Do not mix English words, do not use foreign scripts, and ensure high-quality local Kannada phrasing.' : ''}`;

  let botReply = await queryOllama(userMessage, systemPrompt, 7000);

  if (botReply) {
    responseText = botReply;
  } else {
    // Fallback Q&A database matches
    let fallbackText = FALLBACK_ANSWERS[lang].welcome;
    if (query.includes('subsidy') || query.includes('scheme') || query.includes('loan') || query.includes('ಸಬ್ಸಿಡಿ') || query.includes('ಯೋಜನೆ') || query.includes('सब्सिडी') || query.includes('योजना')) {
      fallbackText = FALLBACK_ANSWERS[lang].subsidies;
    } else if (query.includes('mandi') || query.includes('price') || query.includes('rate') || query.includes('ಮಂಡಿ') || query.includes('ಬೆಲೆ') || query.includes('ಧಾರಣೆ') || query.includes('भाव') || query.includes('मंडी')) {
      fallbackText = FALLBACK_ANSWERS[lang].mandi;
    } else if (query.includes('paddy') || query.includes('rice') || query.includes('ಭತ್ತ') || query.includes('ಅಕ್ಕಿ') || query.includes('धान') || query.includes('चावल')) {
      fallbackText = FALLBACK_ANSWERS[lang].paddy;
    } else if (query.includes('ragi') || query.includes('millet') || query.includes('ರಾಗಿ') || query.includes('ರಾಗಿ') || query.includes('बाजरा')) {
      fallbackText = FALLBACK_ANSWERS[lang].ragi;
    } else if (query.includes('weather') || query.includes('rain') || query.includes('ಹವಾಮಾನ') || query.includes('ಮಳೆ') || query.includes('मौसम') || query.includes('बारिश')) {
      fallbackText = FALLBACK_ANSWERS[lang].weather;
    }
    responseText = fallbackText;
  }

  twiml.message(makeWhatsAppSafe(responseText));
  res.type('text/xml');
  return res.send(twiml.toString());
});

// ── Auth OTP: send the same OTP through SMS and WhatsApp ───
app.post('/api/auth/send-otp', async (req, res) => {
  const e164Number = normalizeIndianPhone(req.body.phoneNumber);

  if (!e164Number) {
    return res.status(400).json({ error: 'Enter a valid 10-digit Indian phone number.' });
  }

  const otp = createOtp();
  const expiresAt = Date.now() + OTP_EXPIRY_MS;
  const minutes = Math.round(OTP_EXPIRY_MS / 60000);
  const message = `Your Raithamithra login OTP is ${otp}. It is valid for ${minutes} minutes. Do not share it with anyone.`;
  OTP_STORE.set(e164Number, { otp, expiresAt, attempts: 0 });

  const twilioClient = getTwilioClient();
  const smsFrom = process.env.TWILIO_PHONE_NUMBER;
  const whatsappFrom = process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886';
  const results = { sms: null, whatsapp: null };

  try {
    const sms = await twilioClient.messages.create({
      to: e164Number,
      from: smsFrom,
      body: message,
    });
    results.sms = { success: true, sid: sms.sid };
  } catch (err) {
    console.error('[Auth OTP] SMS failed:', err.message);
    results.sms = { success: false, error: err.message };
  }

  try {
    const whatsapp = await twilioClient.messages.create({
      to: `whatsapp:${e164Number}`,
      from: whatsappFrom,
      body: message,
    });
    results.whatsapp = { success: true, sid: whatsapp.sid };
  } catch (err) {
    console.error('[Auth OTP] WhatsApp failed:', err.message);
    results.whatsapp = { success: false, error: err.message };
  }

  if (!results.sms?.success && !results.whatsapp?.success) {
    OTP_STORE.delete(e164Number);
    return res.status(502).json({ error: 'Could not send OTP by SMS or WhatsApp.', results });
  }

  return res.json({
    success: true,
    phoneNumber: e164Number,
    message: 'OTP sent by SMS and WhatsApp.',
    results,
  });
});

app.post('/api/auth/verify-otp', (req, res) => {
  const e164Number = normalizeIndianPhone(req.body.phoneNumber);
  const otp = String(req.body.otp || '').replace(/\D/g, '');

  if (!e164Number || otp.length !== 6) {
    return res.status(400).json({ error: 'Phone number and 6-digit OTP are required.' });
  }

  const record = OTP_STORE.get(e164Number);
  if (!record || Date.now() > record.expiresAt) {
    OTP_STORE.delete(e164Number);
    return res.status(400).json({ error: 'OTP expired. Please request a new one.' });
  }

  record.attempts += 1;
  if (record.attempts > 5) {
    OTP_STORE.delete(e164Number);
    return res.status(429).json({ error: 'Too many OTP attempts. Please request a new one.' });
  }

  if (record.otp !== otp) {
    return res.status(400).json({ error: 'Incorrect OTP. Please try again.' });
  }

  OTP_STORE.delete(e164Number);
  return res.json({ success: true, phoneNumber: e164Number });
});

// ── Voice AI Endpoint: Initiate Call & Language Selection ──
app.post('/api/voice/init', (req, res) => {
  const voiceResponse = new twilio.twiml.VoiceResponse();
  
  const gather = voiceResponse.gather({
    numDigits: '1',
    action: '/api/voice/language',
    method: 'POST',
    timeout: 5
  });

  gather.say({ language: 'en-IN' }, "Welcome to Raithamithra KisaanVani Support. For English, press 1.");
  gather.say({ language: 'kn-IN' }, "ರೈತಮಿತ್ರ ಕಿಸಾನ್‌ವಾಣಿ ಸಹಾಯ ಕೇಂದ್ರಕ್ಕೆ ಸ್ವಾಗತ. ಕನ್ನಡಕ್ಕಾಗಿ ಎರಡನ್ನು ಒತ್ತಿರಿ.");
  gather.say({ language: 'hi-IN' }, "ರೈತಮಿತ್ರ ಕಿಸಾನ್‌ವಾಣಿ ಸಹಾಯ ಕೇಂದ್ರಕ್ಕೆ ಸ್ವಾಗತ. ಹಿಂದಿಗಾಗಿ ಮೂರನ್ನು ಒತ್ತಿರಿ.");

  // If timeout happens without pressing:
  voiceResponse.say({ language: 'en-IN' }, "We didn't receive any input. Goodbye.");
  voiceResponse.hangup();

  res.type('text/xml');
  return res.send(voiceResponse.toString());
});

// ── Voice AI Endpoint: Set Language and Prompt ─────────────
app.post('/api/voice/language', (req, res) => {
  const voiceResponse = new twilio.twiml.VoiceResponse();
  const digit = req.body.Digits || '';

  if (digit === '1') {
    voiceResponse.say({ language: 'en-IN' }, "You selected English. Please ask your crop question now.");
    // Gather user's spoken speech question in English
    const gather = voiceResponse.gather({
      input: 'speech',
      action: '/api/voice/webhook?lang=en',
      method: 'POST',
      timeout: 4,
      speechTimeout: 'auto',
      language: 'en-IN'
    });
    
    gather.say({ language: 'en-IN' }, "Please speak now.");
    voiceResponse.redirect('/api/voice/webhook?lang=en');
  } else if (digit === '2') {
    voiceResponse.say({ language: 'kn-IN' }, "ಕನ್ನಡವನ್ನು ಆಯ್ಕೆ ಮಾಡಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಈಗ ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಕೇಳಿ.");
    // Gather user's spoken speech question in Kannada
    const gather = voiceResponse.gather({
      input: 'speech',
      action: '/api/voice/webhook?lang=kn',
      method: 'POST',
      timeout: 4,
      speechTimeout: 'auto',
      language: 'kn-IN'
    });

    gather.say({ language: 'kn-IN' }, "ದಯವಿಟ್ಟು ಈಗ ಮಾತನಾಡಿ.");
    voiceResponse.redirect('/api/voice/webhook?lang=kn');
  } else if (digit === '3') {
    voiceResponse.say({ language: 'hi-IN' }, "आपने हिंदी चुनी है। कृपया अब अपना सवाल बोलें।");
    // Gather user's spoken speech question in Hindi
    const gather = voiceResponse.gather({
      input: 'speech',
      action: '/api/voice/webhook?lang=hi',
      method: 'POST',
      timeout: 4,
      speechTimeout: 'auto',
      language: 'hi-IN'
    });

    gather.say({ language: 'hi-IN' }, "कृपया अभी बोलें।");
    voiceResponse.redirect('/api/voice/webhook?lang=hi');
  } else {
    // Invalid digit pressed: redirect back to init
    voiceResponse.say({ language: 'en-IN' }, "Invalid option selected. Let's try again.");
    voiceResponse.redirect('/api/voice/init');
  }

  res.type('text/xml');
  return res.send(voiceResponse.toString());
});

// ── Voice AI Endpoint: Handle User Speech & Answer ────────
app.post('/api/voice/webhook', async (req, res) => {
  const voiceResponse = new twilio.twiml.VoiceResponse();
  const speechText = req.body.SpeechResult || '';
  const lang = req.query.lang || 'en';

  console.log(`[Voice Incoming] Transcribed speech (${lang}): "${speechText}"`);

  // If no speech heard, re-prompt the user
  if (!speechText.trim()) {
    const errorPrompt = lang === 'kn'
      ? "ನಮಗೆ ಯಾವುದೇ ಧ್ವನಿ ಕೇಳಿಸಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೊಮ್ಮೆ ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಕೇಳಿ."
      : lang === 'hi'
      ? "हमें आपकी आवाज़ सुनाई नहीं दी। कृपया अपना सवाल फिर से बोलें।"
      : "We didn't hear anything. Please speak your question again.";
    
    voiceResponse.say({ language: lang === 'kn' ? 'kn-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN' }, errorPrompt);
    const gather = voiceResponse.gather({
      input: 'speech',
      action: `/api/voice/webhook?lang=${lang}`,
      method: 'POST',
      timeout: 5,
      speechTimeout: 'auto',
      language: lang === 'kn' ? 'kn-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN'
    });
    gather.say({ language: lang === 'kn' ? 'kn-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN' }, lang === 'kn' ? "ದಯವಿಟ್ಟು ಈಗ ಮಾತನಾಡಿ." : lang === 'hi' ? "कृपया अभी बोलें।" : "Please speak now.");
    
    res.type('text/xml');
    return res.send(voiceResponse.toString());
  }

  // 1. Process the speech query using Ollama / Fallback database
  const query = speechText.toLowerCase();
  let answerText = '';

  // Apply specific scheme overrides containing links first
  if (query.includes('pm kisan') || query.includes('fruits') || query.includes('ಫ್ರೂಟ್ಸ್') || query.includes('ಕಿಸಾನ್ ಸಮ್ಮಾನ್') || query.includes('पीएम किसान') || query.includes('फ्रूट्स')) {
    answerText = lang === 'kn'
      ? `${SCHEMES_DATABASE.pmKisan.name.kn}. ${SCHEMES_DATABASE.pmKisan.desc.kn} ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಲಿಂಕ್: ${SCHEMES_DATABASE.pmKisan.url}`
      : lang === 'hi'
      ? `${SCHEMES_DATABASE.pmKisan.name.en}. ${SCHEMES_DATABASE.pmKisan.desc.en} आवेदन लिंक: ${SCHEMES_DATABASE.pmKisan.url}`
      : `${SCHEMES_DATABASE.pmKisan.name.en}. ${SCHEMES_DATABASE.pmKisan.desc.en} Application link: ${SCHEMES_DATABASE.pmKisan.url}`;
  } else if (query.includes('vidya') || query.includes('scholarship') || query.includes('ವಿದ್ಯಾರ್ಥಿವೇತನ') || query.includes('ವಿದ್ಯಾನಿಧಿ') || query.includes('छात्रवृत्ति') || query.includes('विद्यानिधि')) {
    answerText = lang === 'kn'
      ? `${SCHEMES_DATABASE.vidyaNidhi.name.kn}. ${SCHEMES_DATABASE.vidyaNidhi.desc.kn} ವಿದ್ಯಾರ್ಥಿವೇತನ ಲಿಂಕ್: ${SCHEMES_DATABASE.vidyaNidhi.url}`
      : lang === 'hi'
      ? `${SCHEMES_DATABASE.vidyaNidhi.name.en}. ${SCHEMES_DATABASE.vidyaNidhi.desc.en} छात्रवृत्ति लिंक: ${SCHEMES_DATABASE.vidyaNidhi.url}`
      : `${SCHEMES_DATABASE.vidyaNidhi.name.en}. ${SCHEMES_DATABASE.vidyaNidhi.desc.en} Scholarship link: ${SCHEMES_DATABASE.vidyaNidhi.url}`;
  } else if (query.includes('drip') || query.includes('irrigation') || query.includes('ಹನಿ ನೀರಾವರಿ') || query.includes('ತುಂತುರು') || query.includes('ड्रिप') || query.includes('सिंचाई')) {
    answerText = lang === 'kn'
      ? `${SCHEMES_DATABASE.dripIrrigation.name.kn}. ${SCHEMES_DATABASE.dripIrrigation.desc.kn} ಸಬ್ಸಿಡಿ ಲಿಂಕ್: ${SCHEMES_DATABASE.dripIrrigation.url}`
      : lang === 'hi'
      ? `${SCHEMES_DATABASE.dripIrrigation.name.en}. ${SCHEMES_DATABASE.dripIrrigation.desc.en} सब्सिडी पंजीकरण लिंक: ${SCHEMES_DATABASE.dripIrrigation.url}`
      : `${SCHEMES_DATABASE.dripIrrigation.name.en}. ${SCHEMES_DATABASE.dripIrrigation.desc.en} Subsidy registration link: ${SCHEMES_DATABASE.dripIrrigation.url}`;
  } else if (query.includes('bhagya') || query.includes('pond') || query.includes('ಭಾಗ್ಯ') || query.includes('ಹೊಂಡ') || query.includes('कृषि भाग्य') || query.includes('तालाब')) {
    answerText = lang === 'kn'
      ? `${SCHEMES_DATABASE.krishiBhagya.name.kn}. ${SCHEMES_DATABASE.krishiBhagya.desc.kn} ಕೃಷಿಭಾಗ್ಯ ಲಿಂಕ್: ${SCHEMES_DATABASE.krishiBhagya.url}`
      : lang === 'hi'
      ? `${SCHEMES_DATABASE.krishiBhagya.name.en}. ${SCHEMES_DATABASE.krishiBhagya.desc.en} कृषि भाग्य लिंक: ${SCHEMES_DATABASE.krishiBhagya.url}`
      : `${SCHEMES_DATABASE.krishiBhagya.name.en}. ${SCHEMES_DATABASE.krishiBhagya.desc.en} Krishi Bhagya link: ${SCHEMES_DATABASE.krishiBhagya.url}`;
  } else if (query.includes('ksheera') || query.includes('milk') || query.includes('ಹಾಲು') || query.includes('ಕ್ಷೀರೆ ಧಾರೆ') || query.includes('दूध') || query.includes('क्षीरे धारे')) {
    answerText = lang === 'kn'
      ? `${SCHEMES_DATABASE.ksheeraDhare.name.kn}. ${SCHEMES_DATABASE.ksheeraDhare.desc.kn} ಒಕ್ಕೂಟ ಲಿಂಕ್: ${SCHEMES_DATABASE.ksheeraDhare.url}`
      : lang === 'hi'
      ? `${SCHEMES_DATABASE.ksheeraDhare.name.en}. ${SCHEMES_DATABASE.ksheeraDhare.desc.en} सहकारी लिंक: ${SCHEMES_DATABASE.ksheeraDhare.url}`
      : `${SCHEMES_DATABASE.ksheeraDhare.name.en}. ${SCHEMES_DATABASE.ksheeraDhare.desc.en} Cooperative link: ${SCHEMES_DATABASE.ksheeraDhare.url}`;
  }

  // If it wasn't a specific scheme override, run Ollama or fallback matches
  if (!answerText) {
    const systemPrompt = `You are KisaanVani, a senior agricultural consultant for Raithamithra in Mandya, Karnataka.
Your job is to assist farmers with detailed, professional, and practical advice on crop diseases, mandi prices, subsidies, and cultivation techniques.
You are speaking over a phone call, so keep your answer short, clear, and direct. Do not use bullet points or lists if possible. Respond in a single short paragraph.
You must respond in the same language as the user query (English, Kannada, or Hindi).
${lang === 'kn' ? 'IMPORTANT: When responding in Kannada, you must use PURE and NATIVE Kannada script only. Do not mix English words, do not use foreign scripts, and ensure high-quality local Kannada phrasing.' : ''}`;

    let botReply = await queryOllama(speechText, systemPrompt);

    if (botReply) {
      answerText = botReply;
    } else {
      // Fallback Q&A database matches
      let fallbackText = FALLBACK_ANSWERS[lang].welcome;
      if (query.includes('subsidy') || query.includes('scheme') || query.includes('loan') || query.includes('ಸಬ್ಸಿಡಿ') || query.includes('ಯೋಜನೆ') || query.includes('सब्सिडी') || query.includes('योजना')) {
        fallbackText = FALLBACK_ANSWERS[lang].subsidies;
      } else if (query.includes('mandi') || query.includes('price') || query.includes('rate') || query.includes('ಮಂಡಿ') || query.includes('ಬೆಲೆ') || query.includes('ಧಾರಣೆ') || query.includes('भाव') || query.includes('मंडी')) {
        fallbackText = FALLBACK_ANSWERS[lang].mandi;
      } else if (query.includes('paddy') || query.includes('rice') || query.includes('ಭತ್ತ') || query.includes('ಅಕ್ಕಿ') || query.includes('धान') || query.includes('चावल')) {
        fallbackText = FALLBACK_ANSWERS[lang].paddy;
      } else if (query.includes('ragi') || query.includes('millet') || query.includes('ರಾಗಿ') || query.includes('ರಾಗಿ') || query.includes('बाजरा')) {
        fallbackText = FALLBACK_ANSWERS[lang].ragi;
      } else if (query.includes('weather') || query.includes('rain') || query.includes('ಹವಾಮಾನ') || query.includes('ಮಳೆ') || query.includes('मौसम') || query.includes('बारिश')) {
        fallbackText = FALLBACK_ANSWERS[lang].weather;
      }
      answerText = fallbackText;
    }
  }

  // 2. Synthesize voice response and prompt for follow-up loops
  const voiceLang = lang === 'kn' ? 'kn-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
  const friendlySpeechText = makeVoiceFriendly(answerText);

  // Bot speaks the advice
  voiceResponse.say({ language: voiceLang }, friendlySpeechText);

  // Bot prompts for a follow-up query
  const followUpPrompt = lang === 'kn'
    ? "ನಿಮಗೆ ಬೇರೆ ಯಾವುದೇ ಪ್ರಶ್ನೆ ಇದೆಯೇ? ಹೌದು ಎಂದಾದರೆ, ದಯವಿಟ್ಟು ಈಗ ಮಾತನಾಡಿ."
    : lang === 'hi'
    ? "क्या आपके पास कोई और सवाल है? यदि हाँ, तो कृपया अब बोलें।"
    : "Do you have any other questions? If so, please speak now.";
  
  voiceResponse.say({ language: voiceLang }, followUpPrompt);
  // Gather follow-up voice query
  const gather = voiceResponse.gather({
    input: 'speech',
    action: `/api/voice/webhook?lang=${lang}`,
    method: 'POST',
    timeout: 5,
    speechTimeout: 'auto',
    language: voiceLang
  });
  gather.say({ language: voiceLang }, lang === 'kn' ? "ದಯವಿಟ್ಟು ಈಗ ಮಾತನಾಡಿ." : lang === 'hi' ? "कृपया अभी बोलें।" : "Please speak now.");
  voiceResponse.redirect(`/api/voice/webhook?lang=${lang}`);

  res.type('text/xml');
  return res.send(voiceResponse.toString());
});

// ── Click-to-Call Endpoint: Twilio calls the user's number ──
app.post('/api/voice/call-me', async (req, res) => {
  const { phoneNumber } = req.body;

  if (!phoneNumber) {
    return res.status(400).json({ error: 'Phone number is required.' });
  }

  // Sanitize: ensure it has a + prefix for international format
  const cleaned = phoneNumber.replace(/\s+/g, '').replace(/[^0-9+]/g, '');
  const e164Number = cleaned.startsWith('+') ? cleaned : `+${cleaned}`;

  // The tunnel base URL so Twilio can hit our /api/voice/init TwiML
  const TUNNEL_BASE_URL = process.env.TUNNEL_URL || 'https://yqoejx-ip-122-172-84-28.tunnelmole.net';

  try {
    const twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

    const call = await twilioClient.calls.create({
      to: e164Number,
      from: process.env.TWILIO_PHONE_NUMBER || '+13375647230',
      url: `${TUNNEL_BASE_URL}/api/voice/init`,
      method: 'POST'
    });

    console.log(`[Click-to-Call] Initiated call to ${e164Number}. SID: ${call.sid}`);
    return res.json({ success: true, callSid: call.sid, message: `Calling ${e164Number} now!` });
  } catch (err) {
    console.error(`[Click-to-Call] Error:`, err.message);
    return res.status(500).json({ error: err.message || 'Failed to initiate call.' });
  }
});

// Start Express Listener
app.listen(PORT, () => {
  console.log(`[Raithamithra WhatsApp & Voice Server] Listening on http://localhost:${PORT}`);
  console.log(`[Webhook URL Path] POST http://localhost:${PORT}/api/whatsapp/webhook`);
  console.log(`[Webhook URL Path] POST http://localhost:${PORT}/api/voice/init`);
  console.log(`[Webhook URL Path] POST http://localhost:${PORT}/api/voice/call-me`);
});
