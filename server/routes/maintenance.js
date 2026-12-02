const express = require('express');
const router = express.Router();
const { createMaintenance, getMaintenance, updateMaintenance } = require('../controllers/maintenanceController');
const { protect } = require('../middleware/auth');
const { allow } = require('../middleware/roleCheck');
router.post('/', protect, allow('club_manager', 'super_admin'), createMaintenance);
router.get('/', protect, allow('club_manager', 'super_admin'), getMaintenance);
router.patch('/:id', protect, allow('club_manager', 'super_admin'), updateMaintenance);
module.exports = router;
