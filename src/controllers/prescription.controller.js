const pool = require('../config/database');
const { logActivity } = require('../services/activity.service');
const { logDoctorHistory, logPharmacyHistory } = require('../services/history.service');
const { localDate, localTime } = require('../services/date.service');

exports.list = async (req, res) => {
  const u = req.session.user;
  let sql = `
    SELECT p.*, COALESCE(json_agg(i.*) FILTER (WHERE i.id IS NOT NULL), '[]') AS items
    FROM prescriptions p
    LEFT JOIN prescription_items i ON p.id = i.prescription_id
  `;
  const params = [];

  if (u.role === 'doctor') {
    sql += ' WHERE p.doctor_id = $1';
    params.push(u.id);
  }
  if (u.role === 'patient') {
    sql += ' WHERE p.patient_id = $1';
    params.push(u.id);
  }
  if (u.role === 'pharmacy') {
    sql += " WHERE p.pharmacy_id = $1 OR p.status = 'Pending'";
    params.push(u.id);
  }

  // Newest first by date then time
  sql += ' GROUP BY p.id ORDER BY p.issued_date DESC NULLS LAST, p.issued_time DESC NULLS LAST, p.id DESC';

  const { rows } = await pool.query(sql, params);
  res.json(rows);
};

exports.create = async (req, res) => {
  const r = req.body;

  if (!r.patient_id) {
    return res.status(400).json({ error: 'Missing patient_id. Please select a valid patient.' });
  }

  const { rows: maxRows } = await pool.query(
    `SELECT COALESCE(MAX(CAST(SUBSTRING(id FROM 4) AS INT)),0) AS max FROM prescriptions`
  );
  const id = 'RX-' + (Number(maxRows[0].max) + 1);

  // Prefer date/time from the doctor's PC (sent by frontend). Fallback to server local clock.
  const issuedDate = (r.issued_date && String(r.issued_date).slice(0, 10)) || localDate();
  const issuedTime = (r.issued_time && String(r.issued_time).slice(0, 5)) || localTime();

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Try with issued_time first; if column missing, fall back without it
    try {
      await client.query(`
        INSERT INTO prescriptions
          (id, patient_id, doctor_id, issued_date, issued_time, valid_until, diagnosis, note, status)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'Pending')`,
        [id, r.patient_id, req.session.user.id, issuedDate, issuedTime, r.valid_until, r.diagnosis, r.note || null]
      );
    } catch (colErr) {
      if (String(colErr.message).includes('issued_time')) {
        await client.query(`
          INSERT INTO prescriptions
            (id, patient_id, doctor_id, issued_date, valid_until, diagnosis, note, status)
          VALUES ($1,$2,$3,$4,$5,$6,$7,'Pending')`,
          [id, r.patient_id, req.session.user.id, issuedDate, r.valid_until, r.diagnosis, r.note || null]
        );
      } else {
        throw colErr;
      }
    }

    for (const item of (r.items || [])) {
      await client.query(`
        INSERT INTO prescription_items (prescription_id, name, dose, freq, duration, notes)
        VALUES ($1,$2,$3,$4,$5,$6)`,
        [id, item.name, item.dose, item.freq, item.duration, item.notes || null]);
    }

    await client.query('COMMIT');
    await logActivity(`${req.session.user.name} issued ${id}`);
    await logDoctorHistory(req.session.user.id, r.patient_id, id, 'prescription_issued', `Issued ${id} — ${r.diagnosis}`);

    res.status(201).json({ id, issued_date: issuedDate, issued_time: issuedTime });
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

exports.dispense = async (req, res) => {
  const { rows } = await pool.query(`
    UPDATE prescriptions
    SET status='Dispensed', pharmacy_id=$1, dispensed_at=now()
    WHERE id=$2 AND status='Pending'
    RETURNING *`,
    [req.session.user.id, req.params.id]);
  if (!rows[0]) return res.status(400).json({ error: 'Not pending or not found' });

  await logActivity(`${req.session.user.name} dispensed ${req.params.id}`);
  await logPharmacyHistory(req.session.user.id, rows[0].patient_id, req.params.id, 'prescription_dispensed', `Dispensed ${req.params.id}`);

  res.json(rows[0]);
};
