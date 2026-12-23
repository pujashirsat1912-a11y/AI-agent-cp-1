const { db } = require('./db');
const users = require('./userModel');
const doctors = require('./doctorModel');
const appointments = require('./appointmentModel');
const { today } = require('../utils/date');

function samplePatients() { // SAMPLE data only (fake names and numbers)
  const first = ['Amit','Sneha','Rahul','Pooja','Suresh','Anita','Vikas','Kavita','Ganesh','Meena','Sagar','Priya'];
  const last = ['Patil','Jadhav','Shinde','Pawar','Kulkarni','Deshmukh','More','Gaikwad'];
  let n = 1;
  for (let day = -29; day <= 3; day++) {
    for (let i = 0; i < 4 + ((day + 40) * 7) % 5; i++, n++) {
      appointments.create({
        name: `${first[(n * 5) % first.length]} ${last[(n * 3) % last.length]}`, age: 5 + (n * 13) % 70,
        mobile: '90000' + String(n).padStart(5, '0'), doctor: 'Dr. Mule', visitDate: today(day),
        time: `${String(10 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`, notes: 'Sample'
      }, day < 0 ? (n % 9 === 0 ? 'No-show' : 'Visited') : 'Booked', today(Math.min(day - 1, 0)));
    }
  }
}

module.exports = function seed({ empty }) {
  doctors.create('Dr. Mule', 'General Physician');
  users.create('admin', 'admin123', 'admin');
  users.create('reception', 'recep123', 'reception');
  users.create('mule', 'mule123', 'doctor', 'Dr. Mule');
  if (!empty && !db.Appointments.length) samplePatients();
};
