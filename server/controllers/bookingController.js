const Booking = require('../models/Booking');
const Equipment = require('../models/Equipment');
const Club = require('../models/Club');
const logActivity = require('../utils/activityLogger');
const createNotification = require('../utils/notificationService');

const getLocalTodayStr = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

const checkAvailability = async (equipmentId, quantity, startDate, returnDate, excludeBookingId = null) => {
  const filter = {
    equipment: equipmentId,
    status: { $in: ['approved', 'checked_out'] },
    startDate: { $lte: new Date(returnDate) },
    returnDate: { $gte: new Date(startDate) }
  };
  if (excludeBookingId) filter._id = { $ne: excludeBookingId };
  const overlapping = await Booking.find(filter);
  const booked = overlapping.reduce((sum, b) => sum + b.quantity, 0);
  const equipment = await Equipment.findById(equipmentId);
  if (!equipment) return false;
  return equipment.quantity - booked >= quantity;
};

const createBooking = async (req, res, next) => {
  try {
    const resolvedEquipmentId = req.body.equipmentId || req.body.equipment;
    const { quantity, startDate, returnDate, eventName, purpose, notes } = req.body;

    if (!resolvedEquipmentId || !quantity || !startDate || !returnDate || !eventName?.trim() || !purpose?.trim()) {
      return res.status(400).json({ success: false, message: 'All required fields must be provided' });
    }

    const startStr = String(startDate).slice(0, 10);
    const returnStr = String(returnDate).slice(0, 10);
    if (startStr < getLocalTodayStr()) {
      return res.status(400).json({ success: false, message: 'Start date cannot be in the past' });
    }
    if (new Date(returnDate) <= new Date(startDate) && returnStr <= startStr) {
      return res.status(400).json({ success: false, message: 'Return date must be after start date' });
    }

    const parsedQty = parseInt(quantity, 10);
    if (!parsedQty || parsedQty < 1) {
      return res.status(400).json({ success: false, message: 'Quantity must be at least 1' });
    }

    const equipment = await Equipment.findById(resolvedEquipmentId).populate('ownerClub');
    if (!equipment || !equipment.isActive) {
      return res.status(404).json({ success: false, message: 'Equipment not found' });
    }
    if (equipment.availabilityStatus !== 'available') {
      return res.status(400).json({ success: false, message: `Equipment is currently ${equipment.availabilityStatus}` });
    }
    if (parsedQty > equipment.quantity) {
      return res.status(400).json({ success: false, message: `Only ${equipment.quantity} unit(s) total in inventory` });
    }

    const isAvailable = await checkAvailability(resolvedEquipmentId, parsedQty, startDate, returnDate);
    if (!isAvailable) {
      return res.status(400).json({ success: false, message: 'Equipment is already booked for the selected dates' });
    }

    const booking = await Booking.create({
      requester: req.user._id,
      equipment: resolvedEquipmentId,
      ownerClub: equipment.ownerClub._id,
      quantity: parsedQty,
      startDate,
      returnDate,
      eventName: eventName.trim(),
      purpose: purpose.trim(),
      notes: notes?.trim() || ''
    });

    const club = await Club.findById(equipment.ownerClub._id);
    if (club?.manager) {
      await createNotification(
        club.manager,
        'New Booking Request',
        `${req.user.name} requested "${equipment.name}" for "${eventName.trim()}"`,
        'general',
        booking._id
      );
    }
    await logActivity(req.user._id, 'BOOKING_CREATED', 'Booking', booking._id, `${req.user.name} requested ${parsedQty}x "${equipment.name}"`);

    const populated = await Booking.findById(booking._id)
      .populate('equipment', 'name images category')
      .populate('ownerClub', 'name');
    res.status(201).json({ success: true, booking: populated });
  } catch (err) {
    next(err);
  }
};

