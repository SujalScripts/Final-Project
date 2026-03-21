/**
 * Patient Model
 * Stores all medical information for a registered patient.
 * The publicId (UUID v4) is what's encoded in the QR code — not the MongoDB _id.
 *
 * Public fields: shown on the emergency scan page (no auth required)
 * Private fields: shown only in the authenticated dashboard
 */

const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

// ─── Sub-schema: Emergency Contact ───────────────────────────────────────────
const emergencyContactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    relationship: { type: String, trim: true },       // e.g., "Spouse", "Parent"
    phone: { type: String, required: true, trim: true },
  },
  { _id: false }
);

// ─── Main Patient Schema ──────────────────────────────────────────────────────
const patientSchema = new mongoose.Schema(
  {
    // ── UUID for QR code ─────────────────────────────────────────────────────
    // Hard-to-guess UUID v4 — this is what gets embedded in the QR code URL.
    // We use this instead of MongoDB _id to avoid exposing internal IDs.
    publicId: {
      type: String,
      default: uuidv4,
      unique: true,
      index: true,
    },

    // ── Personal Info (public) ────────────────────────────────────────────────
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
      maxlength: 50,
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
      maxlength: 50,
    },
    age: {
      type: Number,
      required: [true, 'Age is required'],
      min: 0,
      max: 150,
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other', 'prefer_not_to_say'],
    },

    // ── Critical Medical Info (public — shown on emergency page) ──────────────
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'],
      required: [true, 'Blood group is required'],
    },

    // Allergies: food, drug, environmental, etc.
    allergies: {
      type: [String],
      default: [],
    },

    // Existing medical conditions
    conditions: {
      type: [String],
      default: [],
      // Examples: "Type 2 Diabetes", "Hypertension", "Asthma"
    },

    // Current medications
    medications: {
      type: [String],
      default: [],
      // Examples: "Metformin 500mg", "Lisinopril 10mg"
    },

    // Emergency contacts (up to 3)
    emergencyContacts: {
      type: [emergencyContactSchema],
      validate: [arr => arr.length <= 3, 'Maximum 3 emergency contacts allowed'],
      default: [],
    },

    // ── Private Notes (NOT shown on public emergency page) ────────────────────
    // Accessible only via authenticated dashboard
    privateNotes: {
      type: String,
      default: '',
      maxlength: 1000,
    },

    // ── QR Code metadata ──────────────────────────────────────────────────────
    qrCodeUrl: {
      type: String,   // Base64 data URL of the generated QR image
      default: null,
    },
    qrGeneratedAt: {
      type: Date,
      default: null,
    },

    // ── Linked user account ───────────────────────────────────────────────────
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// ─── Virtual: Full Name ───────────────────────────────────────────────────────
patientSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// ─── Method: Public data only (for emergency page) ────────────────────────────
patientSchema.methods.toPublicJSON = function () {
  return {
    firstName: this.firstName,
    lastName: this.lastName,
    age: this.age,
    gender: this.gender,
    bloodGroup: this.bloodGroup,
    allergies: this.allergies,
    conditions: this.conditions,
    medications: this.medications,
    emergencyContacts: this.emergencyContacts,
    // Deliberately excludes: privateNotes, userId, _id, qrCodeUrl
  };
};

module.exports = mongoose.model('Patient', patientSchema);
