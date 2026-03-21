/**
 * QR Code Routes
 *
 * PROTECTED (JWT required):
 *   POST /api/qr/generate     — Generate (or regenerate) QR for the logged-in patient
 *   GET  /api/qr/download     — Get the current QR code data URL
 */

const express = require('express');
const router = express.Router();
const Patient = require('../models/Patient');
const { protect } = require('../middleware/auth');
const { generateQRCode } = require('../utils/qrGenerator');
const { v4: uuidv4 } = require('uuid');

// ─── POST /api/qr/generate ────────────────────────────────────────────────────
// Regenerates QR code. Issuing a new UUID effectively invalidates the old QR.
// Use this when a patient wants to cycle their QR (lost printed card, etc.)
router.post('/generate', protect, async (req, res) => {
  try {
    if (!req.user.patientId) {
      return res.status(404).json({ error: 'No patient profile found' });
    }

    const patient = await Patient.findById(req.user.patientId);
    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    // Issue a new UUID — old QR code URLs will return 404 after this
    const newPublicId = uuidv4();
    patient.publicId = newPublicId;

    // Generate new QR image
    const { dataUrl, scanUrl } = await generateQRCode(newPublicId);
    patient.qrCodeUrl = dataUrl;
    patient.qrGeneratedAt = new Date();
    await patient.save();

    res.json({
      message: 'QR code regenerated successfully',
      qrCodeUrl: dataUrl,
      scanUrl,
      generatedAt: patient.qrGeneratedAt,
    });
  } catch (err) {
    console.error('QR generate error:', err);
    res.status(500).json({ error: 'Server error generating QR code' });
  }
});

// ─── GET /api/qr/download ─────────────────────────────────────────────────────
// Returns the current QR code data for display/download in the dashboard.
router.get('/download', protect, async (req, res) => {
  try {
    if (!req.user.patientId) {
      return res.status(404).json({ error: 'No patient profile found' });
    }

    const patient = await Patient.findById(req.user.patientId).select(
      'publicId qrCodeUrl qrGeneratedAt firstName lastName'
    );

    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    if (!patient.qrCodeUrl) {
      return res.status(404).json({ error: 'QR code not yet generated' });
    }

    const appBaseUrl = process.env.APP_BASE_URL || 'http://localhost:5173';

    res.json({
      qrCodeUrl: patient.qrCodeUrl,
      scanUrl: `${appBaseUrl}/patient/${patient.publicId}`,
      generatedAt: patient.qrGeneratedAt,
      patientName: `${patient.firstName} ${patient.lastName}`,
    });
  } catch (err) {
    console.error('QR download error:', err);
    res.status(500).json({ error: 'Server error fetching QR code' });
  }
});

module.exports = router;
