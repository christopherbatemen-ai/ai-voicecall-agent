import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Bell, Moon, Sun, Languages, AlertTriangle, TrendingUp, Award, CloudRain, Check } from 'lucide-react';
import { useScrollPosition } from '@/hooks/useScrollPosition';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import type { Lang } from '@/lib/translations';

interface NotificationItem {
  id: string;
  category: 'critical' | 'market' | 'subsidy' | 'weather';
  titleEn: string;
  titleKn: string;
  descEn: string;
  descKn: string;
  timeEn: string;
  timeKn: string;
  read: boolean;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    category: 'critical',
    titleEn: 'Pest Outbreak Alert',
    titleKn: 'ಕೀಟಬಾಧೆ ಮುನ್ನೆಚ್ಚರಿಕೆ',
    descEn: 'Fall Armyworm detected in Mandya paddy crops. Apply Neem oil immediately.',
    descKn: 'ಮಂಡ್ಯದ ಭತ್ತದ ಬೆಳೆಗಳಲ್ಲಿ ಸೈನಿಕ ಹುಳು ಬಾಧೆ ಪತ್ತೆಯಾಗಿದೆ. ತಕ್ಷಣ ಬೇವಿನ ಎಣ್ಣೆ ಸಿಂಪಡಿಸಿ.',
    timeEn: '2 hours ago',
    timeKn: '೨ ಗಂಟೆಗಳ ಹಿಂದೆ',
    read: false,
  },
  {
    id: 'n2',
    category: 'market',
    titleEn: 'APMC Price Spike',
    titleKn: 'ಎಪಿಎಂಸಿ ಬೆಲೆ ಏರಿಕೆ',
    descEn: 'Paddy prices in Mandya APMC surged by 4.2% today to reach ₹2,450/qtl.',
    descKn: 'ಮಂಡ್ಯ ಎಪಿಎಂಸಿಯಲ್ಲಿ ಇಂದು ಭತ್ತದ ಬೆಲೆ ೪.೨% ಹೆಚ್ಚಳವಾಗಿ ₹೨,೪೫೦ ತಲುಪಿದೆ.',
    timeEn: '5 hours ago',
    timeKn: '೫ ಗಂಟೆಗಳ ಹಿಂದೆ',
    read: false,
  },
  {
    id: 'n3',
    category: 'subsidy',
    titleEn: 'Subsidy Deadline',
    titleKn: 'ಸಬ್ಸಿಡಿ ಕೊನೆಯ ದಿನಾಂಕ',
    descEn: 'Last 3 days to apply for Solar Pump set subsidy under PM-KUSUM Scheme.',
    descKn: 'ಪಿಎಂ-ಕುಸುಮ್ ಯೋಜನೆಯಡಿ ಸೋಲಾರ್ ಪಂಪ್ ಸೆಟ್ ಸಬ್ಸಿಡಿಗೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಕೊನೆಯ ೩ ದಿನಗಳು ಬಾಕಿ ಇವೆ.',
    timeEn: '1 day ago',
    timeKn: '೧ ದಿನದ ಹಿಂದೆ',
    read: true,
  },
  {
    id: 'n4',
    category: 'weather',
    titleEn: 'Heavy Rain Warning',
    titleKn: 'ಭಾರೀ ಮಳೆ ಎಚ್ಚರಿಕೆ',
    descEn: 'Heavy rainfall expected in Mandya district over the next 24 hours.',
    descKn: 'ಮುಂದಿನ ೨೪ ಗಂಟೆಗಳಲ್ಲಿ ಮಂಡ್ಯ ಜಿಲ್ಲೆಯಲ್ಲಿ ಭಾರಿ ಮಳೆಯಾಗುವ ಸಾಧ್ಯತೆಯಿದೆ.',
    timeEn: '2 days ago',
    timeKn: '೨ ದಿನಗಳ ಹಿಂದೆ',
    read: true,
  },
];

