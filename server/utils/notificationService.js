const Notification = require('../models/Notification');
const createNotification = async (recipientId, title, message, type, relatedBookingId) => {
  try { await Notification.create({ recipient: recipientId, title, message, type, relatedBooking: relatedBookingId }); } catch (e) { console.error('Notification error:', e.message); }
};
module.exports = createNotification;
