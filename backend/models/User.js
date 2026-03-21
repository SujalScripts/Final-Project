/**
 * User Model
 * Stores login credentials only — medical data lives in Patient model.
 * Linked 1:1 to a Patient document via patientId.
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },

    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      // Never return password in API responses
      select: false,
    },

    // Reference to the patient's medical profile
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
    },

    // Optionally: role for future admin features
    role: {
      type: String,
      enum: ['patient', 'admin'],
      default: 'patient',
    },
  },
  {
    timestamps: true,
  }
);

// ─── Hash password before saving ─────────────────────────────────────────────
userSchema.pre('save', async function (next) {
  // Only hash if password was modified
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ─── Instance method: compare passwords ──────────────────────────────────────
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
