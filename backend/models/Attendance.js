const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,

      ref: "Employee",

      required: [
        true,
        "Employee reference is required",
      ],
    },

    employeeId: {
      type: String,

      required: true,

      uppercase: true,

      trim: true,
    },

    date: {
      type: String,

      required: true,

      match: [
        /^\d{4}-\d{2}-\d{2}$/,
        "Date must be YYYY-MM-DD",
      ],
    },

    checkIn: {
      type: Date,

      default: null,
    },

    checkOut: {
      type: Date,

      default: null,
    },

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

    workingMinutes: {
      type: Number,

      default: 0,

      min: 0,
    },

    overtimeMinutes: {
      type: Number,

      default: 0,

      min: 0,
    },

    isLate: {
      type: Boolean,

      default: false,
    },

    lateMinutes: {
      type: Number,

      default: 0,

      min: 0,
    },

    workMode: {
      type: String,

      enum: [
        "Onsite",
        "Remote",
        "Hybrid",
      ],

      default: "Onsite",
    },

    remarks: {
      type: String,

      trim: true,

      default: "",

      maxlength: [
        500,
        "Remarks cannot exceed 500 characters",
      ],
    },

    checkedInBy: {
      type: mongoose.Schema.Types.ObjectId,

      ref: "User",

      default: null,
    },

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

attendanceSchema.index(
  {
    employee: 1,
    date: 1,
  },

  {
    unique: true,
  }
);

attendanceSchema.index({
  date: 1,
  status: 1,
});

attendanceSchema.index({
  employeeId: 1,
  date: -1,
});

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

attendanceSchema.set("toJSON", {
  transform: function (doc, ret) {

    delete ret.__v;

    return ret;
  },
});

const Attendance = mongoose.model(
  "Attendance",
  attendanceSchema
);

module.exports = Attendance;