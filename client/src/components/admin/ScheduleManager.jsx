import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  Plus,
  Trash2,
  CheckCircle,
  AlertTriangle,
  Power,
  XCircle,
  Sparkles,
} from 'lucide-react';
import { scheduleService } from '../../services/scheduleService';
import { useApp } from '../../context/AppContext';

const DAYS_OF_WEEK = [
  { index: 6, nameAr: 'السبت', nameEn: 'Saturday' },
  { index: 0, nameAr: 'الأحد', nameEn: 'Sunday' },
  { index: 1, nameAr: 'الإثنين', nameEn: 'Monday' },
  { index: 2, nameAr: 'الثلاثاء', nameEn: 'Tuesday' },
  { index: 3, nameAr: 'الأربعاء', nameEn: 'Wednesday' },
  { index: 4, nameAr: 'الخميس', nameEn: 'Thursday' },
  { index: 5, nameAr: 'الجمعة', nameEn: 'Friday (Default Off)' },
];

export default function ScheduleManager() {
  const { language } = useApp();
  const [schedules, setSchedules] = useState([]);
  const [overrides, setOverrides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingDay, setSavingDay] = useState(null);
  const [msg, setMsg] = useState({ type: '', text: '' });

  // New slot input per day
  const [newSlotInputs, setNewSlotInputs] = useState({});

  // Date override form
  const [overrideForm, setOverrideForm] = useState({
    date: '',
    reason: language === 'ar' ? 'إجازة عيادة أو صيانة دورية' : 'Clinic holiday or maintenance',
    isClosed: true,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await scheduleService.getSchedule();
      setSchedules(res.schedules || []);
      setOverrides(res.overrides || []);
    } catch (err) {
      console.error(err);
      setMsg({ type: 'error', text: language === 'ar' ? 'تعذر جلب إعدادات الأيام، جاري استخدام القيم الافتراضية' : 'Failed to fetch schedule. Using defaults.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getDayDoc = (dayIndex) => {
    return (
      schedules.find((s) => s.dayOfWeek === dayIndex) || {
        dayOfWeek: dayIndex,
        isAvailable: dayIndex !== 5,
        slots: [
          '04:00 PM',
          '04:30 PM',
          '05:00 PM',
          '05:30 PM',
          '06:00 PM',
          '06:30 PM',
          '07:00 PM',
          '07:30 PM',
          '08:00 PM',
          '08:30 PM',
          '09:00 PM',
        ],
      }
    );
  };

  const handleToggleDay = async (dayIndex) => {
    const current = getDayDoc(dayIndex);
    const updatedStatus = !current.isAvailable;

    setSavingDay(dayIndex);
    try {
      await scheduleService.updateDaySchedule(dayIndex, {
        isAvailable: updatedStatus,
        slots: current.slots,
      });
      setSchedules((prev) => {
        const idx = prev.findIndex((s) => s.dayOfWeek === dayIndex);
        if (idx !== -1) {
          const next = [...prev];
          next[idx] = { ...next[idx], isAvailable: updatedStatus };
          return next;
        } else {
          return [...prev, { ...current, isAvailable: updatedStatus }];
        }
      });
      setMsg({ type: 'success', text: language === 'ar' ? 'تم تحديث حالة اليوم بنجاح' : 'Day status updated successfully' });
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Error updating schedule' });
    } finally {
      setSavingDay(null);
    }
  };

  const handleAddSlot = async (dayIndex) => {
    const slotToAdd = (newSlotInputs[dayIndex] || '').trim();
    if (!slotToAdd) return;

    const current = getDayDoc(dayIndex);
    if (current.slots.includes(slotToAdd)) {
      setMsg({ type: 'error', text: language === 'ar' ? 'هذا الوقت مضاف بالفعل لهذا اليوم' : 'This slot is already added' });
      return;
    }

    const updatedSlots = [...current.slots, slotToAdd].sort();

    setSavingDay(dayIndex);
    try {
      await scheduleService.updateDaySchedule(dayIndex, {
        isAvailable: current.isAvailable,
        slots: updatedSlots,
      });
      setSchedules((prev) => {
        const idx = prev.findIndex((s) => s.dayOfWeek === dayIndex);
        if (idx !== -1) {
          const next = [...prev];
          next[idx] = { ...next[idx], slots: updatedSlots };
          return next;
        } else {
          return [...prev, { ...current, slots: updatedSlots }];
        }
      });
      setNewSlotInputs((prev) => ({ ...prev, [dayIndex]: '' }));
      setMsg({ type: 'success', text: language === 'ar' ? 'تمت إضافة الوقت بنجاح' : 'Slot added successfully' });
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Error adding slot' });
    } finally {
      setSavingDay(null);
    }
  };

  const handleRemoveSlot = async (dayIndex, slotToRemove) => {
    const current = getDayDoc(dayIndex);
    const updatedSlots = current.slots.filter((s) => s !== slotToRemove);

    setSavingDay(dayIndex);
    try {
      await scheduleService.updateDaySchedule(dayIndex, {
        isAvailable: current.isAvailable,
        slots: updatedSlots,
      });
      setSchedules((prev) => {
        const idx = prev.findIndex((s) => s.dayOfWeek === dayIndex);
        if (idx !== -1) {
          const next = [...prev];
          next[idx] = { ...next[idx], slots: updatedSlots };
          return next;
        } else {
          return [...prev, { ...current, slots: updatedSlots }];
        }
      });
      setMsg({ type: 'success', text: language === 'ar' ? 'تم إزالة الوقت بنجاح' : 'Slot removed successfully' });
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Error deleting slot' });
    } finally {
      setSavingDay(null);
    }
  };

  const handleAddOverride = async (e) => {
    e.preventDefault();
    if (!overrideForm.date) return;

    try {
      await scheduleService.addDateOverride(overrideForm);
      setMsg({ type: 'success', text: language === 'ar' ? 'تمت إضافة استثناء التاريخ بنجاح' : 'Date override saved' });
      setOverrideForm({
        date: '',
        reason: language === 'ar' ? 'إجازة عيادة أو صيانة دورية' : 'Clinic holiday or maintenance',
        isClosed: true,
      });
      loadData();
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Error saving override' });
    }
  };

  const handleDeleteOverride = async (date) => {
    try {
      await scheduleService.deleteDateOverride(date);
      setMsg({ type: 'success', text: language === 'ar' ? 'تم حذف استثناء التاريخ بنجاح' : 'Override deleted' });
      loadData();
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Error deleting override' });
    }
  };

  return (
    <div className="space-y-8 text-right rtl:text-right ltr:text-left transition-colors duration-200">
      {/* Intro Header */}
      <div className="bg-gradient-to-l from-brand-700 to-sky-700 text-white rounded-3xl p-6 sm:p-8 shadow-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 rounded-full text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-teal-300" />
            <span>{language === 'ar' ? 'الجدول الزمني للعيادة' : 'Clinic Schedule & Hours'}</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black">
            {language === 'ar' ? 'إدارة الأيام والمواعيد المتاحة للمرضى' : 'Manage Available Days & Patient Slots'}
          </h3>
          <p className="text-sky-100 text-xs sm:text-sm mt-1">
            {language === 'ar'
              ? 'تحكّم في أيام العمل وساعات المواعيد التي تظهر في شاشة حجز المرضى بكل مرونة وسهولة'
              : 'Effortlessly control working days and time slots displayed to patients during booking'}
          </p>
        </div>
      </div>

      {msg.text && (
        <div
          className={`p-4 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-2 border ${
            msg.type === 'error'
              ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
              : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
          }`}
        >
          {msg.type === 'error' ? (
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          ) : (
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
          )}
          <span>{msg.text}</span>
        </div>
      )}

      {/* Days of the Week Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {DAYS_OF_WEEK.map((day) => {
          const doc = getDayDoc(day.index);
          const isSaving = savingDay === day.index;

          return (
            <div
              key={day.index}
              className={`rounded-3xl border p-5 transition-all bg-white dark:bg-slate-900 shadow-sm hover:shadow-md ${
                doc.isAvailable
                  ? 'border-slate-200/90 dark:border-slate-800'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 opacity-90'
              }`}
            >
              {/* Day Header */}
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3.5 mb-4">
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-slate-100 text-base">
                    {language === 'ar' ? day.nameAr : day.nameEn}
                  </h4>
                  <span className="text-[11px] text-slate-400 font-mono">{day.nameEn}</span>
                </div>

                {/* Toggle Availability Button */}
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => handleToggleDay(day.index)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    doc.isAvailable
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100'
                      : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-700 hover:bg-rose-100'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  <span>{doc.isAvailable ? (language === 'ar' ? 'متاح للحجز' : 'Open') : (language === 'ar' ? 'عطلة (مغلق)' : 'Closed')}</span>
                </button>
              </div>

              {/* Time Slots Container */}
              {doc.isAvailable ? (
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-400 mb-2.5">
                    <span>{language === 'ar' ? `الأوقات المتاحة للمرضى (${doc.slots?.length || 0})` : `Available slots (${doc.slots?.length || 0})`}</span>
                  </div>

                  {/* Slots Grid */}
                  <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-1 mb-4">
                    {doc.slots && doc.slots.length > 0 ? (
                      doc.slots.map((slot) => (
                        <div
                          key={slot}
                          className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 dark:hover:bg-slate-700 hover:text-brand-700 dark:hover:text-brand-400 border border-slate-200 dark:border-slate-700 hover:border-brand-300 px-2.5 py-1 rounded-lg text-xs font-mono font-medium transition-colors"
                          dir="ltr"
                        >
                          <span>{slot}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSlot(day.index, slot)}
                            className="text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                            title="Delete"
                          >
                            ×
                          </button>
                        </div>
                      ))
                    ) : (
                      <span className="text-xs text-slate-400 italic">
                        {language === 'ar' ? 'لا توجد أوقات مضافة' : 'No slots configured'}
                      </span>
                    )}
                  </div>

                  {/* Add Slot Input */}
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <input
                      type="text"
                      placeholder="e.g. 10:00 PM"
                      value={newSlotInputs[day.index] || ''}
                      onChange={(e) =>
                        setNewSlotInputs({
                          ...newSlotInputs,
                          [day.index]: e.target.value,
                        })
                      }
                      className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-brand-500 font-mono text-center"
                      dir="ltr"
                    />
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => handleAddSlot(day.index)}
                      className="px-3 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center gap-1 shadow-sm transition-all cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? 'إضافة' : 'Add'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-6 text-center text-slate-400 dark:text-slate-500 text-xs">
                  <XCircle className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
                  <span>{language === 'ar' ? 'العيادة مغلقة في هذا اليوم ولا تعرض أي مواعيد للمرضى' : 'Clinic is closed on this day'}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Date Overrides Section */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-sm transition-colors">
        <h4 className="text-lg font-black text-slate-800 dark:text-white mb-1 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-brand-600 dark:text-brand-400" />
          <span>{language === 'ar' ? 'استثناءات التواريخ المحددة (عطلات طارئة أو مواسم)' : 'Date-Specific Overrides (Holidays / Emergency Closures)'}</span>
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
          {language === 'ar'
            ? 'يمكنك إغلاق العيادة في تاريخ محدد (مثل يوم العيد أو إجازة الطبيب) دون تغيير الجدول الأسبوعي'
            : 'Close the clinic on a specific date without modifying your regular weekly schedule'}
        </p>

        {/* Add Override Form */}
        <form onSubmit={handleAddOverride} className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              {language === 'ar' ? 'التاريخ المستثنى' : 'Override Date'}
            </label>
            <input
              type="date"
              required
              value={overrideForm.date}
              onChange={(e) => setOverrideForm({ ...overrideForm, date: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 font-medium"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              {language === 'ar' ? 'سبب الإغلاق / الملاحظة' : 'Reason / Note'}
            </label>
            <input
              type="text"
              placeholder="e.g. National Holiday"
              value={overrideForm.reason}
              onChange={(e) => setOverrideForm({ ...overrideForm, reason: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 font-medium"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 dark:hover:bg-slate-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{language === 'ar' ? 'إضافة استثناء إغلاق' : 'Add Closure Override'}</span>
            </button>
          </div>
        </form>

        {/* List of active date overrides */}
        {overrides.length > 0 ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            {overrides.map((ov) => (
              <div
                key={ov.date}
                className="p-3.5 flex items-center justify-between text-xs hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="font-bold text-slate-900 dark:text-slate-100 font-mono">{ov.date}</span>
                  <span className="px-2.5 py-0.5 rounded-md bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 font-medium border border-rose-200 dark:border-rose-800">
                    {language === 'ar' ? 'مغلق للزيارات' : 'Closed'}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">{ov.reason}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteOverride(ov.date)}
                  className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-center text-xs text-slate-400">
            {language === 'ar' ? 'لا توجد تواريخ استثنائية مسجلة حالياً' : 'No date overrides configured'}
          </div>
        )}
      </div>
    </div>
  );
}
