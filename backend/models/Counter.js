const mongoose = require("mongoose");

// ========================================
// COUNTER SCHEMA
// ========================================

const counterSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      required: true,
    },

    sequence: {
      type: Number,
      default: 0,
      min: 0,
    },
  },

  {
    timestamps: true,
  }
);

// ========================================
// CREATE COUNTER MODEL
// ========================================

const Counter = mongoose.model(
  "Counter",
  counterSchema
);

module.exports = Counter;