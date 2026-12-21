const mongoose = require('mongoose');

const helmetSchema = new mongoose.Schema(
  {
    serialNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    orderId: {
      type: String,
      required: true,
      index: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
    },
    modelName: {
      type: String,
      default: 'SMART SI HELMET Pro',
    },
    activationStatus: {
      type: String,
      enum: ['pending', 'activated'],
      default: 'pending',
      index: true,
    },
    activatedAt: {
      type: Date,
      default: null,
    },
    deviceStatus: {
      type: String,
      enum: ['online', 'warning', 'offline'],
      default: 'offline',
      index: true,
    },
    firmwareVersion: {
      type: String,
      default: 'v1.4.2-esp32',
    },
    batteryLevel: {
      type: Number,
      min: 0,
      max: 100,
      default: 100,
    },
    batteryVoltage: {
      type: Number,
      default: 4.12,
    },
    isCharging: {
      type: Boolean,
      default: false,
    },
    lastHeartbeat: {
      type: Date,
      default: null,
    },
    uptimeSeconds: {
      type: Number,
      default: 0,
    },
    moduleHealth: {
      esp32: { type: String, enum: ['healthy', 'warning', 'offline'], default: 'healthy' },
      fsr: { type: String, enum: ['healthy', 'warning', 'offline'], default: 'healthy' },
      mq3: { type: String, enum: ['healthy', 'warning', 'offline'], default: 'healthy' },
      mpu6050: { type: String, enum: ['healthy', 'warning', 'offline'], default: 'healthy' },
      max30102: { type: String, enum: ['healthy', 'warning', 'offline'], default: 'healthy' },
      gps: { type: String, enum: ['healthy', 'warning', 'offline'], default: 'healthy' },
      gsm: { type: String, enum: ['healthy', 'warning', 'offline'], default: 'healthy' },
      espNow: { type: String, enum: ['healthy', 'warning', 'offline'], default: 'healthy' },
    },
    deviceTokenHash: {
      type: String,
      default: null,
      select: false,
    },
    settings: {
      alcoholThreshold: { type: Number, default: 400 },
      impactThresholdG: { type: Number, default: 3.5 },
      cancellationCountdownSec: { type: Number, default: 20 },
      autoSmsEnabled: { type: Boolean, default: true },
      voiceCallEnabled: { type: Boolean, default: true },
      espNowIgnitionLock: { type: Boolean, default: true },
      thingspeakSyncEnabled: { type: Boolean, default: false },
      dataMode: { type: String, enum: ['demo', 'live'], default: 'demo' },
    },
    qrPayload: {
      type: String,
      default: '',
    },
    isDemoDevice: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Helmet', helmetSchema);
