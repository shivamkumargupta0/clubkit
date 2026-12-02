const Maintenance = require('../models/Maintenance');
const Equipment = require('../models/Equipment');
const logActivity = require('../utils/activityLogger');

const createMaintenance = async (req, res, next) => {
  try {
    const resolvedEquipmentId = req.body.equipmentId || req.body.equipment;
    const { description } = req.body;
    if (!resolvedEquipmentId || !description?.trim()) {
      return res.status(400).json({ success: false, message: 'Equipment and description are required' });
    }

    const eq = await Equipment.findById(resolvedEquipmentId);
    if (!eq) return res.status(404).json({ success: false, message: 'Equipment not found' });

    if (req.user.role !== 'super_admin') {
      const userClubId = req.user.clubId?._id?.toString() || req.user.clubId?.toString();
      if (eq.ownerClub.toString() !== userClubId) {
        return res.status(403).json({ success: false, message: 'Not authorized for this equipment' });
      }
    }

    const maintenance = await Maintenance.create({
      equipment: resolvedEquipmentId,
      reportedBy: req.user._id,
      description: description.trim()
    });
    await Equipment.findByIdAndUpdate(resolvedEquipmentId, { availabilityStatus: 'maintenance' });
    await logActivity(req.user._id, 'MAINTENANCE_CREATED', 'Maintenance', maintenance._id, `Logged maintenance for "${eq.name}"`);
    const populated = await Maintenance.findById(maintenance._id).populate('equipment', 'name category').populate('reportedBy', 'name');
    res.status(201).json({ success: true, maintenance: populated });
  } catch (err) {
    next(err);
  }
};

const getMaintenance = async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role !== 'super_admin') {
      const clubId = req.user.clubId?._id || req.user.clubId;
      if (!clubId) return res.json({ success: true, records: [] });
      const clubEquipment = await Equipment.find({ ownerClub: clubId }).distinct('_id');
      filter.equipment = { $in: clubEquipment };
    }
    const records = await Maintenance.find(filter)
      .populate('equipment', 'name category')
      .populate('reportedBy', 'name')
      .sort({ createdAt: -1 });
    res.json({ success: true, records });
  } catch (err) {
    next(err);
  }
};

const updateMaintenance = async (req, res, next) => {
  try {
    const record = await Maintenance.findById(req.params.id).populate('equipment');
    if (!record) return res.status(404).json({ success: false, message: 'Maintenance record not found' });

    if (req.user.role !== 'super_admin') {
      const userClubId = req.user.clubId?._id?.toString() || req.user.clubId?.toString();
      if (record.equipment?.ownerClub?.toString() !== userClubId) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
      }
    }

    const { status, description } = req.body;
    const updates = {};
    if (status) updates.status = status;
    if (description !== undefined) updates.description = description;
    if (status === 'resolved') updates.resolvedAt = new Date();

    const maintenance = await Maintenance.findByIdAndUpdate(req.params.id, updates, { new: true })
      .populate('equipment', 'name category')
      .populate('reportedBy', 'name');

    if (status === 'resolved' && record.equipment) {
      const openOthers = await Maintenance.countDocuments({
        equipment: record.equipment._id,
        status: { $ne: 'resolved' }
      });
      if (openOthers === 0) {
        await Equipment.findByIdAndUpdate(record.equipment._id, { availabilityStatus: 'available' });
      }
    }
    await logActivity(req.user._id, 'MAINTENANCE_UPDATED', 'Maintenance', record._id, `Maintenance marked ${status}`);
    res.json({ success: true, maintenance });
  } catch (err) {
    next(err);
  }
};

module.exports = { createMaintenance, getMaintenance, updateMaintenance };
