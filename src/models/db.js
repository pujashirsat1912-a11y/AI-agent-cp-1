// Excel file storage
const fs = require('fs');
const { DATA_DIR, DB_FILE } = require('../config');
const { SHEETS, buildBook, cellText, ExcelJS } = require('../utils/excel');

const db = { Appointments: [], Doctors: [], Users: [] };
let queue = Promise.resolve();

function save() { // one write at a time, via a temp file so a crash cannot corrupt the data
  const job = queue.then(async () => {
    await buildBook(db).xlsx.writeFile(DB_FILE + '.tmp');
    fs.renameSync(DB_FILE + '.tmp', DB_FILE);
  });
  queue = job.catch(() => {});
  return job;
}

// returns false when there is no data file yet
async function load() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) return false;
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(DB_FILE);
  for (const [sheet, cols] of Object.entries(SHEETS)) {
    wb.getWorksheet(sheet).eachRow((row, n) => {
      if (n > 1) db[sheet].push(Object.fromEntries(cols.map(([, key], i) => [key, cellText(row.getCell(i + 1).value)])));
    });
  }
  db.Appointments.forEach(a => { a.id = Number(a.id); a.age = Number(a.age); });
  return true;
}

module.exports = { db, save, load };
