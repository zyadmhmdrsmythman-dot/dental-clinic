import mongoose from 'mongoose';

const scheduleSchema = new mongoose.Schema(
  {
    dayOfWeek: {
      type: Number, // 0 for Sunday, 1 for Monday, ..., 6 for Saturday
      required: true,
      unique: true,
    },
    dayNameEn: {
      type: String,
      required: true,
    },
    dayNameAr: {
      type: String,
      required: true,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    slots: [
      {
        type: String,
        required: true,
      },
    ],
    maxBookingsPerSlot: {
      type: Number,
      default: 1,
    },
  },
  {
    timestamps: true,
  }
);

// Specific date overrides (e.g., doctor vacation, holiday, emergency closures)
const dateOverrideSchema = new mongoose.Schema(
  {
    date: {
      type: String, // YYYY-MM-DD
      required: true,
      unique: true,
    },
    isClosed: {
      type: Boolean,
      default: false,
    },
    reason: {
      type: String,
      default: '',
    },
    disabledSlots: [
      {
        type: String,
      },
    ],
    customSlots: [
      {
        type: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

export const Schedule = mongoose.model('Schedule', scheduleSchema);
export const DateOverride = mongoose.model('DateOverride', dateOverrideSchema);
