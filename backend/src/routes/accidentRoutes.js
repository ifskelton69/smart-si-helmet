const express = require('express');
const accidentController = require('../controllers/accidentController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', accidentController.getAccidents);
router.post('/simulate', accidentController.simulateAccident);
router.get('/:id', accidentController.getAccidentById);
router.post('/:id/dispatch', accidentController.dispatchNotifications);
router.put('/:id/acknowledge', accidentController.acknowledgeAccident);

module.exports = router;
