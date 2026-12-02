const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const { register, login, logout, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const authActionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts, please wait a few minutes' }
});

router.post('/register', authActionLimiter, register);
router.post('/login', authActionLimiter, login);
router.post('/logout', logout);
router.get('/me', protect, getMe);

module.exports = router;
