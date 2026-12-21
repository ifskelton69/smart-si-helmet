const bcrypt = require("bcryptjs");
const config = require("../config/env");
const db = require("./dataAccess");
const { hashToken } = require("../utils/generators");
const logger = require("../utils/logger");

async function seedDatabase() {
  try {
    // 1. Seed flagship product
    let product = await db.findProductBySlug("smart-si-helmet-pro");
    if (!product) {
      product = await db.createProduct({
        name: "SMART SI HELMET Pro",
        slug: "smart-si-helmet-pro",
        tagline:
          "Connected carbon-composite safety helmet with real-time impact response.",
        description:
          "Engineered around the ESP32 dual-core MCU, the SMART SI HELMET Pro integrates wear verification (FSR), breath alcohol interlock (MQ-3), 6-axis crash kinematics (MPU6050), biometric pulse sensing (MAX30102), Neo-6M GPS positioning, and SIM800L GSM fallback with ESP-NOW motorcycle ignition link.",
        price: 14999,
        currency: "INR",
        stock: 48,
        isAvailable: true,
        isDemoPrice: true,
        image: "/images/helmet-hero.jpg",
        gallery: ["/images/helmet-hero.jpg", "/images/helmet-detail.jpg"],
        features: [
          "Helmet Wear Detection (FSR / Touch)",
          "Alcohol Interlock Sensing (MQ-3)",
          "6-Axis Accident Detection (MPU6050)",
          "Live Pulse & SpO2 Monitoring (MAX30102)",
          "GPS Location Tracking (Neo-6M)",
          "Emergency Calling & SMS Fallback (SIM800L)",
          "Cloud IoT Telemetry (Wi-Fi & ThingSpeak)",
          "Wireless Bike Unit Link (ESP-NOW)",
        ],
        specifications: [
          {
            label: "Core Controller",
            value: "ESP32 Dual-Core 240 MHz (Wi-Fi + BLE + ESP-NOW)",
          },
          {
            label: "Crash Detection",
            value: "MPU6050 6-Axis Accelerometer & Gyroscope",
          },
          {
            label: "Wear Detection",
            value: "Force Sensitive Resistor (FSR) / Touch Pad",
          },
          { label: "Alcohol Sensor", value: "MQ-3 Semiconductor Gas Sensor" },
          {
            label: "Pulse Oximetry",
            value: "MAX30102 Optical HR & SpO2 Module",
          },
          {
            label: "GPS Receiver",
            value: "u-blox Neo-6M High-Sensitivity GNSS",
          },
          {
            label: "GSM Module",
            value: "SIM800L Quad-Band SMS & Voice Fallback",
          },
          { label: "Bike Link", value: "ESP-NOW Low-Latency Peer-to-Peer RF" },
          {
            label: "IoT Cloud",
            value: "REST API + Socket.IO / ThingSpeak Compatible",
          },
          {
            label: "Power System",
            value: "3.7V Li-ion 3200mAh Rechargeable (USB-C)",
          },
          {
            label: "Shell Construction",
            value: "Aerodynamic Matte Carbon-Composite (ISI Target)",
          },
          {
            label: "Weight",
            value: "1,480 g (including integrated sensor bay)",
          },
        ],
      });
      logger.info("Seeded flagship product: SMART SI HELMET Pro");
    }

    // 2. Seed Admin user
    let admin = await db.findUserByEmail("admin@smartsihelmet.com");
    if (!admin) {
      admin = await db.createUser({
        name: "System Administrator",
        email: "admin@smartsihelmet.com",
        mobile: "+919000000001",
        passwordHash: await bcrypt.hash("Admin@12345", 10),
        role: "admin",
        address: {
          line1: "Smart SI Safety Labs, Shivajinagar",
          city: "Pune",
          state: "Maharashtra",
          pinCode: "411005",
        },
      });
      logger.info("Seeded demo admin account: admin@smartsihelmet.com");
    }

    if (!config.demoMode) {
      return;
    }

    // 3. Seed Demo Customer (Aditya)

    let aditya = await db.findUserByEmail("aditya@smartsihelmet.com");

    if (!aditya) {
      aditya = await db.createUser({
        name: "Aditya Birajdar",
        email: "aditya@smartsihelmet.com",
        mobile: "+919811112223",
        passwordHash: await bcrypt.hash("Aditya@12345", 10),
        role: "rider",
        address: {
          line1: "Pune",
          city: "Pune",
          state: "Maharashtra",
          pinCode: "411005",
        },
      });
    }

    // 5. Seed Demo Order & Activated Helmet SIH-2026-000001 for Aditya
    let helmet1 = await db.findHelmetBySerial("SIH-2026-000001");
    if (!helmet1) {
      const ordSeq = await db.nextSequence("order");
      const helmSeq = await db.nextSequence("helmet");
      const serial = `SIH-2026-${String(helmSeq).padStart(6, "0")}`;
      const orderId = `ORD-2026-${String(ordSeq).padStart(5, "0")}`;

      await db.createOrder({
        orderId,
        userId: aditya._id,
        productId: product._id,
        productName: product.name,
        quantity: 1,
        unitPrice: product.price,
        totalAmount: product.price,
        paymentStatus: "demo_confirmed",
        paymentMethod: "DEMO_CHECKOUT",
        orderStatus: "delivered",
        helmetSerialNumber: serial,
        shippingAddress: {
          fullName: aditya.name,
          email: aditya.email,
          mobile: aditya.mobile,
          line1: aditya.address.line1,
          city: aditya.address.city,
          state: aditya.address.state,
          pinCode: aditya.address.pinCode,
        },
        isDemoOrder: true,
      });

      helmet1 = await db.createHelmet({
        serialNumber: serial,
        ownerId: aditya._id,
        orderId,
        productId: product._id,
        modelName: product.name,
        activationStatus: "activated",
        activatedAt: new Date(Date.now() - 14 * 86400000).toISOString(),
        deviceStatus: "online",
        firmwareVersion: "v1.4.2-esp32",
        batteryLevel: 87,
        batteryVoltage: 4.12,
        isCharging: false,
        lastHeartbeat: new Date().toISOString(),
        uptimeSeconds: 14820,
        moduleHealth: {
          esp32: "healthy",
          fsr: "healthy",
          mq3: "healthy",
          mpu6050: "healthy",
          max30102: "healthy",
          gps: "healthy",
          gsm: "healthy",
          espNow: "healthy",
        },
        deviceTokenHash: hashToken("demo-device-token-sih-000001"),
        settings: {
          alcoholThreshold: 400,
          impactThresholdG: 3.5,
          cancellationCountdownSec: 20,
          autoSmsEnabled: true,
          voiceCallEnabled: true,
          espNowIgnitionLock: true,
          thingspeakSyncEnabled: false,
          dataMode: "demo",
        },
        qrPayload: `${config.frontendUrl}/activate?serial=${encodeURIComponent(serial)}`,
        isDemoDevice: true,
      });

      // Seed Emergency Contacts for Aditya
      await db.createContact({
        userId: aditya._id,
        name: "Rajesh Birajdar",
        relationship: "Father",
        mobile: "+919811112222",
        email: "rajesh.family@example.com",
        priority: 1,
        isPrimary: true,
      });
      await db.createContact({
        userId: aditya._id,
        name: "Sneha Birajdar",
        relationship: "Sister",
        mobile: "+919833334444",
        email: "sneha.family@example.com",
        priority: 2,
        isPrimary: false,
      });

      // Seed 16 historical demo sensor readings so charts look rich immediately
      const now = Date.now();
      for (let i = 15; i >= 0; i -= 1) {
        const t = new Date(now - i * 10000);
        const pulse = Math.round(
          74 + Math.sin(i * 0.5) * 4 + (i % 3 === 0 ? 2 : 0),
        );
        await db.createSensorReading({
          helmetId: helmet1._id,
          serialNumber: helmet1.serialNumber,
          pulse,
          spo2: 98,
          alcoholReading: 120 + (i % 5) * 4,
          alcoholStatus: "safe",
          helmetWorn: true,
          fsrPressure: 790 + (i % 4) * 12,
          acceleration: {
            x: Number((Math.sin(i * 0.4) * 0.14).toFixed(2)),
            y: Number((Math.cos(i * 0.4) * 0.11).toFixed(2)),
            z: 9.81,
            magnitudeG: Number(
              (1.0 + Math.abs(Math.sin(i * 0.3)) * 0.08).toFixed(2),
            ),
          },
          gyroscope: {
            x: Number((Math.sin(i * 0.6) * 1.4).toFixed(2)),
            y: Number((Math.cos(i * 0.5) * 1.1).toFixed(2)),
            z: 0.4,
          },
          motionStatus: "normal",
          latitude: Number((18.5204 + Math.sin(i * 0.15) * 0.002).toFixed(6)),
          longitude: Number((73.8567 + Math.cos(i * 0.15) * 0.002).toFixed(6)),
          gpsFix: true,
          batteryLevel: 87,
          batteryVoltage: 4.12,
          isCharging: false,
          espNowLinked: true,
          source: "demo",
          isDemoData: true,
          timestamp: t.toISOString(),
        });
      }

      // Seed 1 historical resolved demo accident event
      const accSeq = await db.nextSequence("accident");
      const evt = await db.createAccidentEvent({
        eventId: `ACC-2026-${String(accSeq).padStart(5, "0")}`,
        helmetId: helmet1._id,
        serialNumber: helmet1.serialNumber,
        ownerId: aditya._id,
        riderName: aditya.name,
        latitude: 18.5196,
        longitude: 73.8553,
        impactForceG: 4.4,
        gyroTiltDeg: 62,
        pulseAtEvent: 108,
        severity: "moderate",
        eventTime: new Date(Date.now() - 3 * 86400000).toISOString(),
        eventStatus: "resolved",
        notificationStatus: "simulated",
        acknowledgementStatus: "acknowledged",
        acknowledgedAt: new Date(
          Date.now() - 3 * 86400000 + 180000,
        ).toISOString(),
        notes: "Demo test impact drill completed and verified.",
        source: "demo",
        isDemoData: true,
      });

      await db.createNotificationLog({
        accidentEventId: evt._id,
        recipient: "+919811112222",
        recipientName: "Rajesh Birajdar",
        notificationType: "sms",
        deliveryStatus: "simulated",
        provider: "demo_simulator",
        messagePreview:
          "[DEMO SIMULATION] SMART SI HELMET ALERT: A possible accident has been detected for Aditya Birajdar.",
        isSimulated: true,
      });
      await db.createNotificationLog({
        accidentEventId: evt._id,
        recipient: "+919811112222",
        recipientName: "Rajesh Birajdar",
        notificationType: "voice_call",
        deliveryStatus: "simulated",
        provider: "demo_simulator",
        messagePreview:
          "[SIMULATED VOICE CALL] Alerting Rajesh Birajdar (Father).",
        isSimulated: true,
      });
    }

    // 6. Seed second helmet (pending activation, offline) for realistic admin stats
    const helmet2 = await db.findHelmetBySerial("SIH-2026-000002");
    if (!helmet2) {
      const ordSeq2 = await db.nextSequence("order");
      const helmSeq2 = await db.nextSequence("helmet");
      const serial2 = `SIH-2026-${String(helmSeq2).padStart(6, "0")}`;
      const orderId2 = `ORD-2026-${String(ordSeq2).padStart(5, "0")}`;

      await db.createOrder({
        orderId: orderId2,
        userId: priya._id,
        productId: product._id,
        productName: product.name,
        quantity: 1,
        unitPrice: product.price,
        totalAmount: product.price,
        paymentStatus: "demo_confirmed",
        paymentMethod: "DEMO_CHECKOUT",
        orderStatus: "shipped",
        helmetSerialNumber: serial2,
        shippingAddress: {
          fullName: priya.name,
          email: priya.email,
          mobile: priya.mobile,
          line1: priya.address.line1,
          city: priya.address.city,
          state: priya.address.state,
          pinCode: priya.address.pinCode,
        },
        isDemoOrder: true,
      });

      await db.createHelmet({
        serialNumber: serial2,
        ownerId: priya._id,
        orderId: orderId2,
        productId: product._id,
        modelName: product.name,
        activationStatus: "pending",
        deviceStatus: "offline",
        firmwareVersion: "v1.4.2-esp32",
        batteryLevel: 100,
        batteryVoltage: 4.2,
        moduleHealth: {
          esp32: "offline",
          fsr: "offline",
          mq3: "offline",
          mpu6050: "offline",
          max30102: "offline",
          gps: "offline",
          gsm: "offline",
          espNow: "offline",
        },
        qrPayload: `${config.frontendUrl}/activate?serial=${encodeURIComponent(serial2)}`,
        isDemoDevice: false,
      });
    }
  } catch (err) {
    logger.error(`Seed error: ${err.message}`);
  }
}

module.exports = { seedDatabase };
