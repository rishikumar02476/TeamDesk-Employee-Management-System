const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema(

  {

    user: {

      type: mongoose.Schema.Types.ObjectId,

      ref: "User",

      required: true,

      index: true,

    },

    digest: {

      type: String,

      required: true,

      unique: true,

    },

    remember: {

      type: Boolean,

      required: true,

    },

    expiresAt: {

      type: Date,

      required: true,

      expires: 0,

    },

  },

  {

    timestamps: true,

  }

);

const Session = mongoose.model(
  "Session",
  sessionSchema
);

module.exports = Session;