const getMyBookings = async (req, res, next) => {
  try {
    const { status, limit } = req.query;
    const filter = { requester: req.user._id };
    if (status) filter.status = status;
    let query = Booking.find(filter)
      .populate('equipment', 'name images category location')
      .populate('ownerClub', 'name contactEmail')
      .sort({ createdAt: -1 });
    if (limit) query = query.limit(parseInt(limit, 10));
    const bookings = await query;
    res.json({ success: true, bookings });
  } catch (err) {
    next(err);
  }
};

const getReceivedBookings = async (req, res, next) => {
  try {
    const clubId = req.user.clubId?._id || req.user.clubId;
    if (!clubId && req.user.role !== 'super_admin') {
      return res.json({ success: true, bookings: [] });
    }
    const { status, limit } = req.query;
    const filter = {};
    if (clubId) filter.ownerClub = clubId;
    if (status) filter.status = status;
    let query = Booking.find(filter)
      .populate('requester', 'name email college clubName')
      .populate('equipment', 'name images category location')
      .sort({ createdAt: -1 });
    if (limit) query = query.limit(parseInt(limit, 10));
    const bookings = await query;
    res.json({ success: true, bookings });
  } catch (err) {
    next(err);
  }
};

const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('requester', 'name email college clubName')
      .populate('equipment', 'name images category condition location')
      .populate('ownerClub', 'name contactEmail');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    const isOwner = booking.requester._id.toString() === req.user._id.toString();
    const userClubId = req.user.clubId?._id?.toString() || req.user.clubId?.toString();
    const isManager = userClubId && booking.ownerClub._id.toString() === userClubId;
    const isAdmin = req.user.role === 'super_admin';
    if (!isOwner && !isManager && !isAdmin) return res.status(403).json({ success: false, message: 'Forbidden' });
    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
};

const approveBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('equipment').populate('requester', 'name email');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.status !== 'pending') return res.status(400).json({ success: false, message: 'Booking is not pending' });
    const managerClubId = req.user.clubId?._id?.toString() || req.user.clubId?.toString();
    if (booking.ownerClub.toString() !== managerClubId && req.user.role !== 'super_admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const isAvailable = await checkAvailability(booking.equipment._id, booking.quantity, booking.startDate, booking.returnDate, booking._id);
    if (!isAvailable) {
      return res.status(400).json({ success: false, message: 'Insufficient units available for these dates due to another approved booking' });
    }

    await Booking.findByIdAndUpdate(req.params.id, { status: 'approved' });
    await createNotification(
      booking.requester._id,
      'Booking Approved!',
      `Your request for "${booking.equipment.name}" (${booking.eventName}) has been approved.`,
      'booking_approved',
      booking._id
    );
    await logActivity(req.user._id, 'BOOKING_APPROVED', 'Booking', booking._id, `Approved ${booking.requester.name}'s request for "${booking.equipment.name}"`);
    res.json({ success: true, message: 'Booking approved' });
  } catch (err) {
    next(err);
  }
};

const rejectBooking = async (req, res, next) => {
  try {
    const { rejectionReason } = req.body;
    if (!rejectionReason?.trim()) return res.status(400).json({ success: false, message: 'Rejection reason required' });
    const booking = await Booking.findById(req.params.id).populate('equipment', 'name').populate('requester', 'name');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (!['pending', 'approved'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: 'Cannot reject this booking' });
    }
    const managerClubId = req.user.clubId?._id?.toString() || req.user.clubId?.toString();
    if (booking.ownerClub.toString() !== managerClubId && req.user.role !== 'super_admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    await Booking.findByIdAndUpdate(req.params.id, { status: 'rejected', rejectionReason: rejectionReason.trim() });
    await createNotification(
      booking.requester._id,
      'Booking Rejected',
      `Your request for "${booking.equipment.name}" was rejected: ${rejectionReason.trim()}`,
      'booking_rejected',
      booking._id
    );
    await logActivity(req.user._id, 'BOOKING_REJECTED', 'Booking', booking._id, `Rejected request for "${booking.equipment.name}"`);
    res.json({ success: true, message: 'Booking rejected' });
  } catch (err) {
    next(err);
  }
};

const checkoutBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('equipment');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.status !== 'approved') return res.status(400).json({ success: false, message: 'Booking must be approved before checkout' });
    const managerClubId = req.user.clubId?._id?.toString() || req.user.clubId?.toString();
    if (booking.ownerClub.toString() !== managerClubId && req.user.role !== 'super_admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await Booking.findByIdAndUpdate(req.params.id, { status: 'checked_out', checkoutDate: new Date() });
    if (booking.equipment) {
      const nextAvail = Math.max(0, (booking.equipment.availableQuantity ?? booking.equipment.quantity) - booking.quantity);
      await Equipment.findByIdAndUpdate(booking.equipment._id, { availableQuantity: nextAvail });
    }
    await logActivity(req.user._id, 'BOOKING_CHECKOUT', 'Booking', booking._id, `Checked out ${booking.quantity}x "${booking.equipment?.name || 'equipment'}"`);
    res.json({ success: true, message: 'Checkout recorded' });
  } catch (err) {
    next(err);
  }
};

const returnBooking = async (req, res, next) => {
  try {
    let { returnCondition, damageNotes } = req.body;
    if (!returnCondition) return res.status(400).json({ success: false, message: 'Return condition required' });
    if (returnCondition === 'needs_repair') returnCondition = 'damaged';

    const booking = await Booking.findById(req.params.id).populate('equipment').populate('requester', 'name');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (!['checked_out', 'overdue'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: 'Equipment is not currently checked out' });
    }
    const managerClubId = req.user.clubId?._id?.toString() || req.user.clubId?.toString();
    if (booking.ownerClub.toString() !== managerClubId && req.user.role !== 'super_admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await Booking.findByIdAndUpdate(req.params.id, {
      status: 'returned',
      actualReturnDate: new Date(),
      returnCondition,
      damageNotes: damageNotes?.trim() || ''
    });

    if (booking.equipment) {
      const restoredAvail = Math.min(booking.equipment.quantity, (booking.equipment.availableQuantity ?? 0) + booking.quantity);
      await Equipment.findByIdAndUpdate(booking.equipment._id, { availableQuantity: restoredAvail });
    }

    if (damageNotes?.trim()) {
      await createNotification(
        booking.requester._id,
        'Return Issue Noted',
        `Issue noted on "${booking.equipment?.name}": ${damageNotes.trim()}`,
        'issue_reported',
        booking._id
      );
    }
    await logActivity(req.user._id, 'BOOKING_RETURNED', 'Booking', booking._id, `Returned "${booking.equipment?.name}" (${returnCondition})`);
    res.json({ success: true, message: 'Return recorded' });
  } catch (err) {
    next(err);
  }
};

const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('equipment', 'name');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.requester.toString() !== req.user._id.toString() && req.user.role !== 'super_admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (!['pending', 'approved'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: 'Cannot cancel this booking' });
    }
    await Booking.findByIdAndUpdate(req.params.id, { status: 'cancelled' });
    await logActivity(req.user._id, 'BOOKING_CANCELLED', 'Booking', booking._id, `Cancelled request for "${booking.equipment?.name}"`);
    res.json({ success: true, message: 'Booking cancelled' });
  } catch (err) {
    next(err);
  }
};

const getAllBookings = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 25 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 25));
    const skip = (parsedPage - 1) * parsedLimit;
    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate('requester', 'name email')
        .populate('equipment', 'name category')
        .populate('ownerClub', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parsedLimit),
      Booking.countDocuments(filter)
    ]);
    res.json({ success: true, bookings, total, page: parsedPage, pages: Math.ceil(total / parsedLimit) });
  } catch (err) {
    next(err);
  }
};

module.exports = { createBooking, getMyBookings, getReceivedBookings, getBookingById, approveBooking, rejectBooking, checkoutBooking, returnBooking, cancelBooking, getAllBookings };
