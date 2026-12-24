const crypto = require('crypto');
const express = require('express');
const { createToken, revokeToken } = require('../middleware/auth');

const router = express.Router();
const tries = new Map();

const sha256 = (value) => crypto.createHash('sha256').update(String(value)).digest();

router.post('/login', (req, res) => {
  const ip = req.ip;
  let attempt = tries.get(ip);
  if (!attempt || Date.now() > attempt.until) {
    attempt = { n: 0, until: Date.now() + 9e5 };
  }
  if (attempt.n >= 10) {
    return res.status(429).json({ error: '15 minute baad try karo' });
  }

  const submitted = req.body?.password ?? '';
  if (!crypto.timingSafeEqual(sha256(submitted), sha256(process.env.ADMIN_PASSWORD))) {
    attempt.n += 1;
    tries.set(ip, attempt);
    return res.status(401).json({ error: 'Galat password' });
  }

  tries.delete(ip);
  return res.json({ token: createToken() });
});

router.post('/logout', (req, res) => {
  revokeToken(req.get('x-token'));
  return res.json({ ok: true });
});

module.exports = router;
