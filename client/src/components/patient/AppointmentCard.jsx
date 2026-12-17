import React from 'react';
import {
  Calendar,
  Clock,
  User,
  Phone,
  MessageCircle,
  FileText,
  CheckCircle2,
  Clock3,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function AppointmentCard({ appointment, onCancel }) {
  const { t, language } = useApp();

  const STATUS_MAP = {
    pending: {
      label: language === 'ar' ? 'قيد الانتظار والمراجعة' : 'Pending Review',
      bg: 'bg-amber-50 dark:bg-amber-950/60',
      text: 'text-amber-700 dark:text-amber-300',
      border: 'border-amber-200 dark:border-amber-800',
      icon: Clock3,
    },
    confirmed: {
      label: language === 'ar' ? 'موعد مؤكد' : 'Confirmed',
      bg: 'bg-emerald-50 dark:bg-emerald-950/60',
      text: 'text-emerald-700 dark:text-emerald-300',
      border: 'border-emerald-200 dark:border-emerald-800',
      icon: CheckCircle2,
    },
    completed: {
      label: language === 'ar' ? 'تمت الزيارة بنجاح' : 'Completed',
      bg: 'bg-blue-50 dark:bg-blue-950/60',
      text: 'text-blue-700 dark:text-blue-300',
      border: 'border-blue-200 dark:border-blue-800',
      icon: CheckCircle2,
    },
    cancelled: {
      label: language === 'ar' ? 'موعد ملغي' : 'Cancelled',
      bg: 'bg-rose-50 dark:bg-rose-950/60',
      text: 'text-rose-700 dark:text-rose-300',
      border: 'border-rose-200 dark:border-rose-800',
      icon: XCircle,
    },
  };

  const statusInfo = STATUS_MAP[appointment.status] || STATUS_MAP.pending;
  const StatusIcon = statusInfo.icon;

  const clinicWhatsApp = (import.meta.env.VITE_CLINIC_WHATSAPP || '+201064607053').replace(/[^0-9]/g, '');
  const waMessage = encodeURIComponent(
    language === 'ar'
      ? `مرحباً عيادتي، أود الاستفسار بخصوص موعدي المحجوز باسم (${appointment.patientName}) في تاريخ (${appointment.date}) الساعة (${appointment.timeSlot}).`
      : `Hello Ayadati, I would like to inquire about my booking under (${appointment.patientName}) on (${appointment.date}) at (${appointment.timeSlot}).`
  );

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm hover:shadow-md transition-all text-right rtl:text-right ltr:text-left">
      <div className="flex items-start justify-between gap-4 mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div>
          <h4 className="font-bold text-slate-800 dark:text-slate-100 text-base">{appointment.service}</h4>
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1">
            <User className="w-3.5 h-3.5" />
            <span>{appointment.patientName}</span>
          </div>
        </div>

        {/* Status Badge */}
        <div
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${statusInfo.bg} ${statusInfo.text} ${statusInfo.border}`}
        >
          <StatusIcon className="w-3.5 h-3.5" />
          <span>{statusInfo.label}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs text-slate-600 dark:text-slate-300 mb-4 bg-slate-50/70 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-100 dark:border-slate-700">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-brand-600 dark:text-brand-400 flex-shrink-0" />
          <span>{language === 'ar' ? 'تاريخ الموعد:' : 'Date:'} <strong className="text-slate-800 dark:text-slate-100">{appointment.date}</strong></span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-brand-600 dark:text-brand-400 flex-shrink-0" />
          <span>{language === 'ar' ? 'الوقت:' : 'Time:'} <strong className="text-slate-800 dark:text-slate-100 font-mono" dir="ltr">{appointment.timeSlot}</strong></span>
        </div>
        <div className="flex items-center gap-2 col-span-2">
          <Phone className="w-4 h-4 text-brand-600 dark:text-brand-400 flex-shrink-0" />
          <span>{language === 'ar' ? 'رقم الجوال:' : 'Phone:'} <strong className="text-slate-800 dark:text-slate-100 font-mono" dir="ltr">{appointment.phone}</strong></span>
        </div>
        {appointment.notes && (
          <div className="flex items-start gap-2 col-span-2 pt-1 border-t border-slate-200/60 dark:border-slate-700">
            <FileText className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
            <span className="text-slate-500 dark:text-slate-400 italic">{appointment.notes}</span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <a
          href={`https://wa.me/${clinicWhatsApp}?text=${waMessage}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900 border border-emerald-200 dark:border-emerald-800 px-3.5 py-2 rounded-xl transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>{t('myAppointments', 'chatWhatsApp')}</span>
        </a>

        {appointment.status === 'pending' && onCancel && (
          <button
            onClick={() => onCancel(appointment._id)}
            className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:text-rose-700 hover:underline px-2 py-1 cursor-pointer"
          >
            {t('myAppointments', 'cancelAppointment')}
          </button>
        )}
      </div>
    </div>
  );
}
