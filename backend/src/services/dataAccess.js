const { isMongoActive } = require('../config/db');
const { createId } = require('../utils/generators');

const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Helmet = require('../models/Helmet');
const EmergencyContact = require('../models/EmergencyContact');
const SensorData = require('../models/SensorData');
const AccidentEvent = require('../models/AccidentEvent');
const NotificationLog = require('../models/NotificationLog');

// In-memory demo store used ONLY when MONGODB_URI is empty and DEMO_MODE=true
const mem = {
  users: [],
  products: [],
  orders: [],
  helmets: [],
  emergencyContacts: [],
  sensorData: [],
  accidentEvents: [],
  notificationLogs: [],
  counters: {
    order: 0,
    helmet: 0,
    accident: 0,
  },
};

function clone(obj) {
  if (!obj) return null;
  return JSON.parse(JSON.stringify(obj));
}

function normalizeDoc(doc) {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  if (obj._id !== undefined && obj._id !== null) obj._id = String(obj._id);
  if (obj.userId && typeof obj.userId === 'object' && obj.userId._id) {
    obj.userId = { ...obj.userId, _id: String(obj.userId._id) };
  } else if (obj.userId) {
    obj.userId = String(obj.userId);
  }
  if (obj.ownerId && typeof obj.ownerId === 'object' && obj.ownerId._id) {
    obj.ownerId = { ...obj.ownerId, _id: String(obj.ownerId._id) };
  } else if (obj.ownerId) {
    obj.ownerId = String(obj.ownerId);
  }
  if (obj.productId && typeof obj.productId === 'object' && obj.productId._id) {
    obj.productId = { ...obj.productId, _id: String(obj.productId._id) };
  } else if (obj.productId) {
    obj.productId = String(obj.productId);
  }
  if (obj.helmetId && typeof obj.helmetId === 'object' && obj.helmetId._id) {
    obj.helmetId = { ...obj.helmetId, _id: String(obj.helmetId._id) };
  } else if (obj.helmetId) {
    obj.helmetId = String(obj.helmetId);
  }
  if (obj.accidentEventId) {
    obj.accidentEventId = String(obj.accidentEventId);
  }
  return obj;
}

function safeUser(user) {
  if (!user) return null;
  const copy = normalizeDoc(user);
  delete copy.passwordHash;
  return copy;
}

function duplicateError(field) {
  const err = new Error(`Duplicate value for ${field}. Record already exists.`);
  err.statusCode = 409;
  err.code = 11000;
  return err;
}

function isObjectIdLike(id) {
  return typeof id === 'string' && /^[a-f\d]{24}$/i.test(id);
}

// ---------------------------------------------------------------------------
// Sequences
// ---------------------------------------------------------------------------
async function nextSequence(type) {
  if (isMongoActive()) {
    if (type === 'order') return (await Order.countDocuments()) + 1;
    if (type === 'helmet') return (await Helmet.countDocuments()) + 1;
    if (type === 'accident') return (await AccidentEvent.countDocuments()) + 1;
  }
  mem.counters[type] = (mem.counters[type] || 0) + 1;
  return mem.counters[type];
}

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------
async function createUser(data) {
  const email = String(data.email).trim().toLowerCase();
  if (isMongoActive()) {
    const doc = await User.create({ ...data, email });
    return safeUser(doc);
  }
  if (mem.users.some((u) => u.email === email)) throw duplicateError('email');
  const now = new Date().toISOString();
  const user = {
    _id: createId(),
    name: data.name.trim(),
    email,
    mobile: String(data.mobile).trim(),
    passwordHash: data.passwordHash,
    role: data.role || 'customer',
    address: data.address || { line1: '', city: '', state: '', pinCode: '' },
    createdAt: now,
    updatedAt: now,
  };
  mem.users.push(user);
  return safeUser(user);
}

async function findUserByEmail(email, { includePassword = false } = {}) {
  const normalized = String(email).trim().toLowerCase();
  if (isMongoActive()) {
    const q = User.findOne({ email: normalized });
    if (includePassword) q.select('+passwordHash');
    const doc = await q.exec();
    return includePassword ? normalizeDoc(doc) : safeUser(doc);
  }
  const user = mem.users.find((u) => u.email === normalized);
  if (!user) return null;
  return includePassword ? clone(user) : safeUser(user);
}

