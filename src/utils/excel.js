const ExcelJS = require('exceljs');

// column: [header, key, width]
const SHEETS = {
  Appointments: [['ID','id',8],['Patient Name','name',24],['Age','age',6],['Mobile','mobile',14],['Doctor','doctor',18],
    ['Visit Date','visitDate',13],['Time','time',8],['Status','status',12],['Call Date','callDate',13],['Notes','notes',30]],
  Doctors: [['Name','name',24],['Speciality','speciality',24]],
  Users: [['Username','username',16],['Role','role',12],['Salt','salt',34],['Hash','hash',130],['Doctor','doctor',24]]
};

function buildBook(sheets) {
  const wb = new ExcelJS.Workbook();
  for (const [sheet, rows] of Object.entries(sheets)) {
    const ws = wb.addWorksheet(sheet, { views: [{ state: 'frozen', ySplit: 1 }] });
    ws.columns = SHEETS[sheet].map(([header, key, width]) => ({ header, key, width }));
    ws.addRows(rows);
    ws.getRow(1).font = { bold: true };
    ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: SHEETS[sheet].length } };
    if (sheet === 'Appointments') ws.getColumn('mobile').numFmt = '@';
  }
  return wb;
}

const cellText = v => v == null ? '' : v instanceof Date ? v.toISOString().slice(0, 10) : String(v.text ?? v.result ?? v).trim();

module.exports = { SHEETS, buildBook, cellText, ExcelJS };
