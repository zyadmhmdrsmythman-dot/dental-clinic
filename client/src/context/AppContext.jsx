import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations } from '../translations/translations';

const AppContext = createContext();

export function AppProvider({ children, clerkUser, isClerkLoaded, getClerkToken }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAdminLoading, setIsAdminLoading] = useState(true);
  // 1. Theme State (light | dark)
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('ayadati_theme');
    if (savedTheme) return savedTheme;
    // Check system preference
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  });

  // Apply Theme to DOM
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('ayadati_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  // 2. Language State (ar | en)
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('ayadati_lang') || 'ar';
  });

  // Apply Language & Direction to DOM
  useEffect(() => {
    const root = document.documentElement;
    root.lang = language;
    root.dir = language === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('ayadati_lang', language);
  }, [language]);

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'ar' ? 'en' : 'ar'));
  };

  // Translation helper function
  const t = (section, key) => {
    const langDict = translations[language] || translations.ar;
    if (!langDict[section]) return key;
    return langDict[section][key] !== undefined ? langDict[section][key] : key;
  };

  const userEmail = clerkUser?.primaryEmailAddress?.emailAddress?.toLowerCase();

  useEffect(() => {
    let active = true;

    const verifyAdmin = async () => {
      if (!isClerkLoaded) return;
      setIsAdminLoading(true);

      if (!clerkUser || !getClerkToken) {
        if (active) {
          setIsAdmin(false);
          setIsAdminLoading(false);
        }
        return;
      }

      try {
        const token = await getClerkToken();
        const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';
        const response = await fetch(`${apiBase}/admin/verify-clerk`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const result = await response.json().catch(() => ({ isAdmin: false }));
        if (active) setIsAdmin(response.ok && result.isAdmin === true);
      } catch {
        if (active) setIsAdmin(false);
      } finally {
        if (active) setIsAdminLoading(false);
      }
    };

    verifyAdmin();
    return () => {
      active = false;
    };
  }, [isClerkLoaded, clerkUser, getClerkToken]);

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        language,
        toggleLanguage,
        setLanguage,
        t,
        translations: translations[language] || translations.ar,
        isAdmin,
        isAdminLoading,
        userEmail,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
