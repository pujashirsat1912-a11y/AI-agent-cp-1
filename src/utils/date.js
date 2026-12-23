// Dates are always India time, whatever the computer is set to
exports.today = (offset = 0) => new Date(Date.now() + offset * 864e5).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
