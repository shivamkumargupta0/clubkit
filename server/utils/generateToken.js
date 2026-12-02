const jwt = require('jsonwebtoken');

const generateToken = (id) => jwt.sign(
  { id },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
);

const isHttpsRequest = (req) => {
  if (!req) return false;
  return Boolean(req.secure || req.headers['x-forwarded-proto'] === 'https');
};

const getCookieOptions = (req) => ({
  httpOnly: true,
  secure: isHttpsRequest(req),
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000
});

const setTokenCookie = (res, token, req) => {
  res.cookie('token', token, getCookieOptions(req));
};

const clearTokenCookie = (res, req) => {
  const { maxAge, ...clearOpts } = getCookieOptions(req);
  res.clearCookie('token', clearOpts);
};

module.exports = { generateToken, setTokenCookie, clearTokenCookie };
