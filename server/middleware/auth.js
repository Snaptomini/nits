const crypto = require('crypto');

const tokens = new Map();

function createToken() {
  const token = crypto.randomBytes(32).toString('hex');
  tokens.set(token, Date.now() + 864e5); // 24 hours
  return token;
}

function revokeToken(token) {
  if (token) tokens.delete(token);
}

function auth(req, res, next) {
  const token = req.get('x-token');
  const expiry = tokens.get(token);
  if (expiry && expiry > Date.now()) {
    return next();
  }
  if (token) tokens.delete(token);
  return res.status(401).json({ error: 'Login karo' });
}

module.exports = { createToken, revokeToken, auth };
