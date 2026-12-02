const mongoose = require('mongoose');
const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['booking_approved', 'booking_rejected', 'return_reminder', 'overdue', 'issue_reported', 'general'], default: 'general' },
  isRead: { type: Boolean, default: false },
  relatedBooking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' }
}, { timestamps: true });
module.exports = mongoose.model('Notification', notificationSchema);
