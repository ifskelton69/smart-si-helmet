const QRCode = require('qrcode');
const config = require('../config/env');
const db = require('../services/dataAccess');
const socketService = require('../services/socketService');
const demoSensorService = require('../services/demoSensorService');

/**
 * POST /api/helmets/activate
 * Validates helmet serial number against purchase record and prevents multi-owner activation.
 */
exports.activateHelmet = async (req, res, next) => {
  try {
    const serialNumber = String(req.body.serialNumber || '').trim().toUpperCase();
    const email = String(req.body.email || '').trim().toLowerCase();
    const mobile = String(req.body.mobile || '').trim();

    const helmet = await db.findHelmetBySerial(serialNumber);
    if (!helmet) {
      return res.status(404).json({
        message: 'No purchase record found for that helmet serial number.',
      });
    }

    // Prevent activation by another customer
    if (helmet.ownerId !== req.user._id) {
      return res.status(403).json({
        message:
          'This helmet serial number is registered to a different customer account and cannot be activated here.',
      });
    }

    // Prevent duplicate activation
    if (helmet.activationStatus === 'activated') {
      return res.status(409).json({
        message: 'This helmet is already activated. Duplicate activation is not permitted.',
      });
    }

    // Validate against order contact email/mobile
    const order = await db.findOrderById(helmet.orderId);
    if (order && order.shippingAddress) {
      const orderEmail = String(order.shippingAddress.email || '').toLowerCase();
      const orderMobile = String(order.shippingAddress.mobile || '').replace(/\D/g, '');
      const inputMobile = mobile.replace(/\D/g, '');

      if (orderEmail && email !== orderEmail) {
        return res.status(400).json({
          message: 'Email does not match the registered purchase record for this helmet.',
        });
      }
      if (orderMobile && inputMobile && orderMobile.slice(-10) !== inputMobile.slice(-10)) {
        return res.status(400).json({
          message: 'Mobile number does not match the registered purchase record for this helmet.',
        });
      }
    }

    const updated = await db.updateHelmet(helmet._id, {
      activationStatus: 'activated',
      activatedAt: new Date().toISOString(),
      deviceStatus: config.demoMode ? 'online' : 'offline',
      lastHeartbeat: config.demoMode ? new Date().toISOString() : null,
      moduleHealth: config.demoMode
        ? {
            esp32: 'healthy',
            fsr: 'healthy',
            mq3: 'healthy',
            mpu6050: 'healthy',
            max30102: 'healthy',
            gps: 'healthy',
            gsm: 'healthy',
            espNow: 'healthy',
          }
        : helmet.moduleHealth,
    });

    // Seed initial clearly-labeled DEMO reading when activating in demo mode
    if (config.demoMode) {
      await db.createSensorReading(demoSensorService.generateDemoReading(updated));
    }

    socketService.emitHelmetStatus(updated);

    res.json({
      message: 'Helmet activated and linked to your account successfully.',
      helmet: updated,
    });
  } catch (err) {
    next(err);
  }
};

exports.getMyHelmets = async (req, res, next) => {
  try {
    const helmets = await db.findHelmetsByOwner(req.user._id);
    res.json({ helmets });
  } catch (err) {
    next(err);
  }
};

exports.getHelmetById = async (req, res, next) => {
  try {
    const helmet =
      (await db.findHelmetById(req.params.id)) ||
      (await db.findHelmetBySerial(req.params.id));

    if (!helmet) {
      return res.status(404).json({ message: 'Helmet not found.' });
    }
    if (helmet.ownerId !== req.user._id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied for this helmet.' });
    }
    res.json({ helmet });
  } catch (err) {
    next(err);
  }
};

exports.getHelmetQR = async (req, res, next) => {
  try {
    const helmet = await db.findHelmetById(req.params.id);
    if (!helmet) {
      return res.status(404).json({ message: 'Helmet not found.' });
    }
    if (helmet.ownerId !== req.user._id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied for this helmet QR code.' });
    }

    // QR contains ONLY the safe activation URL + serial number (NO private customer info!)
    const safeUrl =
      helmet.qrPayload ||
      `${config.frontendUrl}/activate?serial=${encodeURIComponent(helmet.serialNumber)}`;
    const qrDataUrl = await QRCode.toDataURL(safeUrl, {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: 300,
      color: { dark: '#0A0C10', light: '#FFFFFF' },
    });

    res.json({
      serialNumber: helmet.serialNumber,
      activationUrl: safeUrl,
      qrDataUrl,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateHelmetSettings = async (req, res, next) => {
  try {
    const helmet = await db.findHelmetById(req.params.id);
    if (!helmet) {
      return res.status(404).json({ message: 'Helmet not found.' });
    }
    if (helmet.ownerId !== req.user._id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied for this helmet.' });
    }

    const s = req.body.settings || req.body;
    const allowedSettings = { ...helmet.settings };

    if (typeof s.alcoholThreshold === 'number') {
      allowedSettings.alcoholThreshold = Math.min(Math.max(s.alcoholThreshold, 150), 2000);
    }
    if (typeof s.impactThresholdG === 'number') {
      allowedSettings.impactThresholdG = Math.min(Math.max(s.impactThresholdG, 2.0), 10.0);
    }
    if (typeof s.cancellationCountdownSec === 'number') {
      allowedSettings.cancellationCountdownSec = Math.min(
        Math.max(s.cancellationCountdownSec, 10),
        60
      );
    }
    if (typeof s.autoSmsEnabled === 'boolean') allowedSettings.autoSmsEnabled = s.autoSmsEnabled;
    if (typeof s.voiceCallEnabled === 'boolean')
      allowedSettings.voiceCallEnabled = s.voiceCallEnabled;
    if (typeof s.espNowIgnitionLock === 'boolean')
      allowedSettings.espNowIgnitionLock = s.espNowIgnitionLock;
    if (typeof s.thingspeakSyncEnabled === 'boolean')
      allowedSettings.thingspeakSyncEnabled = s.thingspeakSyncEnabled;
    if (s.dataMode === 'demo' || s.dataMode === 'live') allowedSettings.dataMode = s.dataMode;

    const updated = await db.updateHelmet(helmet._id, { settings: allowedSettings });
    socketService.emitHelmetStatus(updated);

    res.json({
      message: 'Helmet settings updated successfully.',
      helmet: updated,
    });
  } catch (err) {
    next(err);
  }
};
