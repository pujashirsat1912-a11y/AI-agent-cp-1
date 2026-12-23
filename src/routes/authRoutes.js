const router = require('express').Router();
const users = require('../models/userModel');
const doctors = require('../models/doctorModel');
const { auth, startSession, endSession } = require('../middleware/auth');
const { STATUSES } = require('../config');
const { today } = require('../utils/date');

const fails = new Map();

router.post('/login', (req, res) => {
  const f = fails.get(req.ip) || { n: 0, at: 0 };
  if (f.n >= 5 && Date.now() - f.at < 60000) return res.status(429).json({ error: 'Too many attempts. Wait 1 minute.' });
  const { username, password } = req.body || {};
  const user = users.find(username);
  if (!user || !users.checkPassword(user, password)) {
    fails.set(req.ip, { n: f.n + 1, at: Date.now() });
    return res.status(401).json({ error: 'Wrong username or password' });
  }
  fails.delete(req.ip);
  res.cookie('sid', startSession(username), { httpOnly: true, sameSite: 'strict' }).json({ ok: true });
});

router.post('/logout', auth(), (req, res) => {
  endSession(req.token);
  res.clearCookie('sid').json({ ok: true });
});

router.get('/me', auth(), (req, res) => res.json({
  username: req.user.username, role: req.user.role, doctor: req.user.doctor, today: today(),
  doctors: doctors.list(), statuses: STATUSES, users: req.user.role === 'admin' ? users.list() : []
}));

module.exports = router;
