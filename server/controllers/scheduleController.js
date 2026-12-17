import { Schedule, DateOverride } from '../models/Schedule.js';

const DAYS_META = [
  { dayOfWeek: 0, dayNameEn: 'Sunday', dayNameAr: 'الأحد', isAvailable: true },
  { dayOfWeek: 1, dayNameEn: 'Monday', dayNameAr: 'الإثنين', isAvailable: true },
  { dayOfWeek: 2, dayNameEn: 'Tuesday', dayNameAr: 'الثلاثاء', isAvailable: true },
  { dayOfWeek: 3, dayNameEn: 'Wednesday', dayNameAr: 'الأربعاء', isAvailable: true },
  { dayOfWeek: 4, dayNameEn: 'Thursday', dayNameAr: 'الخميس', isAvailable: true },
  { dayOfWeek: 5, dayNameEn: 'Friday', dayNameAr: 'الجمعة', isAvailable: false },
  { dayOfWeek: 6, dayNameEn: 'Saturday', dayNameAr: 'السبت', isAvailable: true },
];

const DEFAULT_SLOTS = [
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
  '09:30 PM',
];

const stripHtml = (text) => {
  if (typeof text !== 'string') return '';
  return text.replace(/<[^>]*>?/gm, '').trim();
};

const isValidDate = (d) => {
  return typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
};

/**
 * @desc Get weekly schedule and date overrides
 * @route GET /api/schedule
 */
export const getSchedule = async (req, res) => {
  try {
    let schedules = await Schedule.find().sort({ dayOfWeek: 1 });

    if (schedules.length === 0) {
      const defaultDocs = DAYS_META.map((day) => ({
        ...day,
        slots: DEFAULT_SLOTS,
        maxBookingsPerSlot: 1,
      }));
      schedules = await Schedule.insertMany(defaultDocs);
    }

    const overrides = await DateOverride.find().sort({ date: 1 });

    return res.status(200).json({
      success: true,
      schedules,
      overrides,
    });
  } catch (error) {
    console.error('Error fetching schedule:', error.message);
    return res.status(500).json({ success: false, message: 'خطأ في جلب إعدادات جدول المواعيد' });
  }
};

/**
 * @desc Update a specific day's schedule (Admin only)
 * @route PUT /api/schedule/:dayOfWeek
 */
export const updateDaySchedule = async (req, res) => {
  try {
    const dayOfWeek = parseInt(req.params.dayOfWeek, 10);
    const { isAvailable, slots, maxBookingsPerSlot } = req.body;

    if (isNaN(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) {
      return res.status(400).json({ success: false, message: 'رقم اليوم غير صالح (0-6)' });
    }

    const meta = DAYS_META.find((d) => d.dayOfWeek === dayOfWeek);

    let sanitizedSlots = undefined;
    if (Array.isArray(slots)) {
      sanitizedSlots = slots
        .filter((s) => typeof s === 'string' && s.trim().length > 0)
        .map((s) => stripHtml(s).substring(0, 30))
        .slice(0, 40); // Max 40 slots per day to prevent memory bloat
    }

    const updated = await Schedule.findOneAndUpdate(
      { dayOfWeek },
      {
        dayOfWeek,
        dayNameEn: meta.dayNameEn,
        dayNameAr: meta.dayNameAr,
        ...(typeof isAvailable === 'boolean' && { isAvailable }),
        ...(sanitizedSlots !== undefined && { slots: sanitizedSlots }),
        ...(typeof maxBookingsPerSlot === 'number' && {
          maxBookingsPerSlot: Math.max(1, Math.min(10, maxBookingsPerSlot)),
        }),
      },
      { new: true, upsert: true }
    );

    return res.status(200).json({
      success: true,
      message: `تم تحديث جدول يوم ${meta.dayNameAr} بنجاح`,
      schedule: updated,
    });
  } catch (error) {
    console.error('Error updating day schedule:', error.message);
    return res.status(500).json({ success: false, message: 'خطأ في تحديث جدول اليوم' });
  }
};

/**
 * @desc Add or update date-specific override (Admin only)
 * @route POST /api/schedule/override
 */
export const addDateOverride = async (req, res) => {
  try {
    const { date, isClosed, reason } = req.body;

    if (!isValidDate(date)) {
      return res.status(400).json({ success: false, message: 'تاريخ الاستثناء غير صالح (YYYY-MM-DD)' });
    }

    const cleanReason = stripHtml(reason).substring(0, 150);

    const override = await DateOverride.findOneAndUpdate(
      { date: date.trim() },
      {
        date: date.trim(),
        isClosed: isClosed !== undefined ? Boolean(isClosed) : true,
        reason: cleanReason,
      },
      { new: true, upsert: true }
    );

    return res.status(200).json({
      success: true,
      message: 'تم حفظ استثناء التاريخ بنجاح',
      override,
    });
  } catch (error) {
    console.error('Error adding date override:', error.message);
    return res.status(500).json({ success: false, message: 'خطأ في إضافة استثناء التاريخ' });
  }
};

/**
 * @desc Delete date override (Admin only)
 * @route DELETE /api/schedule/override/:date
 */
export const deleteDateOverride = async (req, res) => {
  try {
    const { date } = req.params;
    if (!isValidDate(date)) {
      return res.status(400).json({ success: false, message: 'صيغة التاريخ غير صالحة' });
    }

    await DateOverride.findOneAndDelete({ date: date.trim() });

    return res.status(200).json({
      success: true,
      message: 'تم إزالة استثناء التاريخ بنجاح',
    });
  } catch (error) {
    console.error('Error deleting date override:', error.message);
    return res.status(500).json({ success: false, message: 'خطأ في حذف استثناء التاريخ' });
  }
};
