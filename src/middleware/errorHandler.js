module.exports = (err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Could not save. Close hospital.xlsx if it is open in Excel, then restart the app.' });
};
