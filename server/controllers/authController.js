const User = require('../models/User');
const Club = require('../models/Club');
const { generateToken, setTokenCookie, clearTokenCookie } = require('../utils/generateToken');
const logActivity = require('../utils/activityLogger');

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  college: user.college,
  clubName: user.clubName,
  clubId: user.clubId || null,
  isActive: user.isActive
});

const register = async (req, res, next) => {
  try {
    const { name, email, password, college, role, clubName, clubCategory, clubDescription } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();
    const trimmedName = name?.trim();
    const trimmedCollege = college?.trim();
    const trimmedClubName = clubName?.trim();

    if (!trimmedName || !normalizedEmail || !password || !trimmedCollege) {
      return res.status(400).json({ success: false, message: 'Name, email, password, and college are required' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    const allowedRole = role === 'club_manager' ? 'club_manager' : 'student';
    if (allowedRole === 'club_manager' && !trimmedClubName) {
      return res.status(400).json({ success: false, message: 'Club name is required for club manager accounts' });
    }

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email is already registered' });
    }

    if (allowedRole === 'club_manager') {
      const existingClub = await Club.findOne({ name: { $regex: `^${trimmedClubName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' } });
      if (existingClub) {
        return res.status(400).json({ success: false, message: 'A club with that name is already registered' });
      }
    }

    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      password,
      college: trimmedCollege,
      clubName: allowedRole === 'club_manager' ? trimmedClubName : undefined,
      role: allowedRole
    });

    if (allowedRole === 'club_manager') {
      const validCategories = ['cultural', 'technical', 'sports', 'literary', 'social', 'other'];
      const category = validCategories.includes(clubCategory) ? clubCategory : 'other';
      const club = await Club.create({
        name: trimmedClubName,
        description: clubDescription?.trim() || `${trimmedClubName} campus organization`,
        college: trimmedCollege,
        category,
        manager: user._id,
        contactEmail: normalizedEmail,
        isApproved: false,
        isActive: true
      });
      user.clubId = club._id;
      await user.save();
      await logActivity(user._id, 'CLUB_CREATED', 'Club', club._id, `Club "${trimmedClubName}" registered by ${trimmedName}`);
    }

    const populatedUser = await User.findById(user._id).populate('clubId');
    const token = generateToken(user._id);
    setTokenCookie(res, token, req);
    await logActivity(user._id, 'USER_REGISTERED', 'User', user._id, `${trimmedName} registered as ${allowedRole}`);

    res.status(201).json({ success: true, token, user: sanitizeUser(populatedUser) });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: normalizedEmail }).select('+password').populate('clubId');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Your account has been deactivated. Contact campus admin.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = generateToken(user._id);
    setTokenCookie(res, token, req);
    res.json({ success: true, token, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
};

const logout = (req, res) => {
  clearTokenCookie(res, req);
  res.json({ success: true, message: 'Logged out' });
};

const getMe = async (req, res) => {
  res.json({ success: true, user: sanitizeUser(req.user) });
};

module.exports = { register, login, logout, getMe };
