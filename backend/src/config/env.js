const crypto = require('crypto');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const demoMode = String(process.env.DEMO_MODE ?? 'true').toLowerCase() !== 'false';

let jwtSecret = (process.env.JWT_SECRET || '').trim();
let jwtSecretGenerated = false;
if (!jwtSecret) {
  jwtSecret = crypto.randomBytes(48).toString('hex');
  jwtSecretGenerated = true;
}

let deviceApiSecret = (process.env.DEVICE_API_SECRET || '').trim();
let deviceApiSecretGenerated = false;
if (!deviceApiSecret) {
  deviceApiSecret = crypto.randomBytes(32).toString('hex');
  deviceApiSecretGenerated = true;
}

const config = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: (process.env.MONGODB_URI || '').trim(),
  jwtSecret,
  jwtSecretGenerated,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  twilio: {
    accountSid: (process.env.TWILIO_ACCOUNT_SID || '').trim(),
    authToken: (process.env.TWILIO_AUTH_TOKEN || '').trim(),
    phoneNumber: (process.env.TWILIO_PHONE_NUMBER || '').trim(),
  },
  frontendUrl: (process.env.FRONTEND_URL || 'http://localhost:5173').trim(),
  deviceApiSecret,
  deviceApiSecretGenerated,
  thingspeak: {
    apiKey: (process.env.THINGSPEAK_API_KEY || '').trim(),
    channelId: (process.env.THINGSPEAK_CHANNEL_ID || '').trim(),
  },
  mapsApiKey: (process.env.MAPS_API_KEY || '').trim(),
  demoMode,
  heartbeatOfflineSeconds: Number(process.env.HEARTBEAT_OFFLINE_SECONDS) || 90,
  allowEmergencyServicesDispatch:
    String(process.env.ALLOW_EMERGENCY_SERVICES_DISPATCH || 'false').toLowerCase() === 'true',
};

config.twilioConfigured = Boolean(
  config.twilio.accountSid && config.twilio.authToken && config.twilio.phoneNumber
);

module.exports = config;
