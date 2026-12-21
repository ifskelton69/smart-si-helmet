const mongoose = require('mongoose');

const notificationLogSchema = new mongoose.Schema(
  {
    accidentEventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AccidentEvent',
      required: true,
      index: true,
    },
    recipient: {
      type: String,
      required: true,
    },
    recipientName: {
      type: String,
      default: 'Emergency Contact',
    },
    notificationType: {
      type: String,
      enum: ['sms', 'voice_call', 'email', 'dashboard_push'],
      required: true,
    },
    deliveryStatus: {
      type: String,
      enum: ['simulated', 'queued', 'delivered', 'failed', 'skipped_disabled'],
      required: true,
    },
    provider: {
      type: String,
      enum: ['demo_simulator', 'twilio', 'socketio', 'disabled'],
      default: 'demo_simulator',
    },
    providerSid: {
      type: String,
      default: null,
    },
    messagePreview: {
      type: String,
      default: '',
    },
    errorMessage: {
      type: String,
      default: null,
    },
    isSimulated: {
      type: Boolean,
      default: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: false,
  }
);

module.exports = mongoose.model('NotificationLog', notificationLogSchema);
