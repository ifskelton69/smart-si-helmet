const express = require('express');
const deviceController = require('../controllers/deviceController');
const { authenticateDevice } = require('../middleware/deviceAuth');

const router = express.Router();

// All ESP32 hardware device endpoints require device authentication credentials
router.use(authenticateDevice);

router.post('/heartbeat', deviceController.receiveHeartbeat);
router.post('/sensor-data', deviceController.receiveSensorData);
router.post('/accident', deviceController.receiveAccidentEvent);

module.exports = router;
