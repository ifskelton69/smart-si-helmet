const config = require('../config/env');
const db = require('../services/dataAccess');
const {
  generateOrderId,
  generateHelmetSerial,
  generateDeviceToken,
  hashToken,
} = require('../utils/generators');

/**
 * POST /api/orders
 * Performs a DEMO checkout (does not charge any real card/payment gateway).
 * Creates an Order record + unique Helmet device record linked to the customer.
 */
exports.createOrder = async (req, res, next) => {
  try {
    const {
      productId,
      quantity = 1,
      fullName,
      email,
      mobile,
      addressLine,
      city,
      state,
      pinCode,
      demoPaymentAcknowledged,
    } = req.body;

    if (!demoPaymentAcknowledged) {
      return res.status(400).json({
        message: 'Please acknowledge that this is a demo checkout with no real payment charged.',
      });
    }

    let product = productId ? await db.findProductById(productId) : null;
    if (!product) {
      const all = await db.listProducts();
      product = all[0];
    }
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    if (!product.isAvailable || product.stock < quantity) {
      return res.status(400).json({ message: 'Requested quantity is currently unavailable.' });
    }

    const orderSeq = await db.nextSequence('order');
    const helmetSeq = await db.nextSequence('helmet');
    const orderId = generateOrderId(orderSeq);
    const serialNumber = generateHelmetSerial(helmetSeq);

    const unitPrice = product.price;
    const totalAmount = unitPrice * Number(quantity);

    const order = await db.createOrder({
      orderId,
      userId: req.user._id,
      productId: product._id,
      productName: product.name,
      quantity: Number(quantity),
      unitPrice,
      totalAmount,
      paymentStatus: 'demo_confirmed',
      paymentMethod: 'DEMO_CHECKOUT',
      orderStatus: 'confirmed',
      helmetSerialNumber: serialNumber,
      shippingAddress: {
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        mobile: mobile.trim(),
        line1: addressLine.trim(),
        city: city.trim(),
        state: state.trim(),
        pinCode: pinCode.trim(),
      },
      isDemoOrder: true,
    });

    // Provision a unique device token (returned once on order confirmation / setup guide)
    const rawDeviceToken = generateDeviceToken();
    const qrPayload = `${config.frontendUrl}/activate?serial=${encodeURIComponent(serialNumber)}`;

    const helmet = await db.createHelmet({
      serialNumber,
      ownerId: req.user._id,
      orderId: order.orderId,
      productId: product._id,
      modelName: product.name,
      activationStatus: 'pending',
      deviceStatus: 'offline',
      firmwareVersion: 'v1.4.2-esp32',
      batteryLevel: 100,
      batteryVoltage: 4.2,
      moduleHealth: {
        esp32: 'offline',
        fsr: 'offline',
        mq3: 'offline',
        mpu6050: 'offline',
        max30102: 'offline',
        gps: 'offline',
        gsm: 'offline',
        espNow: 'offline',
      },
      deviceTokenHash: hashToken(rawDeviceToken),
      settings: {
        alcoholThreshold: 400,
        impactThresholdG: 3.5,
        cancellationCountdownSec: 20,
        autoSmsEnabled: true,
        voiceCallEnabled: true,
        espNowIgnitionLock: true,
        thingspeakSyncEnabled: false,
        dataMode: config.demoMode ? 'demo' : 'live',
      },
      qrPayload,
      isDemoDevice: config.demoMode,
    });

    // Decrement stock
    await db.updateProduct(product._id, {
      stock: Math.max(0, product.stock - Number(quantity)),
    });

    // Save address convenience fields onto customer profile if missing
    if (!req.user.address?.city) {
      await db.updateUser(req.user._id, {
        address: {
          line1: addressLine.trim(),
          city: city.trim(),
          state: state.trim(),
          pinCode: pinCode.trim(),
        },
      });
    }

    res.status(201).json({
      message: 'Demo order placed successfully. No real payment was processed.',
      isDemoOrder: true,
      order,
      helmet,
      deviceProvisioningToken: rawDeviceToken,
    });
  } catch (err) {
    next(err);
  }
};

exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await db.findOrdersByUser(req.user._id);
    res.json({ orders });
  } catch (err) {
    next(err);
  }
};

exports.getOrderById = async (req, res, next) => {
  try {
    const order = await db.findOrderById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }
    if (order.userId !== req.user._id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied for this order.' });
    }
    const helmet = await db.findHelmetBySerial(order.helmetSerialNumber);
    res.json({ order, helmet });
  } catch (err) {
    next(err);
  }
};
