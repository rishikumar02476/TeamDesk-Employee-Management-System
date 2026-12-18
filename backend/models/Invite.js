const mongoose = require("mongoose");

// ========================================
// EMPLOYEE INVITATION SCHEMA
// ========================================

const inviteSchema = new mongoose.Schema({

  // Employee reference

  _id: {

    type: mongoose.Schema.Types.ObjectId,

    ref: "Employee",

  },

  // Registered email

  email: {

    type: String,

    required: true,

  },

  // Hashed OTP

  digest: {

    type: String,

    required: true,

  },

  // OTP verification attempts

  attempts: {

    type: Number,

    required: true,

  },

  // Resend cooldown

  resendAt: {

    type: Date,

    required: true,

  },

  // OTP expiration

  expiresAt: {

    type: Date,

    required: true,

    expires: 0,

  },

});

// ========================================
// CREATE MODEL
// ========================================

const Invite = mongoose.model(

  "Invite",

  inviteSchema

);

module.exports = Invite;