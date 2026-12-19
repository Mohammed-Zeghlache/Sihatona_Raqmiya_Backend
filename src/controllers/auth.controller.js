const bcrypt = require('bcrypt');
const pool = require('../config/database');

exports.login = async (req, res) => {
  const { role, name, password } = req.body;
  let user = null;

  if (role === 'patient') {
    const { rows } = await pool.query('SELECT * FROM patients WHERE lower(id) = lower($1)', [name]);
    const p = rows[0];
    if (p) {
      const check = await pool.query('SELECT ($1 = crypt($2, $1)) AS match', [p.code_hash, password]);
      if (check.rows[0].match) user = { id: p.id, name: p.name, role: 'patient' };
    }
  } else if (role === 'doctor') {
    const clean = name.replace(/^dr\.?\s+/i, '').trim();
    const { rows } = await pool.query(
      'SELECT * FROM doctors WHERE lower(name) = lower($1) OR lower(name) = lower($2)',
      [clean, 'Dr. ' + clean]
    );
    const d = rows[0];
    if (d && await bcrypt.compare(password, d.password_hash)) {
      user = { id: d.id, name: d.name.replace(/^dr\.?\s+/i, ''), role: 'doctor', specialty: d.specialty };
    }
  } else if (role === 'pharmacy') {
    const { rows } = await pool.query('SELECT * FROM pharmacies WHERE lower(pharmacist) = lower($1)', [name]);
    const p = rows[0];
    if (p && await bcrypt.compare(password, p.password_hash)) {
      user = { id: p.id, name: p.pharmacist, role: 'pharmacy' };
    }
  } else if (role === 'admin') {
    const { rows } = await pool.query('SELECT * FROM admins WHERE lower(name) = lower($1)', [name]);
    const a = rows[0];
    if (a && await bcrypt.compare(password, a.password_hash)) {
      user = { id: a.id, name: a.name, role: 'admin' };
    }
  }

  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  req.session.user = user;
  res.json({ user });
};

exports.loginReception = (req, res) => {
  req.session.user = { id: 'REC-1', name: 'Reception Desk', role: 'reception' };
  res.json({ user: req.session.user });
};

exports.me = (req, res) => {
  if (!req.session.user) return res.status(401).json({ error: 'Not authenticated' });
  res.json({ user: req.session.user });
};

exports.logout = (req, res) => req.session.destroy(() => res.json({ ok: true }));
