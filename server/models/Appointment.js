import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    patientName: {
      type: String,
      required: [true, 'اسم المريض مطلوب'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'رقم هاتف المريض مطلوب'],
      trim: true,
    },
    service: {
      type: String,
      required: [true, 'نوع الخدمة الطبية مطلوب'],
      default: 'فحص واستشارة عامة',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    date: {
      type: String,
      required: [true, 'تاريخ الموعد مطلوب (YYYY-MM-DD)'],
    },
    timeSlot: {
      type: String,
      required: [true, 'وقت الموعد مطلوب'],
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled'],
      default: 'pending',
    },
    clerkUserId: {
      type: String,
      required: [true, 'يجب تسجيل الدخول بحساب جوجل أولاً لحجز موعد'],
      trim: true,
      index: true,
    },
    userEmail: {
      type: String,
      default: '',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Enforce uniqueness at database level to prevent race-condition double bookings
appointmentSchema.index(
  { date: 1, timeSlot: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ['pending', 'confirmed', 'completed'] },
    },
  }
);

const Appointment = mongoose.model('Appointment', appointmentSchema);

export default Appointment;
