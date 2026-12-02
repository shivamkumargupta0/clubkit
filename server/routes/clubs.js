const express = require('express');
const router = express.Router();
const { createClub, getClubs, getMyClub, getAllClubsAdmin, getClubById, approveClub, updateClub, setClubStatus } = require('../controllers/clubController');
const { protect } = require('../middleware/auth');
const { allow } = require('../middleware/roleCheck');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: path.join(__dirname, '../uploads'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '_'))
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

router.post('/', protect, upload.single('logo'), createClub);
router.get('/', getClubs);
router.get('/my', protect, allow('club_manager', 'super_admin'), getMyClub);
router.get('/admin', protect, allow('super_admin'), getAllClubsAdmin);
router.get('/:id', getClubById);
router.patch('/:id', protect, upload.single('logo'), updateClub);
router.put('/:id', protect, upload.single('logo'), updateClub);
router.patch('/:id/approve', protect, allow('super_admin'), approveClub);
router.patch('/:id/status', protect, allow('super_admin'), setClubStatus);

module.exports = router;
