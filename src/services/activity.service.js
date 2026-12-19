const pool = require('../config/database');

const logActivity = async message => {
  await pool.query('INSERT INTO activity(message) VALUES($1)', [message]);
};

module.exports = { logActivity };
