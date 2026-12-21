const mongoose = require("mongoose");

const payrollSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,

      default:
        "VividNex Innovations Private Limited",
    },

    companyLocation: {
      type: String,

      default: "Pune, Maharashtra, India",
    },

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

    employeeName: {
      type: String,

      required: true,

      trim: true,
    },

    department: {
      type: String,

      required: true,
    },

    designation: {
      type: String,

      required: true,
    },

    month: {
      type: String,

      required: true,

      match: [
        /^20\d{2}-(0[1-9]|1[0-2])$/,
        "Invalid payroll month",
      ],
    },

    monthlySalary: {
      type: Number,

      required: true,

      min: 0,
    },

    calendarDays: {
      type: Number,

      required: true,

      min: 28,

      max: 31,
    },

    eligibleDays: {
      type: Number,

      required: true,

      min: 0,
    },

    payableDays: {
      type: Number,

      required: true,

      min: 0,
    },

    unpaidLeaveDays: {
      type: Number,

      default: 0,

      min: 0,
    },

    basicSalary: {
      type: Number,

      required: true,

      min: 0,
    },

    hra: {
      type: Number,

      required: true,

      min: 0,
    },

    otherAllowances: {
      type: Number,

      required: true,

      min: 0,
    },

    grossSalary: {
      type: Number,

      required: true,

      min: 0,
    },

    joiningDeduction: {
      type: Number,

      default: 0,

      min: 0,
    },

    unpaidLeaveDeduction: {
      type: Number,

      default: 0,

      min: 0,
    },

    providentFund: {
      type: Number,

      default: 0,

      min: 0,
    },

    otherDeductions: {
      type: Number,

      default: 0,

      min: 0,
    },

    totalDeductions: {
      type: Number,

      required: true,

      min: 0,
    },

    netSalary: {
      type: Number,

      required: true,

      min: 0,
    },

    paymentStatus: {
      type: String,

      enum: [
        "Unpaid",
        "Paid",
      ],

      default: "Unpaid",
    },

    paymentDate: {
      type: Date,

      default: null,
    },

    paymentMethod: {
      type: String,

      enum: [
        "Bank Transfer",
        "Cash",
        "UPI",
        "Cheque",
      ],

      default: null,
    },

    transactionId: {
      type: String,

      trim: true,

      default: "",
    },

    paidBy: {
      type: mongoose.Schema.Types.ObjectId,

      ref: "User",

      default: null,
    },

    generatedBy: {
      type: mongoose.Schema.Types.ObjectId,

      ref: "User",

      required: true,
    },

    remarks: {
      type: String,

      trim: true,

      maxlength: 500,

      default: "",
    },

    isTrainingRecord: {
      type: Boolean,

      default: true,
    },
  },

  {
    timestamps: true,
  }
);

payrollSchema.index(
  {
    employee: 1,

    month: 1,
  },

  {
    unique: true,
  }
);

payrollSchema.index({
  month: 1,

  paymentStatus: 1,
});

payrollSchema.index({
  employeeId: 1,

  month: -1,
});

payrollSchema.set("toJSON", {
  transform: function (doc, ret) {

    delete ret.__v;

    return ret;
  },
});

const Payroll = mongoose.model(
  "Payroll",
  payrollSchema
);

module.exports = Payroll;