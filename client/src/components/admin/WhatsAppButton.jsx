import React, { useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function WhatsAppButton({ appointment }) {
  const { language } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [customText, setCustomText] = useState('');

  // Sanitize phone number to international WhatsApp format
  const getCleanPhone = (rawPhone) => {
    let p = (rawPhone || '').replace(/[^0-9]/g, '');
    if (p.startsWith('05')) {
      p = '966' + p.substring(1);
    } else if (p.startsWith('01') && p.length === 11) {
      p = '2' + p;
    }
    return p;
  };

  const patientName = appointment.patientName || (language === 'ar' ? 'المريض' : 'Patient');
  const service = appointment.service || (language === 'ar' ? 'فحص الأسنان' : 'Dental Visit');
  const date = appointment.date || '';
  const timeSlot = appointment.timeSlot || '';
  const cleanPhone = getCleanPhone(appointment.phone);

  const TEMPLATES = [
    {
      id: 'confirm',
      title: language === 'ar' ? '✅ تأكيد الموعد' : '✅ Confirm Appointment',
      text:
        language === 'ar'
          ? `مرحباً بك ${patientName}، يسعدنا في "عيادتي لطب الأسنان" تأكيد موعدك لـ (${service}) في يوم (${date}) الساعة (${timeSlot}). نرجو الحضور قبل الموعد بـ 10 دقائق. نتمنى لك دوام الصحة والعافية!`
          : `Hello ${patientName}, we are pleased to confirm your appointment at "Ayadati Dental Clinic" for (${service}) on (${date}) at (${timeSlot}). Please arrive 10 minutes early. Wishing you good health!`,
    },
    {
      id: 'remind',
      title: language === 'ar' ? '⏰ تذكير بموعد الغد' : '⏰ Tomorrow Reminder',
      text:
        language === 'ar'
          ? `أهلاً ${patientName}، تذكير بموعدك غداً في "عيادتي لطب الأسنان" الساعة (${timeSlot}). في حال رغبتك بتأكيد الحضور أو التعديل، يرجى الرد على هذه الرسالة.`
          : `Hello ${patientName}, a reminder of your appointment tomorrow at "Ayadati Dental Clinic" at (${timeSlot}). Please reply to this message to confirm or reschedule.`,
    },
    {
      id: 'followup',
      title: language === 'ar' ? '🦷 الاطمئنان بعد الزيارة' : '🦷 Post-Visit Follow-Up',
      text:
        language === 'ar'
          ? `مرحباً ${patientName}، يتمنى لك فريق "عيادتي لطب الأسنان" الشفاء العاجل بعد زيارتك اليوم. نحن هنا دائماً للإجابة عن أي استفسار أو متابعة بعد العلاج.`
          : `Hello ${patientName}, the team at "Ayadati Dental Clinic" wishes you a speedy recovery after today's visit. We are always here for any questions or follow-up care.`,
    },
  ];

  const handleSend = (textToSend) => {
    const encoded = encodeURIComponent(textToSend);
    const url = `https://wa.me/${cleanPhone}?text=${encoded}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setShowModal(false);
  };

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm shadow-emerald-600/20 transition-all hover:scale-105 cursor-pointer"
        title="WhatsApp"
      >
        <MessageCircle className="w-3.5 h-3.5" />
        <span>{language === 'ar' ? 'واتساب' : 'WhatsApp'}</span>
      </button>

      {/* WhatsApp Message Selection Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 text-right rtl:text-right ltr:text-left transition-colors">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 transition-colors">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 mb-4">
              <button
                onClick={() => setShowModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2">
                <div>
                  <h3 className="font-bold text-slate-800 dark:text-white text-base">
                    {language === 'ar' ? 'مراسلة المريض عبر الواتساب' : 'Message Patient via WhatsApp'}
                  </h3>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono" dir="ltr">
                    +{cleanPhone} ({patientName})
                  </div>
                </div>
                <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <MessageCircle className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* Quick Templates */}
            <div className="space-y-3 mb-5">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300 block">
                {language === 'ar' ? 'اختر نموذج رسالة جاهز للإرسال السريع:' : 'Choose a quick message template:'}
              </span>
              {TEMPLATES.map((tpl) => (
                <div
                  key={tpl.id}
                  className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-emerald-500/50 hover:bg-emerald-50/20 dark:hover:bg-emerald-950/20 transition-colors"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <button
                      onClick={() => handleSend(tpl.text)}
                      className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 shadow-sm cursor-pointer"
                    >
                      <Send className="w-3 h-3" />
                      <span>{language === 'ar' ? 'إرسال' : 'Send'}</span>
                    </button>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{tpl.title}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-700">
                    {tpl.text}
                  </p>
                </div>
              ))}
            </div>

            {/* Custom Message Field */}
            <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                {language === 'ar' ? 'أو اكتب رسالة مخصصة:' : 'Or compose a custom message:'}
              </label>
              <textarea
                rows="2"
                placeholder={language === 'ar' ? 'اكتب رسالتك للمريض هنا...' : 'Type your message to the patient...'}
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 mb-3"
              ></textarea>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {language === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="button"
                  disabled={!customText.trim()}
                  onClick={() => handleSend(customText)}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{language === 'ar' ? 'فتح في واتساب' : 'Open WhatsApp'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
