const User = require('../models/User');
const Club = require('../models/Club');
const logActivity = require('../utils/activityLogger');

const escapeRegex = (str = '') => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getProfile = async (req, res) => {
  res.json({ success: true, user: req.user });
};

const updateProfile = async (req, res, next) => {
  try {
    const { name, college, clubName } = req.body;
    const updates = {};
    if (name !== undefined && name.trim()) updates.name = name.trim();
    if (college !== undefined && college.trim()) updates.college = college.trim();
    if (clubName !== undefined) updates.clubName = clubName.trim();

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true }).populate('clubId');
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const { role, search } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (search && search.trim()) {
      const safe = escapeRegex(search.trim());
      filter.$or = [
        { name: { $regex: safe, $options: 'i' } },
        { email: { $regex: safe, $options: 'i' } },
        { college: { $regex: safe, $options: 'i' } }
      ];
    }
    const users = await User.find(filter).select('-password').populate('clubId', 'name isApproved').sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (err) {
    next(err);
  }
};

const createUser = async (req, res, next) => {
  try {
    const { name, email, password, college, role = 'student', clubId, clubName, clubCategory, isActive = true } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();
    const trimmedName = name?.trim();
    const trimmedCollege = college?.trim() || 'ClubKit University';

    if (!trimmedName || !normalizedEmail || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({ success: false, message: 'Invalid email address' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    const validRoles = ['student', 'club_manager', 'super_admin'];
    const targetRole = validRoles.includes(role) ? role : 'student';

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({ success: false, message: 'A user with this email already exists' });
    }

    let linkedClubId = undefined;
    let resolvedClubName = clubName?.trim() || undefined;

    if (targetRole === 'club_manager') {
      if (clubId) {
        const existingClub = await Club.findById(clubId);
        if (!existingClub) {
          return res.status(404).json({ success: false, message: 'Selected club not found' });
        }
        linkedClubId = existingClub._id;
        resolvedClubName = existingClub.name;
      } else if (resolvedClubName) {
        const existingByName = await Club.findOne({ name: { $regex: `^${escapeRegex(resolvedClubName)}$`, $options: 'i' } });
        if (existingByName) {
          linkedClubId = existingByName._id;
          resolvedClubName = existingByName.name;
        }
      } else {
        return res.status(400).json({ success: false, message: 'Please select an existing club or enter a new club name for the manager' });
      }
    }

    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      password,
      college: trimmedCollege,
      role: targetRole,
      clubId: linkedClubId,
      clubName: resolvedClubName,
      isActive: Boolean(isActive)
    });

    if (targetRole === 'club_manager' && !linkedClubId && resolvedClubName) {
      const validCategories = ['cultural', 'technical', 'sports', 'literary', 'social', 'other'];
      const newClub = await Club.create({
        name: resolvedClubName,
        description: `${resolvedClubName} campus organization`,
        college: trimmedCollege,
        category: validCategories.includes(clubCategory) ? clubCategory : 'other',
        manager: user._id,
        contactEmail: normalizedEmail,
        isApproved: true,
        isActive: true
      });
      user.clubId = newClub._id;
      await user.save();
      await logActivity(req.user._id, 'CLUB_CREATED', 'Club', newClub._id, `Club "${resolvedClubName}" created for ${trimmedName}`);
    }

    const created = await User.findById(user._id).select('-password').populate('clubId', 'name isApproved');
    await logActivity(req.user._id, 'USER_CREATED', 'User', user._id, `Admin created ${targetRole} account for ${trimmedName} (${normalizedEmail})`);
    res.status(201).json({ success: true, user: created });
  } catch (err) {
    next(err);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const { name, college, role, clubId, clubName, isActive, password } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if (name !== undefined && name.trim()) user.name = name.trim();
    if (college !== undefined && college.trim()) user.college = college.trim();
    if (typeof isActive === 'boolean') {
      if (user._id.toString() === req.user._id.toString() && !isActive) {
        return res.status(400).json({ success: false, message: 'You cannot deactivate your own active admin account' });
      }
      user.isActive = isActive;
    }
    if (role && ['student', 'club_manager', 'super_admin'].includes(role)) {
      user.role = role;
    }
    if (clubId !== undefined) {
      user.clubId = clubId || undefined;
    }
    if (clubName !== undefined) {
      user.clubName = clubName;
    }
    if (password && password.length >= 6) {
      user.password = password;
    }

    await user.save();
    const updated = await User.findById(user._id).select('-password').populate('clubId', 'name isApproved');
    await logActivity(req.user._id, 'USER_UPDATED', 'User', user._id, `Admin updated user ${user.email}`);
    res.json({ success: true, user: updated });
  } catch (err) {
    next(err);
  }
};

const setUserStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body;
    if (req.params.id === req.user._id.toString() && isActive === false) {
      return res.status(400).json({ success: false, message: 'You cannot deactivate your own account' });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { isActive }, { new: true }).select('-password').populate('clubId', 'name');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    await logActivity(req.user._id, 'USER_STATUS_UPDATED', 'User', user._id, `${user.email} ${isActive ? 'activated' : 'deactivated'}`);
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

const changeRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['student', 'club_manager'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role (super_admin cannot be assigned via quick dropdown)' });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password').populate('clubId', 'name');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    await logActivity(req.user._id, 'USER_ROLE_CHANGED', 'User', user._id, `${user.email} role changed to ${role}`);
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

module.exports = { getProfile, updateProfile, getAllUsers, createUser, updateUser, setUserStatus, changeRole };
