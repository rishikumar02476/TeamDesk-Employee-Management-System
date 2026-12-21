const mongoose = require("mongoose");

const inviteSchema = new mongoose.Schema({

  _id: {

    type: mongoose.Schema.Types.ObjectId,

    ref: "Employee",

  },

  email: {

    type: String,

    required: true,

  },

  digest: {

    type: String,

    required: true,

  },

  attempts: {

    type: Number,

    required: true,

  },

  resendAt: {

    type: Date,

    required: true,

  },

  expiresAt: {

    type: Date,

    required: true,

    expires: 0,

  },

});

const Invite = mongoose.model(

  "Invite",

  inviteSchema

);

module.exports = Invite;