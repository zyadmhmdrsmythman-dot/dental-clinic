import React from 'react';
import BookingForm from '../components/patient/BookingForm';
import { UserCheck, ShieldCheck, Clock, Phone, Sparkles, Lock, BookmarkCheck, MessageCircle } from 'lucide-react';
import { SignInButton, UserButton } from '@clerk/react';
import { useApp } from '../context/AppContext';

export default function BookingPage({ clerkUser, isSignedIn, setCurrentView }) {
  const { t, language } = useApp();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 transition-colors duration-200">
      {/* If Signed In: Show Header Profile Banner and Booking Form */}
      {isSignedIn ? (
        <>
          {/* Top Banner / Verified Clerk Auth Status */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-200 dark:border-emerald-800 flex-shrink-0">
                <UserCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base">
                  {`${t('booking', 'bannerTitleLoggedIn')} ${clerkUser?.fullName || clerkUser?.firstName || ''}`}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {`${t('booking', 'bannerSubLoggedIn')} ${clerkUser?.primaryEmailAddress?.emailAddress || ''}`}
                </p>
              </div>
            </div>

            {/* Clerk User Profile Button */}
            <div className="flex items-center gap-2">
              <UserButton />
            </div>
          </div>

          {/* Main Booking Form Component */}
          <BookingForm
            clerkUser={clerkUser}
            onBookingSuccess={() => {}}
          />
        </>
      ) : (
        /* If NOT Signed In: Mandatory Google Sign-In Gate */
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 sm:p-12 border border-slate-200/80 dark:border-slate-800 shadow-xl max-w-2xl mx-auto text-center dental-card-glow transition-colors">
          <div className="w-20 h-20 rounded-3xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800 flex items-center justify-center mx-auto mb-6 shadow-inner">
            <Lock className="w-10 h-10" />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 rounded-full text-xs font-bold mb-3 border border-amber-200 dark:border-amber-800">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('booking', 'loginRequiredBadge')}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white mb-3">
            {t('booking', 'loginRequiredTitle')}
          </h2>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mb-8 max-w-lg mx-auto leading-relaxed">
            {t('booking', 'loginRequiredSubtitle')}
          </p>

          {/* Prominent Google Sign-in Action Button */}
          <div className="mb-10">
            <SignInButton mode="modal">
              <button className="w-full sm:w-auto inline-flex items-center justify-center gap-3.5 px-8 py-4 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm shadow-xl hover:shadow-2xl border border-slate-200 dark:border-slate-700 transition-all hover:scale-[1.02] cursor-pointer">
                {/* Google Icon SVG */}
                <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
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
                <span>{t('booking', 'loginGoogleBtn')}</span>
              </button>
            </SignInButton>
          </div>

          {/* 3 Benefits of signing in */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-right rtl:text-right ltr:text-left pt-6 border-t border-slate-100 dark:border-slate-800">
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-800">
              <BookmarkCheck className="w-5 h-5 text-brand-600 dark:text-brand-400 mb-2" />
              <h4 className="font-bold text-xs text-slate-800 dark:text-slate-100">
                {t('booking', 'loginBenefit1Title')}
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {t('booking', 'loginBenefit1Desc')}
              </p>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-800">
              <MessageCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mb-2" />
              <h4 className="font-bold text-xs text-slate-800 dark:text-slate-100">
                {t('booking', 'loginBenefit2Title')}
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {t('booking', 'loginBenefit2Desc')}
              </p>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-800">
              <ShieldCheck className="w-5 h-5 text-teal-600 dark:text-teal-400 mb-2" />
              <h4 className="font-bold text-xs text-slate-800 dark:text-slate-100">
                {t('booking', 'loginBenefit3Title')}
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {t('booking', 'loginBenefit3Desc')}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Booking Tips */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 text-xs">
          <Clock className="w-5 h-5 text-brand-600 dark:text-brand-400 mx-auto mb-2" />
          <h4 className="font-bold text-slate-800 dark:text-slate-100">{t('booking', 'tipEarly')}</h4>
          <p className="text-slate-500 dark:text-slate-400 mt-1">{t('booking', 'tipEarlyDesc')}</p>
        </div>
        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 text-xs">
          <Phone className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mx-auto mb-2" />
          <h4 className="font-bold text-slate-800 dark:text-slate-100">{t('booking', 'tipWhatsApp')}</h4>
          <p className="text-slate-500 dark:text-slate-400 mt-1">{t('booking', 'tipWhatsAppDesc')}</p>
        </div>
        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-800 text-xs">
          <ShieldCheck className="w-5 h-5 text-teal-600 dark:text-teal-400 mx-auto mb-2" />
          <h4 className="font-bold text-slate-800 dark:text-slate-100">{t('booking', 'tipSafe')}</h4>
          <p className="text-slate-500 dark:text-slate-400 mt-1">{t('booking', 'tipSafeDesc')}</p>
        </div>
      </div>
    </div>
  );
}
