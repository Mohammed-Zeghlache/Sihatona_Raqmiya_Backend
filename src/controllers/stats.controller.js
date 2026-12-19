const pool = require('../config/database');

exports.get = async (req, res) => {
  const q = async (sql, params = []) => (await pool.query(sql, params)).rows;
  const [patients, doctors, pharmacies, rx, pending, dispensed] = await Promise.all([
    q('SELECT COUNT(*)::int AS n FROM patients'),
    q('SELECT COUNT(*)::int AS n FROM doctors'),
    q('SELECT COUNT(*)::int AS n FROM pharmacies'),
    q('SELECT COUNT(*)::int AS n FROM prescriptions'),
    q("SELECT COUNT(*)::int AS n FROM prescriptions WHERE status='Pending'"),
    q("SELECT COUNT(*)::int AS n FROM prescriptions WHERE status='Dispensed'"),
  ]);
  res.json({
    patients: patients[0].n,
    doctors: doctors[0].n,
    pharmacies: pharmacies[0].n,
    prescriptions: rx[0].n,
    pending: pending[0].n,
    dispensed: dispensed[0].n
  });
};
