const { db } = require('./db');
const doctors = require('./doctorModel');
const { today } = require('../utils/date');

function validate(b) {
  const a = {
    name: String(b.name || '').trim().slice(0, 60), age: Number(b.age),
    mobile: String(b.mobile || '').replace(/[\s-]/g, '').replace(/^(\+91|91(?=\d{10}$)|0)/, ''),
    doctor: String(b.doctor || '').trim(), visitDate: String(b.visitDate || ''), time: String(b.time || ''),
    notes: String(b.notes || '').trim().slice(0, 200)
  };
  if (!a.name) return { error: 'Patient name is required' };
  if (String(b.age).trim() === '' || !Number.isInteger(a.age) || a.age < 0 || a.age > 120) return { error: 'Age must be 0 to 120' };
  if (!/^[6-9]\d{9}$/.test(a.mobile)) return { error: 'Enter a valid 10 digit mobile number' };
  if (!doctors.exists(a.doctor)) return { error: 'Unknown doctor: ' + a.doctor };
  const d = new Date(a.visitDate + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(a.visitDate) || isNaN(d) || d.toISOString().slice(0, 10) !== a.visitDate) return { error: 'Visit date must be YYYY-MM-DD' };
  if (a.time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(a.time)) return { error: 'Time must be HH:MM (24 hour)' };
  return { a };
}

// same doctor and day, and either the same time or the same patient
const clash = (a, skipId) => db.Appointments.find(x => x.id !== skipId && x.status !== 'Cancelled' && x.doctor === a.doctor &&
  x.visitDate === a.visitDate && ((a.time && x.time === a.time) || (x.mobile === a.mobile && x.name.toLowerCase() === a.name.toLowerCase())));

const create = (a, status = 'Booked', callDate = today()) => {
  const id = db.Appointments.reduce((m, x) => Math.max(m, x.id), 0) + 1;
  db.Appointments.push({ id, ...a, status, callDate });
};

// a doctor sees only their own patients
const forUser = user => user.role === 'doctor' ? db.Appointments.filter(a => a.doctor === user.doctor) : db.Appointments;
const between = (list, from, to) => list.filter(a => a.visitDate >= from && a.visitDate <= to)
  .sort((a, b) => (a.visitDate + a.time).localeCompare(b.visitDate + b.time));

module.exports = { validate, clash, create, forUser, between };
