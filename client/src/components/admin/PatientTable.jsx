import React, { useState } from 'react';
import {
  Search,
  Filter,
  Calendar,
  Trash2,
  CheckCircle2,
  Clock3,
  XCircle,
  FileText,
  RefreshCw,
} from 'lucide-react';
import WhatsAppButton from './WhatsAppButton';
import { useApp } from '../../context/AppContext';

export default function PatientTable({
  appointments,
  loading,
  onRefresh,
  onUpdateStatus,
  onDelete,
}) {
  const { language } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');

  const STATUS_OPTIONS = [
    { value: 'all', label: language === 'ar' ? 'جميع الحالات' : 'All Statuses' },
    { value: 'pending', label: language === 'ar' ? 'قيد الانتظار' : 'Pending' },
    { value: 'confirmed', label: language === 'ar' ? 'مؤكد' : 'Confirmed' },
    { value: 'completed', label: language === 'ar' ? 'مكتمل' : 'Completed' },
    { value: 'cancelled', label: language === 'ar' ? 'ملغي' : 'Cancelled' },
  ];

  // Filtered list
  const filteredAppointments = appointments.filter((app) => {
    const matchesSearch =
      searchTerm === '' ||
      (app.patientName && app.patientName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (app.phone && app.phone.includes(searchTerm)) ||
      (app.service && app.service.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    const matchesDate = !dateFilter || app.date === dateFilter;

    return matchesSearch && matchesStatus && matchesDate;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">
            <CheckCircle2 className="w-3 h-3" />
            <span>{language === 'ar' ? 'مؤكد' : 'Confirmed'}</span>
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-100 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300 border border-blue-300 dark:border-blue-700">
            <CheckCircle2 className="w-3 h-3" />
            <span>{language === 'ar' ? 'مكتمل' : 'Completed'}</span>
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-100 dark:bg-rose-950/80 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-700">
            <XCircle className="w-3 h-3" />
            <span>{language === 'ar' ? 'ملغي' : 'Cancelled'}</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
            <Clock3 className="w-3 h-3" />
            <span>{language === 'ar' ? 'قيد الانتظار' : 'Pending'}</span>
          </span>
        );
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden text-right rtl:text-right ltr:text-left transition-colors duration-200">
      {/* Search and Filters Bar */}
      <div className="p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex flex-col md:flex-row gap-4 justify-between items-center">
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder={language === 'ar' ? 'بحث بالاسم أو الهاتف أو الخدمة...' : 'Search by name, phone, or service...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-100 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
          />
          <Search className="w-4 h-4 text-slate-400 absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          {/* Status Filter */}
          <div className="flex items-center gap-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 shadow-sm">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs font-semibold text-slate-700 dark:text-slate-200 bg-transparent focus:outline-none cursor-pointer"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value} className="dark:bg-slate-800 dark:text-slate-100">
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Date Filter */}
          <div className="flex items-center gap-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 shadow-sm">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="text-xs font-semibold text-slate-700 dark:text-slate-200 bg-transparent focus:outline-none cursor-pointer"
            />
            {dateFilter && (
              <button
                onClick={() => setDateFilter('')}
                className="text-[10px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </button>
            )}
          </div>

          {/* Refresh Button */}
          <button
            onClick={onRefresh}
            title={language === 'ar' ? 'تحديث البيانات' : 'Refresh Data'}
            className="p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 shadow-sm transition-all cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-brand-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto">
        <table className="w-full text-right rtl:text-right ltr:text-left border-collapse">
          <thead>
            <tr className="bg-slate-100/60 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 text-xs font-bold border-b border-slate-200 dark:border-slate-800">
              <th className="py-3.5 px-4">{language === 'ar' ? 'اسم المريض' : 'Patient Name'}</th>
              <th className="py-3.5 px-4">{language === 'ar' ? 'رقم الجوال' : 'Phone'}</th>
              <th className="py-3.5 px-4">{language === 'ar' ? 'الخدمة الطبية' : 'Service'}</th>
              <th className="py-3.5 px-4">{language === 'ar' ? 'تاريخ الموعد' : 'Date'}</th>
              <th className="py-3.5 px-4">{language === 'ar' ? 'الوقت' : 'Time'}</th>
              <th className="py-3.5 px-4">{language === 'ar' ? 'الحالة' : 'Status'}</th>
              <th className="py-3.5 px-4 text-center">{language === 'ar' ? 'تواصل واتساب' : 'WhatsApp'}</th>
              <th className="py-3.5 px-4 text-center">{language === 'ar' ? 'إجراءات' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {filteredAppointments.length === 0 ? (
              <tr>
                <td colSpan="8" className="py-12 text-center text-slate-400">
                  {loading
                    ? (language === 'ar' ? 'جاري تحميل المواعيد...' : 'Loading appointments...')
                    : (language === 'ar' ? 'لا توجد سجلات مواعيد مطابقة لخيارات البحث' : 'No matching appointment records found')}
                </td>
              </tr>
            ) : (
              filteredAppointments.map((app) => (
                <tr key={app._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                  {/* Patient Name */}
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900 dark:text-slate-100">{app.patientName}</div>
                    {app.notes && (
                      <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5 line-clamp-1">
                        <FileText className="w-3 h-3 flex-shrink-0" />
                        <span>{app.notes}</span>
                      </div>
                    )}
                  </td>

                  {/* Phone */}
                  <td className="py-3.5 px-4 font-mono font-medium text-slate-700 dark:text-slate-300" dir="ltr">
                    {app.phone}
                  </td>

                  {/* Service */}
                  <td className="py-3.5 px-4 font-medium text-brand-700 dark:text-brand-400">
                    {app.service}
                  </td>

                  {/* Date */}
                  <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-200">
                    {app.date}
                  </td>

                  {/* Time Slot */}
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-800 dark:text-slate-200" dir="ltr">
                    <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700">
                      {app.timeSlot}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-1.5">
                      {getStatusBadge(app.status)}
                      <select
                        value={app.status}
                        onChange={(e) => onUpdateStatus(app._id, e.target.value)}
                        className="text-[11px] text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-1 font-medium focus:ring-1 focus:ring-brand-500 cursor-pointer"
                      >
                        <option value="pending" className="dark:bg-slate-800">{language === 'ar' ? 'قيد الانتظار' : 'Pending'}</option>
                        <option value="confirmed" className="dark:bg-slate-800">{language === 'ar' ? 'تأكيد الموعد' : 'Confirm'}</option>
                        <option value="completed" className="dark:bg-slate-800">{language === 'ar' ? 'تمت الزيارة' : 'Completed'}</option>
                        <option value="cancelled" className="dark:bg-slate-800">{language === 'ar' ? 'إلغاء الموعد' : 'Cancel'}</option>
                      </select>
                    </div>
                  </td>

                  {/* WhatsApp Action */}
                  <td className="py-3.5 px-4 text-center">
                    <WhatsAppButton appointment={app} />
                  </td>

                  {/* Delete / Actions */}
                  <td className="py-3.5 px-4 text-center">
                    <button
                      onClick={() => onDelete(app._id)}
                      title={language === 'ar' ? 'حذف الموعد' : 'Delete'}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer Info */}
      <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex justify-between items-center">
        <span>{language === 'ar' ? 'إجمالي المواعيد المعروضة:' : 'Total displayed:'} <strong>{filteredAppointments.length}</strong></span>
        <span className="text-[11px] text-slate-400">{language === 'ar' ? 'تحديث تلقائي للمعلومات' : 'Auto-synced'}</span>
      </div>
    </div>
  );
}
