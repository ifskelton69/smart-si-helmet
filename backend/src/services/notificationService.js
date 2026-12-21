const twilio = require('twilio');
const config = require('../config/env');
const db = require('./dataAccess');
const logger = require('../utils/logger');

let twilioClient = null;
if (config.twilioConfigured) {
  try {
    twilioClient = twilio(config.twilio.accountSid, config.twilio.authToken);
    logger.info('Twilio notification client initialized.');
  } catch (err) {
    logger.warn(`Failed to initialize Twilio client: ${err.message}`);
  }
}

function buildGpsLink(latitude, longitude) {
  if (typeof latitude === 'number' && typeof longitude === 'number') {
    return `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=16/${latitude}/${longitude}`;
  }
  return 'Location unavailable';
}

function buildAlertSmsBody(riderName, latitude, longitude, serialNumber, isDemo) {
  const gpsLink = buildGpsLink(latitude, longitude);
  const prefix = isDemo ? '[DEMO SIMULATION] ' : '';
  return `${prefix}SMART SI HELMET ALERT: A possible accident has been detected for ${riderName} (Helmet: ${serialNumber}). Last available location: ${gpsLink}. Please contact the rider immediately.`;
}

/**
 * Triggers SMS & optional automated voice call workflow for emergency contacts.
 * SAFETY:
 *  - Never automatically calls public emergency/ambulance numbers.
 *  - Ambulance dispatch integration is strictly disabled by default.
 *  - Clearly distinguishes simulated logs from real Twilio deliveries.
 */
