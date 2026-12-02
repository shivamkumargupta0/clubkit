const express = require('express');
const router = express.Router();
const { createEquipment, getAllEquipment, getMyEquipment, getEquipmentById, updateEquipment, deleteEquipment } = require('../controllers/equipmentController');
const { protect } = require('../middleware/auth');
const { allow } = require('../middleware/roleCheck');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: path.join(__dirname, '../uploads'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '_'))
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

router.post('/', protect, allow('club_manager', 'super_admin'), upload.array('images', 5), createEquipment);
router.get('/my', protect, allow('club_manager', 'super_admin'), getMyEquipment);
router.get('/', getAllEquipment);
router.get('/:id', getEquipmentById);
router.patch('/:id', protect, allow('club_manager', 'super_admin'), upload.array('images', 5), updateEquipment);
router.put('/:id', protect, allow('club_manager', 'super_admin'), upload.array('images', 5), updateEquipment);
router.patch('/:id/deactivate', protect, allow('club_manager', 'super_admin'), deleteEquipment);
router.delete('/:id', protect, allow('club_manager', 'super_admin'), deleteEquipment);

module.exports = router;
