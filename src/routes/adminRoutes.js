const router = require('express').Router();
const users = require('../models/userModel');
const doctors = require('../models/doctorModel');
const { save } = require('../models/db');
const { auth } = require('../middleware/auth');
const wrap = require('../utils/asyncHandler');

router.post('/doctors', auth('admin'), wrap(async (req, res) => {
  const name = String(req.body.name || '').trim(), speciality = String(req.body.speciality || '').trim();
  const username = String(req.body.username || '').trim().toLowerCase(), password = String(req.body.password || '');
  if (!name || !username || password.length < 6) return res.status(400).json({ error: 'Name, username and password (6+ characters) are required' });
  if (doctors.exists(name) || users.find(username)) return res.status(409).json({ error: 'Doctor or username already exists' });
  doctors.create(name, speciality);
  users.create(username, password, 'doctor', name);
  await save();
  res.json({ ok: true });
}));

router.post('/password', auth('admin'), wrap(async (req, res) => {
  const user = users.find(req.body.username);
  const password = String(req.body.password || '');
  if (!user || password.length < 6) return res.status(400).json({ error: 'Pick a user and a password of 6+ characters' });
  users.setPassword(user, password);
  await save();
  res.json({ ok: true });
}));

module.exports = router;
