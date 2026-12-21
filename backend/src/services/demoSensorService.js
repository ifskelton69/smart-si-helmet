const config = require('../config/env');
const db = require('./dataAccess');
const socketService = require('./socketService');
const logger = require('../utils/logger');

let simTimer = null;

// Base Pune demo coordinates for clearly-labeled DEMO telemetry simulation
const DEMO_LAT_BASE = 18.5204;
const DEMO_LNG_BASE = 73.8567;
let tickCounter = 0;

function generateDemoReading(helmet) {
  tickCounter += 1;
  const wave = Math.sin(tickCounter * 0.4);
  const pulse = Math.round(76 + wave * 4 + (Math.random() * 2 - 1));
  const spo2 = Math.min(100, Math.max(96, Math.round(98 + Math.random() * 1.4 - 0.5)));
  const alcoholReading = Math.round(118 + Math.random() * 26); // MQ-3 ADC 0-4095 (safe < 400)
  const threshold = helmet.settings?.alcoholThreshold || 400;
  const alcoholStatus = alcoholReading >= threshold ? 'warning' : 'safe';

  const ax = Number((Math.sin(tickCounter * 0.3) * 0.18).toFixed(2));
  const ay = Number((Math.cos(tickCounter * 0.25) * 0.14).toFixed(2));
  const az = Number((9.81 + (Math.random() * 0.22 - 0.11)).toFixed(2));
  const magnitudeG = Number((Math.sqrt(ax * ax + ay * ay + az * az) / 9.81).toFixed(2));

  const gx = Number(((Math.random() - 0.5) * 2.4).toFixed(2));
  const gy = Number(((Math.random() - 0.5) * 1.8).toFixed(2));
  const gz = Number(((Math.random() - 0.5) * 1.5).toFixed(2));

  // Gentle circular movement around demo coordinates
  const lat = Number((DEMO_LAT_BASE + Math.sin(tickCounter * 0.08) * 0.0028).toFixed(6));
  const lng = Number((DEMO_LNG_BASE + Math.cos(tickCounter * 0.08) * 0.0032).toFixed(6));

  // Slowly oscillate demo battery around 87% so it matches prompt example closely
  const batteryLevel = Math.max(82, Math.min(90, 87 - Math.floor((tickCounter % 30) / 10)));
  const batteryVoltage = Number((3.7 + (batteryLevel / 100) * 0.48).toFixed(2));

  return {
    helmetId: helmet._id,
    serialNumber: helmet.serialNumber,
    pulse,
    spo2,
    alcoholReading,
    alcoholStatus,
    helmetWorn: true,
    fsrPressure: Math.round(760 + Math.random() * 90),
    acceleration: { x: ax, y: ay, z: az, magnitudeG },
    gyroscope: { x: gx, y: gy, z: gz },
    motionStatus: 'normal',
    latitude: lat,
    longitude: lng,
    gpsFix: true,
    batteryLevel,
    batteryVoltage,
    isCharging: false,
    espNowLinked: true,
    source: 'demo',
    isDemoData: true,
    timestamp: new Date().toISOString(),
  };
}

function startDemoSensorStream() {
  if (!config.demoMode || simTimer) return;
  logger.info('Starting clearly-labeled DEMO sensor simulation stream (every 5s).');

  simTimer = setInterval(async () => {
    try {
      const helmets = await db.listHelmets();
      for (const helmet of helmets) {
        if (!helmet.isDemoDevice || helmet.activationStatus !== 'activated') continue;
        if (helmet.settings?.dataMode !== 'demo') continue;

        const reading = await db.createSensorReading(generateDemoReading(helmet));
        const updatedHelmet = await db.updateHelmet(helmet._id, {
          deviceStatus: 'online',
          batteryLevel: reading.batteryLevel,
          batteryVoltage: reading.batteryVoltage,
          lastHeartbeat: reading.timestamp,
          uptimeSeconds: (helmet.uptimeSeconds || 14200) + 5,
        });

        const ownerId =
          typeof helmet.ownerId === 'object' ? helmet.ownerId._id : helmet.ownerId;
        socketService.emitSensorUpdate(helmet._id, ownerId, reading);
        socketService.emitHelmetStatus({ ...updatedHelmet, ownerId });
      }
    } catch (err) {
      logger.error(`Demo sensor stream tick failed: ${err.message}`);
    }
  }, 5000);
}

function stopDemoSensorStream() {
  if (simTimer) {
    clearInterval(simTimer);
    simTimer = null;
  }
}

module.exports = {
  generateDemoReading,
  startDemoSensorStream,
  stopDemoSensorStream,
};
