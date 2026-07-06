const mongoose = require('mongoose');

const planSchema = new mongoose.Schema({
  dailyPlan: {
    type: [String],
    required: true
  },
  days: {
    type: Number,
    required: true,
    min: 1,
    max: 30
  },
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
planSchema.pre('save', function(next) {
  if (this.dailyPlan.length !== this.days) {
    throw new Error(`Plan must contain exactly ${this.days} days`);
  }

  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Plan', planSchema);
