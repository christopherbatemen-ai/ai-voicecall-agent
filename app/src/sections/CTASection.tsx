import { motion } from 'framer-motion';
import { Bot, Target } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export function CTASection() {
  const { lang } = useApp();

  return (
    <section className="py-20 lg:py-28 bg-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }} transition={{ duration: 0.6 }}
          className="text-center"
        >
          <h2 id="ai" className="font-serif text-3xl sm:text-4xl lg:text-[42px] text-charcoal mb-4 tracking-[-0.01em] max-w-2xl mx-auto">
            {lang === 'kn' ? 'ರೈತ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಮತ್ತು ವಾಯ್ಸ್ ಸೆಟಪ್' : lang === 'hi' ? 'किसान डैशबोर्ड और वॉयस सेटअप' : 'Farmer Dashboard & Voice Setup'}
          </h2>
          <p className="text-lg text-stone mb-8 max-w-2xl mx-auto">
            {lang === 'kn'
              ? 'ಒಳ್ಳೆಯ ಇಳುವರಿಗಾಗಿ "ರೈತ ರತ್ನ" ಬ್ಯಾಡ್ಜ್‌ಗಳನ್ನು ಮತ್ತು ಮಾರುಕಟ್ಟೆ ಪ್ರೋತ್ಸಾಹಕಗಳನ್ನು ಗಳಿಸಿ. ಅಥವಾ ನಮ್ಮ ದ್ವಿಭಾಷಾ ವಾಯ್ಸ್ ಪೋರ್ಟಲ್ ಮತ್ತು WhatsApp ಕೃಷಿ ಸಹಾಯ ಬಾಟ್ ಬಳಸಿ ಬೆಳೆ ಸಲಹೆಗಳನ್ನು ತ್ವರಿತವಾಗಿ ಪಡೆದುಕೊಳ್ಳಿ.'
              : lang === 'hi'
              ? 'अच्छी उपज के लिए "रैथा रत्न" बैज और बाजार प्रोत्साहन अंक कमाएं. या तुरंत फसल सलाह के लिए हमारा वॉयस पोर्टल और WhatsApp कृषि सलाहकार बॉट उपयोग करें.'
              : 'Earn "Raitha Ratna" badges and market incentive points. Or use our bilingual Voice Portal and WhatsApp Agricultural Advisor Bot for instant crop guidance.'
            }
          </p>

          <motion.div
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.2 }}
            className="flex flex-wrap justify-center gap-4"
          >
            <a href="#dashboard" className="inline-flex items-center gap-2 px-8 py-4 bg-charcoal text-white text-base font-medium rounded-full hover:bg-charcoal/90 transition-all hover:scale-[1.02]">
              <Target className="w-5 h-5" />
              {lang === 'kn' ? 'ನನ್ನ ಫಾರ್ಮ್ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್' : lang === 'hi' ? 'मेरा फार्म डैशबोर्ड' : 'My Farm Dashboard'}
            </a>
            <a href="#whatsapp" className="inline-flex items-center gap-2 px-8 py-4 bg-white text-charcoal text-base font-medium rounded-full border border-border hover:bg-transparent transition-all hover:scale-[1.02]">
              <Bot className="w-5 h-5" />
              {lang === 'kn' ? 'ವಾಯ್ಸ್ ಅಸಿಸ್ಟೆಂಟ್ ಸೆಟಪ್' : lang === 'hi' ? 'वॉयस असिस्टेंट सेटअप' : 'Setup Voice Assistant'}
            </a>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
