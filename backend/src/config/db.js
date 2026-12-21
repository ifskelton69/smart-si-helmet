const mongoose = require('mongoose');
const config = require('./env');
const logger = require('../utils/logger');

// const dns = require('node:dns');
// dns.setServers(['8.8.8.8', '8.8.4.4']); for local testing, but not needed in production since the server should have proper DNS resolution.

let storageMode = 'memory-demo';
let connectionError = null;

async function connectDatabase() {
  if (!config.mongoUri) {
    if (config.demoMode) {
      storageMode = 'memory-demo';
      logger.warn(
        'MONGODB_URI is empty. Starting in Demo In-Memory Store mode (DEMO_MODE=true). Add your MongoDB Atlas URI in backend/.env for persistent storage.'
      );
      return { mode: storageMode, connected: false };
    }
    throw new Error('MONGODB_URI is required when DEMO_MODE=false');
  }

  try {
    await mongoose.connect(config.mongoUri, {
      serverSelectionTimeoutMS: 8000,
    });
    storageMode = 'mongodb';
    connectionError = null;
    logger.info(`Connected to MongoDB (${mongoose.connection.name})`);
    return { mode: storageMode, connected: true };
  } catch (err) {
    connectionError = err.message;
    if (config.demoMode) {
      storageMode = 'memory-demo';
      logger.warn(
        `MongoDB connection failed (${err.message}). Falling back to Demo In-Memory Store because DEMO_MODE=true.`
      );
      return { mode: storageMode, connected: false, error: err.message };
    }
    throw err;
  }
}

function getDatabaseStatus() {
  return {
    mode: storageMode,
    connected: storageMode === 'mongodb' && mongoose.connection.readyState === 1,
    databaseName: storageMode === 'mongodb' ? mongoose.connection.name : 'in-memory-demo',
    error: connectionError,
  };
}

function isMongoActive() {
  return storageMode === 'mongodb';
}

module.exports = {
  connectDatabase,
  getDatabaseStatus,
  isMongoActive,
};
