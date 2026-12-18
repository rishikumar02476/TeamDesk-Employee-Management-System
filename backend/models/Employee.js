const mongoose = require("mongoose");


const employeeSchema = new mongoose.Schema(
  {
    // ====================================
    // USER ACCOUNT REFERENCE
    // ====================================

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // ====================================
    // EMPLOYEE ID
    // ====================================

    employeeId: {
      type: String,
      required: [true, "Employee ID is required"],
      unique: true,
      uppercase: true,
      trim: true,
      match: [
        /^EMP[0-9]{3,}$/,
        "Employee ID must be like EMP001",
      ],
    },

    // ====================================
    // PERSONAL INFORMATION
    // ====================================

    name: {
      type: String,
      required: [true, "Employee name is required"],
      trim: true,
      minlength: [
        2,
        "Name must contain at least 2 characters",
      ],
      maxlength: [
        100,
        "Name cannot exceed 100 characters",
      ],
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please enter a valid email address",
      ],
    },

    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
      match: [
        /^[6-9]\d{9}$/,
        "Please enter a valid 10-digit Indian mobile number",
      ],
    },

    gender: {
      type: String,
      enum: [
        "Male",
        "Female",
        "Other",
        "Prefer not to say",
      ],
      default: "Prefer not to say",
    },

    dateOfBirth: {
      type: Date,
      default: null,

      validate: {
        validator: function (value) {
          return !value || value <= new Date();
        },

        message: "Date of birth cannot be in the future",
      },
    },

    // ====================================
    // PROFESSIONAL INFORMATION
    // ====================================

    department: {
      type: String,
      required: [true, "Department is required"],
      trim: true,
      maxlength: [100, "Department name is too long"],
    },

    designation: {
      type: String,
      required: [true, "Designation is required"],
      trim: true,
      maxlength: [100, "Designation is too long"],
    },

    salary: {
      type: Number,
      required: [true, "Salary is required"],
      min: [0, "Salary cannot be negative"],

      validate: {
        validator: Number.isSafeInteger,
        message: "Salary must be a whole number in rupees",
      },

      select: false,
    },

    joiningDate: {
      type: Date,
      required: [true, "Joining date is required"],
    },

    employmentType: {
      type: String,

      enum: [
        "Full Time",
        "Part Time",
        "Internship",
        "Contract",
        "Trainee",
      ],

      default: "Full Time",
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

    status: {
      type: String,

      enum: [
        "Active",
        "Inactive",
        "On Leave",
        "Resigned",
        "Terminated",
      ],

      default: "Active",
    },

    // ====================================
    // ADDRESS INFORMATION
    // ====================================

    address: {
      street: {
        type: String,
        trim: true,
        default: "",
        maxlength: 300,
      },

      city: {
        type: String,
        trim: true,
        default: "",
        maxlength: 100,
      },

      state: {
        type: String,
        trim: true,
        default: "",
        maxlength: 100,
      },

      country: {
        type: String,
        trim: true,
        default: "India",
        maxlength: 100,
      },

      pinCode: {
        type: String,
        trim: true,
        default: "",

        match: [
          /^$|^[1-9][0-9]{5}$/,
          "Please enter a valid Indian PIN code",
        ],
      },
    },

    // ====================================
    // PROFILE IMAGE
    // ====================================

    profileImage: {
      type: String,
      default: "",
      trim: true,
    },

    // ====================================
    // EMERGENCY CONTACT
    // ====================================

    emergencyContact: {
      name: {
        type: String,
        trim: true,
        default: "",
        maxlength: 100,
      },

      relationship: {
        type: String,
        trim: true,
        default: "",
        maxlength: 50,
      },

      phone: {
        type: String,
        trim: true,
        default: "",

        match: [
          /^$|^[6-9]\d{9}$/,
          "Invalid emergency contact number",
        ],
      },
    },

    // ====================================
    // CREATED BY
    // ====================================

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Creator information is required"],
    },

    // ====================================
    // UPDATED BY
    // ====================================

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // ====================================
    // SOFT DELETE
    // ====================================

    isDeleted: {
      type: Boolean,
      default: false,
    },

    deletedAt: {
      type: Date,
      default: null,
    },

    deletedBy: {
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
// DATABASE INDEXES
// ========================================

// Filter employees by department and status

employeeSchema.index({
  isDeleted: 1,
  department: 1,
  status: 1,
});

// Sort employees by joining date

employeeSchema.index({
  isDeleted: 1,
  joiningDate: -1,
});

// One employee profile per linked user

employeeSchema.index(
  {
    user: 1,
  },
  {
    unique: true,

    partialFilterExpression: {
      user: {
        $type: "objectId",
      },
    },
  }
);

// ========================================
// REMOVE INTERNAL FIELDS FROM JSON
// ========================================

employeeSchema.set("toJSON", {
  transform: function (doc, ret) {
    delete ret.__v;

    return ret;
  },
});

// ========================================
// CREATE EMPLOYEE MODEL
// ========================================

const Employee = mongoose.model(
  "Employee",
  employeeSchema
);

module.exports = Employee;