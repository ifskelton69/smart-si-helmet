const config = require('../config/env');
const db = require('../services/dataAccess');
const socketService = require('../services/socketService');
const notificationService = require('../services/notificationService');
const { generateEventId } = require('../utils/generators');

/**
 * POST /api/device/heartbeat
 * Periodic health ping from ESP32 firmware.
 */
exports.receiveHeartbeat = async (req, res, next) => {
  try {
    const helmet = req.deviceHelmet;
    const {
      batteryLevel,
      batteryVoltage,
      isCharging,
      firmwareVersion,
      uptimeSeconds,
      moduleHealth,
    } = req.body;

    const nextBattery =
      typeof batteryLevel === 'number'
        ? Math.min(Math.max(batteryLevel, 0), 100)
        : helmet.batteryLevel;

    const updates = {
      lastHeartbeat: new Date().toISOString(),
      batteryLevel: nextBattery,
      deviceStatus: nextBattery <= 20 ? 'warning' : 'online',
    };

    if (typeof batteryVoltage === 'number') updates.batteryVoltage = batteryVoltage;
    if (typeof isCharging === 'boolean') updates.isCharging = isCharging;
    if (firmwareVersion) updates.firmwareVersion = String(firmwareVersion).slice(0, 40);
    if (typeof uptimeSeconds === 'number') updates.uptimeSeconds = Math.max(0, uptimeSeconds);
    if (moduleHealth && typeof moduleHealth === 'object') {
      const valid = ['healthy', 'warning', 'offline'];
      const sanitized = { ...helmet.moduleHealth };
      Object.keys(sanitized).forEach((k) => {
        if (valid.includes(moduleHealth[k])) sanitized[k] = moduleHealth[k];
      });
      updates.moduleHealth = sanitized;
    }

    const updated = await db.updateHelmet(helmet._id, updates);
    socketService.emitHelmetStatus(updated);

    res.json({
      message: 'Heartbeat recorded.',
      serialNumber: updated.serialNumber,
      deviceStatus: updated.deviceStatus,
      serverTime: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/device/sensor-data
 * Receives authentic ESP32 sensor telemetry (stored strictly with source='esp32', isDemoData=false).
 */
exports.receiveSensorData = async (req, res, next) => {
  try {
    const helmet = req.deviceHelmet;
    const {
      pulse = 0,
      spo2 = 0,
      alcoholReading = 0,
      helmetWorn = false,
      fsrPressure = 0,
      acceleration = {},
      gyroscope = {},
      latitude = null,
      longitude = null,
      gpsFix = false,
      batteryLevel,
      batteryVoltage,
      isCharging,
      espNowLinked = true,
      timestamp,
    } = req.body;

    const threshold = helmet.settings?.alcoholThreshold || 400;
    const alcoholStatus = Number(alcoholReading) >= threshold ? 'warning' : 'safe';

    const ax = Number(acceleration.x || 0);
    const ay = Number(acceleration.y || 0);
    const az = Number(acceleration.z ?? 9.81);
    const magnitudeG =
      typeof acceleration.magnitudeG === 'number'
        ? acceleration.magnitudeG
        : Number((Math.sqrt(ax * ax + ay * ay + az * az) / 9.81).toFixed(2));

    const impactThreshold = helmet.settings?.impactThresholdG || 3.5;
    const motionStatus = magnitudeG >= impactThreshold ? 'abnormal' : 'normal';

    const reading = await db.createSensorReading({
      helmetId: helmet._id,
      serialNumber: helmet.serialNumber,
      pulse: Number(pulse),
      spo2: Number(spo2),
      alcoholReading: Number(alcoholReading),
      alcoholStatus,
      helmetWorn: Boolean(helmetWorn),
      fsrPressure: Number(fsrPressure),
      acceleration: { x: ax, y: ay, z: az, magnitudeG },
      gyroscope: {
        x: Number(gyroscope.x || 0),
        y: Number(gyroscope.y || 0),
        z: Number(gyroscope.z || 0),
      },
      motionStatus,
      latitude: latitude === null || latitude === undefined ? null : Number(latitude),
      longitude: longitude === null || longitude === undefined ? null : Number(longitude),
      gpsFix: Boolean(gpsFix),
      batteryLevel:
        typeof batteryLevel === 'number' ? Math.min(Math.max(batteryLevel, 0), 100) : helmet.batteryLevel,
      batteryVoltage: typeof batteryVoltage === 'number' ? batteryVoltage : helmet.batteryVoltage,
      isCharging: typeof isCharging === 'boolean' ? isCharging : helmet.isCharging,
      espNowLinked: Boolean(espNowLinked),
      source: 'esp32',
      isDemoData: false,
      timestamp: timestamp ? new Date(timestamp).toISOString() : new Date().toISOString(),
    });

    const updatedHelmet = await db.updateHelmet(helmet._id, {
      deviceStatus: reading.batteryLevel <= 20 ? 'warning' : 'online',
      batteryLevel: reading.batteryLevel,
      batteryVoltage: reading.batteryVoltage,
      isCharging: reading.isCharging,
      lastHeartbeat: reading.timestamp,
    });

    socketService.emitSensorUpdate(helmet._id, helmet.ownerId, reading);
    socketService.emitHelmetStatus(updatedHelmet);

    res.status(201).json({
      message: 'Sensor telemetry recorded.',
      reading,
      thingspeakConfigured: Boolean(config.thingspeak.apiKey && config.thingspeak.channelId),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/device/accident
 * Triggered by ESP32 when MPU6050 detects a possible crash condition.
 */
exports.receiveAccidentEvent = async (req, res, next) => {
  try {
    const helmet = req.deviceHelmet;
    const owner = await db.findUserById(helmet.ownerId);
    if (!owner) {
      return res.status(404).json({ message: 'Helmet owner account not found.' });
    }

    const {
      latitude = null,
      longitude = null,
      impactForceG = 4.6,
      gyroTiltDeg = 65,
      pulseAtEvent = null,
      severity = 'critical',
      notes = 'Impact signature detected by MPU6050 sensor unit.',
    } = req.body;

    const seq = await db.nextSequence('accident');
    const eventId = generateEventId(seq);

    const countdownSec = helmet.settings?.cancellationCountdownSec || 20;
    const event = await db.createAccidentEvent({
      eventId,
      helmetId: helmet._id,
      serialNumber: helmet.serialNumber,
      ownerId: owner._id,
      riderName: owner.name,
      latitude: latitude === null ? null : Number(latitude),
      longitude: longitude === null ? null : Number(longitude),
      impactForceG: Number(impactForceG),
      gyroTiltDeg: Number(gyroTiltDeg),
      pulseAtEvent: pulseAtEvent === null ? null : Number(pulseAtEvent),
      severity: ['low', 'moderate', 'critical'].includes(severity) ? severity : 'critical',
      eventTime: new Date().toISOString(),
      eventStatus: 'active',
      countdownExpiresAt: new Date(Date.now() + countdownSec * 1000).toISOString(),
      notificationStatus: 'pending',
      acknowledgementStatus: 'unacknowledged',
      notes,
      source: 'esp32',
      isDemoData: false,
    });

    const contacts = await db.listContactsByUser(owner._id);
    const notifResult = await notificationService.triggerEmergencyNotifications({
      accidentEvent: event,
      contacts,
      helmet,
    });

    const updatedEvent = await db.updateAccident(event._id, {
      notificationStatus: notifResult.status,
    });

    socketService.emitAccidentEvent(updatedEvent, 'accident:detected');

    res.status(201).json({
      message: 'Accident event logged and emergency contact workflow triggered.',
      accident: updatedEvent,
      notificationLogs: notifResult.logs,
    });
  } catch (err) {
    next(err);
  }
};
