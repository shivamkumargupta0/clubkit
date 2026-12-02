const Equipment = require('../models/Equipment');
const Booking = require('../models/Booking');
const Club = require('../models/Club');
const logActivity = require('../utils/activityLogger');

const escapeRegex = (str = '') => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const createEquipment = async (req, res, next) => {
  try {
    const { name, description, category, quantity, condition, location, availabilityStatus, borrowingInstructions } = req.body;
    if (!name || !category || !quantity || !location) {
      return res.status(400).json({ success: false, message: 'Name, category, quantity, and location are required' });
    }

    let ownerClub;
    if (req.user.role === 'super_admin' && req.body.ownerClub) {
      ownerClub = req.body.ownerClub;
    } else {
      const clubId = req.user.clubId?._id || req.user.clubId;
      if (!clubId) {
        const clubByMgr = await Club.findOne({ manager: req.user._id });
        if (!clubByMgr) return res.status(400).json({ success: false, message: 'No club associated with your account' });
        ownerClub = clubByMgr._id;
      } else {
        ownerClub = clubId;
      }
    }

    const parsedQty = Math.max(1, parseInt(quantity, 10) || 1);
    const images = req.files?.length ? req.files.map(f => `/uploads/${f.filename}`) : [];
    const eq = await Equipment.create({
      name: name.trim(),
      description: description?.trim() || '',
      category,
      quantity: parsedQty,
      availableQuantity: parsedQty,
      condition: condition || 'good',
      location: location.trim(),
      availabilityStatus: availabilityStatus || 'available',
      borrowingInstructions: borrowingInstructions?.trim() || '',
      ownerClub,
      images
    });
    const populated = await Equipment.findById(eq._id).populate('ownerClub', 'name logo');
    await logActivity(req.user._id, 'EQUIPMENT_CREATED', 'Equipment', eq._id, `Equipment "${name.trim()}" added`);
    res.status(201).json({ success: true, equipment: populated });
  } catch (err) {
    next(err);
  }
};

const getAllEquipment = async (req, res, next) => {
  try {
    const { category, availabilityStatus, condition, ownerClub, search, page = 1, limit = 12, sort = 'newest', sortBy, sortOrder } = req.query;
    const filter = { isActive: true };
    if (category && category !== 'all') filter.category = category;
    if (availabilityStatus && availabilityStatus !== 'all') filter.availabilityStatus = availabilityStatus;
    if (condition && condition !== 'all') filter.condition = condition;
    if (ownerClub) filter.ownerClub = ownerClub;
    if (search && search.trim()) {
      const safe = escapeRegex(search.trim());
      filter.$or = [
        { name: { $regex: safe, $options: 'i' } },
        { description: { $regex: safe, $options: 'i' } },
        { location: { $regex: safe, $options: 'i' } },
        { category: { $regex: safe, $options: 'i' } }
      ];
    }

    let resolvedSort = sort;
    if (!sort && sortBy === 'name') {
      resolvedSort = sortOrder === 'desc' ? 'za' : 'az';
    }
    const sortObj = resolvedSort === 'az' ? { name: 1 } : resolvedSort === 'za' ? { name: -1 } : { createdAt: -1 };

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (parsedPage - 1) * parsedLimit;

    const [equipment, total] = await Promise.all([
      Equipment.find(filter).populate('ownerClub', 'name logo category college').sort(sortObj).skip(skip).limit(parsedLimit),
      Equipment.countDocuments(filter)
    ]);

    res.json({ success: true, equipment, total, page: parsedPage, pages: Math.ceil(total / parsedLimit) });
  } catch (err) {
    next(err);
  }
};

const getMyEquipment = async (req, res, next) => {
  try {
    let clubId = req.user.clubId?._id || req.user.clubId;
    if (!clubId) {
      const clubByMgr = await Club.findOne({ manager: req.user._id });
      clubId = clubByMgr?._id;
    }
    if (!clubId && req.user.role !== 'super_admin') {
      return res.json({ success: true, equipment: [] });
    }
    const filter = { isActive: true };
    if (clubId) filter.ownerClub = clubId;
    const equipment = await Equipment.find(filter).populate('ownerClub', 'name logo').sort({ createdAt: -1 });
    res.json({ success: true, equipment });
  } catch (err) {
    next(err);
  }
};

const getEquipmentById = async (req, res, next) => {
  try {
    const eq = await Equipment.findById(req.params.id).populate('ownerClub', 'name description logo contactEmail manager college');
    if (!eq || !eq.isActive) return res.status(404).json({ success: false, message: 'Equipment not found' });

    const upcomingBookings = await Booking.find({
      equipment: eq._id,
      status: { $in: ['approved', 'checked_out'] },
      returnDate: { $gte: new Date() }
    }).select('startDate returnDate quantity status eventName').sort({ startDate: 1 }).limit(5);

    res.json({ success: true, equipment: eq, upcomingBookings });
  } catch (err) {
    next(err);
  }
};

const updateEquipment = async (req, res, next) => {
  try {
    const eq = await Equipment.findById(req.params.id);
    if (!eq) return res.status(404).json({ success: false, message: 'Equipment not found' });
    if (req.user.role !== 'super_admin') {
      const userClubId = req.user.clubId?._id?.toString() || req.user.clubId?.toString();
      if (eq.ownerClub.toString() !== userClubId) return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const updates = {};
    const allowed = ['name', 'description', 'category', 'condition', 'location', 'availabilityStatus', 'borrowingInstructions'];
    allowed.forEach(field => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    if (req.body.quantity !== undefined) {
      const newQty = Math.max(1, parseInt(req.body.quantity, 10) || eq.quantity);
      const checkedOutAgg = await Booking.aggregate([
        { $match: { equipment: eq._id, status: 'checked_out' } },
        { $group: { _id: null, total: { $sum: '$quantity' } } }
      ]);
      const checkedOutQty = checkedOutAgg[0]?.total || 0;
      updates.quantity = newQty;
      updates.availableQuantity = Math.max(0, newQty - checkedOutQty);
    }

    if (req.files?.length) {
      updates.images = req.files.map(f => `/uploads/${f.filename}`);
    }

    const updated = await Equipment.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true }).populate('ownerClub', 'name');
    await logActivity(req.user._id, 'EQUIPMENT_UPDATED', 'Equipment', eq._id, `Equipment "${updated.name}" updated`);
    res.json({ success: true, equipment: updated });
  } catch (err) {
    next(err);
  }
};

const deleteEquipment = async (req, res, next) => {
  try {
    const eq = await Equipment.findById(req.params.id);
    if (!eq) return res.status(404).json({ success: false, message: 'Equipment not found' });
    if (req.user.role !== 'super_admin') {
      const userClubId = req.user.clubId?._id?.toString() || req.user.clubId?.toString();
      if (eq.ownerClub.toString() !== userClubId) return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    await Equipment.findByIdAndUpdate(req.params.id, { isActive: false });
    await logActivity(req.user._id, 'EQUIPMENT_DEACTIVATED', 'Equipment', eq._id, `Equipment "${eq.name}" archived`);
    res.json({ success: true, message: 'Equipment deactivated' });
  } catch (err) {
    next(err);
  }
};

module.exports = { createEquipment, getAllEquipment, getMyEquipment, getEquipmentById, updateEquipment, deleteEquipment };
