import React, { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  User,
  Phone,
  FileText,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  MessageCircle,
} from 'lucide-react';
import { appointmentService } from '../../services/appointmentService';
import { useApp } from '../../context/AppContext';
import toast from 'react-hot-toast';

export default function BookingForm({ clerkUser, onBookingSuccess }) {
  const { t, translations, language } = useApp();

  const servicesList = translations.services || [];
  const defaultServiceTitle = servicesList[0]?.title || 'فحص واستشارة عامة';

  // Today's date in YYYY-MM-DD
  const getTodayStr = () => {
    const d = new Date();
    return d.toISOString().split('T')[0];
  };

  const [formData, setFormData] = useState({
    patientName: clerkUser ? clerkUser.fullName || clerkUser.firstName || '' : '',
    phone: '',
    service: defaultServiceTitle,
    date: getTodayStr(),
    timeSlot: '',
    notes: '',
  });

  const [availableSlots, setAvailableSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successData, setSuccessData] = useState(null);
  const [dayNotice, setDayNotice] = useState('');

  // Update default service title if language switches
  useEffect(() => {
    if (servicesList[0]?.title) {
      setFormData((prev) => ({
        ...prev,
        service: prev.service || servicesList[0].title,
      }));
    }
  }, [language]);

  // Fetch slots whenever the selected date changes
  useEffect(() => {
    if (!formData.date) return;

    let isMounted = true;
    const fetchSlots = async () => {
      setLoadingSlots(true);
      setErrorMsg('');
      setDayNotice('');
      try {
        const res = await appointmentService.getAvailableSlots(formData.date);
        if (isMounted) {
          if (!res.isAvailable) {
            setDayNotice(res.message || t('booking', 'noSlotsAvailable'));
            setAvailableSlots([]);
            setFormData((prev) => ({ ...prev, timeSlot: '' }));
          } else {
            setAvailableSlots(res.slots || []);
            const selectedFree = res.slots.some(
              (s) => s.slot === formData.timeSlot && !s.isBooked
            );
            if (!selectedFree) {
              setFormData((prev) => ({ ...prev, timeSlot: '' }));
            }
          }
        }
      } catch (err) {
        if (isMounted) {
          console.error(err);
          const fallback = [
            { slot: '04:00 PM', isBooked: false },
            { slot: '04:30 PM', isBooked: false },
            { slot: '05:00 PM', isBooked: false },
            { slot: '05:30 PM', isBooked: false },
            { slot: '06:00 PM', isBooked: false },
            { slot: '06:30 PM', isBooked: false },
            { slot: '07:00 PM', isBooked: false },
            { slot: '07:30 PM', isBooked: false },
            { slot: '08:00 PM', isBooked: false },
            { slot: '08:30 PM', isBooked: false },
            { slot: '09:00 PM', isBooked: false },
          ];
          setAvailableSlots(fallback);
        }
      } finally {
        if (isMounted) setLoadingSlots(false);
      }
    };

    fetchSlots();
    return () => {
      isMounted = false;
    };
  }, [formData.date]);

  // Update name if clerkUser changes
  useEffect(() => {
    if (clerkUser && !formData.patientName) {
      setFormData((prev) => ({
        ...prev,
        patientName: clerkUser.fullName || clerkUser.firstName || '',
      }));
    }
  }, [clerkUser]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!clerkUser) {
      setErrorMsg(language === 'ar' ? 'يجب تسجيل الدخول بحساب جوجل أولاً لحجز موعد في عيادتي' : 'Please sign in with your Google account first to book');
      return;
    }

    if (!formData.patientName.trim()) {
      setErrorMsg(language === 'ar' ? 'يرجى إدخال اسم المريض ثلاثياً' : 'Please enter patient full name');
      return;
    }

    if (!formData.phone.trim() || formData.phone.trim().length < 8) {
      setErrorMsg(language === 'ar' ? 'يرجى إدخال رقم هاتف صحيح للتواصل وتأكيد الحجز' : 'Please enter a valid phone number');
      return;
    }

    if (!formData.timeSlot) {
      setErrorMsg(language === 'ar' ? 'يرجى اختيار الموعد المناسب من قائمة الأوقات المتاحة' : 'Please choose an available time slot');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        patientName: formData.patientName,
        phone: formData.phone,
        service: formData.service,
        date: formData.date,
        timeSlot: formData.timeSlot,
        notes: formData.notes,
      };

      const res = await appointmentService.createAppointment(payload);
      setSuccessData(res.appointment || payload);
      toast.success(language === 'ar' ? 'تم حجز موعدك بنجاح' : 'Your appointment has been booked successfully');
      if (onBookingSuccess) onBookingSuccess(res.appointment);
    } catch (err) {
      const errorText = err.message || (language === 'ar' ? 'حدث خطأ أثناء حجز الموعد، يرجى المحاولة مرة أخرى' : 'An error occurred while booking. Please try again.');
      setErrorMsg(errorText);
      toast.error(errorText);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSuccessData(null);
    setFormData({
      patientName: clerkUser ? clerkUser.fullName || clerkUser.firstName || '' : '',
      phone: '',
      service: servicesList[0]?.title || 'فحص واستشارة عامة',
      date: getTodayStr(),
      timeSlot: '',
      notes: '',
    });
  };

  // If successfully booked
  if (successData) {
    const clinicWhatsApp = (import.meta.env.VITE_CLINIC_WHATSAPP || '+201064607053').replace(/[^0-9]/g, '');
    const waText = encodeURIComponent(
      language === 'ar'
        ? `مرحباً عيادتي، لقد قمت بحجز موعد باسم (${successData.patientName}) لخدمة (${successData.service}) في يوم (${successData.date}) الساعة (${successData.timeSlot}). أود تأكيد الموعد شكراً.`
        : `Hello Ayadati, I have booked an appointment under the name (${successData.patientName}) for (${successData.service}) on (${successData.date}) at (${successData.timeSlot}). Please confirm. Thank you.`
    );

    return (
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 sm:p-10 border border-emerald-100 dark:border-slate-800 shadow-xl max-w-2xl mx-auto text-center dental-card-glow transition-colors">
        <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-inner animate-bounce">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <h3 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white mb-2">
          {t('booking', 'bookingSuccessTitle')}
        </h3>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mb-8 max-w-md mx-auto">
          {t('booking', 'bookingSuccessDesc')}
        </p>

        {/* Appointment Summary Box */}
        <div className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-2xl p-6 text-right rtl:text-right ltr:text-left space-y-3 mb-8">
          <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-700 pb-2.5">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">{t('booking', 'summaryPatientName')}</span>
            <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{successData.patientName}</span>
          </div>
          <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-700 pb-2.5">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">{t('booking', 'summaryPhone')}</span>
            <span className="text-sm font-mono font-bold text-slate-800 dark:text-slate-100" dir="ltr">{successData.phone}</span>
          </div>
          <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-700 pb-2.5">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">{t('booking', 'summaryService')}</span>
            <span className="text-sm font-bold text-brand-600 dark:text-brand-400">{successData.service}</span>
          </div>
          <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-700 pb-2.5">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">{t('booking', 'summaryDate')}</span>
            <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{successData.date}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">{t('booking', 'summarySlot')}</span>
            <span className="text-sm font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/80 px-3 py-1 rounded-lg">
              {successData.timeSlot}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href={`https://wa.me/${clinicWhatsApp}?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3.5 rounded-2xl shadow-lg shadow-emerald-600/30 transition-all hover:scale-[1.02]"
          >
            <MessageCircle className="w-5 h-5" />
            <span>{t('booking', 'confirmViaWhatsAppBtn')}</span>
          </a>
          <button
            onClick={resetForm}
            className="px-6 py-3.5 rounded-2xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {t('booking', 'bookAnotherBtn')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 border border-slate-200/80 dark:border-slate-800 shadow-xl max-w-3xl mx-auto dental-card-glow transition-colors">
      {/* Header */}
      <div className="border-b border-slate-100 dark:border-slate-800 pb-6 mb-8 text-right rtl:text-right ltr:text-left">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-50 dark:bg-slate-800 text-brand-700 dark:text-brand-300 rounded-full text-xs font-bold mb-3 border border-brand-200 dark:border-slate-700">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{t('booking', 'badge')}</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white">
          {t('booking', 'title')}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {t('booking', 'subtitle')}
        </p>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-rose-500" />
          <div>{errorMsg}</div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 text-right rtl:text-right ltr:text-left">
        {/* Row 1: Patient Name & Phone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Patient Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
              {t('booking', 'patientName')} <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                required
                placeholder={t('booking', 'patientNamePlaceholder')}
                value={formData.patientName}
                onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 text-sm font-medium transition-all"
              />
              <User className="w-5 h-5 text-slate-400 absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Phone Number */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
              {t('booking', 'phone')} <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="tel"
                required
                placeholder={t('booking', 'phonePlaceholder')}
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 text-sm font-medium transition-all"
                dir="ltr"
              />
              <Phone className="w-5 h-5 text-slate-400 absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Row 2: Service Selection */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
            {t('booking', 'service')} <span className="text-rose-500">*</span>
          </label>
          <select
            value={formData.service}
            onChange={(e) => setFormData({ ...formData, service: e.target.value })}
            className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 text-sm font-medium transition-all cursor-pointer"
          >
            {servicesList.map((s, idx) => (
              <option key={idx} value={s.title}>
                {s.title}
              </option>
            ))}
          </select>
        </div>

        {/* Row 3: Date Picker */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
            {t('booking', 'date')} <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <input
              type="date"
              required
              min={getTodayStr()}
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 text-sm font-medium transition-all"
            />
            <CalendarIcon className="w-5 h-5 text-slate-400 absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Row 4: Available Time Slots Selection */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-brand-600 dark:text-brand-400" />
              <span>{t('booking', 'availableSlots')} <span className="text-rose-500">*</span></span>
            </span>
            {loadingSlots && (
              <span className="text-xs text-brand-600 dark:text-brand-400 animate-pulse font-medium">
                {t('booking', 'loadingSlots')}
              </span>
            )}
          </div>

          {dayNotice ? (
            <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-2xl text-amber-800 dark:text-amber-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
              <span>{dayNotice}</span>
            </div>
          ) : availableSlots.length === 0 && !loadingSlots ? (
            <div className="p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-500 dark:text-slate-400 text-xs text-center">
              {t('booking', 'noSlotsAvailable')}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              {availableSlots.map(({ slot, isBooked }) => {
                const isSelected = formData.timeSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={isBooked}
                    onClick={() => setFormData({ ...formData, timeSlot: slot })}
                    className={`py-3 px-3 rounded-xl text-xs font-bold transition-all border text-center flex flex-col items-center justify-center gap-1 cursor-pointer ${
                      isBooked
                        ? 'bg-slate-100 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed line-through'
                        : isSelected
                        ? 'bg-brand-600 text-white border-brand-600 shadow-md shadow-brand-500/30 scale-105'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-brand-500 dark:hover:border-brand-400 hover:text-brand-600 hover:bg-brand-50/40 dark:hover:bg-slate-700/50'
                    }`}
                  >
                    <span dir="ltr">{slot}</span>
                    <span className="text-[10px] font-normal">
                      {isBooked ? t('booking', 'slotBooked') : isSelected ? t('booking', 'slotSelected') : t('booking', 'slotAvailable')}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Row 5: Notes / Complaints */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
            {t('booking', 'notes')}
          </label>
          <div className="relative">
            <textarea
              rows="3"
              placeholder={t('booking', 'notesPlaceholder')}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 text-sm font-medium transition-all"
            ></textarea>
            <FileText className="w-5 h-5 text-slate-400 absolute end-3.5 top-3.5 pointer-events-none" />
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting || !formData.timeSlot}
          className={`w-full py-4 rounded-2xl text-white font-bold text-base shadow-xl flex items-center justify-center gap-3 transition-all cursor-pointer ${
            submitting || !formData.timeSlot
              ? 'bg-slate-400 dark:bg-slate-700 cursor-not-allowed'
              : 'bg-brand-600 hover:bg-brand-700 shadow-brand-600/30 hover:scale-[1.01]'
          }`}
        >
          {submitting ? (
            <span className="animate-pulse">{t('booking', 'bookingInProgress')}</span>
          ) : (
            <>
              <CheckCircle2 className="w-5 h-5" />
              <span>{t('booking', 'confirmBookingBtn')}</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
