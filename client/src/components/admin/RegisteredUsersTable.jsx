import React, { useEffect, useState } from 'react';
import { RefreshCw, Search, ShieldCheck, Trash2, UserRound } from 'lucide-react';
import { userService } from '../../services/userService';
import { useApp } from '../../context/AppContext';

export default function RegisteredUsersTable() {
  const { language } = useApp();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [actionId, setActionId] = useState('');

  const handleSetAdmin = async (user, isAdmin) => {
    const confirmed = window.confirm(
      isAdmin
        ? (language === 'ar' ? `تعيين ${user.name || user.email || 'هذا المستخدم'} مسؤولًا؟` : `Make ${user.name || user.email || 'this user'} an admin?`)
        : (language === 'ar' ? `إزالة صلاحية المسؤول من ${user.name || user.email || 'هذا المستخدم'}؟` : `Remove admin permission from ${user.name || user.email || 'this user'}?`)
    );
    if (!confirmed) return;

    setActionId(user.clerkUserId);
    setError('');
    try {
      await userService.setAdmin(user.clerkUserId, isAdmin);
      await loadUsers(pagination.page);
    } catch (err) {
      setError(err.message || (language === 'ar' ? 'تعذر تغيير صلاحية المستخدم' : 'Unable to change user permission'));
    } finally {
      setActionId('');
    }
  };

  const handleDeleteUser = async (user) => {
    const confirmed = window.confirm(
      language === 'ar'
        ? `هل أنت متأكد من حذف حساب ${user.name || user.email || 'المستخدم'} نهائيًا؟ سيتم حذف مواعيده أيضًا.`
        : `Permanently delete ${user.name || user.email || 'this user'} and their appointments?`
    );
    if (!confirmed) return;

    setActionId(user.clerkUserId);
    setError('');
    try {
      await userService.deleteUser(user.clerkUserId);
      await loadUsers(pagination.page);
    } catch (err) {
      setError(err.message || (language === 'ar' ? 'تعذر حذف حساب المستخدم' : 'Unable to delete user'));
    } finally {
      setActionId('');
    }
  };

  const loadUsers = async (page = pagination.page) => {
    setLoading(true);
    setError('');
    try {
      await userService.syncAllUsers();
      const result = await userService.getRegisteredUsers({ search, page, limit: 20 });
      setUsers(result.users || []);
      setPagination(result.pagination || { page: 1, pages: 1, total: 0 });
    } catch (err) {
      setError(err.message || (language === 'ar' ? 'تعذر تحميل المستخدمين المسجلين' : 'Unable to load registered users'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers(1);
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    loadUsers(1);
  };

  const formatDate = (value) => {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '-';
    return date.toLocaleString(language === 'ar' ? 'ar-EG' : 'en-US');
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
      <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row gap-3 justify-between">
        <form onSubmit={handleSearch} className="relative w-full md:w-96">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={language === 'ar' ? 'بحث بالاسم أو البريد أو المعرف...' : 'Search name, email, or ID...'}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
          />
          <button type="submit" className="absolute end-3.5 top-1/2 -translate-y-1/2" aria-label="Search">
            <Search className="w-4 h-4 text-slate-400" />
          </button>
        </form>
        <button
          onClick={() => loadUsers(pagination.page)}
          className="p-2.5 self-end rounded-xl border border-slate-200 dark:border-slate-700"
          title={language === 'ar' ? 'تحديث' : 'Refresh'}
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {error && (
        <div className="m-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs">
          {error}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-right rtl:text-right ltr:text-left border-collapse">
          <thead>
            <tr className="bg-slate-100/60 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 text-xs border-b border-slate-200 dark:border-slate-800">
              <th className="py-3.5 px-4">{language === 'ar' ? 'المستخدم' : 'User'}</th>
              <th className="py-3.5 px-4">{language === 'ar' ? 'البريد الإلكتروني' : 'Email'}</th>
              <th className="py-3.5 px-4">{language === 'ar' ? 'معرف الحساب' : 'Account ID'}</th>
              <th className="py-3.5 px-4">{language === 'ar' ? 'آخر دخول' : 'Last login'}</th>
              <th className="py-3.5 px-4">{language === 'ar' ? 'تاريخ التسجيل' : 'Registered'}</th>
              <th className="py-3.5 px-4">{language === 'ar' ? 'الصلاحية' : 'Permission'}</th>
              <th className="py-3.5 px-4 text-center">{language === 'ar' ? 'إجراءات' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {loading && users.length === 0 ? (
              <tr><td colSpan="7" className="py-12 text-center text-slate-400">{language === 'ar' ? 'جاري التحميل...' : 'Loading...'}</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan="7" className="py-12 text-center text-slate-400">{language === 'ar' ? 'لا توجد حسابات مسجلة بعد' : 'No registered accounts yet'}</td></tr>
            ) : users.map((user) => (
              <tr key={user._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50">
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-2">
                    {user.imageUrl ? (
                      <img src={user.imageUrl} alt="" className="w-8 h-8 rounded-full object-cover" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-brand-50 dark:bg-brand-950/40 flex items-center justify-center">
                        <UserRound className="w-4 h-4 text-brand-600" />
                      </div>
                    )}
                    <span className="font-bold text-slate-800 dark:text-slate-100">{user.name || '-'}</span>
                  </div>
                </td>
                <td className="py-3.5 px-4" dir="ltr">{user.email || '-'}</td>
                <td className="py-3.5 px-4 font-mono text-[11px]" dir="ltr">{user.clerkUserId}</td>
                <td className="py-3.5 px-4">{formatDate(user.lastLoginAt)}</td>
                <td className="py-3.5 px-4">{formatDate(user.createdAt)}</td>
                <td className="py-3.5 px-4">
                  {user.isAdmin ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
                      <ShieldCheck className="w-3 h-3" />
                      {language === 'ar' ? 'مسؤول' : 'Admin'}
                    </span>
                  ) : (
                    <span className="inline-flex px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                      {language === 'ar' ? 'مستخدم' : 'User'}
                    </span>
                  )}
                </td>
                <td className="py-3.5 px-4">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => handleSetAdmin(user, !user.isAdmin)}
                      disabled={actionId === user.clerkUserId}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors disabled:opacity-50 ${
                        user.isAdmin
                          ? 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                          : 'border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 hover:bg-amber-100'
                      }`}
                    >
                      {user.isAdmin
                        ? (language === 'ar' ? 'إزالة الأدمن' : 'Remove Admin')
                        : (language === 'ar' ? 'تعيين أدمن' : 'Make Admin')}
                    </button>
                    <button
                      onClick={() => handleDeleteUser(user)}
                      disabled={actionId === user.clerkUserId || user.isAdmin}
                      title={user.isAdmin
                        ? (language === 'ar' ? 'لا يحذف حساب مسؤول من هنا' : 'Cannot delete an admin account here')
                        : (language === 'ar' ? 'حذف الحساب' : 'Delete account')}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors disabled:opacity-40"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 flex justify-between">
        <span>{language === 'ar' ? 'الإجمالي:' : 'Total:'} <strong>{pagination.total}</strong></span>
        <div className="flex gap-2">
          <button disabled={pagination.page <= 1 || loading} onClick={() => loadUsers(pagination.page - 1)} className="disabled:opacity-40">{language === 'ar' ? 'السابق' : 'Previous'}</button>
          <span>{pagination.page} / {pagination.pages || 1}</span>
          <button disabled={pagination.page >= pagination.pages || loading} onClick={() => loadUsers(pagination.page + 1)} className="disabled:opacity-40">{language === 'ar' ? 'التالي' : 'Next'}</button>
        </div>
      </div>
    </div>
  );
}
