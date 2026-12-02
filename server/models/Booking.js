const mongoose = require('mongoose');
const bookingSchema = new mongoose.Schema({
  requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  equipment: { type: mongoose.Schema.Types.ObjectId, ref: 'Equipment', required: true },
  ownerClub: { type: mongoose.Schema.Types.ObjectId, ref: 'Club', required: true },
  quantity: { type: Number, required: true, min: 1 },
  startDate: { type: Date, required: true },
  returnDate: { type: Date, required: true },
  eventName: { type: String, required: true },
  purpose: { type: String, required: true },
  notes: { type: String },
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'checked_out', 'returned', 'cancelled', 'overdue', 'issue_reported'], default: 'pending' },
  rejectionReason: { type: String },
  checkoutDate: { type: Date },
  actualReturnDate: { type: Date },
  returnCondition: { type: String, enum: ['excellent', 'good', 'fair', 'damaged'] },
  damageNotes: { type: String }
}, { timestamps: true });
module.exports = mongoose.model('Booking', bookingSchema);
