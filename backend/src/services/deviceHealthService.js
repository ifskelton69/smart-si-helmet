const config = require('../config/env');
const db = require('./dataAccess');
const socketService = require('./socketService');
const logger = require('../utils/logger');

let healthTimer = null;

function evaluateDeviceStatus(helmet) {
  if (!helmet.lastHeartbeat) return 'offline';
  const elapsedSec = (Date.now() - new Date(helmet.lastHeartbeat).getTime()) / 1000;
  if (elapsedSec > config.heartbeatOfflineSeconds) {
    return 'offline';
  }
  if (helmet.batteryLevel <= 20) {
    return 'warning';
  }
  return 'online';
}

function startDeviceHealthMonitor() {
  if (healthTimer) return;
  healthTimer = setInterval(async () => {
    try {
      const helmets = await db.listHelmets();
      for (const helmet of helmets) {
        // Keep active demo device heartbeat handled by demoSensorService
        if (helmet.isDemoDevice && helmet.settings?.dataMode === 'demo' && config.demoMode) {
          continue;
        }
        const computed = evaluateDeviceStatus(helmet);
        if (computed !== helmet.deviceStatus) {
          const updated = await db.updateHelmet(helmet._id, {
            deviceStatus: computed,
            moduleHealth:
              computed === 'offline'
                ? {
                    esp32: 'offline',
                    fsr: 'offline',
                    mq3: 'offline',
                    mpu6050: 'offline',
                    max30102: 'offline',
                    gps: 'offline',
                    gsm: 'offline',
                    espNow: 'offline',
                  }
                : helmet.moduleHealth,
          });
          socketService.emitHelmetStatus(updated);
          logger.info(`Helmet ${helmet.serialNumber} transitioned to ${computed}`);
        }
      }
    } catch (err) {
      logger.error(`Health monitor error: ${err.message}`);
    }
  }, 30000);
}

function stopDeviceHealthMonitor() {
  if (healthTimer) {
    clearInterval(healthTimer);
    healthTimer = null;
  }
}

module.exports = {
  evaluateDeviceStatus,
  startDeviceHealthMonitor,
  stopDeviceHealthMonitor,
};
