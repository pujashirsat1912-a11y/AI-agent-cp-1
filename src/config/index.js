const path = require('path');
const ROOT = path.join(__dirname, '..', '..');

module.exports = {
  PORT: process.env.PORT || 3000,
  DATA_DIR: path.join(ROOT, 'data'),
  DB_FILE: path.join(ROOT, 'data', 'hospital.xlsx'),
  PUBLIC_DIR: path.join(ROOT, 'public'),
  STATUSES: ['Booked', 'Visited', 'Cancelled', 'No-show']
};
