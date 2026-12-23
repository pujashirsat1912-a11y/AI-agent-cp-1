const router = require('express').Router();
const appointments = require('../models/appointmentModel');
const { save } = require('../models/db');
const { auth } = require('../middleware/auth');
const wrap = require('../utils/asyncHandler');
const { STATUSES } = require('../config');
const { today } = require('../utils/date');

router.get('/appointments', auth(), (req, res) => {
  const { from = today(), to = from } = req.query;
  res.json(appointments.between(appointments.forUser(req.user), from, to));
});

router.get('/stats', auth(), (req, res) => {
  const list = appointments.forUser(req.user), t = today();
  const days = Array.from({ length: 30 }, (_, i) => today(i - 29));
  const live = list.filter(a => a.status !== 'Cancelled');
  res.json({
    callsToday: list.filter(a => a.callDate === t).length,
    today: live.filter(a => a.visitDate === t).length,
    waiting: list.filter(a => a.visitDate === t && a.status === 'Booked').length,
    month: live.filter(a => a.visitDate >= days[0] && a.visitDate <= t).length,
    daily: days.map(date => ({ date, count: live.filter(a => a.visitDate === date).length }))
  });
});

router.post('/appointments', auth('admin', 'reception'), wrap(async (req, res) => {
  const { a, error } = appointments.validate(req.body);
  if (error) return res.status(400).json({ error });
  if (a.visitDate < today()) return res.status(400).json({ error: 'Visit date cannot be in the past' });
  if (appointments.clash(a)) return res.status(409).json({ error: 'That time is taken, or this patient is already booked that day' });
  appointments.create(a);
  await save();
  res.json({ ok: true });
}));

router.patch('/appointments/:id', auth(), wrap(async (req, res) => {
  const a = appointments.forUser(req.user).find(x => x.id === Number(req.params.id));
  if (!a) return res.status(404).json({ error: 'Not found' });
  if (!STATUSES.includes(req.body.status)) return res.status(400).json({ error: 'Bad status' });
  if (a.status === 'Cancelled' && req.body.status !== 'Cancelled' && appointments.clash(a, a.id))
    return res.status(409).json({ error: 'That slot has since been booked' });
  a.status = req.body.status;
  await save();
  res.json({ ok: true });
}));

module.exports = router;
