const mongoose = require('mongoose');

const roommateSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    space: {
      type: String,
      enum: ['hostel', 'apartment', 'trip'],
      default: 'hostel',
    },
  },
  { timestamps: true }
);

roommateSchema.index({ space: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Roommate', roommateSchema);
