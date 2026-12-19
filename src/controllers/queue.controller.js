const pool = require('../config/database');
const { logDoctorHistory } = require('../services/history.service');

exports.list = async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM reception_queue ORDER BY id DESC');
  res.json(rows);
};

exports.create = async (req, res) => {
  const { patient_id, note } = req.body;
  const { rows: maxRows } = await pool.query(
    `SELECT COALESCE(MAX(CAST(SUBSTRING(id FROM 4) AS INT)),0) AS max FROM reception_queue`
  );
  const id = 'RQ-' + (Number(maxRows[0].max) + 1);
  await pool.query(
    `INSERT INTO reception_queue (id, patient_id, note, status) VALUES ($1,$2,$3,'waiting')`,
    [id, patient_id, note || null]
  );
  res.status(201).json({ id });
};

exports.accept = async (req, res) => {
  const q = await pool.query('SELECT patient_id FROM reception_queue WHERE id=$1', [req.params.id]);
  await pool.query(
    `UPDATE reception_queue SET status='accepted', doctor_id=$1, accepted_at=now() WHERE id=$2`,
    [req.session.user.id, req.params.id]
  );
  if (q.rows[0]) {
    await logDoctorHistory(req.session.user.id, q.rows[0].patient_id, null, 'patient_accepted', 'Accepted patient from queue');
  }
  res.json({ ok: true });
};

exports.decline = async (req, res) => {
  const q = await pool.query('SELECT patient_id FROM reception_queue WHERE id=$1', [req.params.id]);
  await pool.query(
    `UPDATE reception_queue SET status='declined', declined_at=now() WHERE id=$1`,
    [req.params.id]
  );
  if (q.rows[0]) {
    await logDoctorHistory(req.session.user.id, q.rows[0].patient_id, null, 'patient_declined', 'Declined patient from queue');
  }
  res.json({ ok: true });
};

exports.done = async (req, res) => {
  await pool.query(`UPDATE reception_queue SET status='done' WHERE id=$1`, [req.params.id]);
  res.json({ ok: true });
};
