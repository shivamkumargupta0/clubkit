const mongoose = require('mongoose');
const clubSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  description: { type: String },
  college: { type: String, required: true },
  category: { type: String, enum: ['cultural', 'technical', 'sports', 'literary', 'social', 'other'], default: 'other' },
  manager: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  logo: { type: String },
  contactEmail: { type: String },
  isApproved: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });
module.exports = mongoose.model('Club', clubSchema);
