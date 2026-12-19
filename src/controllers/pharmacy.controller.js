const bcrypt = require('bcrypt');
const pool = require('../config/database');

exports.list = async (req, res) => {
  const { rows } = await pool.query(
    'SELECT id, name, pharmacist, address, phone, wilaya, created FROM pharmacies ORDER BY name'
  );
  res.json(rows);
};

exports.create = async (req, res) => {
  const p = req.body;
  const hash = await bcrypt.hash(p.password, 10);
  const { rows } = await pool.query(`
    INSERT INTO pharmacies (name,pharmacist,address,phone,wilaya,password_hash)
    VALUES ($1,$2,$3,$4,$5,$6) RETURNING id,name`,
    [p.name, p.pharmacist, p.address, p.phone, p.wilaya, hash]);
  res.status(201).json(rows[0]);
};

exports.update = async (req, res) => {
  const p = req.body;
  const { rows } = await pool.query(
    'UPDATE pharmacies SET name=$1,pharmacist=$2,address=$3,phone=$4,wilaya=$5 WHERE id=$6 RETURNING id,name',
    [p.name, p.pharmacist, p.address, p.phone, p.wilaya, req.params.id]
  );
  res.json(rows[0]);
};
