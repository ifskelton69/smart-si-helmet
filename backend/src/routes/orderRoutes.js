const express = require('express');
const { body } = require('express-validator');
const orderController = require('../controllers/orderController');
const { protect } = require('../middleware/auth');
const { handleValidation } = require('../middleware/validate');

const router = express.Router();

router.use(protect);

router.post(
  '/',
  [
    body('fullName').trim().isLength({ min: 2 }).withMessage('Full name is required.'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required.'),
    body('mobile').trim().isLength({ min: 8, max: 18 }).withMessage('Valid mobile number is required.'),
    body('addressLine').trim().isLength({ min: 4 }).withMessage('Delivery address is required.'),
    body('city').trim().notEmpty().withMessage('City is required.'),
    body('state').trim().notEmpty().withMessage('State is required.'),
    body('pinCode').trim().matches(/^[0-9]{4,10}$/).withMessage('Valid PIN code is required.'),
    body('quantity').optional().isInt({ min: 1, max: 10 }).withMessage('Quantity must be 1 to 10.'),
  ],
  handleValidation,
  orderController.createOrder
);

router.get('/my-orders', orderController.getMyOrders);
router.get('/:id', orderController.getOrderById);

module.exports = router;
