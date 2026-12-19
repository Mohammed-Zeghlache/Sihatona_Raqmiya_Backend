const pool = require('../config/database');

exports.list = async (req, res) => {
  const { rows } = await pool.query(
    'SELECT message, at AS created_at FROM activity ORDER BY at DESC LIMIT 50'
  );
  res.json(rows);
};
