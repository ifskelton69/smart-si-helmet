const express = require('express');
const { body } = require('express-validator');
const contactController = require('../controllers/contactController');
const { protect } = require('../middleware/auth');
const { handleValidation } = require('../middleware/validate');

const router = express.Router();

router.use(protect);

router.get('/', contactController.getContacts);

router.post(
  '/',
  [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Contact name is required.'),
    body('relationship').trim().notEmpty().withMessage('Relationship is required.'),
    body('mobile').trim().isLength({ min: 8, max: 18 }).withMessage('Valid mobile number is required.'),
    body('email').optional({ checkFalsy: true }).isEmail().withMessage('Invalid email address.'),
    body('priority').optional().isInt({ min: 1, max: 10 }).withMessage('Priority must be 1–10.'),
  ],
  handleValidation,
  contactController.createContact
);

router.put('/:id', contactController.updateContact);
router.delete('/:id', contactController.deleteContact);

module.exports = router;
