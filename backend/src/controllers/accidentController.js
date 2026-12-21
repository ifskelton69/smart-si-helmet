const db = require('../services/dataAccess');
const socketService = require('../services/socketService');
const notificationService = require('../services/notificationService');
const { generateEventId } = require('../utils/generators');

exports.getAccidents = async (req, res, next) => {
  try {
    const { status, startDate, endDate } = req.query;
    const filter = {
      status: status || undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
    };

    if (req.user.role !== 'admin') {
      filter.ownerId = req.user._id;
    }

    const accidents = await db.listAccidents(filter);
    res.json({ accidents });
  } catch (err) {
    next(err);
  }
};

exports.getAccidentById = async (req, res, next) => {
  try {
    const accident = await db.findAccidentById(req.params.id);
    if (!accident) {
      return res.status(404).json({ message: 'Accident event not found.' });
    }
    if (accident.ownerId !== req.user._id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied for this accident record.' });
    }

    const notificationLogs = await db.listNotificationLogsByAccident(accident._id);
    const contacts = await db.listContactsByUser(accident.ownerId);

    res.json({
      accident,
      notificationLogs,
      emergencyContacts: contacts,
      gpsLink: notificationService.buildGpsLink(accident.latitude, accident.longitude),
      notificationPolicy: notificationService.getNotificationConfigStatus(),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/accidents/simulate
 * Allows customers to manually trigger a clearly-labeled DEMO accident event
 * to test the countdown/cancel flow, dashboard modal, Socket.IO alerts, and simulated SMS/voice logs.
 */
exports.simulateAccident = async (req, res, next) => {
  try {
    const helmets = await db.findHelmetsByOwner(req.user._id);
    const requestedId = req.body.helmetId;
    const helmet = requestedId
      ? helmets.find((h) => h._id === requestedId || h.serialNumber === requestedId)
      : helmets[0];

    if (!helmet) {
      return res.status(404).json({
        message: 'No registered helmet found for your account. Purchase or activate a helmet first.',
      });
    }

    const latest = await db.getLatestSensorReading(helmet._id, { isDemoData: true });
    const countdownSec = helmet.settings?.cancellationCountdownSec || 20;
    const seq = await db.nextSequence('accident');
    const eventId = generateEventId(seq);

    const event = await db.createAccidentEvent({
      eventId,
      helmetId: helmet._id,
      serialNumber: helmet.serialNumber,
      ownerId: req.user._id,
      riderName: req.user.name,
      latitude: latest?.latitude ?? 18.5204,
      longitude: latest?.longitude ?? 73.8567,
      impactForceG: Number(req.body.impactForceG || 5.2),
      gyroTiltDeg: Number(req.body.gyroTiltDeg || 72),
      pulseAtEvent: latest?.pulse ?? 112,
      severity: req.body.severity || 'critical',
      eventTime: new Date().toISOString(),
      eventStatus: 'countdown',
      countdownExpiresAt: new Date(Date.now() + countdownSec * 1000).toISOString(),
      notificationStatus: 'pending',
      acknowledgementStatus: 'unacknowledged',
      notes: 'Manually triggered DEMO accident drill from rider dashboard.',
      source: 'demo',
      isDemoData: true,
    });

    socketService.emitAccidentEvent(event, 'accident:detected');

    res.status(201).json({
      message: `Demo accident countdown started (${countdownSec}s). Cancel to mark as false alarm, or dispatch simulated alerts.`,
      accident: event,
      countdownSeconds: countdownSec,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/accidents/:id/dispatch
 * Finalizes countdown and triggers emergency notifications (simulated in demo mode).
 */
exports.dispatchNotifications = async (req, res, next) => {
  try {
    const accident = await db.findAccidentById(req.params.id);
    if (!accident) {
      return res.status(404).json({ message: 'Accident event not found.' });
    }
    if (accident.ownerId !== req.user._id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied.' });
    }
    if (accident.eventStatus === 'cancelled') {
      return res.status(400).json({ message: 'Cannot dispatch alerts for a cancelled event.' });
    }

    const helmet = await db.findHelmetById(accident.helmetId);
    const contacts = await db.listContactsByUser(accident.ownerId);

    const notifResult = await notificationService.triggerEmergencyNotifications({
      accidentEvent: accident,
      contacts,
      helmet,
    });

    const updated = await db.updateAccident(accident._id, {
      eventStatus: accident.eventStatus === 'countdown' ? 'active' : accident.eventStatus,
      notificationStatus: notifResult.status,
    });

    socketService.emitAccidentEvent(updated, 'accident:updated');

    res.json({
      message: accident.isDemoData
        ? 'Simulated emergency notifications logged (DEMO MODE — no real SMS/calls sent).'
        : 'Emergency contact notification workflow completed.',
      accident: updated,
      notificationLogs: notifResult.logs,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/accidents/:id/acknowledge
 * Handles: acknowledge, initiate_response, cancel (false alarm), resolve
 */
exports.acknowledgeAccident = async (req, res, next) => {
  try {
    const accident = await db.findAccidentById(req.params.id);
    if (!accident) {
      return res.status(404).json({ message: 'Accident event not found.' });
    }
    if (accident.ownerId !== req.user._id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied.' });
    }

    const action = req.body.action || 'acknowledge';
    const updates = {};

    if (action === 'cancel') {
      updates.eventStatus = 'cancelled';
      updates.acknowledgementStatus = 'false_alarm';
      updates.acknowledgedAt = new Date().toISOString();
      updates.notes = req.body.notes || 'Cancelled by rider during false-alarm countdown.';
    } else if (action === 'initiate_response') {
      updates.eventStatus = 'response_initiated';
      updates.acknowledgementStatus = 'acknowledged';
      updates.acknowledgedAt = accident.acknowledgedAt || new Date().toISOString();
      updates.responseInitiatedAt = new Date().toISOString();
      if (req.body.notes) updates.notes = req.body.notes;
    } else if (action === 'resolve') {
      updates.eventStatus = 'resolved';
      updates.acknowledgementStatus = 'acknowledged';
      updates.acknowledgedAt = accident.acknowledgedAt || new Date().toISOString();
      if (req.body.notes) updates.notes = req.body.notes;
    } else {
      updates.acknowledgementStatus = 'acknowledged';
      updates.acknowledgedAt = new Date().toISOString();
      if (accident.eventStatus === 'countdown') updates.eventStatus = 'active';
      if (req.body.notes) updates.notes = req.body.notes;
    }

    const updated = await db.updateAccident(accident._id, updates);
    socketService.emitAccidentEvent(updated, 'accident:updated');

    res.json({
      message: `Accident event updated (${action}).`,
      accident: updated,
    });
  } catch (err) {
    next(err);
  }
};
