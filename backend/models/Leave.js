const mongoose = require("mongoose");

// ========================================
// LEAVE SCHEMA
// ========================================

const leaveSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },

    employeeId: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },

    leaveType: {
      type: String,

      enum: [
        "Casual Leave",
        "Sick Leave",
        "Earned Leave",
        "Unpaid Leave",
      ],

      required: true,
    },

    startDate: {
      type: String,
      required: true,
    },

    endDate: {
      type: String,
      required: true,
    },

    year: {
      type: Number,
      required: true,
    },

    leaveDates: {
      type: [String],
      required: true,
    },

    totalDays: {
      type: Number,
      required: true,
      min: 1,
    },

    reason: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 1000,
    },

    status: {
      type: String,

      enum: [
        "Pending",
        "Approved",
        "Rejected",
        "Cancelled",
      ],

      default: "Pending",
    },

    appliedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },

    reviewRemarks: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    cancelledAt: {
      type: Date,
      default: null,
    },
  },

  {
    timestamps: true,
  }
);

// ========================================
// DATABASE INDEXES
// ========================================

leaveSchema.index({
  employee: 1,
  year: 1,
  leaveType: 1,
  status: 1,
});

leaveSchema.index({
  status: 1,
  createdAt: -1,
});

leaveSchema.index({
  employee: 1,
  startDate: 1,
  endDate: 1,
});

// ========================================
// REMOVE INTERNAL FIELDS
// ========================================

leaveSchema.set("toJSON", {
  transform: function (doc, ret) {
    delete ret.__v;

    return ret;
  },
});

// ========================================
// CREATE MODEL
// ========================================

const Leave = mongoose.model(
  "Leave",
  leaveSchema
);

module.exports = Leave;