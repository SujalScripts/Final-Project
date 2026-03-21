/**
 * QR Code Utility
 * Generates QR codes encoding the patient's public emergency URL.
 * The QR image is returned as a base64 data URL (PNG) — stored in DB,
 * never the actual medical data.
 */

const QRCode = require('qrcode');

/**
 * Generate a QR code image for a given patient UUID.
 * @param {string} patientPublicId - UUID v4 of the patient
 * @returns {Promise<string>} base64 data URL (PNG)
 */
const generateQRCode = async (patientPublicId) => {
  const appBaseUrl = process.env.APP_BASE_URL || 'http://localhost:5173';

  // The URL encoded in the QR — opens the public emergency page
  const scanUrl = `${appBaseUrl}/patient/${patientPublicId}`;

  const options = {
    errorCorrectionLevel: 'H', // High error correction — better for printed codes
    type: 'image/png',
    quality: 0.95,
    margin: 2,
    color: {
      dark: '#0A0A0A',   // Near-black for good contrast
      light: '#FFFFFF',
    },
    width: 400, // Pixel size of the QR image
  };

  // Returns a base64 data URL: "data:image/png;base64,..."
  const dataUrl = await QRCode.toDataURL(scanUrl, options);
  return { dataUrl, scanUrl };
};

/**
 * Generate a QR code as an SVG string (useful for printing/embedding)
 * @param {string} patientPublicId
 * @returns {Promise<string>} SVG string
 */
const generateQRCodeSVG = async (patientPublicId) => {
  const appBaseUrl = process.env.APP_BASE_URL || 'http://localhost:5173';
  const scanUrl = `${appBaseUrl}/patient/${patientPublicId}`;

  const svg = await QRCode.toString(scanUrl, {
    type: 'svg',
    errorCorrectionLevel: 'H',
    margin: 2,
  });

  return { svg, scanUrl };
};

module.exports = { generateQRCode, generateQRCodeSVG };
