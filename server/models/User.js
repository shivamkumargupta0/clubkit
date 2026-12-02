const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['student', 'club_manager', 'super_admin'], default: 'student' },
  college: { type: String, required: true },
  clubName: { type: String },
  clubId: { type: mongoose.Schema.Types.ObjectId, ref: 'Club' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });
userSchema.pre('save', async function(next) { if (!this.isModified('password')) return next(); this.password = await bcrypt.hash(this.password, 10); next(); });
userSchema.methods.comparePassword = async function(candidatePassword) { return bcrypt.compare(candidatePassword, this.password); };
module.exports = mongoose.model('User', userSchema);
