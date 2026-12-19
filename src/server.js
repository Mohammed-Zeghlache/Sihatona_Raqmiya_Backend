require('dotenv').config();           // must load before config/database.js
const app = require('./app');
const pool = require('./config/database');

const PORT = process.env.PORT || 5000;



// app.use(express.json());

app.listen(PORT, async () => {
  console.log(`\n✅ API running on port ${PORT}`);
  console.log('-----------------------------------------------');
  try {
    await pool.query('SELECT NOW()');
    console.log(`✅ DB CONNECTED to: ${process.env.DB_NAME} on port ${process.env.DB_PORT}`);

    // Ensure issued_time / visit_time exist (safe no-op if already present)
    try {
      await pool.query(`ALTER TABLE prescriptions ADD COLUMN IF NOT EXISTS issued_time TIME`);
      console.log('✅ prescriptions.issued_time ready');
    } catch (e) { console.log('ℹ️  issued_time:', e.message); }
    try {
      await pool.query(`ALTER TABLE visits ADD COLUMN IF NOT EXISTS visit_time TIME`);
      console.log('✅ visits.visit_time ready');
    } catch (e) { console.log('ℹ️  visit_time:', e.message); }

    const patCount = await pool.query('SELECT COUNT(*) FROM patients');
    console.log(`📊 DATA FOUND: ${patCount.rows[0].count} patients loaded.`);
    console.log('🚀 Ready! You can now use the frontend.');
  } catch (err) {
    console.error('❌ DB ERROR:', err.message);
  }
  console.log('-----------------------------------------------\n');
});
