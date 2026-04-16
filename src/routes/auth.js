const express = require('express');
const { body } = require('express-validator');
const { register, login, getMe, updateMe, addAddress, deleteAddress, forgotPassword, resetPassword } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/register', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password min 6 chars'),
], register);

router.post('/login', login);
router.get('/me',     protect, getMe);
router.put('/me',     protect, updateMe);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);
router.post('/me/addresses',              protect, addAddress);
router.delete('/me/addresses/:addressId', protect, deleteAddress);

module.exports = router;