async function findUserById(id, { includePassword = false } = {}) {
  if (!id) return null;
  if (isMongoActive()) {
    if (!isObjectIdLike(String(id))) return null;
    const q = User.findById(id);
    if (includePassword) q.select('+passwordHash');
    const doc = await q.exec();
    return includePassword ? normalizeDoc(doc) : safeUser(doc);
  }
  const user = mem.users.find((u) => u._id === String(id));
  if (!user) return null;
  return includePassword ? clone(user) : safeUser(user);
}

async function updateUser(id, updates) {
  if (isMongoActive()) {
    const doc = await User.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
    return safeUser(doc);
  }
  const idx = mem.users.findIndex((u) => u._id === String(id));
  if (idx === -1) return null;
  mem.users[idx] = { ...mem.users[idx], ...updates, updatedAt: new Date().toISOString() };
  return safeUser(mem.users[idx]);
}

async function listUsers() {
  if (isMongoActive()) {
    const docs = await User.find().sort({ createdAt: -1 }).exec();
    return docs.map(safeUser);
  }
  return mem.users
    .slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map(safeUser);
}

async function countUsers() {
  return isMongoActive() ? User.countDocuments() : mem.users.length;
}

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------
async function createProduct(data) {
  if (isMongoActive()) {
    const doc = await Product.create(data);
    return normalizeDoc(doc);
  }
  if (data.slug && mem.products.some((p) => p.slug === data.slug)) throw duplicateError('slug');
  const now = new Date().toISOString();
  const product = { _id: createId(), ...data, createdAt: now, updatedAt: now };
  mem.products.push(product);
  return clone(product);
}

async function listProducts() {
  if (isMongoActive()) {
    const docs = await Product.find().sort({ createdAt: -1 }).exec();
    return docs.map(normalizeDoc);
  }
  return mem.products.map(clone);
}

async function findProductById(id) {
  if (!id) return null;
  if (isMongoActive()) {
    if (!isObjectIdLike(String(id))) return null;
    const doc = await Product.findById(id).exec();
    return normalizeDoc(doc);
  }
  const product = mem.products.find((p) => p._id === String(id) || p.slug === String(id));
  return clone(product);
}

async function findProductBySlug(slug) {
  if (isMongoActive()) {
    const doc = await Product.findOne({ slug }).exec();
    return normalizeDoc(doc);
  }
  return clone(mem.products.find((p) => p.slug === slug));
}

