const express = require('express');
const appointments = require('../models/appointmentModel');
const { db, save } = require('../models/db');
const { auth } = require('../middleware/auth');
const wrap = require('../utils/asyncHandler');
const { buildBook, cellText, ExcelJS } = require('../utils/excel');
const { STATUSES } = require('../config');
const { today } = require('../utils/date');

const router = express.Router();
const staff = auth('admin', 'reception');

async function sendBook(res, filename, rows) {
  res.attachment(filename);
  await buildBook({ Appointments: rows }).xlsx.write(res);
  res.end();
}

router.get('/export', staff, wrap(async (req, res) => {
  const { from = today(-29), to = today() } = req.query;
  await sendBook(res, `patients_${from}_to_${to}.xlsx`, appointments.between(db.Appointments, from, to));
}));

router.get('/template', staff, wrap((req, res) => sendBook(res, 'call_list_template.xlsx', [])));

router.post('/import', staff, express.raw({ type: () => true, limit: '2mb' }), wrap(async (req, res) => {
  const wb = new ExcelJS.Workbook();
  try { await wb.xlsx.load(req.body); } catch { return res.status(400).json({ error: 'Please upload a .xlsx file' }); }
  const ws = wb.worksheets[0], col = {};
  ws.getRow(1).eachCell((c, i) => { col[cellText(c.value).toLowerCase()] = i; });
  const missing = ['patient name','age','mobile','doctor','visit date'].filter(h => !col[h]);
  if (missing.length) return res.status(400).json({ error: 'Missing columns: ' + missing.join(', ') });
  let added = 0;
  const skipped = [];
  ws.eachRow((row, n) => {
    if (n === 1) return;
    const get = h => col[h] ? row.getCell(col[h]).value : '';
    let time = get('time');
    time = time instanceof Date ? time.toISOString().slice(11, 16) : cellText(time);
    const { a, error } = appointments.validate({
      name: cellText(get('patient name')), age: cellText(get('age')), mobile: cellText(get('mobile')),
      doctor: cellText(get('doctor')), visitDate: cellText(get('visit date')), time, notes: cellText(get('notes'))
    });
    if (error || appointments.clash(a)) return skipped.push(`Row ${n}: ${error || 'duplicate or time already taken'}`);
    const status = STATUSES.includes(cellText(get('status'))) ? cellText(get('status')) : 'Booked';
    appointments.create(a, status, cellText(get('call date')) || today());
    added++;
  });
  await save();
  res.json({ added, skipped });
}));

module.exports = router;
