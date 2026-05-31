import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, Smartphone, PhoneCall, Headphones, Phone, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';

const BACKEND_URL = import.meta.env.VITE_API_URL || 'http://localhost:5005';

type CallState = 'idle' | 'loading' | 'success' | 'error';

export default function AIHelpDesk() {
  const { lang, setLang } = useApp();
  const isKannada = lang === 'kn';
  const isHindi = lang === 'hi';
  const copy = {
    invalidPhone: isKannada ? 'ದಯವಿಟ್ಟು ಸರಿಯಾದ ಮೊಬೈಲ್ ನಂಬರ್ ನಮೂದಿಸಿ.' : isHindi ? 'कृपया सही मोबाइल नंबर दर्ज करें.' : 'Please enter a valid phone number.',
    serverError: isKannada ? 'ಸರ್ವರ್‌ಗೆ ಸಂಪರ್ಕಿಸಲಾಗಲಿಲ್ಲ.' : isHindi ? 'सर्वर से संपर्क नहीं हो सका.' : 'Could not reach server. Please try again.',
    title: isKannada ? 'ಸಹಾಯ ಕೇಂದ್ರ' : isHindi ? 'सहायता केंद्र' : 'Help & Support',
    subtitle: isKannada ? 'ಕೃಷಿ ಸಲಹೆ, ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು ಮತ್ತು ಸಬ್ಸಿಡಿಗಳ ಬಗ್ಗೆ ಮಾಹಿತಿ ಪಡೆಯಲು ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿ.' : isHindi ? 'फसल सलाह, मंडी भाव और सब्सिडी जानकारी के लिए हमसे जुड़ें.' : 'Connect with us to get information on crop advisory, mandi prices, and subsidies.',
    whatsappTitle: isKannada ? 'ವಾಟ್ಸಾಪ್ ಸಹಾಯಕಿ' : isHindi ? 'WhatsApp सहायक' : 'WhatsApp Bot',
    whatsappDesc: isKannada ? 'ವಾಟ್ಸಾಪ್ ಮೂಲಕ ಬೆಳೆ ಸಲಹೆ ಅಥವಾ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳನ್ನು ಕನ್ನಡ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಪಡೆಯಿರಿ.' : isHindi ? 'WhatsApp पर हिंदी, कन्नड़ या अंग्रेजी में फसल सलाह और मंडी भाव पाएं.' : 'Get crop advisory or mandi prices via WhatsApp in Kannada or English.',
    whatsappHint: isKannada ? 'ಲಿಂಕ್ ಕ್ಲಿಕ್ ಮಾಡಿ "join rapidly-eager" ಎಂದು ಸಂದೇಶ ಕಳುಹಿಸಿ' : isHindi ? 'लिंक खोलें और सक्रिय करने के लिए "join rapidly-eager" भेजें' : 'Click to open and send "join rapidly-eager" to activate',
    whatsappButton: isKannada ? 'ವಾಟ್ಸಾಪ್ ತೆರೆಯಿರಿ' : isHindi ? 'WhatsApp खोलें' : 'Open WhatsApp',
    callTitle: isKannada ? 'AI ಕರೆ ಸಹಾಯ' : isHindi ? 'AI कॉल सहायता' : 'AI Call Support',
    callDesc: isKannada ? 'ನಿಮ್ಮ ನಂಬರ್ ನಮೂದಿಸಿ — AI ನಿಮಗೆ ಕರೆ ಮಾಡುತ್ತದೆ.' : isHindi ? 'अपना नंबर दर्ज करें — AI आपको कॉल करके आपकी भाषा में जवाब देगा.' : 'Enter your number — AI will call you back and answer in your language.',
    success: isKannada ? '✅ ಕರೆ ಮಾಡಲಾಗುತ್ತಿದೆ...' : isHindi ? '✅ अभी कॉल कर रहे हैं!' : '✅ Calling you now!',
    successSub: isKannada ? 'ನಿಮ್ಮ ಮೊಬೈಲ್ ರಿಂಗ್ ಆಗಲಿದೆ. ಕರೆ ಸ್ವೀಕರಿಸಿ!' : isHindi ? 'आपका फोन कुछ सेकंड में बजेगा. कॉल उठाइए और बोलिए!' : 'Your phone will ring in seconds. Pick up and speak!',
    calling: isKannada ? 'ಕರೆ ಮಾಡಲಾಗುತ್ತಿದೆ...' : isHindi ? 'कॉल कर रहे हैं...' : 'Calling...',
    callMe: isKannada ? 'ನನಗೆ ಕರೆ ಮಾಡಿ' : isHindi ? 'मुझे कॉल करें' : 'Call Me',
    languages: isKannada ? 'AI ಕನ್ನಡ, ಹಿಂದಿ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಮಾತನಾಡುತ್ತದೆ' : isHindi ? 'AI हिंदी, कन्नड़ या अंग्रेजी में बात करता है' : 'AI speaks Kannada, Hindi or English',
  };
  const [phoneNumber, setPhoneNumber] = useState('');
  const [callState, setCallState] = useState<CallState>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleCallMe = async () => {
    const cleaned = phoneNumber.replace(/\s+/g, '').replace(/[^0-9+]/g, '');
    if (cleaned.length < 10) {
      setErrorMsg(copy.invalidPhone);
      setCallState('error');
      return;
    }

    setCallState('loading');
    setErrorMsg('');

    try {
      const resp = await fetch(`${BACKEND_URL}/api/voice/call-me`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber: cleaned })
      });
      const data = await resp.json();
      if (resp.ok && data.success) {
        setCallState('success');
        setTimeout(() => { setCallState('idle'); setPhoneNumber(''); }, 8000);
      } else {
        setErrorMsg(data.error || 'Something went wrong. Please try again.');
        setCallState('error');
      }
    } catch {
      setErrorMsg(copy.serverError);
      setCallState('error');
    }
  };

  return (
    <div className="min-h-screen bg-cream pt-[72px] flex flex-col">
      <div className="max-w-4xl mx-auto px-4 py-12 w-full flex-1 flex flex-col items-center justify-center">
        
        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-charcoal text-white rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
            <Headphones className="w-8 h-8" />
          </div>
          <h1 className="font-serif text-4xl text-charcoal mb-4">
            {copy.title}
          </h1>
          <p className="text-stone text-lg max-w-lg mx-auto">
            {copy.subtitle}
          </p>
          
          <div className="flex items-center justify-center gap-2 mt-6">
            <Globe className="w-4 h-4 text-stone" />
            <button onClick={() => setLang('en')}
              className={`px-4 py-1.5 text-sm rounded-l-full border transition-all ${lang==='en' ? 'bg-charcoal text-white border-charcoal' : 'border-border text-stone hover:bg-stone/5'}`}>
              English
            </button>
            <button onClick={() => setLang('kn')}
              className={`px-4 py-1.5 text-sm border -ml-px transition-all ${lang==='kn' ? 'bg-charcoal text-white border-charcoal' : 'border-border text-stone hover:bg-stone/5'}`}>
              ಕನ್ನಡ
            </button>
            <button onClick={() => setLang('hi')}
              className={`px-4 py-1.5 text-sm rounded-r-full border -ml-px transition-all ${lang==='hi' ? 'bg-charcoal text-white border-charcoal' : 'border-border text-stone hover:bg-stone/5'}`}>
              हिन्दी
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl">
          
          {/* WhatsApp Action Card */}
          <motion.a 
            href="https://wa.me/14155238886?text=join%20rapidly-eager"
            target="_blank" rel="noopener noreferrer"
            whileHover={{ y: -4 }}
            className="group flex flex-col items-center text-center bg-white rounded-3xl border border-border p-8 shadow-sm hover:shadow-md transition-all cursor-pointer"
          >
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Smartphone className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold text-charcoal mb-2">
              {copy.whatsappTitle}
            </h3>
            <p className="text-stone text-sm mb-4">
              {copy.whatsappDesc}
            </p>
            <div className="text-xs bg-stone/5 dark:bg-stone/10 text-stone px-3 py-1.5 rounded-lg mb-4 border border-border/50">
              {copy.whatsappHint}
            </div>
            <span className="inline-flex items-center justify-center px-6 py-2.5 bg-green-600 text-white text-sm font-medium rounded-full group-hover:bg-green-700 transition-colors w-full mt-auto">
              {copy.whatsappButton}
            </span>
          </motion.a>

          {/* Click-to-Call Card */}
          <motion.div
            whileHover={{ y: -4 }}
            className="group flex flex-col items-center text-center bg-white rounded-3xl border border-border p-8 shadow-sm hover:shadow-md transition-all"
          >
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <PhoneCall className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-charcoal mb-2">
              {copy.callTitle}
            </h3>
            <p className="text-stone text-sm mb-5">
              {copy.callDesc}
            </p>

            <AnimatePresence mode="wait">
              {callState === 'success' ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center gap-2 w-full"
                >
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-1">
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  </div>
                  <p className="text-green-700 font-semibold text-sm">
                    {copy.success}
                  </p>
                  <p className="text-stone text-xs">
                    {copy.successSub}
                  </p>
                </motion.div>
              ) : (
                <motion.div key="form" className="w-full flex flex-col gap-3 mt-auto">
                  {/* Phone input */}
                  <div className="relative w-full">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone/60" />
                    <input
                      id="call-me-phone-input"
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => { setPhoneNumber(e.target.value); if (callState === 'error') setCallState('idle'); }}
                      placeholder="+91 98765 43210"
                      className="w-full pl-9 pr-4 py-2.5 border border-border rounded-xl text-sm text-charcoal placeholder:text-stone/50 focus:outline-none focus:ring-2 focus:ring-blue-400 transition bg-white"
                    />
                  </div>

                  {/* Error message */}
                  <AnimatePresence>
                    {callState === 'error' && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="flex items-center gap-1.5 text-red-600 text-xs bg-red-50 border border-red-200 rounded-lg px-3 py-2"
                      >
                        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>{errorMsg}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Call Me button */}
                  <button
                    id="call-me-btn"
                    onClick={handleCallMe}
                    disabled={callState === 'loading'}
                    className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-full hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors w-full"
                  >
                    {callState === 'loading' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        {copy.calling}
                      </>
                    ) : (
                      <>
                        <PhoneCall className="w-4 h-4" />
                        {copy.callMe}
                      </>
                    )}
                  </button>
                  <p className="text-stone/50 text-xs">
                    {copy.languages}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

        </div>
      </div>
    </div>
  );
}
