const crypto = require('crypto');
const config = require('../config/env');
const db = require('../services/dataAccess');
const { hashToken } = require('../utils/generators');

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ''));
  const bufB = Buffer.from(String(b || ''));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Authenticates physical ESP32 devices using either:
 *   1. x-device-token header matched against the helmet's hashed device token
 *   2. x-device-secret header matched against DEVICE_API_SECRET + serialNumber
 *
 * Customers cannot send raw device telemetry for another user's helmet.
 */
async function authenticateDevice(req, res, next) {
  try {
    const serialNumber = String(req.body.serialNumber || req.headers['x-device-serial'] || '')
      .trim()
      .toUpperCase();

    if (!serialNumber) {
      return res.status(400).json({ message: 'Device serialNumber is required.' });
    }

    const helmet = await db.findHelmetBySerial(serialNumber, { includeSecret: true });
    if (!helmet) {
      return res.status(404).json({ message: `Helmet device ${serialNumber} not registered.` });
    }

    const deviceToken = req.headers['x-device-token'];
    const deviceSecret = req.headers['x-device-secret'];

    let authenticated = false;

    if (deviceToken && helmet.deviceTokenHash) {
      authenticated = safeEqual(hashToken(deviceToken), helmet.deviceTokenHash);
    } else if (deviceSecret && config.deviceApiSecret) {
      authenticated = safeEqual(deviceSecret, config.deviceApiSecret);
    }

    if (!authenticated) {
      return res.status(401).json({
        message:
          'Device authentication failed. Provide a valid x-device-token or x-device-secret header.',
      });
    }

    // Remove sensitive hash before attaching
    const { deviceTokenHash, ...safeHelmet } = helmet;
    req.deviceHelmet = safeHelmet;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { authenticateDevice };
