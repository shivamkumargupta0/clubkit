const Club = require('../models/Club');
const User = require('../models/User');
const Equipment = require('../models/Equipment');
const logActivity = require('../utils/activityLogger');

const createClub = async (req, res, next) => {
  try {
    const { name, description, college, category, contactEmail, managerId } = req.body;
    if (!name || !college) {
      return res.status(400).json({ success: false, message: 'Club name and college are required' });
    }
    const trimmedName = name.trim();
    const existing = await Club.findOne({ name: { $regex: `^${trimmedName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Club name already exists' });
    }

    const logo = req.file ? `/uploads/${req.file.filename}` : '';
    const isAdmin = req.user.role === 'super_admin';
    const targetManagerId = isAdmin && managerId ? managerId : req.user._id;

    const club = await Club.create({
      name: trimmedName,
      description: description?.trim() || '',
      college: college.trim(),
      category: category || 'other',
      contactEmail: contactEmail?.trim() || req.user.email,
      logo,
      manager: targetManagerId,
      isApproved: isAdmin
    });

    if (targetManagerId) {
      await User.findByIdAndUpdate(targetManagerId, {
        clubId: club._id,
        clubName: club.name,
        ...(isAdmin ? { role: 'club_manager' } : {})
      });
    }

    await logActivity(req.user._id, 'CLUB_CREATED', 'Club', club._id, `Club "${trimmedName}" created`);
    res.status(201).json({ success: true, club });
  } catch (err) {
    next(err);
  }
};

const getClubs = async (req, res, next) => {
  try {
    const clubs = await Club.find({ isApproved: true, isActive: true }).populate('manager', 'name email').lean();
    const counts = await Equipment.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$ownerClub', equipmentCount: { $sum: 1 }, totalUnits: { $sum: '$quantity' } } }
    ]);
    const countMap = new Map(counts.map(c => [c._id.toString(), c]));
    const enriched = clubs.map(c => ({
      ...c,
      equipmentCount: countMap.get(c._id.toString())?.equipmentCount || 0,
      totalUnits: countMap.get(c._id.toString())?.totalUnits || 0
    }));
    res.json({ success: true, clubs: enriched });
  } catch (err) {
    next(err);
  }
};

const getMyClub = async (req, res, next) => {
  try {
    const clubId = req.user.clubId?._id || req.user.clubId;
    let club = clubId ? await Club.findById(clubId).populate('manager', 'name email') : null;
    if (!club) {
      club = await Club.findOne({ manager: req.user._id }).populate('manager', 'name email');
    }
    if (!club) {
      return res.status(404).json({ success: false, message: 'No club linked to your account' });
    }
    const equipmentCount = await Equipment.countDocuments({ ownerClub: club._id, isActive: true });
    res.json({ success: true, club, equipmentCount });
  } catch (err) {
    next(err);
  }
};

const getAllClubsAdmin = async (req, res, next) => {
  try {
    const clubs = await Club.find().populate('manager', 'name email').sort({ createdAt: -1 });
    res.json({ success: true, clubs });
  } catch (err) {
    next(err);
  }
};

const getClubById = async (req, res, next) => {
  try {
    const club = await Club.findById(req.params.id).populate('manager', 'name email');
    if (!club) return res.status(404).json({ success: false, message: 'Club not found' });
    const equipment = await Equipment.find({ ownerClub: req.params.id, isActive: true });
    res.json({ success: true, club, equipment });
  } catch (err) {
    next(err);
  }
};

const approveClub = async (req, res, next) => {
  try {
    const club = await Club.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true });
    if (!club) return res.status(404).json({ success: false, message: 'Club not found' });
    if (club.manager) {
      await User.findByIdAndUpdate(club.manager, { role: 'club_manager', clubId: club._id, clubName: club.name });
    }
    await logActivity(req.user._id, 'CLUB_APPROVED', 'Club', club._id, `Club "${club.name}" approved`);
    res.json({ success: true, club });
  } catch (err) {
    next(err);
  }
};

const updateClub = async (req, res, next) => {
  try {
    const existing = await Club.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Club not found' });

    const userClubId = req.user.clubId?._id?.toString() || req.user.clubId?.toString();
    const isManager = existing.manager?.toString() === req.user._id.toString() || userClubId === existing._id.toString();
    if (req.user.role !== 'super_admin' && !isManager) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this club' });
    }

    const updates = {};
    if (req.body.name !== undefined && req.body.name.trim()) updates.name = req.body.name.trim();
    if (req.body.description !== undefined) updates.description = req.body.description;
    if (req.body.contactEmail !== undefined) updates.contactEmail = req.body.contactEmail;
    if (req.body.category !== undefined) updates.category = req.body.category;
    if (req.body.college !== undefined && req.body.college.trim()) updates.college = req.body.college.trim();
    if (req.file) updates.logo = `/uploads/${req.file.filename}`;

    const club = await Club.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true }).populate('manager', 'name email');
    await logActivity(req.user._id, 'CLUB_UPDATED', 'Club', club._id, `Club "${club.name}" updated`);
    res.json({ success: true, club });
  } catch (err) {
    next(err);
  }
};

const setClubStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body;
    const club = await Club.findByIdAndUpdate(req.params.id, { isActive }, { new: true }).populate('manager', 'name email');
    if (!club) return res.status(404).json({ success: false, message: 'Club not found' });
    await logActivity(req.user._id, 'CLUB_STATUS_UPDATED', 'Club', club._id, `Club "${club.name}" ${isActive ? 'activated' : 'disabled'}`);
    res.json({ success: true, club });
  } catch (err) {
    next(err);
  }
};

module.exports = { createClub, getClubs, getMyClub, getAllClubsAdmin, getClubById, approveClub, updateClub, setClubStatus };
