import React, { useState, useEffect } from 'react';
import { Sparkles, ShieldCheck, HeartPulse } from 'lucide-react';

const DENTAL_TIPS = [
  'نبتسم لابتسامتكم.. جاري تهيئة العيادة الذكية',
  'تنظيف الأسنان مرتين يومياً يحمي ابتسامتك مدى الحياة',
  'نستخدم أحدث تقنيات طب وتجميل الأسنان بدون ألم',
  'ابتسامتك سر ثقتك.. أهلاً بك في عيادتي',
];

export default function LoadingScreen({ message = 'جاري التحميل...' }) {
  const [tipIndex, setTipIndex] = useState(0);
  const [progress, setProgress] = useState(15);

  useEffect(() => {
    const tipInterval = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % DENTAL_TIPS.length);
    }, 2800);

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 92) return prev;
        return prev + Math.floor(Math.random() * 12) + 5;
      });
    }, 300);

    return () => {
      clearInterval(tipInterval);
      clearInterval(progressInterval);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-sky-950 to-slate-900 text-white px-4">
      {/* Background ambient medical glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-80 h-80 bg-sky-500/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 left-1/3 w-64 h-64 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none"></div>

      {/* Main Animated Tooth Emblem */}
      <div className="relative mb-8 flex items-center justify-center">
        {/* Pulsing ripple rings */}
        <div className="absolute w-36 h-36 rounded-full border border-sky-400/30 animate-ping opacity-75 pointer-events-none"></div>
        <div className="absolute w-44 h-44 rounded-full border border-emerald-400/20 animate-pulse pointer-events-none"></div>

        {/* Central glowing icon container */}
        <div className="w-28 h-28 rounded-3xl bg-gradient-to-tr from-sky-600 via-sky-500 to-teal-400 p-1 shadow-2xl shadow-sky-500/40 relative z-10 flex items-center justify-center animate-tooth">
          <div className="w-full h-full bg-slate-900/90 rounded-[22px] flex flex-col items-center justify-center relative overflow-hidden backdrop-blur-sm">
            {/* Tooth SVG Icon */}
            <svg
              className="w-14 h-14 text-sky-400 drop-shadow-[0_0_12px_rgba(56,189,248,0.8)]"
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

            {/* Sparkle icon */}
            <Sparkles className="w-4 h-4 text-emerald-400 absolute top-2 right-2 animate-bounce" />
          </div>
        </div>
      </div>

      {/* Clinic Title & Tagline */}
      <div className="text-center mb-6 z-10">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-sky-300 via-white to-teal-200 bg-clip-text text-transparent">
          عيادتي
        </h1>
        <p className="text-sm sm:text-base text-sky-200/80 mt-1 font-medium flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-400 inline" />
          لطب وجراحة وتجميل الأسنان
        </p>
      </div>

      {/* Progress Bar Container */}
      <div className="w-64 sm:w-80 bg-slate-800/80 rounded-full h-2 p-0.5 border border-sky-500/30 overflow-hidden mb-4 z-10 shadow-inner">
        <div
          className="h-full bg-gradient-to-r from-teal-400 via-sky-400 to-sky-500 rounded-full transition-all duration-300 ease-out shadow-[0_0_10px_rgba(56,189,248,0.8)]"
          style={{ width: `${Math.min(progress, 100)}%` }}
        ></div>
      </div>

      {/* Progress Info & Dynamic Tips */}
      <div className="text-center z-10 max-w-sm">
        <div className="flex items-center justify-center gap-2 text-xs text-sky-300/90 font-medium mb-2">
          <HeartPulse className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
          <span>{message}</span>
          <span className="text-sky-400/80 font-mono">({Math.min(progress, 100)}%)</span>
        </div>
        <p className="text-xs text-slate-400 italic transition-all duration-500 ease-in-out min-h-[32px] flex items-center justify-center">
          "{DENTAL_TIPS[tipIndex]}"
        </p>
      </div>
    </div>
  );
}
