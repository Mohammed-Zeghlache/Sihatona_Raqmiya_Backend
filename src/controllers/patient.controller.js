const pool = require('../config/database');
const { logActivity } = require('../services/activity.service');

exports.list = async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM patients ORDER BY registered DESC');
  res.json(rows);
};

exports.create = async (req, res) => {
  const p = req.body;
  const id = p.id || 'SID-' + new Date().getFullYear() + '-' + Math.floor(10000 + Math.random() * 90000);
  const code = p.access_code || String(Math.floor(10000 + Math.random() * 90000));

  const hashQuery = await pool.query("SELECT crypt($1, gen_salt('bf', 10)) AS hash", [code]);
  const code_hash = hashQuery.rows[0].hash;

  const height = p.height_cm ? parseInt(p.height_cm) : null;
  const weight = p.weight_kg ? parseInt(p.weight_kg) : null;
  const allergies = Array.isArray(p.allergies) ? p.allergies : (p.allergies ? [p.allergies] : []);
  const chronic = Array.isArray(p.chronic) ? p.chronic : (p.chronic ? [p.chronic] : []);
  const history = Array.isArray(p.history) ? p.history : (p.history ? [p.history] : []);
  const meds = Array.isArray(p.meds) ? p.meds : (p.meds ? [p.meds] : []);

  const { rows } = await pool.query(`
    INSERT INTO patients (id, name, dob, gender, phone, email, wilaya, address, blood, height_cm, weight_kg, em_name, em_rel, em_phone, allergies, chronic, history, meds, code_hash)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
    RETURNING *`,
    [id, p.name, p.dob, p.gender, p.phone, p.email, p.wilaya, p.address, p.blood,
      height, weight,
      p.em_name || 'None', p.em_rel || 'None', p.em_phone || 'None',
      allergies, chronic, history, meds, code_hash]);

  await logActivity(`${req.session.user.name} registered patient ${p.name}`);
  res.status(201).json({ ...rows[0], access_code: code });
};

exports.update = async (req, res) => {
  const p = req.body;
  const { rows } = await pool.query(`
    UPDATE patients SET name=$1,dob=$2,gender=$3,phone=$4,email=$5,wilaya=$6,address=$7,
      blood=$8,height_cm=$9,weight_kg=$10,em_name=$11,em_rel=$12,em_phone=$13,
      allergies=$14,chronic=$15,history=$16,meds=$17
    WHERE id=$18 RETURNING *`,
    [p.name, p.dob, p.gender, p.phone, p.email, p.wilaya, p.address, p.blood,
      p.height_cm ? parseInt(p.height_cm) : null, p.weight_kg ? parseInt(p.weight_kg) : null,
      p.em_name || 'None', p.em_rel || 'None', p.em_phone || 'None',
      p.allergies || [], p.chronic || [], p.history || [], p.meds || [], req.params.id]);
  await logActivity(`${req.session.user.name} updated patient ${p.name}`);
  res.json(rows[0]);
};

exports.newCode = async (req, res) => {
  const code = String(Math.floor(10000 + Math.random() * 90000));
  const hashQuery = await pool.query("SELECT crypt($1, gen_salt('bf', 10)) AS hash", [code]);
  await pool.query('UPDATE patients SET code_hash=$1 WHERE id=$2', [hashQuery.rows[0].hash, req.params.id]);
  res.json({ access_code: code });
};
