const { db } = require('./db');

module.exports = {
  list: () => db.Doctors,
  exists: name => db.Doctors.some(d => d.name === name),
  create: (name, speciality) => db.Doctors.push({ name, speciality })
};
