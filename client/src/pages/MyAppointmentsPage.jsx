import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Search,
  RefreshCw,
  PlusCircle,
  AlertCircle,
  FileQuestion,
  Lock,
  Sparkles,
} from 'lucide-react';
import { SignInButton } from '@clerk/react';
import { appointmentService } from '../services/appointmentService';
import AppointmentCard from '../components/patient/AppointmentCard';
import { useApp } from '../context/AppContext';

export default function MyAppointmentsPage({ clerkUser, isSignedIn, setCurrentView }) {
  const { t, language } = useApp();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchUserAppointments = async () => {
    if (!isSignedIn) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await appointmentService.getMyAppointments();
      setAppointments(res.appointments || []);
    } catch (err) {
      console.error(err);
      setErrorMsg(
        err.message ||
          (language === 'ar' ? 'حدث خطأ أثناء جلب مواعيدك' : 'Error retrieving appointments')
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isSignedIn) {
      fetchUserAppointments();
    }
  }, [isSignedIn]);

  const handleCancelAppointment = async (id) => {
    if (!window.confirm(t('myAppointments', 'confirmCancelPrompt'))) return;
    try {
      await appointmentService.updateStatus(id, 'cancelled');
      setAppointments((prev) =>
        prev.map((app) => (app._id === id ? { ...app, status: 'cancelled' } : app))
      );
    } catch (err) {
      alert(err.message || (language === 'ar' ? 'خطأ في إلغاء الموعد' : 'Error cancelling appointment'));
    }
  };

  // If user is NOT signed in, show mandatory Google authentication gate
  if (!isSignedIn) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 sm:p-12 border border-slate-200/80 dark:border-slate-800 shadow-xl dental-card-glow transition-colors">
          <div className="w-20 h-20 rounded-3xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800 flex items-center justify-center mx-auto mb-6 shadow-inner">
            <Lock className="w-10 h-10" />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 rounded-full text-xs font-bold mb-3 border border-amber-200 dark:border-amber-800">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{language === 'ar' ? 'تسجيل الدخول مطلوب' : 'Authentication Required'}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white mb-3">
            {language === 'ar' ? 'سجل الدخول بحساب Google لعرض مواعيدك' : 'Sign in with Google to view your appointments'}
          </h2>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mb-8 max-w-md mx-auto leading-relaxed">
            {language === 'ar'
              ? 'لحماية خصوصية وسرية ملفك الطبي، يتم ربط مواعيدك بحسابك على Google لتتمكن من متابعتها وإلغائها بكل أمان.'
              : 'To safeguard your privacy and medical records, your bookings are secured with your Google account.'}
          </p>

          <SignInButton mode="modal">
            <button className="w-full sm:w-auto inline-flex items-center justify-center gap-3.5 px-8 py-4 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm shadow-xl hover:shadow-2xl border border-slate-200 dark:border-slate-700 transition-all hover:scale-[1.02] cursor-pointer">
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
              <span>{language === 'ar' ? 'تسجيل الدخول عبر Google' : 'Sign in with Google'}</span>
            </button>
          </SignInButton>
        </div>
      </div>
    );
  }

  // Filter appointments locally if user enters search text
  const filteredAppointments = appointments.filter((app) => {
    if (!searchFilter.trim()) return true;
    const term = searchFilter.toLowerCase().trim();
    return (
      (app.service || '').toLowerCase().includes(term) ||
      (app.date || '').toLowerCase().includes(term) ||
      (app.timeSlot || '').toLowerCase().includes(term) ||
      (app.patientName || '').toLowerCase().includes(term) ||
      (app.notes || '').toLowerCase().includes(term)
    );
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 transition-colors duration-200">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white">
            {t('myAppointments', 'title')}
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1">
            {t('myAppointments', 'subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchUserAppointments}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-brand-600 shadow-sm transition-all"
            title={language === 'ar' ? 'تحديث' : 'Refresh'}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-brand-600' : ''}`} />
          </button>
          <button
            onClick={() => setCurrentView('booking')}
            className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md flex items-center gap-2 transition-all hover:scale-105 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{t('myAppointments', 'newBookingBtn')}</span>
          </button>
        </div>
      </div>

      {/* Filter / Search within own appointments */}
      {appointments.length > 0 && (
        <div className="relative">
          <input
            type="text"
            placeholder={
              language === 'ar'
                ? 'البحث في مواعيدي بالخدمة أو التاريخ أو الملاحظات...'
                : 'Search your appointments by service, date or note...'
            }
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 focus:border-brand-500 transition-all shadow-sm"
          />
          <Search className="w-4 h-4 text-slate-400 absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Appointments List */}
      <div>
        {loading ? (
          <div className="text-center py-12 text-slate-400 text-sm">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto text-brand-500 mb-3" />
            <span>{t('myAppointments', 'loading')}</span>
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-10 border border-slate-200/80 dark:border-slate-800 text-center max-w-md mx-auto shadow-sm transition-colors">
            <FileQuestion className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <h4 className="font-bold text-slate-800 dark:text-white text-base mb-1">
              {searchFilter
                ? (language === 'ar' ? 'لا توجد مواعيد مطابقة للبحث' : 'No matching appointments')
                : t('myAppointments', 'noAppointmentsTitle')}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
              {searchFilter
                ? (language === 'ar' ? 'يرجى تجربة كلمات بحث أخرى' : 'Try searching with different terms')
                : t('myAppointments', 'noAppointmentsDesc')}
            </p>
            {!searchFilter && (
              <button
                onClick={() => setCurrentView('booking')}
                className="bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold px-6 py-3 rounded-2xl shadow-md transition-all cursor-pointer"
              >
                {t('myAppointments', 'bookFirstBtn')}
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredAppointments.map((app) => (
              <AppointmentCard
                key={app._id}
                appointment={app}
                onCancel={handleCancelAppointment}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
