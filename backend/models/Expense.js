const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },
    paidBy: {
      type: String,
      required: true,
      trim: true,
    },
    splitAmong: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one roommate must be included in splitAmong.',
      },
    },
    category: {
      type: String,
      enum: ['Rent', 'Groceries', 'Utilities', 'Internet', 'Household', 'Other', 'Settlement'],
      default: 'Other',
    },
    space: {
      type: String,
      enum: ['hostel', 'apartment', 'trip'],
      default: 'hostel',
    },
    isSettlement: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Expense', expenseSchema);
