import { createContext, useCallback, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';

interface AppContextType {
  darkMode: boolean;
  toggleDark: () => void;
  lang: 'en' | 'kn' | 'hi';
  setLang: (lang: 'en' | 'kn' | 'hi') => void;
  isAuthenticated: boolean;
  authPhone: string;
  login: (phone: string) => void;
  logout: () => void;
  showLogin: boolean;
  openLogin: () => void;
  closeLogin: () => void;
}

const AppContext = createContext<AppContextType>({
  darkMode: false,
  toggleDark: () => {},
  lang: 'en',
  setLang: () => {},
  isAuthenticated: false,
  authPhone: '',
  login: () => {},
  logout: () => {},
  showLogin: false,
  openLogin: () => {},
  closeLogin: () => {},
});

export function AppProvider({ children }: { children: ReactNode }) {
  const [darkMode, setDarkMode] = useState(false);
  const [lang, setLang] = useState<'en' | 'kn' | 'hi'>('en');
  const [showLogin, setShowLogin] = useState(false);
  const [authPhone, setAuthPhone] = useState(() => localStorage.getItem('raitha_auth_phone') || '');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const toggleDark = () => setDarkMode(d => !d);
  const login = useCallback((phone: string) => {
    localStorage.setItem('raitha_auth_phone', phone);
    setAuthPhone(phone);
    setShowLogin(false);
  }, []);
  const logout = useCallback(() => {
    localStorage.removeItem('raitha_auth_phone');
    setAuthPhone('');
  }, []);
  const openLogin = useCallback(() => setShowLogin(true), []);
  const closeLogin = useCallback(() => setShowLogin(false), []);

  return (
    <AppContext.Provider
      value={{
        darkMode,
        toggleDark,
        lang,
        setLang,
        isAuthenticated: Boolean(authPhone),
        authPhone,
        login,
        logout,
        showLogin,
        openLogin,
        closeLogin,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
