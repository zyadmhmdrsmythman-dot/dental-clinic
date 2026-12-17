import React from 'react';
import { Phone, MapPin, Clock, MessageSquare, Heart } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function Footer({ setCurrentView }) {
  const { t, language, isAdmin } = useApp();
  const clinicPhone = import.meta.env.VITE_CLINIC_PHONE || '+201064607053';
  const clinicWhatsApp = import.meta.env.VITE_CLINIC_WHATSAPP || '+201064607053';

  return (
    <footer className="bg-slate-900 dark:bg-slate-950 text-slate-300 pt-16 pb-8 border-t border-slate-800 dark:border-slate-800/80 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Clinic Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center text-white shadow-lg shadow-brand-500/30">
                <svg
                  className="w-6 h-6 text-white"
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
              <span className="text-2xl font-black text-white">{t('common', 'clinicName')}</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              {t('footer', 'aboutText')}
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href={`https://wa.me/${clinicWhatsApp.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center hover:bg-emerald-600 hover:text-white transition-all"
                title="WhatsApp"
              >
                <MessageSquare className="w-5 h-5" />
              </a>
              <a
                href={`tel:${clinicPhone}`}
                className="w-10 h-10 rounded-xl bg-sky-600/20 text-sky-400 border border-sky-500/30 flex items-center justify-center hover:bg-sky-600 hover:text-white transition-all"
                title="Phone"
              >
                <Phone className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-bold text-base mb-4 border-b border-slate-800 pb-2">
              {t('footer', 'quickLinks')}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  onClick={() => setCurrentView('home')}
                  className="hover:text-brand-400 transition-colors cursor-pointer"
                >
                  {t('common', 'navHome')}
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentView('booking')}
                  className="hover:text-brand-400 transition-colors cursor-pointer"
                >
                  {t('common', 'navBooking')}
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentView('my-appointments')}
                  className="hover:text-brand-400 transition-colors cursor-pointer"
                >
                  {t('common', 'navMyAppointments')}
                </button>
              </li>
              {/* Only show Admin Dashboard in footer if user is an ADMIN */}
              {isAdmin && (
                <li>
                  <button
                    onClick={() => setCurrentView('admin')}
                    className="hover:text-brand-400 text-amber-400 transition-colors cursor-pointer"
                  >
                    {t('common', 'navAdmin')}
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Working Hours */}
          <div>
            <h3 className="text-white font-bold text-base mb-4 border-b border-slate-800 pb-2">
              {t('footer', 'workingHours')}
            </h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-brand-400 mt-1 flex-shrink-0" />
                <div>
                  <div className="font-semibold text-white">{t('footer', 'satThu')}</div>
                  <div className="text-slate-400 text-xs mt-0.5">{t('footer', 'hoursText')}</div>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-rose-400 mt-1 flex-shrink-0" />
                <div>
                  <div className="font-semibold text-white">{t('footer', 'friday')}</div>
                  <div className="text-rose-400 text-xs mt-0.5">{t('footer', 'fridayOff')}</div>
                </div>
              </li>
            </ul>
          </div>

          {/* Location & Contact */}
          <div>
            <h3 className="text-white font-bold text-base mb-4 border-b border-slate-800 pb-2">
              {t('footer', 'locationTitle')}
            </h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-brand-400 mt-1 flex-shrink-0" />
                <span className="text-slate-400 text-xs leading-relaxed">
                  {t('footer', 'locationText')}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-brand-400 flex-shrink-0" />
                <span className="text-slate-300 font-mono text-xs" dir="ltr">
                  {clinicPhone}
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-8 border-t border-slate-800 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            {t('footer', 'allRightsReserved')} &copy; {new Date().getFullYear()} {t('common', 'clinicName')}.
          </div>
          <div className="flex items-center gap-1 text-slate-400">
            <span>{t('footer', 'madeWithLove')}</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline" />
          </div>
        </div>
      </div>
    </footer>
  );
}