async function triggerEmergencyNotifications({ accidentEvent, contacts, helmet }) {
  const logs = [];
  const smsBody = buildAlertSmsBody(
    accidentEvent.riderName,
    accidentEvent.latitude,
    accidentEvent.longitude,
    accidentEvent.serialNumber,
    accidentEvent.isDemoData
  );

  // Dashboard real-time push log
  const pushLog = await db.createNotificationLog({
    accidentEventId: accidentEvent._id,
    recipient: accidentEvent.ownerId,
    recipientName: accidentEvent.riderName,
    notificationType: 'dashboard_push',
    deliveryStatus: 'delivered',
    provider: 'socketio',
    messagePreview: `Real-time alert pushed for ${accidentEvent.eventId}`,
    isSimulated: accidentEvent.isDemoData,
  });
  logs.push(pushLog);

  const sortedContacts = (contacts || []).slice().sort((a, b) => a.priority - b.priority);

  if (sortedContacts.length === 0) {
    const emptyLog = await db.createNotificationLog({
      accidentEventId: accidentEvent._id,
      recipient: 'none',
      recipientName: 'No emergency contacts registered',
      notificationType: 'sms',
      deliveryStatus: 'skipped_disabled',
      provider: 'disabled',
      messagePreview: 'Add emergency contacts in your dashboard to enable SMS/voice alerts.',
      isSimulated: true,
    });
    logs.push(emptyLog);
    return { status: 'failed', logs };
  }

  const useRealTwilio = Boolean(
    twilioClient && config.twilioConfigured && !config.demoMode && !accidentEvent.isDemoData
  );

  const autoSmsEnabled = helmet?.settings?.autoSmsEnabled !== false;
  const voiceCallEnabled = helmet?.settings?.voiceCallEnabled !== false;

  let deliveredCount = 0;
  let simulatedCount = 0;
  let failedCount = 0;

  for (let i = 0; i < sortedContacts.length; i += 1) {
    const contact = sortedContacts[i];

    // SMS notification
    if (autoSmsEnabled) {
      if (useRealTwilio) {
        try {
          const msg = await twilioClient.messages.create({
            body: smsBody,
            from: config.twilio.phoneNumber,
            to: contact.mobile,
          });
          logs.push(
            await db.createNotificationLog({
              accidentEventId: accidentEvent._id,
              recipient: contact.mobile,
              recipientName: contact.name,
              notificationType: 'sms',
              deliveryStatus: 'delivered',
              provider: 'twilio',
              providerSid: msg.sid,
              messagePreview: smsBody,
              isSimulated: false,
            })
          );
          deliveredCount += 1;
        } catch (err) {
          logs.push(
            await db.createNotificationLog({
              accidentEventId: accidentEvent._id,
              recipient: contact.mobile,
              recipientName: contact.name,
              notificationType: 'sms',
              deliveryStatus: 'failed',
              provider: 'twilio',
              errorMessage: err.message,
              messagePreview: smsBody,
              isSimulated: false,
            })
          );
          failedCount += 1;
        }
      } else {
        logs.push(
          await db.createNotificationLog({
            accidentEventId: accidentEvent._id,
            recipient: contact.mobile,
            recipientName: contact.name,
            notificationType: 'sms',
            deliveryStatus: 'simulated',
            provider: 'demo_simulator',
            messagePreview: smsBody,
            isSimulated: true,
          })
        );
        simulatedCount += 1;
      }
    }

    // Automated voice call ONLY to primary / first configured family contact
    if (voiceCallEnabled && (i === 0 || contact.isPrimary)) {
      if (useRealTwilio) {
        try {
          const safeText = `Smart S I Helmet alert. A possible accident has been detected for ${accidentEvent.riderName}. Please check your SMS for the last known GPS location and contact the rider immediately.`;
          const call = await twilioClient.calls.create({
            twiml: `<Response><Say voice="alice">${safeText}</Say></Response>`,
            from: config.twilio.phoneNumber,
            to: contact.mobile,
          });
          logs.push(
            await db.createNotificationLog({
              accidentEventId: accidentEvent._id,
              recipient: contact.mobile,
              recipientName: contact.name,
              notificationType: 'voice_call',
              deliveryStatus: 'delivered',
              provider: 'twilio',
              providerSid: call.sid,
              messagePreview: safeText,
              isSimulated: false,
            })
          );
          deliveredCount += 1;
        } catch (err) {
          logs.push(
            await db.createNotificationLog({
              accidentEventId: accidentEvent._id,
              recipient: contact.mobile,
              recipientName: contact.name,
              notificationType: 'voice_call',
              deliveryStatus: 'failed',
              provider: 'twilio',
              errorMessage: err.message,
              isSimulated: false,
            })
          );
          failedCount += 1;
        }
      } else {
        logs.push(
          await db.createNotificationLog({
            accidentEventId: accidentEvent._id,
            recipient: contact.mobile,
            recipientName: contact.name,
            notificationType: 'voice_call',
            deliveryStatus: 'simulated',
            provider: 'demo_simulator',
            messagePreview: `[SIMULATED VOICE CALL] Alerting ${contact.name} (${contact.relationship}) regarding ${accidentEvent.riderName}.`,
            isSimulated: true,
          })
        );
        simulatedCount += 1;
      }
    }
  }

  let status = 'simulated';
  if (useRealTwilio) {
    if (deliveredCount > 0 && failedCount === 0) status = 'delivered';
    else if (deliveredCount > 0 && failedCount > 0) status = 'partial';
    else if (failedCount > 0) status = 'failed';
  } else if (simulatedCount === 0) {
    status = 'failed';
  }

  return { status, logs, smsBody };
}

function getNotificationConfigStatus() {
  return {
    twilioConfigured: config.twilioConfigured,
    demoMode: config.demoMode,
    emergencyServicesDispatchEnabled: config.allowEmergencyServicesDispatch,
    note: config.allowEmergencyServicesDispatch
      ? 'Authorized emergency dispatch flag enabled (requires verified partner endpoint).'
      : 'Automated public emergency/ambulance dispatch is disabled by default for safety. Click-to-call tel: links are provided instead.',
  };
}

module.exports = {
  buildGpsLink,
  buildAlertSmsBody,
  triggerEmergencyNotifications,
  getNotificationConfigStatus,
};
