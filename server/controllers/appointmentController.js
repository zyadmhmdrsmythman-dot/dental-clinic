import mongoose from 'mongoose';
import Appointment from '../models/Appointment.js';
import { Schedule, DateOverride } from '../models/Schedule.js';

// Default standard slots if database hasn't been seeded yet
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

/**
 * Helper to escape regex special characters to prevent ReDoS (RegEx Denial of Service)
 */
const escapeRegex = (str) => {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

/**
 * Helper to strip HTML / dangerous tags to prevent Stored XSS
 */
const stripHtml = (text) => {
  if (typeof text !== 'string') return '';
  return text.replace(/<[^>]*>?/gm, '').trim();
};

/**
 * Validate ISO date string format (YYYY-MM-DD)
 */
const isValidDateFormat = (dateStr) => {
  if (!dateStr || typeof dateStr !== 'string') return false;
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateStr)) return false;
  const parsed = new Date(dateStr);
  return !isNaN(parsed.getTime());
};

/**
 * Shared helper to compute effective clinic availability and slots for a YYYY-MM-DD date.
 * Uses noon UTC to avoid local timezone off-by-one day shifts.
 */
const getEffectiveSlotsForDate = async (date) => {
  const targetDate = new Date(`${date}T12:00:00Z`);
  const dayOfWeek = targetDate.getUTCDay();

  // Check specific date override (e.g., holiday or emergency closure)
  const override = await DateOverride.findOne({ date });
  if (override && override.isClosed) {
    return {
      isAvailable: false,
      message: override.reason || 'العيادة مغلقة في هذا التاريخ المحدد',
      slots: [],
    };
  }

  // Check regular weekly schedule
  const schedule = await Schedule.findOne({ dayOfWeek });
  const isFriday = dayOfWeek === 5;
  let baseSlots = [...DEFAULT_SLOTS];
  let isDayAvailable = !isFriday;

  if (schedule) {
    isDayAvailable = schedule.isAvailable;
    if (schedule.slots && schedule.slots.length > 0) {
      baseSlots = [...schedule.slots];
    }
  }

  if (!isDayAvailable) {
    return {
      isAvailable: false,
      message: 'عذراً، هذا اليوم عطلة رسمية للعيادة',
      slots: [],
    };
  }

  if (override && override.disabledSlots && override.disabledSlots.length > 0) {
    baseSlots = baseSlots.filter((slot) => !override.disabledSlots.includes(slot));
  }

  if (override && override.customSlots && override.customSlots.length > 0) {
    baseSlots = [...new Set([...baseSlots, ...override.customSlots])];
  }

  return {
    isAvailable: true,
    message: '',
    slots: baseSlots,
  };
};

/**
 * @desc Get available time slots for a specific date
 * @route GET /api/appointments/available-slots?date=YYYY-MM-DD
 */
export const getAvailableSlots = async (req, res) => {
  try {
    const rawDate = Array.isArray(req.query.date) ? req.query.date[0] : req.query.date;

    if (!rawDate || !isValidDateFormat(rawDate)) {
      return res.status(400).json({
        success: false,
        message: 'صيغة تاريخ الموعد غير صالحة. يرجى استخدام (YYYY-MM-DD)',
      });
    }

    const date = rawDate.trim();
    const { isAvailable, message, slots: baseSlots } = await getEffectiveSlotsForDate(date);

    if (!isAvailable) {
      return res.status(200).json({
        success: true,
        date,
        isAvailable: false,
        message,
        slots: [],
      });
    }

    // Find all already booked slots for this date (excluding cancelled)
    const bookedAppointments = await Appointment.find({
      date,
      status: { $ne: 'cancelled' },
    }).select('timeSlot');

    const bookedSlots = bookedAppointments.map((app) => app.timeSlot);

    const slotsWithAvailability = baseSlots.map((slot) => ({
      slot,
      isBooked: bookedSlots.includes(slot),
    }));

    return res.status(200).json({
      success: true,
      date,
      isAvailable: true,
      slots: slotsWithAvailability,
    });
  } catch (error) {
    console.error('Error fetching available slots:', error.message);
    return res.status(500).json({ success: false, message: 'خطأ في جلب المواعيد المتاحة' });
  }
};

/**
 * @desc Create new patient appointment (Requires authenticated Clerk session)
 * @route POST /api/appointments
 */
