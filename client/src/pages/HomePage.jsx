import React from 'react';
import {
  Calendar,
  Sparkles,
  ShieldCheck,
  Clock,
  Award,
  Smile,
  HeartPulse,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Star,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function HomePage({ setCurrentView }) {
  const { t, translations, language } = useApp();
  const clinicWhatsApp = (import.meta.env.VITE_CLINIC_WHATSAPP || '+201064607053').replace(/[^0-9]/g, '');

  const serviceColors = [
    'from-blue-500 to-sky-400',
    'from-teal-500 to-emerald-400',
    'from-sky-500 to-indigo-400',
    'from-indigo-500 to-purple-400',
    'from-emerald-500 to-teal-400',
    'from-amber-500 to-yellow-400',
  ];

  const advantageIcons = [HeartPulse, ShieldCheck, Award, Clock];

  const services = translations.services || [];
  const advantages = translations.advantages || [];

  const ChevronIcon = language === 'ar' ? ChevronLeft : ChevronRight;

  return (
    <div className="space-y-20 pb-16 transition-colors duration-200">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-8 pb-12 sm:pt-16 sm:pb-24">
        {/* Ambient Dental Background Lights */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-sky-200/50 dark:bg-sky-900/20 rounded-full blur-3xl pointer-events-none -z-10"></div>
        <div className="absolute top-1/3 left-1/4 w-80 h-80 bg-teal-100/60 dark:bg-teal-950/20 rounded-full blur-3xl pointer-events-none -z-10"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Hero Content */}
            <div className="lg:col-span-7 space-y-6">
              {/* Clinic Pill Tag */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-50 dark:bg-brand-950/50 border border-brand-200 dark:border-brand-800 text-brand-700 dark:text-brand-300 text-xs font-bold shadow-sm">
                <Sparkles className="w-4 h-4 text-brand-600 dark:text-brand-400 animate-spin" />
                <span>{t('home', 'pill')}</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white leading-[1.25]">
                {t('home', 'heroTitle1')}{' '}
                <span className="bg-gradient-to-l from-brand-700 via-sky-600 to-teal-500 dark:from-sky-400 dark:via-teal-300 dark:to-cyan-200 bg-clip-text text-transparent">
                  {t('home', 'heroTitle2')}
                </span>
              </h1>

              {/* Sub-headline */}
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                {t('home', 'heroDesc')}
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-4 pt-3">
                <button
                  onClick={() => setCurrentView('booking')}
                  className="bg-brand-600 hover:bg-brand-700 text-white font-extrabold px-8 py-4 rounded-2xl text-base shadow-xl shadow-brand-500/25 transition-all hover:scale-105 flex items-center gap-3 cursor-pointer"
                >
                  <Calendar className="w-5 h-5" />
                  <span>{t('common', 'bookNow')}</span>
                </button>

                <a
                  href={`https://wa.me/${clinicWhatsApp}?text=${encodeURIComponent(
                    language === 'ar'
                      ? 'مرحباً عيادتي، أود الاستفسار عن المواعيد والخدمات الطبية المتاحة.'
                      : 'Hello Ayadati, I would like to inquire about appointments and dental services.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-4 rounded-2xl text-base shadow-lg shadow-emerald-600/20 transition-all hover:scale-105 flex items-center gap-2.5"
                >
                  <MessageSquare className="w-5 h-5" />
                  <span>{t('home', 'contactWhatsApp')}</span>
                </a>
              </div>

              {/* Highlights badge bar */}
              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-slate-200/80 dark:border-slate-800 max-w-xl">
                <div>
                  <div className="text-2xl font-black text-slate-800 dark:text-slate-100 font-mono">+12,000</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t('home', 'statSmiles')}</div>
                </div>
                <div>
                  <div className="text-2xl font-black text-slate-800 dark:text-slate-100 font-mono">15+</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t('home', 'statExperience')}</div>
                </div>
                <div>
                  <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono">99.8%</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t('home', 'statSatisfaction')}</div>
                </div>
              </div>
            </div>

            {/* Left Column: Visual Medical Graphic */}
            <div className="lg:col-span-5 relative flex justify-center">
              <div className="relative w-full max-w-md aspect-square rounded-3xl bg-gradient-to-tr from-brand-600 via-sky-500 to-teal-400 p-1 shadow-2xl shadow-brand-500/30">
                <div className="w-full h-full bg-white dark:bg-slate-900 rounded-[22px] p-8 flex flex-col justify-between relative overflow-hidden transition-colors">
                  {/* Decorative badge */}
                  <div className="flex items-center justify-between">
                    <span className="bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 text-xs font-bold px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {t('home', 'todayAvailable')}
                    </span>
                    <div className="flex text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400" />
                      ))}
                    </div>
                  </div>

                  {/* Big Stylized Dental Tooth Graphic */}
                  <div className="my-auto text-center py-6">
                    <div className="w-32 h-32 mx-auto rounded-3xl bg-gradient-to-br from-sky-50 to-teal-50 dark:from-slate-800 dark:to-slate-800/60 border border-sky-100 dark:border-slate-700 flex items-center justify-center text-brand-600 dark:text-brand-400 shadow-inner animate-tooth">
                      <svg
                        className="w-20 h-20 text-brand-600 dark:text-brand-400 drop-shadow-md"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M12 2C8 2 6 5 6 9c0 4 2 8 3 13 1-3 2-6 3-6s2 3 3 6c1-5 3-9 3-13 0-4-2-7-6-7z" />
                        <path d="M10 6c1-1 3-1 4 0" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-black text-slate-800 dark:text-white mt-4">
                      {t('common', 'clinicName')}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t('home', 'smartCare')}
                    </p>
                  </div>

                  {/* Live Booking Mini Card */}
                  <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-3.5 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></div>
                      <span className="font-bold text-slate-700 dark:text-slate-200">
                        {t('home', 'instantBooking')}
                      </span>
                    </div>
                    <span className="text-brand-600 dark:text-brand-400 font-bold">
                      {t('home', 'viaGoogle')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 text-xs font-bold mb-3 border border-sky-200 dark:border-sky-800">
            <Smile className="w-4 h-4" />
            <span>{t('home', 'ourServices')}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
            {t('home', 'servicesSubtitle')}
          </h2>
          <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base mt-2">
            {t('home', 'servicesDesc')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((s, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-slate-900 rounded-3xl p-7 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-xl dark:hover:border-brand-500/40 transition-all duration-300 group hover:-translate-y-1 relative overflow-hidden"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 group-hover:bg-brand-50 dark:group-hover:bg-slate-700 group-hover:text-brand-700 dark:group-hover:text-brand-400 transition-colors">
                  {s.tag}
                </span>
                <div
                  className={`w-10 h-10 rounded-2xl bg-gradient-to-tr ${
                    serviceColors[idx % serviceColors.length]
                  } text-white flex items-center justify-center shadow-md`}
                >
                  <Sparkles className="w-5 h-5" />
                </div>
              </div>

              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                {s.title}
              </h3>
              <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm leading-relaxed mb-6">
                {s.desc}
              </p>

              <button
                onClick={() => setCurrentView('booking')}
                className="text-xs font-bold text-brand-600 dark:text-brand-400 flex items-center gap-1 group-hover:gap-2 transition-all cursor-pointer"
              >
                <span>{t('home', 'bookThisService')}</span>
                <ChevronIcon className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Why Ayadati / Advantages */}
      <section className="bg-gradient-to-br from-slate-900 via-sky-950 to-slate-900 text-white rounded-[40px] max-w-7xl mx-auto px-6 sm:px-12 py-16 shadow-2xl relative overflow-hidden">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold text-teal-300 bg-white/10 px-4 py-1.5 rounded-full inline-block mb-3">
            {t('home', 'whyChooseUs')}
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-white">
            {t('home', 'globalStandards')}
          </h2>
          <p className="text-slate-300 text-sm sm:text-base mt-2">
            {t('home', 'globalStandardsDesc')}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {advantages.map((adv, i) => {
            const Icon = advantageIcons[i % advantageIcons.length];
            return (
              <div
                key={i}
                className="bg-white/5 border border-white/10 p-6 rounded-3xl backdrop-blur-sm hover:bg-white/10 transition-colors"
              >
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-400 to-teal-300 text-slate-900 flex items-center justify-center font-bold mb-5 shadow-lg">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{adv.title}</h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{adv.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Final Booking Call to Action */}
      <section className="max-w-4xl mx-auto px-4 text-center">
        <div className="bg-gradient-to-r from-brand-50 to-teal-50 dark:from-slate-900 dark:to-slate-800 border border-brand-200/80 dark:border-slate-700 rounded-3xl p-8 sm:p-12 shadow-lg">
          <h2 className="text-2xl sm:text-4xl font-black text-slate-800 dark:text-white mb-3">
            {t('home', 'readyForSmile')}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mb-8 max-w-lg mx-auto">
            {t('home', 'readyDesc')}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={() => setCurrentView('booking')}
              className="bg-brand-600 hover:bg-brand-700 text-white font-bold px-8 py-3.5 rounded-2xl shadow-xl shadow-brand-500/25 transition-all hover:scale-105 flex items-center gap-2 text-sm sm:text-base cursor-pointer"
            >
              <Calendar className="w-5 h-5" />
              <span>{t('common', 'bookNow')}</span>
            </button>
            <button
              onClick={() => setCurrentView('my-appointments')}
              className="bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold px-6 py-3.5 rounded-2xl border border-slate-300 dark:border-slate-600 text-sm transition-all cursor-pointer"
            >
              {t('home', 'checkPrevAppointment')}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
