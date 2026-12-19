const pool = require('../config/database');

const logDoctorHistory = async (doctorId, patientId, prescriptionId, action, details) => {
  try {
    await pool.query(`
      INSERT INTO doctor_history (doctor_id, patient_id, prescription_id, action, details)
      VALUES ($1,$2,$3,$4,$5)
    `, [doctorId, patientId, prescriptionId || null, action, details || null]);
  } catch (e) { console.error('Doctor history log error:', e.message); }
};

const logPharmacyHistory = async (pharmacyId, patientId, prescriptionId, action, details) => {
  try {
    await pool.query(`
      INSERT INTO pharmacy_history (pharmacy_id, patient_id, prescription_id, action, details)
      VALUES ($1,$2,$3,$4,$5)
    `, [pharmacyId, patientId, prescriptionId, action, details || null]);
  } catch (e) { console.error('Pharmacy history log error:', e.message); }
};

module.exports = { logDoctorHistory, logPharmacyHistory };
