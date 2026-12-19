const pool = require('../config/database');
const { logDoctorHistory } = require('../services/history.service');
const { localDate, localTime } = require('../services/date.service');

exports.listByPatient = async (req, res) => {
  const { rows } = await pool.query(
    'SELECT * FROM visits WHERE patient_id=$1 ORDER BY visit_date DESC, visit_time DESC NULLS LAST',
    [req.params.patientId]
  );
  res.json(rows);
};

exports.create = async (req, res) => {
  const v = req.body;
  const visitDate = (v.visit_date && String(v.visit_date).slice(0, 10)) || localDate();
  const visitTime = (v.visit_time && String(v.visit_time).slice(0, 5)) || localTime();

  try {
    await pool.query(
      `INSERT INTO visits (patient_id, doctor_id, visit_date, visit_time, reason, diagnosis, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [v.patient_id, req.session.user.id, visitDate, visitTime, v.reason, v.diagnosis, v.notes]
    );
  } catch (colErr) {
    // If visit_time column does not exist yet
    if (String(colErr.message).includes('visit_time')) {
      await pool.query(
        `INSERT INTO visits (patient_id, doctor_id, visit_date, reason, diagnosis, notes)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [v.patient_id, req.session.user.id, visitDate, v.reason, v.diagnosis, v.notes]
      );
    } else {
      throw colErr;
    }
  }

  await logDoctorHistory(
    req.session.user.id, v.patient_id, null, 'consultation_added',
    `${v.reason}${v.diagnosis ? ' — ' + v.diagnosis : ''}`
  );

  res.status(201).json({ ok: true, visit_date: visitDate, visit_time: visitTime });
};
