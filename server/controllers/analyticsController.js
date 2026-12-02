const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Equipment = require('../models/Equipment');
const User = require('../models/User');
const Club = require('../models/Club');
const ActivityLog = require('../models/ActivityLog');
const Settings = require('../models/Settings');

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const getPublicAnalytics = async (req, res, next) => {
  try {
    const [totalItems, unitsAgg, activeClubs, totalBookings, availableItems] = await Promise.all([
      Equipment.countDocuments({ isActive: true }),
      Equipment.aggregate([{ $match: { isActive: true } }, { $group: { _id: null, total: { $sum: '$quantity' }, available: { $sum: '$availableQuantity' } } }]),
      Club.countDocuments({ isApproved: true, isActive: true }),
      Booking.countDocuments(),
      Equipment.countDocuments({ isActive: true, availabilityStatus: 'available' })
    ]);
    res.json({
      success: true,
      stats: {
        totalItems,
        availableItems,
        totalUnits: unitsAgg[0]?.total || 0,
        availableUnits: unitsAgg[0]?.available || 0,
        activeClubs,
        totalBookings
      }
    });
  } catch (err) {
    next(err);
  }
};

const getStudentAnalytics = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const [total, approved, pending, active, returned, rejected] = await Promise.all([
      Booking.countDocuments({ requester: userId }),
      Booking.countDocuments({ requester: userId, status: 'approved' }),
      Booking.countDocuments({ requester: userId, status: 'pending' }),
      Booking.countDocuments({ requester: userId, status: 'checked_out' }),
      Booking.countDocuments({ requester: userId, status: 'returned' }),
      Booking.countDocuments({ requester: userId, status: 'rejected' })
    ]);
    res.json({
      success: true,
      stats: { total, approved, pending, active, returned, rejected }
    });
  } catch (err) {
    next(err);
  }
};

const getClubAnalytics = async (req, res, next) => {
  try {
    const clubId = req.user.clubId?._id || req.user.clubId;
    if (!clubId && req.user.role !== 'super_admin') {
      return res.json({
        success: true,
        stats: { totalEquipment: 0, available: 0, borrowed: 0, pendingReq: 0, overdue: 0, totalBookings: 0, utilisationRate: 0 },
        mostRequested: [],
        monthlyBookings: []
      });
    }

    const eqFilter = { isActive: true };
    const bkMatch = {};
    if (clubId) {
      const objId = new mongoose.Types.ObjectId(clubId);
      eqFilter.ownerClub = objId;
      bkMatch.ownerClub = objId;
    }

    const now = new Date();
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const [totalEquipment, available, borrowed, pendingReq, overdue, totalBookings, mostRequested, rawMonthly] = await Promise.all([
      Equipment.countDocuments(eqFilter),
      Equipment.countDocuments({ ...eqFilter, availabilityStatus: 'available' }),
      Booking.countDocuments({ ...bkMatch, status: 'checked_out' }),
      Booking.countDocuments({ ...bkMatch, status: 'pending' }),
      Booking.countDocuments({ ...bkMatch, $or: [{ status: 'overdue' }, { status: 'checked_out', returnDate: { $lt: now } }] }),
      Booking.countDocuments(bkMatch),
      Booking.aggregate([
        { $match: bkMatch },
        { $group: { _id: '$equipment', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
        { $lookup: { from: 'equipment', localField: '_id', foreignField: '_id', as: 'equipment' } },
        { $unwind: '$equipment' },
        { $project: { name: '$equipment.name', count: 1 } }
      ]),
      Booking.aggregate([
        { $match: { ...bkMatch, createdAt: { $gte: sixMonthsAgo } } },
        { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ])
    ]);

    const monthlyBookings = rawMonthly.map(item => ({
      year: item._id.year,
      month: MONTH_NAMES[(item._id.month || 1) - 1] || '—',
      count: item.count
    }));

    const utilisationRate = totalEquipment > 0
      ? Math.min(100, Math.round(((borrowed + await Booking.countDocuments({ ...bkMatch, status: 'returned' })) / Math.max(totalEquipment * 2, 1)) * 100))
      : 0;

    res.json({
      success: true,
      stats: { totalEquipment, available, borrowed, pendingReq, overdue, totalBookings, utilisationRate },
      mostRequested,
      monthlyBookings
    });
  } catch (err) {
    next(err);
  }
};

const getAdminAnalytics = async (req, res, next) => {
  try {
    const [totalUsers, totalClubs, totalEquipment, totalBookings, pendingClubs, activeBookings, pendingBookings] = await Promise.all([
      User.countDocuments(),
      Club.countDocuments({ isApproved: true }),
      Equipment.countDocuments({ isActive: true }),
      Booking.countDocuments(),
      Club.countDocuments({ isApproved: false }),
      Booking.countDocuments({ status: 'checked_out' }),
      Booking.countDocuments({ status: 'pending' })
    ]);
    res.json({
      success: true,
      stats: { totalUsers, totalClubs, totalEquipment, totalBookings, pendingClubs, activeBookings, pendingBookings }
    });
  } catch (err) {
    next(err);
  }
};

const getActivityLogs = async (req, res, next) => {
  try {
    const limit = Math.min(100, parseInt(req.query.limit, 10) || 40);
    const logs = await ActivityLog.find()
      .populate('user', 'name email role')
      .sort({ createdAt: -1 })
      .limit(limit);
    res.json({ success: true, logs });
  } catch (err) {
    next(err);
  }
};

const getSettings = async (req, res, next) => {
  try {
    let settings = await Settings.findOne({ key: 'platform' });
    if (!settings) {
      settings = await Settings.create({ key: 'platform' });
    }
    res.json({ success: true, settings });
  } catch (err) {
    next(err);
  }
};

const updateSettings = async (req, res, next) => {
  try {
    const { campusName, maxBorrowDays, escalationEmail, requireClubApproval, allowSameDayBooking } = req.body;
    const updates = {};
    if (campusName !== undefined) updates.campusName = campusName.trim();
    if (maxBorrowDays !== undefined) updates.maxBorrowDays = Math.max(1, Math.min(90, parseInt(maxBorrowDays, 10) || 7));
    if (escalationEmail !== undefined) updates.escalationEmail = escalationEmail.trim();
    if (typeof requireClubApproval === 'boolean') updates.requireClubApproval = requireClubApproval;
    if (typeof allowSameDayBooking === 'boolean') updates.allowSameDayBooking = allowSameDayBooking;

    const settings = await Settings.findOneAndUpdate(
      { key: 'platform' },
      { $set: updates },
      { new: true, upsert: true, runValidators: true }
    );
    res.json({ success: true, settings });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getPublicAnalytics,
  getStudentAnalytics,
  getClubAnalytics,
  getAdminAnalytics,
  getActivityLogs,
  getSettings,
  updateSettings
};
