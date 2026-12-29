import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Users,
  Calendar,
  LogOut,
  RefreshCw,
  UserRound,
} from 'lucide-react';
import { appointmentService } from '../services/appointmentService';
import { scheduleService } from '../services/scheduleService';
import PatientTable from '../components/admin/PatientTable';
import ScheduleManager from '../components/admin/ScheduleManager';
import AdminStatsCards from '../components/admin/AdminStatsCards';
import RegisteredUsersTable from '../components/admin/RegisteredUsersTable';
import { useApp } from '../context/AppContext';
import { useClerk } from '@clerk/react';
import toast from 'react-hot-toast';

export default function AdminDashboardPage({ clerkUser }) {
  const { t, isAdmin, isAdminLoading, language } = useApp();
  const { signOut } = useClerk();
  const [activeTab, setActiveTab] = useState('patients');

  // Admin Data states
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(false);

  // Load appointments and stats when authenticated
  const loadAdminData = async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [appRes, statsRes] = await Promise.allSettled([
        appointmentService.getAllAppointments(),
        scheduleService.getAdminStats(),
      ]);

      if (appRes.status === 'fulfilled') {
        setAppointments(appRes.value.appointments || []);
      }
      if (statsRes.status === 'fulfilled') {
        setStats(statsRes.value.stats || {});
      }
    } catch (err) {
      console.error('Error loading admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
    }
  }, [isAdmin]);

  const handleLogoutAdmin = () => {
    signOut();
  };

  // Status update handler for appointments
  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await appointmentService.updateStatus(id, newStatus);
      setAppointments((prev) =>
        prev.map((app) => (app._id === id ? { ...app, status: newStatus } : app))
      );
      
      const statusLabels = {
        pending: language === 'ar' ? 'قيد الانتظار' : 'Pending',
        confirmed: language === 'ar' ? 'مؤكد' : 'Confirmed',
        completed: language === 'ar' ? 'مكتمل' : 'Completed',
        cancelled: language === 'ar' ? 'ملغي' : 'Cancelled',
      };
      
      const statusLabel = statusLabels[newStatus] || newStatus;
      toast.success(language === 'ar' ? `تم تغيير الحالة بنجاح إلى: ${statusLabel}` : `Status updated successfully to: ${statusLabel}`);
      
      scheduleService.getAdminStats().then((res) => setStats(res.stats || {}));
    } catch (err) {
      const errorMsg = err.message || (language === 'ar' ? 'خطأ في تحديث الحالة' : 'Error updating status');
      toast.error(errorMsg);
    }
  };

  // Delete appointment handler
  const handleDeleteAppointment = async (id) => {
    if (!window.confirm(language === 'ar' ? 'هل أنت متأكد من حذف سجل هذا الموعد نهائياً؟' : 'Are you sure you want to permanently delete this appointment?')) return;
    try {
      await appointmentService.deleteAppointment(id);
      setAppointments((prev) => prev.filter((app) => app._id !== id));
      toast.success(language === 'ar' ? 'تم حذف الموعد بنجاح' : 'Appointment deleted successfully');
      scheduleService.getAdminStats().then((res) => setStats(res.stats || {}));
    } catch (err) {
      const errorMsg = err.message || (language === 'ar' ? 'خطأ في حذف الموعد' : 'Error deleting appointment');
      toast.error(errorMsg);
    }
  };

  if (isAdminLoading) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-right rtl:text-right ltr:text-left transition-colors duration-200">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200/80 dark:border-slate-800 shadow-xl text-center">
          <ShieldCheck className="w-10 h-10 text-brand-600 mx-auto mb-4 animate-pulse" />
          <p className="font-bold">{language === 'ar' ? 'جاري التحقق من صلاحيات الحساب...' : 'Verifying account permissions...'}</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200/80 dark:border-slate-800 shadow-xl">
          <ShieldCheck className="w-10 h-10 text-rose-500 mx-auto mb-4" />
          <h2 className="text-xl font-black mb-2">{language === 'ar' ? 'غير مصرح' : 'Unauthorized'}</h2>
          <p className="text-sm text-slate-500">{language === 'ar' ? 'هذا الحساب ليس مديرًا معتمدًا.' : 'This account is not an authorized administrator.'}</p>
        </div>
      </div>
    );
  }

  // 2. Authenticated Admin Dashboard
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-right rtl:text-right ltr:text-left transition-colors duration-200">
      {/* Top Header Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-colors">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-sky-400 text-white flex items-center justify-center shadow-md">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white">
                {t('admin', 'title')}
              </h2>
              <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-300 dark:border-emerald-700">
                {t('admin', 'badge')}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t('admin', 'desc')}
            </p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 self-stretch md:self-auto justify-end">
          <button
            onClick={loadAdminData}
            title={t('admin', 'refresh')}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-brand-600' : ''}`} />
          </button>
          <button
            onClick={handleLogoutAdmin}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 dark:hover:text-rose-400 text-slate-700 dark:text-slate-300 text-xs font-bold transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{t('admin', 'lockAdmin')}</span>
          </button>
        </div>
      </div>

      {/* Stats Summary Cards */}
      <AdminStatsCards stats={stats} />

      {/* Tabs Navigation */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('patients')}
          className={`pb-4 px-6 text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeTab === 'patients'
              ? 'border-brand-600 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>{t('admin', 'tabPatients')} ({appointments.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('schedule')}
          className={`pb-4 px-6 text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeTab === 'schedule'
              ? 'border-brand-600 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>{t('admin', 'tabSchedule')}</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`pb-4 px-6 text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeTab === 'users'
              ? 'border-brand-600 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          <UserRound className="w-4 h-4" />
          <span>{language === 'ar' ? 'المستخدمون المسجلون' : 'Registered Users'} ({stats.registeredUsers || 0})</span>
        </button>
      </div>

      {/* Active Tab Views */}
      {activeTab === 'patients' && (
        <PatientTable
          appointments={appointments}
          loading={loading}
          onRefresh={loadAdminData}
          onUpdateStatus={handleUpdateStatus}
          onDelete={handleDeleteAppointment}
        />
      )}

      {activeTab === 'schedule' && <ScheduleManager />}
      {activeTab === 'users' && <RegisteredUsersTable />}
    </div>
  );
}
