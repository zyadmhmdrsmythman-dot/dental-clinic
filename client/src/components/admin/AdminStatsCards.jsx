import React from 'react';
import {
  Users,
  CalendarCheck2,
  Clock3,
  CheckCircle2,
  Calendar,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function AdminStatsCards({ stats = {} }) {
  const { language } = useApp();

  const cards = [
    {
      title: language === 'ar' ? 'إجمالي المواعيد المسجلة' : 'Total Appointments',
      value: stats.total || 0,
      icon: Users,
      textColor: 'text-sky-600 dark:text-sky-400',
      bgColor: 'bg-sky-50 dark:bg-sky-950/60',
    },
    {
      title: language === 'ar' ? 'مواعيد اليوم' : "Today's Visits",
      value: stats.today || 0,
      icon: Calendar,
      textColor: 'text-brand-600 dark:text-brand-400',
      bgColor: 'bg-brand-50 dark:bg-brand-950/60',
    },
    {
      title: language === 'ar' ? 'قيد الانتظار والمراجعة' : 'Pending Review',
      value: stats.pending || 0,
      icon: Clock3,
      textColor: 'text-amber-600 dark:text-amber-400',
      bgColor: 'bg-amber-50 dark:bg-amber-950/60',
    },
    {
      title: language === 'ar' ? 'مواعيد مؤكدة' : 'Confirmed Visits',
      value: stats.confirmed || 0,
      icon: CalendarCheck2,
      textColor: 'text-emerald-600 dark:text-emerald-400',
      bgColor: 'bg-emerald-50 dark:bg-emerald-950/60',
    },
    {
      title: language === 'ar' ? 'زيارات مكتملة' : 'Completed Visits',
      value: stats.completed || 0,
      icon: CheckCircle2,
      textColor: 'text-teal-600 dark:text-teal-400',
      bgColor: 'bg-teal-50 dark:bg-teal-950/60',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      {cards.map((c, i) => {
        const Icon = c.icon;
        return (
          <div
            key={i}
            className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-all text-right rtl:text-right ltr:text-left"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white">
                {c.value}
              </span>
              <div className={`w-10 h-10 rounded-2xl ${c.bgColor} ${c.textColor} flex items-center justify-center`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400">{c.title}</p>
          </div>
        );
      })}
    </div>
  );
}