export function Navbar() {
  const { scrolled }    = useScrollPosition();
  const [open, setOpen] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem('raitha_notifications_v1');
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  const location        = useLocation();
  const { darkMode, toggleDark, lang, setLang, isAuthenticated, authPhone, openLogin, logout } = useApp();

  useEffect(() => {
    localStorage.setItem('raitha_notifications_v1', JSON.stringify(notifications));
  }, [notifications]);

  const unreadCount = notifications.filter(n => !n.read).length;
  const languageOptions: Array<{ code: Lang; label: string; native: string; short: string }> = [
    { code: 'en', label: 'English', native: 'English', short: 'EN' },
    { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ', short: 'ಕ' },
    { code: 'hi', label: 'Hindi', native: 'हिन्दी', short: 'हि' },
  ];
  const currentLanguage = languageOptions.find(option => option.code === lang) || languageOptions[0];

  const chooseLanguage = (nextLang: Lang) => {
    setLang(nextLang);
    setShowLangMenu(false);
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const toggleRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: !n.read } : n));
  };

  const deleteNotification = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const navLinks = lang === 'kn'
    ? [
        { name: 'ಮಂಡಿ ನಕ್ಷೆ',     href: '/map' },
        { name: 'ಬೆಳೆ ಸಲಹೆ',     href: '/raise' },
        { name: 'ನನ್ನ ಬೆಳೆ',      href: '/my-crop' },
        { name: 'ಯೋಜನೆಗಳು',     href: '/departments' },
        { name: 'ಕೃಷಿಚರ್ಚೆ',     href: '/feed' },
        { name: 'ಕಿಸಾನ್‌ವಾಣಿ',    href: '/ai' },
      ]
    : lang === 'hi'
    ? [
        { name: 'मंडी मैप',     href: '/map' },
        { name: 'फसल सलाह',    href: '/raise' },
        { name: 'मेरी फसल',     href: '/my-crop' },
        { name: 'योजनाएं',      href: '/departments' },
        { name: 'एग्रीटॉक',     href: '/feed' },
        { name: 'किसानवाणी',    href: '/ai' },
      ]
    : [
        { name: 'Mandi Map',     href: '/map' },
        { name: 'Crop Advisor',  href: '/raise' },
        { name: 'My Crop',       href: '/my-crop' },
        { name: 'Schemes',       href: '/departments' },
        { name: 'AgriTalk',      href: '/feed' },
        { name: 'KisaanVani',    href: '/ai' },
      ];

  const isActive = (href: string) => location.pathname === href;
  const requireLogin = (event: React.MouseEvent, href: string) => {
    if (href !== '/' && !isAuthenticated) {
      event.preventDefault();
      openLogin();
      setOpen(false);
    }
  };

  const getNotifIcon = (category: string) => {
    switch (category) {
      case 'critical':
        return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case 'market':
        return <TrendingUp className="w-4 h-4 text-emerald-600" />;
      case 'subsidy':
        return <Award className="w-4 h-4 text-blue-600" />;
      case 'weather':
        return <CloudRain className="w-4 h-4 text-amber-600" />;
      default:
        return <Bell className="w-4 h-4 text-stone" />;
    }
  };

  const getNotifBg = (category: string) => {
    switch (category) {
      case 'critical': return 'bg-red-50 dark:bg-red-950/30 border-red-100 dark:border-red-900/30';
      case 'market': return 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-100 dark:border-emerald-900/30';
      case 'subsidy': return 'bg-blue-50 dark:bg-blue-950/30 border-blue-100 dark:border-blue-900/30';
      case 'weather': return 'bg-amber-50 dark:bg-amber-950/30 border-amber-100 dark:border-amber-900/30';
      default: return 'bg-stone-50 dark:bg-stone-900/30 border-stone-100 dark:border-stone-800/30';
    }
  };

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-cream/95 dark:bg-[#0f0f0f]/95 backdrop-blur-md shadow-nav border-b border-border dark:border-white/10'
            : 'bg-cream/80 dark:bg-[#0f0f0f]/80 backdrop-blur-sm'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <nav className="flex items-center justify-between h-16 gap-6">

            {/* ── Logo ── */}
            <Link to="/" className="shrink-0 text-base font-semibold text-charcoal dark:text-white tracking-tight">
              {lang === 'kn' ? 'ರೈತಮಿತ್ರ' : lang === 'hi' ? 'रैथमित्र' : 'Raithamithra'}
            </Link>

            {/* ── Desktop nav links ── */}
            <div className="hidden lg:flex items-center gap-5 flex-1 justify-center">
              {navLinks.map(link => (
                <Link
                  key={link.href}
                  to={link.href}
                  onClick={(event) => requireLogin(event, link.href)}
                  className={`relative group whitespace-nowrap text-sm transition-colors py-1 ${
                    isActive(link.href)
                      ? 'text-charcoal dark:text-white font-semibold'
                      : 'text-stone dark:text-gray-400 font-medium hover:text-charcoal dark:hover:text-white'
                  }`}
                >
                  {link.name}
                  <span 
                    className={`absolute -bottom-1 left-0 w-full h-0.5 bg-red-600 rounded-full transition-transform duration-300 origin-left ${
                      isActive(link.href) ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    }`} 
                  />
                </Link>
              ))}
            </div>

            {/* ── Right controls ── */}
            <div className="hidden lg:flex items-center gap-2 shrink-0 relative">
              {isAuthenticated ? (
                <button
                  onClick={logout}
                  title={authPhone}
                  className="rounded-full border border-border bg-white/70 px-3 py-1.5 text-[11px] font-bold text-stone transition hover:text-red-600 dark:bg-white/5"
                >
                  {lang === 'kn' ? 'ಲಾಗ್ ಔಟ್' : lang === 'hi' ? 'लॉग आउट' : 'Logout'}
                </button>
              ) : (
                <button
                  onClick={openLogin}
                  className="rounded-full border border-border bg-white/70 px-3 py-1.5 text-[11px] font-bold text-charcoal transition hover:bg-charcoal hover:text-white dark:bg-white/5 dark:text-white"
                >
                  {lang === 'kn' ? 'ಲಾಗಿನ್' : lang === 'hi' ? 'लॉगिन' : 'Login'}
                </button>
              )}

              {/* Bell */}
              <button 
                onClick={() => setShowNotif(!showNotif)}
                className="relative p-2 text-stone dark:text-gray-400 hover:text-charcoal dark:hover:text-white transition-colors"
              >
                <Bell className="w-[18px] h-[18px]" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
                )}
              </button>

              {/* Dark mode */}
              <button onClick={toggleDark}
                className="p-2 rounded-full text-stone dark:text-gray-400 hover:text-charcoal dark:hover:text-white hover:bg-stone/10 dark:hover:bg-white/10 transition-all">
                {darkMode ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
              </button>

              {/* Language */}
              <div className="relative">
                <button
                  onClick={() => {
                    setShowLangMenu(prev => !prev);
                    setShowNotif(false);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full border border-border dark:border-white/10 text-stone dark:text-gray-300 hover:bg-stone/10 dark:hover:bg-white/10 transition-all active:scale-95 duration-100"
                  aria-label="Choose language"
                  aria-expanded={showLangMenu}
                >
                  <Languages className="w-3.5 h-3.5 text-red-600 dark:text-red-500" />
                  <span>{currentLanguage.native}</span>
                </button>

                <AnimatePresence>
                  {showLangMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96, filter: 'blur(6px)' }}
                      animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, y: 8, scale: 0.96, filter: 'blur(6px)' }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute right-0 top-10 w-44 rounded-2xl border border-border/80 dark:border-white/10 bg-white/90 dark:bg-[#111111]/90 backdrop-blur-xl shadow-xl p-1.5 z-50"
                    >
                      {languageOptions.map(option => (
                        <button
                          key={option.code}
                          onClick={() => chooseLanguage(option.code)}
                          className={`w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition-all ${
                            lang === option.code
                              ? 'bg-stone-100 dark:bg-white/10 text-charcoal dark:text-white'
                              : 'text-stone dark:text-gray-300 hover:bg-stone-50 dark:hover:bg-white/5'
                          }`}
                        >
                          <span>
                            <span className="block text-xs font-semibold">{option.native}</span>
                            <span className="block text-[10px] text-stone/60 dark:text-gray-500">{option.label}</span>
                          </span>
                          {lang === option.code && <Check className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Desktop Dropdown Panel */}
              <AnimatePresence>
                {showNotif && (
                  <motion.div
                    initial={{ opacity: 0, y: 15, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 15, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-12 w-96 bg-white/95 dark:bg-[#0f0f0f]/95 backdrop-blur-md border border-border dark:border-white/10 rounded-2xl shadow-xl overflow-hidden z-50 text-left"
                  >
                    <div className="p-4 border-b border-border dark:border-white/10 flex items-center justify-between">
                      <div>
                        <h3 className="font-serif text-base font-bold text-charcoal dark:text-white">
                          {lang === 'kn' ? 'ಸೂಚನೆಗಳು' : 'Notifications'}
                        </h3>
                        <p className="text-[10px] text-stone dark:text-gray-400">
                          {unreadCount} {lang === 'kn' ? 'ಓದದ ಸೂಚನೆಗಳು' : 'unread messages'}
                        </p>
                      </div>
                      {unreadCount > 0 && (
                        <button 
                          onClick={markAllAsRead}
                          className="text-xs font-medium text-red-600 dark:text-red-400 hover:underline flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          {lang === 'kn' ? 'ಎಲ್ಲವನ್ನೂ ಓದಿದ್ದೀರಿ ಎಂದು ಗುರುತಿಸಿ' : 'Mark all read'}
                        </button>
                      )}
                    </div>

                    <div className="max-h-[320px] overflow-y-auto divide-y divide-border/50 dark:divide-white/5">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center">
                          <Bell className="w-8 h-8 text-stone/30 mx-auto mb-2" />
                          <p className="text-sm font-medium text-stone dark:text-gray-400">
                            {lang === 'kn' ? 'ಯಾವುದೇ ಹೊಸ ಸೂಚನೆಗಳಿಲ್ಲ' : 'All caught up!'}
                          </p>
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <div 
                            key={notif.id}
                            onClick={() => toggleRead(notif.id)}
                            className={`p-3.5 transition-colors cursor-pointer relative group flex gap-3 ${
                              notif.read 
                                ? 'bg-transparent hover:bg-stone-50 dark:hover:bg-white/5' 
                                : 'bg-red-50/20 dark:bg-red-950/5 hover:bg-red-50/30'
                            }`}
                          >
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center border shrink-0 ${getNotifBg(notif.category)}`}>
                              {getNotifIcon(notif.category)}
                            </div>
                            <div className="flex-1 min-w-0 pr-6">
                              <p className={`text-xs font-semibold ${notif.read ? 'text-charcoal dark:text-white/90' : 'text-charcoal dark:text-white font-bold'}`}>
                                {lang === 'kn' ? notif.titleKn : notif.titleEn}
                              </p>
                              <p className="text-[11px] text-stone dark:text-gray-400 mt-0.5 leading-relaxed">
                                {lang === 'kn' ? notif.descKn : notif.descEn}
                              </p>
                              <span className="text-[9px] text-stone/60 dark:text-gray-500 mt-1 block">
                                {lang === 'kn' ? notif.timeKn : notif.timeEn}
                              </span>
                            </div>

                            <button 
                              onClick={(e) => deleteNotification(notif.id, e)}
                              className="absolute top-3.5 right-3.5 text-stone/40 hover:text-stone dark:hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                            
                            {!notif.read && (
                              <span className="absolute top-4 right-4 w-2 h-2 bg-red-600 rounded-full" />
                            )}
                          </div>
                        ))
                      )}
                    </div>

                    <div className="p-3 bg-stone-50 dark:bg-white/5 border-t border-border dark:border-white/10 text-center">
                      <Link 
                        to="/profile?tab=notifications" 
                        onClick={(event) => {
                          requireLogin(event, '/profile');
                          setShowNotif(false);
                        }}
                        className="text-xs font-semibold text-charcoal dark:text-white hover:underline"
                      >
                        {lang === 'kn' ? 'ಎಲ್ಲಾ ಸೂಚನೆಗಳನ್ನು ವೀಕ್ಷಿಸಿ' : 'View all notifications'}
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>

            {/* ── Mobile: compact controls ── */}
            <div className="lg:hidden flex items-center gap-1">
              <button 
                onClick={() => setShowNotif(!showNotif)}
                className="relative p-2 text-stone dark:text-gray-300 hover:text-charcoal dark:hover:text-white"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
                )}
              </button>

              <button onClick={toggleDark} className="p-2 text-stone dark:text-gray-300 hover:text-charcoal dark:hover:text-white">
                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              
              <div className="relative">
                <button
                  onClick={() => {
                    setShowLangMenu(prev => !prev);
                    setShowNotif(false);
                  }}
                  className="flex items-center gap-0.5 px-2 py-1 text-[11px] font-bold text-stone dark:text-gray-300 border border-border dark:border-white/10 rounded-full bg-white dark:bg-transparent"
                  aria-label="Choose language"
                  aria-expanded={showLangMenu}
                >
                  <Languages className="w-3 h-3 text-red-600" />
                  <span>{currentLanguage.short}</span>
                </button>

                <AnimatePresence>
                  {showLangMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96, filter: 'blur(6px)' }}
                      animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, y: 8, scale: 0.96, filter: 'blur(6px)' }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute right-0 top-9 w-40 rounded-2xl border border-border/80 dark:border-white/10 bg-white/95 dark:bg-[#111111]/95 backdrop-blur-xl shadow-xl p-1.5 z-50"
                    >
                      {languageOptions.map(option => (
                        <button
                          key={option.code}
                          onClick={() => chooseLanguage(option.code)}
                          className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition-all ${
                            lang === option.code
                              ? 'bg-stone-100 dark:bg-white/10 text-charcoal dark:text-white'
                              : 'text-stone dark:text-gray-300 hover:bg-stone-50 dark:hover:bg-white/5'
                          }`}
                        >
                          <span className="text-xs font-semibold">{option.native}</span>
                          {lang === option.code && <Check className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              
              <button onClick={() => setOpen(!open)} className="p-2">
                {open
                  ? <X    className="w-5 h-5 text-charcoal dark:text-white" />
                  : <Menu className="w-5 h-5 text-charcoal dark:text-white" />
                }
              </button>
            </div>
          </nav>
        </div>

        {/* ── Mobile drawer ── */}
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden bg-cream dark:bg-[#0f0f0f] border-t border-border dark:border-white/10"
            >
              <div className="px-6 py-5 space-y-3">
                {navLinks.map(link => (
                  <Link key={link.href} to={link.href} onClick={(event) => requireLogin(event, link.href)}
                    className={`block text-sm font-medium py-1 ${
                      isActive(link.href) ? 'text-charcoal dark:text-white' : 'text-stone dark:text-gray-400'
                    }`}>
                    {link.name}
                  </Link>
                ))}
                <button
                  onClick={() => {
                    if (isAuthenticated) logout();
                    else openLogin();
                    setOpen(false);
                  }}
                  className="block text-sm font-bold py-2 text-charcoal dark:text-white"
                >
                  {isAuthenticated
                    ? lang === 'kn' ? 'ಲಾಗ್ ಔಟ್' : lang === 'hi' ? 'लॉग आउट' : 'Logout'
                    : lang === 'kn' ? 'ಲಾಗಿನ್' : lang === 'hi' ? 'लॉगिन' : 'Login'}
                </button>

              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Dropdown Panel */}
        <AnimatePresence>
          {showNotif && (
            <div className="lg:hidden fixed inset-x-4 top-16 bg-white/95 dark:bg-[#0f0f0f]/95 backdrop-blur-md border border-border dark:border-white/10 rounded-2xl shadow-xl overflow-hidden z-50 text-left">
              <div className="p-4 border-b border-border dark:border-white/10 flex items-center justify-between">
                <div>
                  <h3 className="font-serif text-base font-bold text-charcoal dark:text-white">
                    {lang === 'kn' ? 'ಸೂಚನೆಗಳು' : 'Notifications'}
                  </h3>
                  <p className="text-[10px] text-stone dark:text-gray-400">
                    {unreadCount} {lang === 'kn' ? 'ಓದದ ಸೂಚನೆಗಳು' : 'unread messages'}
                  </p>
                </div>
                {unreadCount > 0 && (
                  <button 
                    onClick={markAllAsRead}
                    className="text-xs font-medium text-red-600 dark:text-red-400 hover:underline"
                  >
                    {lang === 'kn' ? 'ಎಲ್ಲವನ್ನೂ ಓದಿದ್ದೀರಿ ಎಂದು ಗುರುತಿಸಿ' : 'Mark all read'}
                  </button>
                )}
              </div>

              <div className="max-h-[260px] overflow-y-auto divide-y divide-border/50 dark:divide-white/5">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center">
                    <Bell className="w-6 h-6 text-stone/30 mx-auto mb-2" />
                    <p className="text-xs font-medium text-stone dark:text-gray-400">
                      {lang === 'kn' ? 'ಯಾವುದೇ ಹೊಸ ಸೂಚನೆಗಳಿಲ್ಲ' : 'All caught up!'}
                    </p>
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div 
                      key={notif.id}
                      onClick={() => toggleRead(notif.id)}
                      className={`p-3 transition-colors cursor-pointer relative flex gap-3 ${
                        notif.read 
                          ? 'bg-transparent hover:bg-stone-50 dark:hover:bg-white/5' 
                          : 'bg-red-50/20 dark:bg-red-950/5 hover:bg-red-50/30'
                      }`}
                    >
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center border shrink-0 ${getNotifBg(notif.category)}`}>
                        {getNotifIcon(notif.category)}
                      </div>
                      <div className="flex-1 min-w-0 pr-6">
                        <p className={`text-xs font-semibold ${notif.read ? 'text-charcoal dark:text-white/90' : 'text-charcoal dark:text-white font-bold'}`}>
                          {lang === 'kn' ? notif.titleKn : notif.titleEn}
                        </p>
                        <p className="text-[10px] text-stone dark:text-gray-400 mt-0.5 leading-relaxed">
                          {lang === 'kn' ? notif.descKn : notif.descEn}
                        </p>
                        <span className="text-[8px] text-stone/60 dark:text-gray-500 mt-1 block">
                          {lang === 'kn' ? notif.timeKn : notif.timeEn}
                        </span>
                      </div>
                      
                      {!notif.read && (
                        <span className="absolute top-3.5 right-3.5 w-1.5 h-1.5 bg-red-600 rounded-full" />
                      )}
                    </div>
                  ))
                )}
              </div>

              <div className="p-3 bg-stone-50 dark:bg-white/5 border-t border-border dark:border-white/10 text-center">
                <Link 
                  to="/profile?tab=notifications" 
                  onClick={() => setShowNotif(false)}
                  className="text-xs font-semibold text-charcoal dark:text-white hover:underline"
                >
                  {lang === 'kn' ? 'ಎಲ್ಲಾ ಸೂಚನೆಗಳನ್ನು ವೀಕ್ಷಿಸಿ' : 'View all notifications'}
                </Link>
              </div>
            </div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* Backdrop overlay for closing dropdown */}
      {showNotif && (
        <div 
          className="fixed inset-0 z-40 bg-transparent cursor-default" 
          onClick={() => setShowNotif(false)}
        />
      )}
    </>
  );
}
