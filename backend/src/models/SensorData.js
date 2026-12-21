const mongoose = require('mongoose');

const sensorDataSchema = new mongoose.Schema(
  {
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
    pulse: {
      type: Number,
      min: 0,
      max: 260,
      default: 0,
    },
    spo2: {
      type: Number,
      min: 0,
      max: 100,
      default: 98,
    },
    alcoholReading: {
      type: Number,
      min: 0,
      max: 4095,
      default: 120,
    },
    alcoholStatus: {
      type: String,
      enum: ['safe', 'warning'],
      default: 'safe',
    },
    helmetWorn: {
      type: Boolean,
      default: false,
    },
    fsrPressure: {
      type: Number,
      default: 0,
    },
    acceleration: {
      x: { type: Number, default: 0 },
      y: { type: Number, default: 0 },
      z: { type: Number, default: 9.81 },
      magnitudeG: { type: Number, default: 1.0 },
    },
    gyroscope: {
      x: { type: Number, default: 0 },
      y: { type: Number, default: 0 },
      z: { type: Number, default: 0 },
    },
    motionStatus: {
      type: String,
      enum: ['normal', 'abnormal'],
      default: 'normal',
    },
    latitude: {
      type: Number,
      default: null,
    },
    longitude: {
      type: Number,
      default: null,
    },
    gpsFix: {
      type: Boolean,
      default: true,
    },
    batteryLevel: {
      type: Number,
      min: 0,
      max: 100,
      default: 100,
    },
    batteryVoltage: {
      type: Number,
      default: 4.1,
    },
    isCharging: {
      type: Boolean,
      default: false,
    },
    espNowLinked: {
      type: Boolean,
      default: true,
    },
    source: {
      type: String,
      enum: ['demo', 'esp32'],
      default: 'demo',
      index: true,
    },
    isDemoData: {
      type: Boolean,
      default: true,
      index: true,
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

sensorDataSchema.index({ helmetId: 1, timestamp: -1 });
sensorDataSchema.index({ helmetId: 1, isDemoData: 1, timestamp: -1 });

module.exports = mongoose.model('SensorData', sensorDataSchema);
