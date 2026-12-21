const http = require("http");
const { Server } = require("socket.io");
const app = require("./app");
const config = require("./config/env");
const { connectDatabase } = require("./config/db");
const socketService = require("./services/socketService");
const { seedDatabase } = require("./services/seedService");
const { startDemoSensorStream } = require("./services/demoSensorService");
const { startDeviceHealthMonitor } = require("./services/deviceHealthService");
const logger = require("./utils/logger");

async function startServer() {
  try {
    if (config.jwtSecretGenerated) {
      logger.warn(
        "JWT_SECRET is empty in backend/.env. Using a temporary cryptographic secret for this session. Set JWT_SECRET in .env for persistent tokens.",
      );
    }
    if (config.deviceApiSecretGenerated) {
      logger.warn(
        "DEVICE_API_SECRET is empty in backend/.env. Using a temporary runtime secret. Set DEVICE_API_SECRET in .env before connecting physical ESP32 hardware.",
      );
    }

    await connectDatabase();
    await seedDatabase();

    const server = http.createServer(app);
    const io = new Server(server, {
      cors: {
        origin: [
          config.frontendUrl,
          "http://localhost:5173",
          "http://localhost:4173",
          "http://127.0.0.1:5173",
        ].filter(Boolean),
        methods: ["GET", "POST", "PUT", "DELETE"],
        credentials: true,
      },
    });

    socketService.initSocket(io);
    startDemoSensorStream();
    startDeviceHealthMonitor();

    server.listen(config.port, () => {
      logger.info(
        `SMART SI HELMET backend listening on http://localhost:${config.port}`,
      );
      logger.info(
        `DEMO_MODE=${config.demoMode} | Twilio Configured=${config.twilioConfigured}`,
      );
    });
  } catch (err) {
    logger.error(`Failed to start server: ${err.message}`);
    process.exit(1);
  }
}

startServer();
