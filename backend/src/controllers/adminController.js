const db = require('../services/dataAccess');
const { getDatabaseStatus } = require('../config/db');
const notificationService = require('../services/notificationService');

exports.getDashboard = async (_req, res, next) => {
  try {
    const [users, helmets, orders, accidents, products] = await Promise.all([
      db.listUsers(),
      db.listHelmets(),
      db.listOrders(),
      db.listAccidents(),
      db.listProducts(),
    ]);

    const customers = users.filter((u) => u.role === 'customer');
    const activatedHelmets = helmets.filter((h) => h.activationStatus === 'activated');
    const onlineDevices = helmets.filter((h) => h.deviceStatus === 'online');
    const warningDevices = helmets.filter((h) => h.deviceStatus === 'warning');
    const offlineDevices = helmets.filter((h) => h.deviceStatus === 'offline');
    const totalRevenue = orders
      .filter((o) => o.orderStatus !== 'cancelled')
      .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

    const activeAccidents = accidents.filter((a) =>
      ['countdown', 'active', 'response_initiated'].includes(a.eventStatus)
    );

    // Health alerts
    const healthAlerts = helmets
      .filter((h) => h.deviceStatus !== 'online' || h.batteryLevel <= 25)
      .slice(0, 8)
      .map((h) => ({
        serialNumber: h.serialNumber,
        deviceStatus: h.deviceStatus,
        batteryLevel: h.batteryLevel,
        lastHeartbeat: h.lastHeartbeat,
        reason:
          h.activationStatus === 'pending'
            ? 'Pending customer activation'
            : h.batteryLevel <= 25
            ? 'Low battery level'
            : 'Device heartbeat offline',
      }));

    // Order breakdown chart
    const orderStatusCounts = ['confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map(
      (status) => ({
        status,
        count: orders.filter((o) => o.orderStatus === status).length,
      })
    );

    // Device status chart
    const deviceStatusCounts = [
      { name: 'Online', value: onlineDevices.length },
      { name: 'Warning', value: warningDevices.length },
      { name: 'Offline', value: offlineDevices.length },
    ];

    res.json({
      stats: {
        totalCustomers: customers.length,
        totalHelmetsSold: orders.reduce((s, o) => s + Number(o.quantity || 1), 0),
        totalActivatedHelmets: activatedHelmets.length,
        totalHelmetsRegistered: helmets.length,
        onlineDevices: onlineDevices.length,
        warningDevices: warningDevices.length,
        offlineDevices: offlineDevices.length,
        totalAccidentEvents: accidents.length,
        activeAccidentEvents: activeAccidents.length,
        totalRevenue,
      },
      orderStatusCounts,
      deviceStatusCounts,
      recentRegistrations: customers.slice(0, 6),
      recentOrders: orders.slice(0, 6),
      recentAccidents: accidents.slice(0, 6),
      healthAlerts,
      products,
      systemStatus: {
        database: getDatabaseStatus(),
        notifications: notificationService.getNotificationConfigStatus(),
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.getUsers = async (_req, res, next) => {
  try {
    const users = await db.listUsers();
    res.json({ users });
  } catch (err) {
    next(err);
  }
};

exports.getHelmets = async (_req, res, next) => {
  try {
    const helmets = await db.listHelmets();
    res.json({ helmets });
  } catch (err) {
    next(err);
  }
};

exports.getOrders = async (_req, res, next) => {
  try {
    const orders = await db.listOrders();
    res.json({ orders });
  } catch (err) {
    next(err);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const allowed = ['confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
    const { orderStatus } = req.body;
    if (!allowed.includes(orderStatus)) {
      return res.status(400).json({ message: 'Invalid orderStatus value.' });
    }
    const updated = await db.updateOrder(req.params.id, { orderStatus });
    if (!updated) {
      return res.status(404).json({ message: 'Order not found.' });
    }
    res.json({ message: 'Order status updated.', order: updated });
  } catch (err) {
    next(err);
  }
};

exports.getAccidents = async (_req, res, next) => {
  try {
    const accidents = await db.listAccidents();
    res.json({ accidents });
  } catch (err) {
    next(err);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const updates = {};
    if (typeof req.body.price === 'number' && req.body.price >= 0) updates.price = req.body.price;
    if (typeof req.body.stock === 'number' && req.body.stock >= 0) updates.stock = req.body.stock;
    if (typeof req.body.isAvailable === 'boolean') updates.isAvailable = req.body.isAvailable;

    const updated = await db.updateProduct(req.params.id, updates);
    if (!updated) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    res.json({ message: 'Product availability updated.', product: updated });
  } catch (err) {
    next(err);
  }
};
