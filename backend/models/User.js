const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(

  {

    // ====================================
    // USER NAME
    // ====================================

    name: {

      type: String,

      required: [
        true,
        "Name is required",
      ],

      trim: true,

      minlength: 2,

      maxlength: 100,

    },

    // ====================================
    // EMAIL ADDRESS
    // ====================================

    email: {

      type: String,

      required: [
        true,
        "Email is required",
      ],

      unique: true,

      lowercase: true,

      trim: true,

      match: [

        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,

        "Please enter a valid email address",

      ],

    },

    // ====================================
    // HASHED PASSWORD
    // ====================================

    passwordHash: {

      type: String,

      required: true,

      select: false,

    },

    // ====================================
    // USER ROLE
    // ====================================

    role: {

      type: String,

      enum: [

        "admin",

        "hr",

        "employee",

      ],

      default: "employee",

    },

    // ====================================
    // ACCOUNT STATUS
    // ====================================

    isActive: {

      type: Boolean,

      default: true,

    },

    // ====================================
    // PROFILE IMAGE
    // ====================================

    profileImage: {

      type: String,

      default: "",

    },

    // ====================================
    // LAST LOGIN
    // ====================================

    lastLogin: {

      type: Date,

      default: null,

    },

    // ====================================
    // PASSWORD CHANGE TIME
    // ====================================

    passwordChangedAt: {

      type: Date,

    },

    // ====================================
    // PASSWORD RESET OTP HASH
    // ====================================

    resetHash: {

      type: String,

      select: false,

    },

    // ====================================
    // OTP EXPIRATION
    // ====================================

    resetExpires: {

      type: Date,

      select: false,

    },

    // ====================================
    // OTP RESEND TIME
    // ====================================

    resetNext: {

      type: Date,

      select: false,

    },

    // ====================================
    // OTP VERIFICATION ATTEMPTS
    // ====================================

    resetAttempts: {

      type: Number,

      select: false,

    },

  },

  {

    timestamps: true,

  }

);

// ========================================
// REMOVE SENSITIVE INFORMATION
// ========================================

userSchema.set("toJSON", {

  transform: function (doc, result) {

    delete result.__v;

    delete result.passwordHash;

    delete result.resetHash;

    delete result.resetExpires;

    delete result.resetNext;

    delete result.resetAttempts;

    return result;

  },

});

// ========================================
// CREATE MODEL
// ========================================

const User = mongoose.model(

  "User",

  userSchema

);

module.exports = User;