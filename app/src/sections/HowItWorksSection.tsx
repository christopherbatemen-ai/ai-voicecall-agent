import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/context/AppContext';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15, delayChildren: 0.2 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' as const } },
};

export function HowItWorksSection() {
  const { lang } = useApp();

  const steps = [
    {
      number: '01',
      title: lang === 'kn' ? 'ಟೋಲ್-ಫ್ರೀ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಿ' : lang === 'hi' ? 'टोल-फ्री नंबर पर कॉल करें' : 'Dial the Toll-Free Number',
      description: lang === 'kn'
        ? 'ಯಾವುದೇ ಮೊಬೈಲ್ ಫೋನ್‌ನಿಂದ ನಮ್ಮ ಉಚಿತ ಕೃಷಿ ಸಹಾಯವಾಣಿ 1800-309-8472 ಗೆ ಕರೆ ಮಾಡಿ - ಇಂಟರ್ನೆಟ್ ಅಗತ್ಯವಿಲ್ಲ.'
        : lang === 'hi'
        ? 'किसी भी मोबाइल से हमारी मुफ्त कृषि हेल्पलाइन 1800-309-8472 पर कॉल करें - इंटरनेट की जरूरत नहीं.'
        : 'Call our free helpline 1800-309-8472 from any mobile phone — no smartphone or internet required.',
    },
    {
      number: '02',
      title: lang === 'kn' ? 'ಸಹಜವಾಗಿ ಮಾತನಾಡಿ' : lang === 'hi' ? 'स्वाभाविक रूप से बोलें' : 'Speak Naturally',
      description: lang === 'kn'
        ? 'ನಮ್ಮ AI ಧ್ವನಿ ಸಹಾಯಕಿ ಕನ್ನಡ, ಇಂಗ್ಲಿಷ್ ಮತ್ತು ಇತರ ಪ್ರಾದೇಶಿಕ ಭಾಷೆಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳುತ್ತದೆ. ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ನೇರವಾಗಿ ಮಾತನಾಡಿ.'
        : lang === 'hi'
        ? 'हमारा AI हिंदी, कन्नड़, अंग्रेजी और अन्य क्षेत्रीय भाषाएं समझता है. अपना कृषि सवाल सीधे बोलें.'
        : 'Our AI understands Kannada, English, Hindi and other regional languages. Just speak your agricultural query.',
    },
    {
      number: '03',
      title: lang === 'kn' ? 'ಬೆಲೆ ಅಥವಾ ಬೆಳೆ ಸಲಹೆ ಕೇಳಿ' : lang === 'hi' ? 'भाव या फसल सलाह पूछें' : 'Ask for Prices or Crop Advice',
      description: lang === 'kn'
        ? 'ನೈಜ-ಸಮಯದ ಮಂಡಿ ಬೆಳೆ ಬೆಲೆಗಳು, ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ ಅಥವಾ ಬೀಜದ ಸಲಹೆಗಳನ್ನು ತ್ವರಿತವಾಗಿ ಕೇಳಿ ಪಡೆದುಕೊಳ್ಳಿ.'
        : lang === 'hi'
        ? 'रियल-टाइम APMC फसल भाव, मौसम चेतावनी या मिट्टी और बीज की सलाह तुरंत पाएं.'
        : 'Get real-time APMC crop prices, weather alerts, or personalized soil and seed recommendations instantly.',
    },
    {
      number: '04',
      title: lang === 'kn' ? 'ತ್ವರಿತ SMS ದೃಢೀಕರಣ' : lang === 'hi' ? 'तुरंत SMS पाएं' : 'Receive Instant SMS',
      description: lang === 'kn'
        ? 'ಸಲಹಾ ಸಾರಾಂಶಗಳು ಮತ್ತು ಬೆಲೆ ಪಟ್ಟಿಗಳನ್ನು ನಿಮ್ಮ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಗೆ ನೇರ ಪಠ್ಯ ಸಂದೇಶವಾಗಿ ಸೆಕೆಂಡುಗಳಲ್ಲಿ ಕಳುಹಿಸಲಾಗುತ್ತದೆ.'
        : lang === 'hi'
        ? 'फसल सलाह सारांश और बाजार भाव कुछ सेकंड में सीधे आपके फोन पर SMS से भेजे जाते हैं.'
        : 'Crop advisory summaries and market price quotes are sent directly to your phone via SMS within seconds.',
    },
  ];

  const badges = lang === 'kn'
    ? ['ಸ್ಮಾರ್ಟ್‌ಫೋನ್ ಅಗತ್ಯವಿಲ್ಲ', 'ಕನ್ನಡದಲ್ಲಿ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ', 'ಉಚಿತ ಕರೆ', '24/7 ಲಭ್ಯವಿದೆ']
    : lang === 'hi'
    ? ['स्मार्टफोन जरूरी नहीं', 'हिंदी में काम करता है', 'मुफ्त कॉल', '24/7 उपलब्ध']
    : ['No smartphone needed', 'Works in Kannada', 'Free to call', '24/7 available'];

  return (
    <section className="py-20 lg:py-28 bg-transparent relative overflow-visible">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }} transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 id="report" className="font-serif text-3xl sm:text-4xl lg:text-[42px] text-charcoal mb-6 tracking-[-0.01em]">
            {lang === 'kn' ? 'ಕಿಸಾನ್‌ವಾಣಿ ಧ್ವನಿ ಕೇಂದ್ರ' : lang === 'hi' ? 'किसानवाणी वॉयस हब' : 'KisaanVani Voice Hub'}
          </h2>
          <motion.div
            initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.2 }}
            className="flex flex-wrap justify-center gap-3"
          >
            {badges.map((badge) => (
              <Badge key={badge} variant="secondary" className="px-4 py-2 text-sm font-medium bg-white border border-border text-stone hover:bg-transparent transition-colors">
                {badge}
              </Badge>
            ))}
          </motion.div>
        </motion.div>

        <motion.div
          variants={containerVariants} initial="hidden"
          whileInView="visible" viewport={{ once: true, margin: '-100px' }}
          className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12"
        >
          {steps.map((step) => (
            <motion.div key={step.number} variants={itemVariants} className="text-center md:text-left">
              <span className="font-serif text-5xl lg:text-6xl text-stone/30 mb-4 block">{step.number}</span>
              <h3 className="text-xl font-medium text-charcoal mb-3">{step.title}</h3>
              <p className="text-stone leading-relaxed">{step.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
