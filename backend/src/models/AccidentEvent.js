const mongoose = require('mongoose');

const accidentEventSchema = new mongoose.Schema(
  {
    eventId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    helmetId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Helmet',
      required: true,
      index: true,
    },
    serialNumber: {
      type: String,
      required: true,
      uppercase: true,
      index: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    riderName: {
      type: String,
      required: true,
    },
    latitude: {
      type: Number,
      default: null,
    },
    longitude: {
      type: Number,
      default: null,
    },
    impactForceG: {
      type: Number,
      default: 4.8,
    },
    gyroTiltDeg: {
      type: Number,
      default: 68,
    },
    pulseAtEvent: {
      type: Number,
      default: null,
    },
    severity: {
      type: String,
      enum: ['low', 'moderate', 'critical'],
      default: 'critical',
    },
    eventTime: {
      type: Date,
      default: Date.now,
      index: true,
    },
    eventStatus: {
      type: String,
      enum: ['countdown', 'active', 'response_initiated', 'resolved', 'cancelled'],
      default: 'active',
      index: true,
    },
    countdownExpiresAt: {
      type: Date,
      default: null,
    },
    notificationStatus: {
      type: String,
      enum: ['pending', 'simulated', 'delivered', 'partial', 'failed'],
      default: 'pending',
    },
    acknowledgementStatus: {
      type: String,
      enum: ['unacknowledged', 'acknowledged', 'false_alarm'],
      default: 'unacknowledged',
      index: true,
    },
    acknowledgedAt: {
      type: Date,
      default: null,
    },
    responseInitiatedAt: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      default: '',
    },
    source: {
      type: String,
      enum: ['demo', 'esp32'],
      default: 'demo',
    },
    isDemoData: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

accidentEventSchema.index({ ownerId: 1, eventTime: -1 });

module.exports = mongoose.model('AccidentEvent', accidentEventSchema);
