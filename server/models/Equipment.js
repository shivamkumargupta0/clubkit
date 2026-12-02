const mongoose = require('mongoose');
const equipmentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String },
  category: { type: String, enum: ['audio', 'photography', 'lighting', 'stage_decoration', 'projectors', 'sports', 'furniture', 'miscellaneous'], required: true },
  images: [{ type: String }],
  ownerClub: { type: mongoose.Schema.Types.ObjectId, ref: 'Club', required: true },
  quantity: { type: Number, required: true, min: 1 },
  availableQuantity: { type: Number, required: true },
  condition: { type: String, enum: ['excellent', 'good', 'fair', 'needs_repair'], default: 'good' },
  location: { type: String, required: true },
  availabilityStatus: { type: String, enum: ['available', 'unavailable', 'maintenance'], default: 'available' },
  borrowingInstructions: { type: String },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });
module.exports = mongoose.model('Equipment', equipmentSchema);
