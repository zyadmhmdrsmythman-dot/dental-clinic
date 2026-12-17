import Appointment from '../models/Appointment.js';
import { Schedule } from '../models/Schedule.js';
import User from '../models/User.js';

/**
 * @desc Get aggregated stats for Admin Dashboard
 * @route GET /api/admin/stats
 */
export const getAdminStats = async (req, res) => {
  try {
    const todayStr = new Date().toISOString().split('T')[0];

    const [
      totalCount,
      todayCount,
      pendingCount,
      confirmedCount,
      completedCount,
      cancelledCount,
      activeDaysCount,
      registeredUsersCount,
    ] = await Promise.all([
      Appointment.countDocuments(),
      Appointment.countDocuments({ date: todayStr }),
      Appointment.countDocuments({ status: 'pending' }),
      Appointment.countDocuments({ status: 'confirmed' }),
      Appointment.countDocuments({ status: 'completed' }),
      Appointment.countDocuments({ status: 'cancelled' }),
      Schedule.countDocuments({ isAvailable: true }),
      User.countDocuments(),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        total: totalCount,
        today: todayCount,
        pending: pendingCount,
        confirmed: confirmedCount,
        completed: completedCount,
        cancelled: cancelledCount,
        activeWorkingDays: activeDaysCount || 6,
        registeredUsers: registeredUsersCount,
      },
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error.message);
    return res.status(500).json({ success: false, message: 'خطأ في جلب إحصائيات لوحة التحكم' });
  }
};

