import React, { useState } from 'react';
import {
  Calendar,
  Menu,
  X,
  LogOut,
  Sun,
  Moon,
  Languages,
} from 'lucide-react';
import {
  SignInButton,
  UserButton,
  useClerk,
} from '@clerk/react';
import { useApp } from '../../context/AppContext';

export default function Navbar({
  currentView,
  setCurrentView,
  clerkUser,
  isClerkLoaded,
  isSignedIn,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { signOut } = useClerk();
  const { theme, toggleTheme, language, toggleLanguage, t, isAdmin } = useApp();

  // Navigation Links: Admin Dashboard is ONLY included if the logged-in user IS an ADMIN!
  const navLinks = [
    { id: 'home', label: t('common', 'navHome') },
    { id: 'booking', label: t('common', 'navBooking') },
    { id: 'my-appointments', label: t('common', 'navMyAppointments') },
    ...(isAdmin
      ? [{ id: 'admin', label: t('common', 'navAdmin'), badge: t('common', 'adminBadge') }]
      : []),
  ];

  const handleNavClick = (viewId) => {
    setCurrentView(viewId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 shadow-sm transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Clinic Branding */}
          <div
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-sky-400 flex items-center justify-center text-white shadow-md shadow-brand-500/20 group-hover:scale-105 transition-transform duration-200">
              <svg
                className="w-7 h-7 text-white"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 2C8 2 6 5 6 9c0 4 2 8 3 13 1-3 2-6 3-6s2 3 3 6c1-5 3-9 3-13 0-4-2-7-6-7z" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-2xl font-black bg-gradient-to-l from-brand-700 to-sky-600 dark:from-sky-400 dark:to-teal-300 bg-clip-text text-transparent">
                  {t('common', 'clinicName')}
                </span>
                <span className="text-[11px] font-bold text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/60 px-2 py-0.5 rounded-full border border-sky-200 dark:border-sky-800">
                  {t('common', 'tagline')}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {t('common', 'clinicSubtitle')}
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100/70 dark:bg-slate-800/70 p-1.5 rounded-2xl border border-slate-200/60 dark:border-slate-700/60">
            {navLinks.map((link) => {
              const isActive = currentView === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleNavClick(link.id)}
                  className={`relative px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-400 shadow-sm border border-slate-200/50 dark:border-slate-600'
                      : 'text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-white/50 dark:hover:bg-slate-700/50'
                  }`}
                >
                  {link.label}
                  {link.badge && (
                    <span className="text-[10px] bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 font-bold px-1.5 py-0.5 rounded-md border border-amber-300 dark:border-amber-700 animate-pulse">
                      {link.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action: Language, Theme & Auth Controls */}
          <div className="hidden lg:flex items-center gap-2.5">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              title={theme === 'dark' ? t('common', 'lightMode') : t('common', 'darkMode')}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 hover:border-brand-300 shadow-sm transition-all"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-600" />
              )}
            </button>

            {/* Language Switcher Button */}
            <button
              onClick={toggleLanguage}
              title={t('common', 'language')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 hover:border-brand-300 text-xs font-bold shadow-sm transition-all"
            >
              <Languages className="w-4 h-4 text-brand-600 dark:text-brand-400" />
              <span>{language === 'ar' ? 'English' : 'عربي'}</span>
            </button>

            {/* If Logged In with Clerk Account */}
            {isSignedIn ? (
              <div className="flex items-center gap-3 bg-brand-50/80 dark:bg-slate-800/80 border border-brand-200/80 dark:border-slate-700 rounded-2xl px-3.5 py-1.5 shadow-sm">
                <UserButton
                  appearance={{
                    elements: {
                      userButtonAvatarBox: 'w-8 h-8 rounded-full',
                    },
                  }}
                />
                <div className="text-right rtl:text-right ltr:text-left">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-tight">
                    {clerkUser?.fullName || clerkUser?.firstName || t('common', 'myAccount')}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                    {clerkUser?.primaryEmailAddress?.emailAddress || t('common', 'registered')}
                  </div>
                </div>
              </div>
            ) : (
              <SignInButton mode="modal">
                <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold shadow-sm hover:shadow transition-all group cursor-pointer">
                  {/* Google Icon SVG */}
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>{t('common', 'loginGoogle')}</span>
                </button>
              </SignInButton>
            )}

            {/* Direct Booking CTA */}
            <button
              onClick={() => handleNavClick('booking')}
              className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2.5 rounded-xl font-bold text-sm shadow-md shadow-brand-500/25 transition-all flex items-center gap-2 hover:scale-[1.02]"
            >
              <Calendar className="w-4 h-4" />
              <span>{t('common', 'bookNow')}</span>
            </button>
          </div>

          {/* Mobile Actions & Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={toggleLanguage}
              className="px-2 py-1 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
            >
              {language === 'ar' ? 'EN' : 'عربي'}
            </button>
            {isSignedIn && <UserButton />}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:text-brand-600 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 pt-3 pb-6 space-y-3">
          <div className="flex flex-col space-y-1">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`flex items-center justify-between px-4 py-3 rounded-xl font-semibold text-sm ${
                  currentView === link.id
                    ? 'bg-brand-50 dark:bg-slate-800 text-brand-700 dark:text-brand-400 font-bold'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span>{link.label}</span>
                {link.badge && (
                  <span className="text-[10px] bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-bold px-2 py-0.5 rounded-md">
                    {link.badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2">
            {isSignedIn ? (
              <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                <div className="flex items-center gap-2">
                  <UserButton />
                  <div className="text-right rtl:text-right ltr:text-left">
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      {clerkUser?.fullName || clerkUser?.firstName}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">
                      {clerkUser?.primaryEmailAddress?.emailAddress}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => signOut()}
                  className="text-xs text-red-600 dark:text-red-400 hover:underline flex items-center gap-1 font-medium"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t('common', 'logout')}</span>
                </button>
              </div>
            ) : (
              <SignInButton mode="modal">
                <button className="w-full flex items-center justify-center gap-2 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-bold cursor-pointer">
                  <span>{t('common', 'loginGoogle')}</span>
                </button>
              </SignInButton>
            )}

            <button
              onClick={() => handleNavClick('booking')}
              className="w-full bg-brand-600 text-white p-3 rounded-xl font-bold text-sm shadow-md text-center flex items-center justify-center gap-2"
            >
              <Calendar className="w-4 h-4" />
              <span>{t('common', 'bookNow')}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
