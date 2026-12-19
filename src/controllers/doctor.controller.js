const bcrypt = require('bcrypt');
const pool = require('../config/database');

exports.list = async (req, res) => {
  const { rows } = await pool.query(
    'SELECT id, name, specialty, phone, email, wilaya, created FROM doctors ORDER BY name'
  );
  res.json(rows);
};

exports.create = async (req, res) => {
  const d = req.body;
  const hash = await bcrypt.hash(d.password, 10);
  const { rows } = await pool.query(`
    INSERT INTO doctors (name,specialty,phone,email,wilaya,password_hash)
    VALUES ($1,$2,$3,$4,$5,$6) RETURNING id,name`,
    [d.name, d.specialty, d.phone, d.email, d.wilaya, hash]);
  res.status(201).json(rows[0]);
};

exports.update = async (req, res) => {
  const d = req.body;
  const { rows } = await pool.query(
    'UPDATE doctors SET name=$1,specialty=$2,phone=$3,email=$4,wilaya=$5 WHERE id=$6 RETURNING id,name',
    [d.name, d.specialty, d.phone, d.email, d.wilaya, req.params.id]
  );
  res.json(rows[0]);
};
