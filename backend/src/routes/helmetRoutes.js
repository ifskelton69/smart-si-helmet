const express = require('express');
const { body } = require('express-validator');
const helmetController = require('../controllers/helmetController');
const { protect } = require('../middleware/auth');
const { handleValidation } = require('../middleware/validate');

const router = express.Router();

router.use(protect);

router.post(
  '/activate',
  [
    body('serialNumber')
      .trim()
      .matches(/^SIH-[0-9]{4}-[0-9]{6}$/i)
      .withMessage('Serial number must match format SIH-YYYY-XXXXXX.'),
    body('email').isEmail().normalizeEmail().withMessage('Registered email is required.'),
    body('mobile').trim().isLength({ min: 8, max: 18 }).withMessage('Registered mobile is required.'),
  ],
  handleValidation,
  helmetController.activateHelmet
);

router.get('/my-helmets', helmetController.getMyHelmets);
router.get('/:id/qr', helmetController.getHelmetQR);
router.put('/:id/settings', helmetController.updateHelmetSettings);
router.get('/:id', helmetController.getHelmetById);

module.exports = router;