export const createAppointment = async (req, res) => {
  try {
    let { patientName, phone, service, date, timeSlot, notes } = req.body;

    // Sanitize inputs to prevent XSS
    patientName = stripHtml(patientName);
    phone = stripHtml(phone);
    service = stripHtml(service);
    date = stripHtml(date);
    timeSlot = stripHtml(timeSlot);
    notes = stripHtml(notes);

    // Cryptographically verified user identity from Clerk session
    const clerkUserId = req.clerkUser?.id;
    const userEmail = (req.clerkUser?.primaryEmailAddress?.emailAddress || '').toLowerCase().trim();

    // Enforce Mandatory Google / Clerk Authentication
    if (!clerkUserId) {
      return res.status(401).json({
        success: false,
        message: 'يجب تسجيل الدخول بحساب جوجل أولاً لتتمكن من حجز موعد في عيادتي.',
      });
    }

    // Validate Required Fields
    if (!patientName || !phone || !date || !timeSlot) {
      return res.status(400).json({
        success: false,
        message: 'يرجى استكمال جميع البيانات المطلوبة (الاسم، رقم الهاتف، التاريخ، والوقت)',
      });
    }

    // Field Length Validations (prevent payload overflow attacks)
    if (patientName.length < 3 || patientName.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'اسم المريض يجب أن يكون بين 3 و 100 حرف',
      });
    }

    // Strict Phone Number Validation
    const cleanPhoneDigits = phone.replace(/[^0-9]/g, '');
    if (cleanPhoneDigits.length < 8 || cleanPhoneDigits.length > 15) {
      return res.status(400).json({
        success: false,
        message: 'رقم الهاتف غير صالح. يرجى إدخال رقم صحيح بين 8 و 15 رقماً',
      });
    }

    // Strict Date Validation
    if (!isValidDateFormat(date)) {
      return res.status(400).json({
        success: false,
        message: 'تاريخ الموعد غير صالح',
      });
    }

    // Prevent booking in the past
    const todayStr = new Date().toISOString().split('T')[0];
    if (date < todayStr) {
      return res.status(400).json({
        success: false,
        message: 'لا يمكن حجز موعد في تاريخ سابق',
      });
    }

    // Service & Slot length checks
    if (service.length > 80 || timeSlot.length > 30) {
      return res.status(400).json({ success: false, message: 'بيانات الخدمة أو الوقت غير صالحة' });
    }

    if (notes && notes.length > 500) {
      return res.status(400).json({
        success: false,
        message: 'الملاحظات يجب ألا تتجاوز 500 حرف',
      });
    }

    // Verify date is open and timeSlot is a valid configured slot
    const { isAvailable, message, slots: validSlots } = await getEffectiveSlotsForDate(date);
    if (!isAvailable) {
      return res.status(400).json({
        success: false,
        message: message || 'العيادة مغلقة في هذا اليوم',
      });
    }

    if (!validSlots.includes(timeSlot)) {
      return res.status(400).json({
        success: false,
        message: 'الوقت المختار غير مدرج ضمن المواعيد المتاحة للعيادة في هذا اليوم',
      });
    }

    // Prevent slot-exhaustion DoS: limit active future appointments per user
    const activeCount = await Appointment.countDocuments({
      clerkUserId,
      date: { $gte: todayStr },
      status: { $in: ['pending', 'confirmed'] },
    });
    if (activeCount >= 5) {
      return res.status(429).json({
        success: false,
        message: 'لديك الحد الأقصى من المواعيد النشطة حالياً (5 مواعيد). يرجى انتظار إتمامها أو إلغاء أحدها.',
      });
    }

    // Check if slot is already taken on this date (Double-booking protection)
    const existing = await Appointment.findOne({
      date,
      timeSlot,
      status: { $ne: 'cancelled' },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'عذراً، هذا الموعد تم حجزه بالفعل لمريض آخر، يرجى اختيار وقت آخر.',
      });
    }

    const newAppointment = await Appointment.create({
      patientName,
      phone,
      service: service || 'فحص واستشارة عامة',
      date,
      timeSlot,
      notes: notes || '',
      clerkUserId: stripHtml(clerkUserId),
      userEmail: userEmail ? stripHtml(userEmail).toLowerCase() : '',
      status: 'pending',
    });

    return res.status(201).json({
      success: true,
      message: 'تم حجز موعدك بنجاح في عيادتي! سنتواصل معك عبر الواتساب لتأكيد الموعد.',
      appointment: newAppointment,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'عذراً، هذا الموعد تم حجزه بالفعل لمريض آخر، يرجى اختيار وقت آخر.',
      });
    }
    console.error('Error creating appointment:', error.message);
    return res.status(500).json({ success: false, message: 'حدث خطأ أثناء حفظ الموعد' });
  }
};

