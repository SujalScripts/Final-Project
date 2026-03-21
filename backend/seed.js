/**
 * Seed Script — Creates example users and patient profiles for testing.
 * Run: node seed.js
 *
 * Creates:
 *   User:    demo@medqr.com  /  password: Demo@1234
 *   Patient: Arjun Sharma, 34, O+
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const { v4: uuidv4 } = require('uuid');

dotenv.config();

const connectDB = require('./config/db');
const User = require('./models/User');
const Patient = require('./models/Patient');
const { generateQRCode } = require('./utils/qrGenerator');

const seed = async () => {
  await connectDB();

  // Clean up existing demo data
  await User.deleteOne({ email: 'demo@medqr.com' });

  console.log('Creating demo user…');
  const user = await User.create({
    email: 'demo@medqr.com',
    password: 'Demo@1234',  // hashed by pre-save hook
  });

  console.log('Creating patient profile…');
  const patient = await Patient.create({
    publicId: uuidv4(),
    firstName: 'Arjun',
    lastName: 'Sharma',
    age: 34,
    gender: 'male',
    bloodGroup: 'O+',
    allergies: ['Penicillin', 'Peanuts'],
    conditions: ['Type 2 Diabetes', 'Mild Hypertension'],
    medications: ['Metformin 500mg (twice daily)', 'Lisinopril 10mg (once daily)'],
    emergencyContacts: [
      { name: 'Priya Sharma', relationship: 'Spouse', phone: '+91 98765 43210' },
      { name: 'Rajesh Sharma', relationship: 'Brother', phone: '+91 91234 56789' },
    ],
    privateNotes: 'GP: Dr. Mehta, Apollo Clinic — +91 94567 89012. Last hospitalization: March 2023.',
    userId: user._id,
  });

  const { dataUrl } = await generateQRCode(patient.publicId);
  patient.qrCodeUrl = dataUrl;
  patient.qrGeneratedAt = new Date();
  await patient.save();

  await User.findByIdAndUpdate(user._id, { patientId: patient._id });

  console.log('\n✅ Seed complete!');
  console.log('──────────────────────────────────────────');
  console.log('Login:       demo@medqr.com');
  console.log('Password:    Demo@1234');
  console.log(`Patient UUID: ${patient.publicId}`);
  console.log(`Scan URL:    http://localhost:5173/patient/${patient.publicId}`);
  console.log('──────────────────────────────────────────\n');

  await mongoose.disconnect();
};

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
