const express = require('express');
const router = express.Router();
const {
  getPublicAnalytics,
  getStudentAnalytics,
  getClubAnalytics,
  getAdminAnalytics,
  getActivityLogs,
  getSettings,
  updateSettings
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');
const { allow } = require('../middleware/roleCheck');

router.get('/public', getPublicAnalytics);
router.get('/student', protect, getStudentAnalytics);
router.get('/club', protect, allow('club_manager', 'super_admin'), getClubAnalytics);
router.get('/admin', protect, allow('super_admin'), getAdminAnalytics);
router.get('/activity', protect, allow('super_admin'), getActivityLogs);
router.get('/settings', protect, allow('super_admin'), getSettings);
router.put('/settings', protect, allow('super_admin'), updateSettings);

module.exports = router;
