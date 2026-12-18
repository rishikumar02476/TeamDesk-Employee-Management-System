const mongoose = require("mongoose");

// ========================================
// ATTENDANCE SCHEMA
// ========================================

const attendanceSchema = new mongoose.Schema(
  {
    // Employee reference

    employee: {
      type: mongoose.Schema.Types.ObjectId,

      ref: "Employee",

      required: [
        true,
        "Employee reference is required",
      ],
    },

    // Company Employee ID

    employeeId: {
      type: String,

      required: true,

      uppercase: true,

      trim: true,
    },

    // Attendance date in IST

    date: {
      type: String,

      required: true,

      match: [
        /^\d{4}-\d{2}-\d{2}$/,
        "Date must be YYYY-MM-DD",
      ],
    },

    // Check-in time

    checkIn: {
      type: Date,

      default: null,
    },

    // Check-out time

    checkOut: {
      type: Date,

      default: null,
    },

    // Attendance status

    status: {
      type: String,

      enum: [
        "Checked In",
        "Present",
        "Absent",
        "Half Day",
        "Short Hours",
        "On Leave",
      ],

      required: true,
    },

    // Working minutes

    workingMinutes: {
      type: Number,

      default: 0,

      min: 0,
    },

    // Overtime minutes

    overtimeMinutes: {
      type: Number,

      default: 0,

      min: 0,
    },

    // Late arrival

    isLate: {
      type: Boolean,

      default: false,
    },

    lateMinutes: {
      type: Number,

      default: 0,

      min: 0,
    },

    // Work mode

    workMode: {
      type: String,

      enum: [
        "Onsite",
        "Remote",
        "Hybrid",
      ],

      default: "Onsite",
    },

    // Remarks

    remarks: {
      type: String,

      trim: true,

      default: "",

      maxlength: [
        500,
        "Remarks cannot exceed 500 characters",
      ],
    },

    // Check-in recorded by

    checkedInBy: {
      type: mongoose.Schema.Types.ObjectId,

      ref: "User",

      default: null,
    },

    // Check-out recorded by

    checkedOutBy: {
      type: mongoose.Schema.Types.ObjectId,

      ref: "User",

      default: null,
    },
  },

  {
    timestamps: true,
  }
);

// ========================================
// PREVENT DUPLICATE ATTENDANCE
// ========================================

attendanceSchema.index(
  {
    employee: 1,
    date: 1,
  },

  {
    unique: true,
  }
);

// ========================================
// ATTENDANCE QUERY INDEXES
// ========================================

attendanceSchema.index({
  date: 1,
  status: 1,
});

attendanceSchema.index({
  employeeId: 1,
  date: -1,
});

// ========================================
// PREVENT MULTIPLE OPEN SHIFTS
// ========================================

attendanceSchema.index(
  {
    employee: 1,
  },

  {
    unique: true,

    partialFilterExpression: {
      status: "Checked In",
    },
  }
);

// ========================================
// REMOVE INTERNAL FIELDS
// ========================================

attendanceSchema.set("toJSON", {
  transform: function (doc, ret) {

    delete ret.__v;

    return ret;
  },
});

// ========================================
// CREATE ATTENDANCE MODEL
// ========================================

const Attendance = mongoose.model(
  "Attendance",
  attendanceSchema
);

module.exports = Attendance;