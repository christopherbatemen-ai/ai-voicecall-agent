import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useApp } from '@/context/AppContext';

const departments = [
  { en: 'Mandya APMC', kn: 'ಮಂಡ್ಯ ಎಪಿಎಂಸಿ', hi: 'मंड्या APMC' },
  { en: 'Maddur Market Yard', kn: 'ಮದ್ದೂರು ಮಾರುಕಟ್ಟೆ ಆವರಣ', hi: 'मद्दूर मार्केट यार्ड' },
  { en: 'KR Pete Mandi', kn: 'ಕೆ.ಆರ್. ಪೇಟೆ ಮಂಡಿ', hi: 'KR पेट मंडी' },
  { en: 'Pandavapura FPO', kn: 'ಪಾಂಡವಪುರ ಎಫ್‌ಪಿಒ', hi: 'पांडवपुरा FPO' },
  { en: 'e-NAM Portal', kn: 'ಇ-ನ್ಯಾಮ್ ಪೋರ್ಟಲ್', hi: 'e-NAM पोर्टल' },
  { en: 'Raitha Samparka Kendra', kn: 'ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರ', hi: 'रैथा संपर्क केंद्र' },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.3,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.4,
      ease: 'easeOut' as const,
    },
  },
};

export function SpecialtiesSection() {
  const { lang } = useApp();

  return (
    <section className="py-20 lg:py-28 bg-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Left Column - Text */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6 }}
          >
            <p className="text-sm font-medium text-stone uppercase tracking-wider mb-3">
              {lang === 'kn' ? 'ಕೃಷಿ ಜಾಲ' : lang === 'hi' ? 'कृषि नेटवर्क' : 'Agricultural Network'}
            </p>
            <h2 id="directory" className="font-serif text-3xl sm:text-4xl lg:text-[42px] text-charcoal mb-4 tracking-[-0.01em]">
              {lang === 'kn' ? 'ಪ್ರಾದೇಶಿಕ ಮಂಡಿಗಳು ಮತ್ತು ಸಂಗ್ರಹಣೆ' : lang === 'hi' ? 'क्षेत्रीय मंडियां और खरीद' : 'Regional Mandis & Procurement'}
            </h2>
            <p className="text-lg text-stone mb-8 max-w-md">
              {lang === 'kn'
                ? 'ಲೈವ್ ಮಂಡಿ ದಾಸ್ತಾನು ಮಟ್ಟಗಳು, ಎಫ್‌ಪಿಒ ಅಧಿಕಾರಿಗಳ ನೇರ ಸಂಪರ್ಕ ವಿವರಗಳು, ನಕ್ಷೆಯ ಸ್ಥಳಗಳು ಮತ್ತು ಎಲ್ಲಾ ಪ್ರಾದೇಶಿಕ ಮಾರುಕಟ್ಟೆಗಳಿಗೆ ನೈಜ-ಸಮಯದ ಸರಕು ಬೆಲೆಗಳನ್ನು ಪ್ರವೇಶಿಸಿ.'
                : lang === 'hi'
                ? 'सभी क्षेत्रीय बाजारों के लिए लाइव मंडी स्टॉक, FPO अधिकारियों के संपर्क, मैप लोकेशन और रियल-टाइम फसल भाव देखें.'
                : 'Access live mandi stock levels, direct contact details for FPO officers, map locations, and real-time commodity pricing for all regional markets.'}
            </p>
            <a
              href="#directory-full"
              className="inline-flex items-center gap-2 px-6 py-3 bg-charcoal text-white text-sm font-medium rounded-full hover:bg-charcoal/90 transition-all hover:scale-[1.02]"
            >
              {lang === 'kn' ? 'ಸಂಪೂರ್ಣ ಜಾಲವನ್ನು ಅನ್ವೇಷಿಸಿ' : lang === 'hi' ? 'पूरा नेटवर्क देखें' : 'Explore Full Network'}
              <ArrowRight className="w-4 h-4" />
            </a>
          </motion.div>

          {/* Right Column - Specialties & Art */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            className="relative flex flex-wrap gap-3 items-start justify-start"
          >
            {departments.map((dept) => (
              <motion.a
                key={dept.en}
                href={`#${dept.en.toLowerCase().replace(/\s+/g, '-')}`}
                variants={itemVariants}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
                className="z-10 px-5 py-2.5 bg-charcoal text-white text-sm font-medium rounded-full hover:bg-charcoal/90 transition-colors shadow-sm"
              >
                {lang === 'kn' ? dept.kn : lang === 'hi' ? dept.hi : dept.en}
              </motion.a>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
