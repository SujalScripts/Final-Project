/**
 * JWT Token Utilities
 */

const jwt = require('jsonwebtoken');

/**
 * Sign a JWT for a given user ID.
 * @param {string} userId - MongoDB ObjectId string
 * @returns {string} signed JWT token
 */
const signToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }  // Token valid for 7 days
  );
};

module.exports = { signToken };
