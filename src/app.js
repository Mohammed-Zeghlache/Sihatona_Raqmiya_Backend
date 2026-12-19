const express = require('express');
const session = require('express-session');
const PgSession = require('connect-pg-simple')(session);
const cors = require('cors');

const pool = require('./config/database');
const logger = require('./middleware/logger');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

/* ---------- Middleware ---------- */
app.use(express.json());
app.use(cors({
  origin: ['http://localhost:5173'],
  credentials: true
}));

app.use(session({
  store: new PgSession({ pool, tableName: 'session' }),
  secret: process.env.SESSION_SECRET || 'secret',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: false, maxAge: 1000 * 60 * 60 * 8 }
}));
app.use(logger);

/* ---------- Routes ---------- */
app.use('/api', require('./routes/auth.routes'));            // /login /login/reception /me /logout
app.use('/api/patients', require('./routes/patient.routes'));
app.use('/api/doctors', require('./routes/doctor.routes'));
app.use('/api/pharmacies', require('./routes/pharmacy.routes'));
app.use('/api/prescriptions', require('./routes/prescription.routes'));
app.use('/api/queue', require('./routes/queue.routes'));
app.use('/api/history', require('./routes/history.routes'));
app.use('/api/visits', require('./routes/visit.routes'));
app.use('/api/activity', require('./routes/activity.routes'));
app.use('/api/stats', require('./routes/stats.routes'));

/* ---------- Errors ---------- */
app.use(notFound);
app.use(errorHandler);

module.exports = app;
