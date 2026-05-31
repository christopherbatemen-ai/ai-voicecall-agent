import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Lock, Phone, ShieldCheck, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';

const BACKEND_URL = import.meta.env.VITE_API_URL || 'http://localhost:5005';

export function LoginModal() {
  const { lang, showLogin, closeLogin, login } = useApp();
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [normalizedPhone, setNormalizedPhone] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const copy = useMemo(() => ({
    title: lang === 'kn' ? 'ಸುರಕ್ಷಿತ ರೈತ ಲಾಗಿನ್' : lang === 'hi' ? 'सुरक्षित किसान लॉगिन' : 'Secure Farmer Login',
    subtitle: lang === 'kn' ? 'ಮಂಡಿ, ಯೋಜನೆ, ಸಲಹೆ ಮತ್ತು ಕಿಸಾನ್‌ವಾಣಿ ವಿಭಾಗಗಳನ್ನು ಬಳಸಲು ಮೊಬೈಲ್ OTP ದೃಢೀಕರಣ ಅಗತ್ಯ.' : lang === 'hi' ? 'मंडी, योजनाएं, फसल सलाह और किसानवाणी खोलने के लिए मोबाइल OTP सत्यापन जरूरी है.' : 'Mobile OTP verification is required before opening mandi, schemes, advisory, and KisaanVani tools.',
    phoneLabel: lang === 'kn' ? 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ' : lang === 'hi' ? 'मोबाइल नंबर' : 'Mobile number',
    phonePlaceholder: lang === 'kn' ? '10 ಅಂಕಿಯ ಸಂಖ್ಯೆ' : lang === 'hi' ? '10 अंकों का नंबर' : '10-digit number',
    send: lang === 'kn' ? 'OTP ಕಳುಹಿಸಿ' : lang === 'hi' ? 'OTP भेजें' : 'Send OTP',
    sending: lang === 'kn' ? 'ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ...' : lang === 'hi' ? 'भेज रहे हैं...' : 'Sending...',
    verify: lang === 'kn' ? 'OTP ಪರಿಶೀಲಿಸಿ' : lang === 'hi' ? 'OTP सत्यापित करें' : 'Verify OTP',
    verifying: lang === 'kn' ? 'ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...' : lang === 'hi' ? 'सत्यापित कर रहे हैं...' : 'Verifying...',
    otpLabel: lang === 'kn' ? '6 ಅಂಕಿಯ OTP' : lang === 'hi' ? '6 अंकों का OTP' : '6-digit OTP',
    otpPlaceholder: lang === 'kn' ? 'OTP ನಮೂದಿಸಿ' : lang === 'hi' ? 'OTP दर्ज करें' : 'Enter OTP',
    invalidPhone: lang === 'kn' ? 'ಸರಿಯಾದ 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.' : lang === 'hi' ? 'सही 10 अंकों का मोबाइल नंबर दर्ज करें.' : 'Enter a valid 10-digit mobile number.',
    sent: lang === 'kn' ? 'OTP ಅನ್ನು WhatsApp ಮತ್ತು SMS ಮೂಲಕ ಕಳುಹಿಸಲಾಗಿದೆ.' : lang === 'hi' ? 'OTP WhatsApp और SMS दोनों पर भेजा गया है.' : 'OTP has been sent on WhatsApp and SMS.',
    secure: lang === 'kn' ? 'OTP ಸರಿಯಾಗಿದ್ದರೆ ಮಾತ್ರ ಪ್ರವೇಶ ಸಿಗುತ್ತದೆ' : lang === 'hi' ? 'OTP सही होने पर ही प्रवेश मिलेगा' : 'Access unlocks only after OTP match',
    prefix: lang === 'kn' ? 'ಭಾರತ ಕೋಡ್ +91 ಡೀಫಾಲ್ಟ್ ಆಗಿದೆ' : lang === 'hi' ? 'भारत कोड +91 डिफॉल्ट है' : 'India code +91 is applied by default',
  }), [lang]);

  const reset = () => {
    setPhone('');
    setOtp('');
    setNormalizedPhone('');
    setStep('phone');
    setLoading(false);
    setError('');
  };

  const handleClose = () => {
    closeLogin();
    setTimeout(reset, 180);
  };

  const cleanLocalPhone = () => {
    const digits = phone.replace(/\D/g, '');
    return digits.startsWith('91') && digits.length > 10 ? digits.slice(2) : digits;
  };

  const sendOtp = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    const localPhone = cleanLocalPhone();
    if (localPhone.length !== 10) {
      setError(copy.invalidPhone);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber: localPhone }),
      });
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('OTP backend is not reachable. Restart the backend and frontend servers.');
      }
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || 'Failed to send OTP.');
      setNormalizedPhone(data.phoneNumber || `+91${localPhone}`);
      setStep('otp');
    } catch (err: any) {
      setError(err.message || 'Could not send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (otp.trim().length !== 6) {
      setError(lang === 'hi' ? '6 अंकों का OTP दर्ज करें.' : lang === 'kn' ? '6 ಅಂಕಿಯ OTP ನಮೂದಿಸಿ.' : 'Enter the 6-digit OTP.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber: normalizedPhone || cleanLocalPhone(), otp }),
      });
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('OTP backend is not reachable. Restart the backend and frontend servers.');
      }
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || 'Incorrect OTP.');
      login(data.phoneNumber || normalizedPhone);
      reset();
    } catch (err: any) {
      setError(err.message || 'Incorrect OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {showLogin && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 backdrop-blur-md px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-[28px] border border-white/50 bg-white/90 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-stone-950/92"
          >
            <div className="relative border-b border-stone-200/70 p-6 dark:border-stone-800">
              <button
                onClick={handleClose}
                className="absolute right-4 top-4 rounded-full p-2 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-900 dark:hover:text-white"
                aria-label="Close login"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 shadow-inner dark:bg-emerald-950/50">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h2 className="font-serif text-2xl font-bold text-charcoal dark:text-white">{copy.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-stone dark:text-stone-400">{copy.subtitle}</p>
            </div>

            <form onSubmit={step === 'phone' ? sendOtp : verifyOtp} className="space-y-5 p-6">
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-3 text-xs font-semibold text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300">
                <div className="flex items-center gap-2">
                  <Lock className="h-4 w-4" />
                  {copy.secure}
                </div>
              </div>

              {step === 'phone' ? (
                <label className="block">
                  <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-stone">{copy.phoneLabel}</span>
                  <div className="flex items-center gap-2 rounded-2xl border border-border bg-cream px-4 py-3 dark:bg-stone-900">
                    <Phone className="h-4 w-4 text-stone" />
                    <span className="text-sm font-bold text-charcoal dark:text-white">+91</span>
                    <input
                      value={phone}
                      onChange={(event) => setPhone(event.target.value.replace(/\D/g, '').slice(0, 10))}
                      inputMode="numeric"
                      autoFocus
                      placeholder={copy.phonePlaceholder}
                      className="w-full bg-transparent text-sm text-charcoal outline-none placeholder:text-stone/60 dark:text-white"
                    />
                  </div>
                  <p className="mt-2 text-[11px] font-medium text-stone dark:text-stone-400">{copy.prefix}</p>
                </label>
              ) : (
                <label className="block">
                  <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-stone">{copy.otpLabel}</span>
                  <input
                    value={otp}
                    onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
                    inputMode="numeric"
                    autoFocus
                    placeholder={copy.otpPlaceholder}
                    className="w-full rounded-2xl border border-border bg-cream px-4 py-3 text-center font-mono text-2xl tracking-[0.45em] text-charcoal outline-none placeholder:tracking-normal placeholder:text-sm dark:bg-stone-900 dark:text-white"
                  />
                  <p className="mt-3 rounded-xl bg-stone-50 px-3 py-2 text-xs text-stone dark:bg-stone-900 dark:text-stone-400">
                    {copy.sent} <span className="font-bold text-charcoal dark:text-white">{normalizedPhone}</span>
                  </p>
                </label>
              )}

              {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-charcoal px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:scale-[1.01] hover:bg-charcoal/90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (step === 'phone' ? copy.sending : copy.verifying) : (step === 'phone' ? copy.send : copy.verify)}
                {step === 'otp' ? <CheckCircle2 className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
