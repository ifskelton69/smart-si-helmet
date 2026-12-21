const crypto = require('crypto');

const formatTime = () => new Date().toISOString();

const logger = {
  info: (msg, meta) => {
    console.log(`[${formatTime()}] [INFO] ${msg}`, meta ? JSON.stringify(meta) : '');
  },
  warn: (msg, meta) => {
    console.warn(`[${formatTime()}] [WARN] ${msg}`, meta ? JSON.stringify(meta) : '');
  },
  error: (msg, meta) => {
    console.error(`[${formatTime()}] [ERROR] ${msg}`, meta ? JSON.stringify(meta) : '');
  },
  id: () => crypto.randomBytes(8).toString('hex'),
};

module.exports = logger;
