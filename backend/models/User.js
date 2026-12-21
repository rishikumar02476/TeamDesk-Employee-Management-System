const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(

  {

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

    passwordHash: {

      type: String,

      required: true,

      select: false,

    },

    role: {

      type: String,

      enum: [

        "admin",

        "hr",

        "employee",

      ],

      default: "employee",

    },

    isActive: {

      type: Boolean,

      default: true,

    },

    profileImage: {

      type: String,

      default: "",

    },

    lastLogin: {

      type: Date,

      default: null,

    },

    passwordChangedAt: {

      type: Date,

    },

    resetHash: {

      type: String,

      select: false,

    },

    resetExpires: {

      type: Date,

      select: false,

    },

    resetNext: {

      type: Date,

      select: false,

    },

    resetAttempts: {

      type: Number,

      select: false,

    },

  },

  {

    timestamps: true,

  }

);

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

const User = mongoose.model(

  "User",

  userSchema

);

module.exports = User;