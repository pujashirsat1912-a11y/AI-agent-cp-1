const express = require('express');
const { PUBLIC_DIR } = require('./config');

const app = express();
app.use(express.json());
app.use(express.static(PUBLIC_DIR));
app.use('/api', require('./routes/authRoutes'));
app.use('/api', require('./routes/appointmentRoutes'));
app.use('/api', require('./routes/excelRoutes'));
app.use('/api', require('./routes/adminRoutes'));
app.use(require('./middleware/errorHandler'));

module.exports = app;
