const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  key: { type: String, default: 'platform', unique: true },
  campusName: { type: String, default: 'ClubKit University Student Affairs' },
  maxBorrowDays: { type: Number, default: 7, min: 1, max: 90 },
  escalationEmail: { type: String, default: 'studentaffairs@clubkit.edu' },
  requireClubApproval: { type: Boolean, default: true },
  allowSameDayBooking: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Settings', settingsSchema);
