const mongoose = require('mongoose');
const maintenanceSchema = new mongoose.Schema({
  equipment: { type: mongoose.Schema.Types.ObjectId, ref: 'Equipment', required: true },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  description: { type: String, required: true },
  status: { type: String, enum: ['reported', 'in_progress', 'resolved'], default: 'reported' },
  resolvedAt: { type: Date }
}, { timestamps: true });
module.exports = mongoose.model('Maintenance', maintenanceSchema);
