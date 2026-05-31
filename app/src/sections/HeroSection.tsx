import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle, Clock, Shield } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { t } from '@/lib/translations';
import { getStats } from '@/lib/api';

export function HeroSection() {
  const { lang, isAuthenticated, openLogin } = useApp();
  const navigate = useNavigate();
  const tr = t[lang];
  const [_stats, setStats] = useState<any>(null);
  const [selectedMandi, setSelectedMandi] = useState('Mandya APMC');

  useEffect(() => {
    getStats().then(res => setStats(res.data)).catch(console.error);
  }, []);

  const mandis = [
    { name: 'Mandya APMC', kn: 'ಮಂಡ್ಯ ಎಪಿಎಂಸಿ', hi: 'मंड्या APMC' },
    { name: 'Maddur Market', kn: 'ಮದ್ದೂರು ಮಾರುಕಟ್ಟೆ', hi: 'मद्दूर मार्केट' },
    { name: 'Mysore APMC', kn: 'ಮೈಸೂರು ಎಪಿಎಂಸಿ', hi: 'मैसूर APMC' },
  ];

  const mandiPrices: Record<string, { paddy: string; ragi: string; maize: string; trend: string; trendKn: string; trendHi: string }> = {
    'Mandya APMC': { paddy: '₹2,450/qtl', ragi: '₹3,200/qtl', maize: '₹1,950/qtl', trend: '↑ 4.2% this week', trendKn: '↑ ಈ ವಾರ 4.2% ಹೆಚ್ಚಳ', trendHi: '↑ इस सप्ताह 4.2% बढ़त' },
    'Maddur Market': { paddy: '₹2,420/qtl', ragi: '₹3,250/qtl', maize: '₹1,980/qtl', trend: '↑ 3.8% this week', trendKn: '↑ ಈ ವಾರ 3.8% ಹೆಚ್ಚಳ', trendHi: '↑ इस सप्ताह 3.8% बढ़त' },
    'Mysore APMC': { paddy: '₹2,500/qtl', ragi: '₹3,180/qtl', maize: '₹1,960/qtl', trend: '↑ 4.5% this week', trendKn: '↑ ಈ ವಾರ 4.5% ಹೆಚ್ಚಳ', trendHi: '↑ इस सप्ताह 4.5% बढ़त' },
  };

  const getMandiName = (item?: { name: string; kn: string; hi: string }) => (
    lang === 'kn' ? item?.kn : lang === 'hi' ? item?.hi : item?.name
  );

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 w-full">
        <div className="flex flex-col md:flex-row items-center justify-between gap-12 lg:gap-8">
          
          {/* ── Left side text block ── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="md:w-[45%] mt-10 md:mt-0 text-left"
          >
            <h1 className="font-serif text-5xl sm:text-6xl lg:text-[76px] leading-[1.05] tracking-[-0.02em] text-charcoal mb-6">
              {tr.heroLine1.replace('.', '')} <span className="text-red-600">.</span><br />
              {tr.heroLine2.replace('.', '')} <span className="text-red-600">.</span><br />
              {tr.heroLine3.replace('.', '')} <span className="text-red-600">.</span>
            </h1>
            <p className="text-lg text-stone leading-relaxed mb-8 max-w-md">
              {tr.heroSubtitle}
            </p>
            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => isAuthenticated ? navigate('/map') : openLogin()}
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-charcoal text-white text-sm font-medium rounded-full hover:bg-charcoal/90 transition-all hover:scale-[1.02] shadow-sm"
              >
                {isAuthenticated
                  ? tr.heroCTA1
                  : lang === 'kn'
                  ? 'ಲಾಗಿನ್'
                  : lang === 'hi'
                  ? 'लॉगिन'
                  : 'Login'}
                <ArrowRight className="w-4 h-4" />
              </button>
              <Link to={isAuthenticated ? '/raise' : '#'}
                onClick={(event) => {
                  if (!isAuthenticated) {
                    event.preventDefault();
                    openLogin();
                  }
                }}
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-white text-charcoal text-sm font-medium rounded-full border border-border hover:bg-transparent transition-all hover:scale-[1.02]"
              >
                {tr.heroCTA2}
              </Link>
            </div>
          </motion.div>

          {/* ── Right side beautifully arranged dashboard widget ── */}
          <div className="md:w-[55%] relative w-full flex items-center justify-center mt-8 md:mt-0">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              className="w-full max-w-[460px] bg-white/70 dark:bg-[#1a1a1a]/70 backdrop-blur-md rounded-3xl border border-border p-6 shadow-xl relative overflow-hidden"
            >
              {/* Decorative gradient lights */}
              <div className="absolute -top-12 -right-12 w-32 h-32 bg-red-500/10 rounded-full blur-2xl" />
              <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl" />

              {/* Header */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-border">
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-red-600" />
                  <span className="font-serif font-bold text-charcoal text-sm">
                    {lang === 'kn' ? 'ಮಂಡ್ಯ ಮಂಡಿ ಕನ್ಸೋಲ್' : lang === 'hi' ? 'मंड्या मंडी कंसोल' : 'Mandya Mandi Console'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-ping" />
                  <span className="text-[10px] uppercase font-bold tracking-wider text-stone">
                    {lang === 'kn' ? 'ಲೈವ್ ಮಾಹಿತಿ' : lang === 'hi' ? 'लाइव प्लेटफॉर्म' : 'Live Platform'}
                  </span>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="bg-cream p-4 rounded-2xl border border-border flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-stone">
                      {lang === 'kn' ? 'ಮಾರುಕಟ್ಟೆ ಆರೋಗ್ಯ ಸೂಚ್ಯಂಕ' : lang === 'hi' ? 'बाजार स्वास्थ्य सूचकांक' : 'Market Health Index'}
                    </span>
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  </div>
                  <span className="text-2xl font-bold text-charcoal">
                    92%
                  </span>
                </div>
                <div className="bg-cream p-4 rounded-2xl border border-border flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-stone">
                      {lang === 'kn' ? 'ಸರಾಸರಿ ಬೆಲೆ ಪ್ರವೃತ್ತಿ' : lang === 'hi' ? 'औसत भाव रुझान' : 'Avg Price Trend'}
                    </span>
                    <Clock className="w-4 h-4 text-blue-600" />
                  </div>
                  <span className="text-2xl font-bold text-charcoal">
                    ↑ 4.2%
                  </span>
                </div>
              </div>

              {/* Mandi Items list and detailed pricing */}
              <div>
                <h4 className="text-xs font-bold text-stone uppercase tracking-wider mb-3">
                  {lang === 'kn' ? 'ಸ್ಥಳೀಯ ಎಪಿಎಂಸಿ ಮಂಡಿಗಳು' : lang === 'hi' ? 'क्षेत्रीय APMC मंडियां' : 'Regional APMC Mandis'}
                </h4>
                <div className="space-y-2">
                  {mandis.map((item, _idx) => {
                    const isSelected = selectedMandi === item.name;
                    return (
                      <motion.button
                        key={item.name}
                        onClick={() => setSelectedMandi(item.name)}
                        className={`w-full flex items-center justify-between p-2.5 rounded-xl border transition-all text-left ${
                          isSelected 
                            ? 'bg-charcoal text-white border-charcoal' 
                            : 'bg-cream text-charcoal border-border hover:shadow-sm'
                        }`}
                      >
                        <span className="text-xs font-semibold">{getMandiName(item)}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${
                          isSelected ? 'bg-white/20 border-white/30 text-white' : 'bg-white border-border text-stone'
                        }`}>
                          {isSelected ? (lang === 'kn' ? 'ಆಯ್ಕೆಯಾಗಿದೆ' : lang === 'hi' ? 'चयनित' : 'Selected') : (lang === 'kn' ? 'ನೋಡಿ' : lang === 'hi' ? 'देखें' : 'View')}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>

                <div className="mt-4 pt-4 border-t border-border">
                  <h5 className="text-[11px] font-bold text-stone uppercase tracking-wider mb-2">
                    {lang === 'kn' ? 'ಸರಕು ಬೆಲೆಗಳು' : lang === 'hi' ? 'फसल भाव' : 'Commodity Prices'} - {getMandiName(mandis.find(m => m.name === selectedMandi))}
                  </h5>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="bg-cream/50 p-2.5 rounded-xl border border-border text-center">
                      <p className="text-[10px] text-stone font-medium">{lang === 'kn' ? 'ಭತ್ತ' : lang === 'hi' ? 'धान' : 'Paddy'}</p>
                      <p className="text-xs font-bold text-charcoal mt-1">{mandiPrices[selectedMandi].paddy}</p>
                    </div>
                    <div className="bg-cream/50 p-2.5 rounded-xl border border-border text-center">
                      <p className="text-[10px] text-stone font-medium">{lang === 'kn' ? 'ರಾಗಿ' : lang === 'hi' ? 'रागी' : 'Ragi'}</p>
                      <p className="text-xs font-bold text-charcoal mt-1">{mandiPrices[selectedMandi].ragi}</p>
                    </div>
                    <div className="bg-cream/50 p-2.5 rounded-xl border border-border text-center">
                      <p className="text-[10px] text-stone font-medium">{lang === 'kn' ? 'ಜೋಳ' : lang === 'hi' ? 'मक्का' : 'Maize'}</p>
                      <p className="text-xs font-bold text-charcoal mt-1">{mandiPrices[selectedMandi].maize}</p>
                    </div>
                  </div>
                  <p className="text-[10px] text-green-600 font-semibold mt-2.5 text-right flex items-center justify-end gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                    {lang === 'kn' ? mandiPrices[selectedMandi].trendKn : lang === 'hi' ? mandiPrices[selectedMandi].trendHi : mandiPrices[selectedMandi].trend}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}
