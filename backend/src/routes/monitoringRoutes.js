const express = require('express');
const monitoringController = require('../controllers/monitoringController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/:helmetId', monitoringController.getLatestMonitoring);
router.get('/:helmetId/history', monitoringController.getMonitoringHistory);

module.exports = router;