async function updateProduct(id, updates) {
  if (isMongoActive()) {
    if (!isObjectIdLike(String(id))) return null;
    const doc = await Product.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
    return normalizeDoc(doc);
  }
  const idx = mem.products.findIndex((p) => p._id === String(id));
  if (idx === -1) return null;
  mem.products[idx] = { ...mem.products[idx], ...updates, updatedAt: new Date().toISOString() };
  return clone(mem.products[idx]);
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------
async function createOrder(data) {
  if (isMongoActive()) {
    const doc = await Order.create(data);
    return normalizeDoc(doc);
  }
  if (mem.orders.some((o) => o.orderId === data.orderId)) throw duplicateError('orderId');
  if (mem.orders.some((o) => o.helmetSerialNumber === data.helmetSerialNumber)) {
    throw duplicateError('helmetSerialNumber');
  }
  const now = new Date().toISOString();
  const order = {
    _id: createId(),
    ...data,
    userId: String(data.userId),
    productId: String(data.productId),
    createdAt: now,
    updatedAt: now,
  };
  mem.orders.push(order);
  return clone(order);
}

async function findOrdersByUser(userId) {
  if (isMongoActive()) {
    const docs = await Order.find({ userId }).sort({ createdAt: -1 }).exec();
    return docs.map(normalizeDoc);
  }
  return mem.orders
    .filter((o) => o.userId === String(userId))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map(clone);
}

async function listOrders() {
  if (isMongoActive()) {
    const docs = await Order.find().populate('userId', 'name email mobile').sort({ createdAt: -1 }).exec();
    return docs.map(normalizeDoc);
  }
  return mem.orders
    .slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map((o) => {
      const u = mem.users.find((x) => x._id === o.userId);
      return {
        ...clone(o),
        userId: u ? { _id: u._id, name: u.name, email: u.email, mobile: u.mobile } : o.userId,
      };
    });
}

async function findOrderById(id) {
  if (!id) return null;
  if (isMongoActive()) {
    const doc = isObjectIdLike(String(id))
      ? await Order.findById(id).exec()
      : await Order.findOne({ orderId: id }).exec();
    return normalizeDoc(doc);
  }
  const order = mem.orders.find((o) => o._id === String(id) || o.orderId === String(id));
  return clone(order);
}

async function updateOrder(id, updates) {
  if (isMongoActive()) {
    const filter = isObjectIdLike(String(id)) ? { _id: id } : { orderId: id };
    const doc = await Order.findOneAndUpdate(filter, updates, { new: true, runValidators: true });
    return normalizeDoc(doc);
  }
  const idx = mem.orders.findIndex((o) => o._id === String(id) || o.orderId === String(id));
  if (idx === -1) return null;
  mem.orders[idx] = { ...mem.orders[idx], ...updates, updatedAt: new Date().toISOString() };
  return clone(mem.orders[idx]);
}

async function countOrders() {
  return isMongoActive() ? Order.countDocuments() : mem.orders.length;
}

// ---------------------------------------------------------------------------
// Helmets
// ---------------------------------------------------------------------------
async function createHelmet(data) {
  const serialNumber = String(data.serialNumber).trim().toUpperCase();
  if (isMongoActive()) {
    const doc = await Helmet.create({ ...data, serialNumber });
    const obj = normalizeDoc(doc);
    delete obj.deviceTokenHash;
    return obj;
  }
  if (mem.helmets.some((h) => h.serialNumber === serialNumber)) {
    throw duplicateError('serialNumber');
  }
  const now = new Date().toISOString();
  const helmet = {
    _id: createId(),
    modelName: 'SMART SI HELMET Pro',
    activationStatus: 'pending',
    activatedAt: null,
    deviceStatus: 'offline',
    firmwareVersion: 'v1.4.2-esp32',
    batteryLevel: 100,
    batteryVoltage: 4.12,
    isCharging: false,
    lastHeartbeat: null,
    uptimeSeconds: 0,
    moduleHealth: {
      esp32: 'healthy',
      fsr: 'healthy',
      mq3: 'healthy',
      mpu6050: 'healthy',
      max30102: 'healthy',
      gps: 'healthy',
      gsm: 'healthy',
      espNow: 'healthy',
    },
    deviceTokenHash: null,
    settings: {
      alcoholThreshold: 400,
      impactThresholdG: 3.5,
      cancellationCountdownSec: 20,
      autoSmsEnabled: true,
      voiceCallEnabled: true,
      espNowIgnitionLock: true,
      thingspeakSyncEnabled: false,
      dataMode: 'demo',
    },
    qrPayload: '',
    isDemoDevice: false,
    ...data,
    serialNumber,
    ownerId: String(data.ownerId),
    productId: data.productId ? String(data.productId) : null,
    createdAt: now,
    updatedAt: now,
  };
  mem.helmets.push(helmet);
  const copy = clone(helmet);
  delete copy.deviceTokenHash;
  return copy;
}

async function findHelmetById(id, { includeSecret = false } = {}) {
  if (!id) return null;
  if (isMongoActive()) {
    if (!isObjectIdLike(String(id))) return null;
    const q = Helmet.findById(id);
    if (includeSecret) q.select('+deviceTokenHash');
    const doc = await q.exec();
    const obj = normalizeDoc(doc);
    if (obj && !includeSecret) delete obj.deviceTokenHash;
    return obj;
  }
  const helmet = mem.helmets.find((h) => h._id === String(id));
  if (!helmet) return null;
  const copy = clone(helmet);
  if (!includeSecret) delete copy.deviceTokenHash;
  return copy;
}

async function findHelmetBySerial(serialNumber, { includeSecret = false } = {}) {
  const normalized = String(serialNumber).trim().toUpperCase();
  if (isMongoActive()) {
    const q = Helmet.findOne({ serialNumber: normalized });
    if (includeSecret) q.select('+deviceTokenHash');
    const doc = await q.exec();
    const obj = normalizeDoc(doc);
    if (obj && !includeSecret) delete obj.deviceTokenHash;
    return obj;
  }
  const helmet = mem.helmets.find((h) => h.serialNumber === normalized);
  if (!helmet) return null;
  const copy = clone(helmet);
  if (!includeSecret) delete copy.deviceTokenHash;
  return copy;
}

async function findHelmetsByOwner(ownerId) {
  if (isMongoActive()) {
    const docs = await Helmet.find({ ownerId }).sort({ createdAt: -1 }).exec();
    return docs.map((d) => {
      const obj = normalizeDoc(d);
      delete obj.deviceTokenHash;
      return obj;
    });
  }
  return mem.helmets
    .filter((h) => h.ownerId === String(ownerId))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map((h) => {
      const copy = clone(h);
      delete copy.deviceTokenHash;
      return copy;
    });
}

async function listHelmets() {
  if (isMongoActive()) {
    const docs = await Helmet.find()
      .populate('ownerId', 'name email mobile')
      .sort({ createdAt: -1 })
      .exec();
    return docs.map((d) => {
      const obj = normalizeDoc(d);
      delete obj.deviceTokenHash;
      return obj;
    });
  }
  return mem.helmets
    .slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map((h) => {
      const u = mem.users.find((x) => x._id === h.ownerId);
      const copy = clone(h);
      delete copy.deviceTokenHash;
      copy.ownerId = u ? { _id: u._id, name: u.name, email: u.email, mobile: u.mobile } : h.ownerId;
      return copy;
    });
}

async function updateHelmet(id, updates) {
  if (isMongoActive()) {
    if (!isObjectIdLike(String(id))) return null;
    const doc = await Helmet.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
    const obj = normalizeDoc(doc);
    if (obj) delete obj.deviceTokenHash;
    return obj;
  }
  const idx = mem.helmets.findIndex((h) => h._id === String(id));
  if (idx === -1) return null;
  const current = mem.helmets[idx];
  const merged = {
    ...current,
    ...updates,
    settings: updates.settings ? { ...current.settings, ...updates.settings } : current.settings,
    moduleHealth: updates.moduleHealth
      ? { ...current.moduleHealth, ...updates.moduleHealth }
      : current.moduleHealth,
    updatedAt: new Date().toISOString(),
  };
  mem.helmets[idx] = merged;
  const copy = clone(merged);
  delete copy.deviceTokenHash;
  return copy;
}

// ---------------------------------------------------------------------------
// Emergency Contacts
// ---------------------------------------------------------------------------
async function listContactsByUser(userId) {
  if (isMongoActive()) {
    const docs = await EmergencyContact.find({ userId }).sort({ priority: 1, createdAt: 1 }).exec();
    return docs.map(normalizeDoc);
  }
  return mem.emergencyContacts
    .filter((c) => c.userId === String(userId))
    .sort((a, b) => a.priority - b.priority || new Date(a.createdAt) - new Date(b.createdAt))
    .map(clone);
}

async function createContact(data) {
  if (isMongoActive()) {
    if (data.isPrimary) {
      await EmergencyContact.updateMany({ userId: data.userId }, { isPrimary: false });
    }
    const doc = await EmergencyContact.create(data);
    return normalizeDoc(doc);
  }
  if (data.isPrimary) {
    mem.emergencyContacts.forEach((c) => {
      if (c.userId === String(data.userId)) c.isPrimary = false;
    });
  }
  const now = new Date().toISOString();
  const contact = {
    _id: createId(),
    ...data,
    userId: String(data.userId),
    createdAt: now,
    updatedAt: now,
  };
  mem.emergencyContacts.push(contact);
  return clone(contact);
}

async function findContactById(id) {
  if (!id) return null;
  if (isMongoActive()) {
    if (!isObjectIdLike(String(id))) return null;
    const doc = await EmergencyContact.findById(id).exec();
    return normalizeDoc(doc);
  }
  return clone(mem.emergencyContacts.find((c) => c._id === String(id)));
}

async function updateContact(id, userId, updates) {
  if (isMongoActive()) {
    if (updates.isPrimary) {
      await EmergencyContact.updateMany({ userId }, { isPrimary: false });
    }
    const doc = await EmergencyContact.findOneAndUpdate({ _id: id, userId }, updates, {
      new: true,
      runValidators: true,
    });
    return normalizeDoc(doc);
  }
  const idx = mem.emergencyContacts.findIndex(
    (c) => c._id === String(id) && c.userId === String(userId)
  );
  if (idx === -1) return null;
  if (updates.isPrimary) {
    mem.emergencyContacts.forEach((c) => {
      if (c.userId === String(userId)) c.isPrimary = false;
    });
  }
  mem.emergencyContacts[idx] = {
    ...mem.emergencyContacts[idx],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  return clone(mem.emergencyContacts[idx]);
}

async function deleteContact(id, userId) {
  if (isMongoActive()) {
    const doc = await EmergencyContact.findOneAndDelete({ _id: id, userId });
    return normalizeDoc(doc);
  }
  const idx = mem.emergencyContacts.findIndex(
    (c) => c._id === String(id) && c.userId === String(userId)
  );
  if (idx === -1) return null;
  const [removed] = mem.emergencyContacts.splice(idx, 1);
  return clone(removed);
}

// ---------------------------------------------------------------------------
// Sensor Data (explicitly keeps isDemoData separate from real ESP32 data)
// ---------------------------------------------------------------------------
async function createSensorReading(data) {
  if (isMongoActive()) {
    const doc = await SensorData.create(data);
    return normalizeDoc(doc);
  }
  const reading = {
    _id: createId(),
    ...data,
    helmetId: String(data.helmetId),
    timestamp: data.timestamp ? new Date(data.timestamp).toISOString() : new Date().toISOString(),
  };
  mem.sensorData.push(reading);
  // Keep in-memory buffer bounded per helmet (last 200 readings)
  if (mem.sensorData.length > 1000) {
    mem.sensorData = mem.sensorData.slice(-800);
  }
  return clone(reading);
}

async function getLatestSensorReading(helmetId, { isDemoData } = {}) {
  if (isMongoActive()) {
    const filter = { helmetId };
    if (typeof isDemoData === 'boolean') filter.isDemoData = isDemoData;
    const doc = await SensorData.findOne(filter).sort({ timestamp: -1 }).exec();
    return normalizeDoc(doc);
  }
  const matches = mem.sensorData
    .filter((s) => s.helmetId === String(helmetId))
    .filter((s) => (typeof isDemoData === 'boolean' ? s.isDemoData === isDemoData : true))
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  return clone(matches[0] || null);
}

async function getSensorHistory(helmetId, { limit = 30, isDemoData } = {}) {
  const safeLimit = Math.min(Math.max(Number(limit) || 30, 1), 200);
  if (isMongoActive()) {
    const filter = { helmetId };
    if (typeof isDemoData === 'boolean') filter.isDemoData = isDemoData;
    const docs = await SensorData.find(filter)
      .sort({ timestamp: -1 })
      .limit(safeLimit)
      .exec();
    return docs.reverse().map(normalizeDoc);
  }
  return mem.sensorData
    .filter((s) => s.helmetId === String(helmetId))
    .filter((s) => (typeof isDemoData === 'boolean' ? s.isDemoData === isDemoData : true))
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, safeLimit)
    .reverse()
    .map(clone);
}

// ---------------------------------------------------------------------------
// Accident Events
// ---------------------------------------------------------------------------
async function createAccidentEvent(data) {
  if (isMongoActive()) {
    const doc = await AccidentEvent.create(data);
    return normalizeDoc(doc);
  }
  const now = new Date().toISOString();
  const evt = {
    _id: createId(),
    ...data,
    helmetId: String(data.helmetId),
    ownerId: String(data.ownerId),
    eventTime: data.eventTime ? new Date(data.eventTime).toISOString() : now,
    createdAt: now,
    updatedAt: now,
  };
  mem.accidentEvents.push(evt);
  return clone(evt);
}

async function listAccidents({ ownerId, status, startDate, endDate } = {}) {
  if (isMongoActive()) {
    const filter = {};
    if (ownerId) filter.ownerId = ownerId;
    if (status) filter.eventStatus = status;
    if (startDate || endDate) {
      filter.eventTime = {};
      if (startDate) filter.eventTime.$gte = new Date(startDate);
      if (endDate) filter.eventTime.$lte = new Date(endDate);
    }
    const docs = await AccidentEvent.find(filter).sort({ eventTime: -1 }).exec();
    return docs.map(normalizeDoc);
  }
  return mem.accidentEvents
    .filter((a) => (!ownerId ? true : a.ownerId === String(ownerId)))
    .filter((a) => (!status ? true : a.eventStatus === status))
    .filter((a) => (!startDate ? true : new Date(a.eventTime) >= new Date(startDate)))
    .filter((a) => (!endDate ? true : new Date(a.eventTime) <= new Date(endDate)))
    .sort((a, b) => new Date(b.eventTime) - new Date(a.eventTime))
    .map(clone);
}

async function findAccidentById(id) {
  if (!id) return null;
  if (isMongoActive()) {
    const doc = isObjectIdLike(String(id))
      ? await AccidentEvent.findById(id).exec()
      : await AccidentEvent.findOne({ eventId: id }).exec();
    return normalizeDoc(doc);
  }
  return clone(mem.accidentEvents.find((a) => a._id === String(id) || a.eventId === String(id)));
}

async function updateAccident(id, updates) {
  if (isMongoActive()) {
    const filter = isObjectIdLike(String(id)) ? { _id: id } : { eventId: id };
    const doc = await AccidentEvent.findOneAndUpdate(filter, updates, {
      new: true,
      runValidators: true,
    });
    return normalizeDoc(doc);
  }
  const idx = mem.accidentEvents.findIndex(
    (a) => a._id === String(id) || a.eventId === String(id)
  );
  if (idx === -1) return null;
  mem.accidentEvents[idx] = {
    ...mem.accidentEvents[idx],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  return clone(mem.accidentEvents[idx]);
}

// ---------------------------------------------------------------------------
// Notification Logs
// ---------------------------------------------------------------------------
async function createNotificationLog(data) {
  if (isMongoActive()) {
    const doc = await NotificationLog.create(data);
    return normalizeDoc(doc);
  }
  const log = {
    _id: createId(),
    ...data,
    accidentEventId: String(data.accidentEventId),
    timestamp: new Date().toISOString(),
  };
  mem.notificationLogs.push(log);
  return clone(log);
}

async function listNotificationLogsByAccident(accidentEventId) {
  if (isMongoActive()) {
    const docs = await NotificationLog.find({ accidentEventId }).sort({ timestamp: -1 }).exec();
    return docs.map(normalizeDoc);
  }
  return mem.notificationLogs
    .filter((l) => l.accidentEventId === String(accidentEventId))
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .map(clone);
}

module.exports = {
  nextSequence,
  createUser,
  findUserByEmail,
  findUserById,
  updateUser,
  listUsers,
  countUsers,
  createProduct,
  listProducts,
  findProductById,
  findProductBySlug,
  updateProduct,
  createOrder,
  findOrdersByUser,
  listOrders,
  findOrderById,
  updateOrder,
  countOrders,
  createHelmet,
  findHelmetById,
  findHelmetBySerial,
  findHelmetsByOwner,
  listHelmets,
  updateHelmet,
  listContactsByUser,
  createContact,
  findContactById,
  updateContact,
  deleteContact,
  createSensorReading,
  getLatestSensorReading,
  getSensorHistory,
  createAccidentEvent,
  listAccidents,
  findAccidentById,
  updateAccident,
  createNotificationLog,
  listNotificationLogsByAccident,
};
