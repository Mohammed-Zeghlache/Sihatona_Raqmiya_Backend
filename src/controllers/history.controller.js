const pool = require('../config/database');

exports.doctor = async (req, res) => {
  const doctorId = req.session.user.role === 'doctor' ? req.session.user.id : req.query.doctor_id;
  if (!doctorId) return res.status(400).json({ error: 'doctor_id required' });
  const { rows } = await pool.query(`
    SELECT
      h.id, h.action, h.details, h.created_at,
      h.patient_id, h.prescription_id,
      p.name AS patient_name, p.dob AS patient_dob,
      p.gender AS patient_gender, p.blood AS patient_blood,
      rx.issued_date, rx.issued_time, rx.valid_until, rx.diagnosis, rx.note, rx.status,
      COALESCE((
        SELECT json_agg(json_build_object(
          'name', i.name, 'dose', i.dose, 'freq', i.freq,
          'duration', i.duration, 'notes', i.notes))
        FROM prescription_items i WHERE i.prescription_id = rx.id
      ), '[]') AS items,
      v.visit_date, v.visit_time, v.reason,
      v.diagnosis AS visit_diagnosis, v.notes AS visit_notes
    FROM doctor_history h
    LEFT JOIN patients p ON p.id = h.patient_id
    LEFT JOIN prescriptions rx ON rx.id = h.prescription_id
    LEFT JOIN visits v ON v.patient_id = h.patient_id AND h.action = 'consultation_added'
    WHERE h.doctor_id = $1
    ORDER BY h.created_at DESC
  `, [doctorId]);
  res.json(rows);
};

exports.pharmacy = async (req, res) => {
  const pharmacyId = req.session.user.role === 'pharmacy' ? req.session.user.id : req.query.pharmacy_id;
  if (!pharmacyId) return res.status(400).json({ error: 'pharmacy_id required' });
  const { rows } = await pool.query(`
    SELECT
      h.id, h.action, h.details, h.created_at,
      h.patient_id, h.prescription_id,
      p.name AS patient_name, p.dob AS patient_dob,
      p.gender AS patient_gender, p.blood AS patient_blood,
      rx.issued_date, rx.issued_time, rx.valid_until, rx.diagnosis, rx.note, rx.status,
      rx.dispensed_at,
      COALESCE((
        SELECT json_agg(json_build_object(
          'name', i.name, 'dose', i.dose, 'freq', i.freq,
          'duration', i.duration, 'notes', i.notes))
        FROM prescription_items i WHERE i.prescription_id = rx.id
      ), '[]') AS items
    FROM pharmacy_history h
    LEFT JOIN patients p ON p.id = h.patient_id
    LEFT JOIN prescriptions rx ON rx.id = h.prescription_id
    WHERE h.pharmacy_id = $1
    ORDER BY h.created_at DESC
  `, [pharmacyId]);
  res.json(rows);
};
