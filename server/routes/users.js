const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, getAllUsers, createUser, updateUser, setUserStatus, changeRole } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { allow } = require('../middleware/roleCheck');

router.get('/profile', protect, getProfile);
router.patch('/profile', protect, updateProfile);
router.put('/profile', protect, updateProfile);

router.get('/', protect, allow('super_admin'), getAllUsers);
router.post('/', protect, allow('super_admin'), createUser);
router.patch('/:id', protect, allow('super_admin'), updateUser);
router.patch('/:id/status', protect, allow('super_admin'), setUserStatus);
router.patch('/:id/role', protect, allow('super_admin'), changeRole);

module.exports = router;
