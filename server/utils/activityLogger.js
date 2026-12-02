const ActivityLog = require('../models/ActivityLog');
const logActivity = async (userId, action, entityType, entityId, description) => {
  try { await ActivityLog.create({ user: userId, action, entityType, entityId: entityId?.toString(), description }); } catch (e) { console.error('Activity log error:', e.message); }
};
module.exports = logActivity;
