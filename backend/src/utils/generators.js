const crypto = require('crypto');

function generateOrderId(sequence) {
  const year = new Date().getFullYear();
  const suffix = sequence
    ? String(sequence).padStart(5, '0')
    : crypto.randomBytes(3).toString('hex').toUpperCase();
  return `ORD-${year}-${suffix}`;
}

function generateHelmetSerial(sequence) {
  const year = new Date().getFullYear();
  if (typeof sequence === 'number' && sequence > 0) {
    return `SIH-${year}-${String(sequence).padStart(6, '0')}`;
  }
  const num = crypto.randomInt(100000, 999999);
  return `SIH-${year}-${num}`;
}

function generateEventId(sequence) {
  const year = new Date().getFullYear();
  const num = sequence
    ? String(sequence).padStart(5, '0')
    : crypto.randomInt(10000, 99999);
  return `ACC-${year}-${num}`;
}

function generateDeviceToken() {
  return `dev_${crypto.randomBytes(24).toString('hex')}`;
}

function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

function createId() {
  return crypto.randomBytes(12).toString('hex');
}

module.exports = {
  generateOrderId,
  generateHelmetSerial,
  generateEventId,
  generateDeviceToken,
  hashToken,
  createId,
};