/**
 * @desc Get all appointments (Admin only)
 * @route GET /api/appointments
 */
export const getAllAppointments = async (req, res) => {
  try {
    const { status, date, search } = req.query;
    const filter = {};

    if (status && ['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
      filter.status = status;
    }

    if (date && isValidDateFormat(date)) {
      filter.date = date;
    }

    if (search && typeof search === 'string' && search.trim().length > 0) {
      // Safe escaped regex to prevent ReDoS
      const safeSearch = escapeRegex(search.trim());
      const searchRegex = new RegExp(safeSearch, 'i');
      filter.$or = [
        { patientName: searchRegex },
        { phone: searchRegex },
        { service: searchRegex },
      ];
    }

    const appointments = await Appointment.find(filter)
      .sort({ date: -1, timeSlot: 1 })
      .limit(200); // Prevent unbounded queries

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    console.error('Error fetching appointments:', error.message);
    return res.status(500).json({ success: false, message: 'خطأ في جلب سجلات المواعيد' });
  }
};

/**
 * @desc Get appointments for the authenticated patient (Protected against IDOR & PII Scraping)
 * @route GET /api/appointments/my-appointments
 */
export const getMyAppointments = async (req, res) => {
  try {
    const clerkUserId = req.clerkUser?.id;
    const userEmail = (req.clerkUser?.primaryEmailAddress?.emailAddress || '').toLowerCase().trim();

    if (!clerkUserId) {
      return res.status(401).json({
        success: false,
        message: 'يجب تسجيل الدخول لاستعراض مواعيدك',
      });
    }

    // Query strictly restricted to authenticated user's clerkUserId or verified email
    const query = {
      $or: [
        { clerkUserId },
        ...(userEmail ? [{ userEmail }] : []),
      ],
    };

    const appointments = await Appointment.find(query)
      .sort({ date: -1, timeSlot: 1 })
      .limit(50);

    return res.status(200).json({
      success: true,
      appointments,
    });
  } catch (error) {
    console.error('Error fetching user appointments:', error.message);
    return res.status(500).json({ success: false, message: 'خطأ في جلب مواعيد المريض' });
  }
};

/**
 * @desc Update appointment status (Secured against IDOR: Patients can ONLY cancel their own appointment)
 * @route PATCH /api/appointments/:id/status
 */
export const updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'معرف الموعد غير صالح' });
    }

    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'حالة الموعد غير صالحة' });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'الموعد غير موجود' });
    }

    // Check if authenticated user is Admin
    const email = typeof req.clerkUser?.primaryEmailAddress?.emailAddress === 'string'
      ? req.clerkUser.primaryEmailAddress.emailAddress.trim().toLowerCase()
      : '';
    const adminEmails = (process.env.ADMIN_EMAILS || '')
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);
    const isAdmin =
      req.clerkUser?.publicMetadata?.role === 'admin' ||
      req.clerkUser?.privateMetadata?.role === 'admin' ||
      Boolean(email && adminEmails.includes(email));

    // Access Control: Non-admins can ONLY cancel their own appointments
    if (!isAdmin) {
      if (appointment.clerkUserId !== req.clerkUser.id) {
        return res.status(403).json({
          success: false,
          message: 'غير مصرح لك بتعديل أو إلغاء موعد مريض آخر',
        });
      }
      if (status !== 'cancelled') {
        return res.status(403).json({
          success: false,
          message: 'يُسمح للمريض فقط بإلغاء موعده الشخصي',
        });
      }
      if (!['pending', 'confirmed'].includes(appointment.status)) {
        return res.status(400).json({
          success: false,
          message: 'لا يمكن إلغاء موعد مكتمل أو ملغي مسبقاً',
        });
      }
    }

    appointment.status = status;
    await appointment.save();

    return res.status(200).json({
      success: true,
      message: 'تم تحديث حالة الموعد بنجاح',
      appointment,
    });
  } catch (error) {
    console.error('Error updating appointment:', error.message);
    return res.status(500).json({ success: false, message: 'خطأ في تحديث الموعد' });
  }
};

/**
 * @desc Delete appointment (Admin only)
 * @route DELETE /api/appointments/:id
 */
export const deleteAppointment = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'معرف الموعد غير صالح' });
    }

    const deleted = await Appointment.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'الموعد غير موجود' });
    }

    return res.status(200).json({
      success: true,
      message: 'تم حذف الموعد بنجاح',
    });
  } catch (error) {
    console.error('Error deleting appointment:', error.message);
    return res.status(500).json({ success: false, message: 'خطأ في حذف الموعد' });
  }
};
