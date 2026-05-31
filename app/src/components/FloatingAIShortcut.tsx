import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Sparkles } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';

export function FloatingAIShortcut() {
  const [launching, setLaunching] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { lang } = useApp();

  const goToChat = () => {
    setLaunching(true);

    window.setTimeout(() => {
      if (location.pathname === '/raise') {
        document.getElementById('kisaanvani-chat')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
        window.setTimeout(() => {
          document.getElementById('kisaanvani-chat-input')?.focus();
        }, 550);
      } else {
        navigate('/raise#kisaanvani-chat');
      }
      setLaunching(false);
    }, 260);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -24, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ delay: 0.45, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="fixed left-3 sm:left-5 top-[58%] -translate-y-1/2 z-40"
    >
      <div className="relative group">
        <motion.span
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-emerald-400/30"
          animate={{ scale: [1, 1.55, 1], opacity: [0.45, 0, 0.45] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.button
          type="button"
          aria-label={lang === 'kn' ? 'ಕಿಸಾನ್‌ವಾಣಿ AI ಚಾಟ್ ತೆರೆಯಿರಿ' : lang === 'hi' ? 'किसानवाणी AI चैट खोलें' : 'Open KisaanVani AI chat'}
          onClick={goToChat}
          whileHover={{ scale: 1.08, x: 4 }}
          whileTap={{ scale: 0.92 }}
          className="relative flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full border border-emerald-200/70 bg-white/90 text-emerald-700 shadow-[0_12px_32px_rgba(16,185,129,0.28)] backdrop-blur-md transition-colors hover:bg-emerald-50 dark:border-emerald-400/25 dark:bg-stone-950/90 dark:text-emerald-300 dark:hover:bg-emerald-950"
        >
          <motion.span
            animate={launching ? { scale: [1, 1.35, 0.9], rotate: [0, 18, -8] } : { scale: 1, rotate: 0 }}
            transition={{ duration: 0.28 }}
            className="relative"
          >
            <Sparkles className="h-5 w-5 sm:h-6 sm:w-6" />
          </motion.span>
          <MessageCircle className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-emerald-500 p-1 text-white shadow-md" />
        </motion.button>

        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, x: -8, scale: 0.92 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -8, scale: 0.92 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-none absolute left-[calc(100%+10px)] top-1/2 hidden -translate-y-1/2 whitespace-nowrap rounded-full border border-emerald-100 bg-white px-3 py-2 text-xs font-semibold text-charcoal shadow-lg group-hover:block dark:border-emerald-400/20 dark:bg-stone-950 dark:text-white"
          >
            {lang === 'kn' ? 'ಕಿಸಾನ್‌ವಾಣಿ AI' : lang === 'hi' ? 'किसानवाणी AI' : 'KisaanVani AI'}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
