const router = require('express').Router();
const { requireRole } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const c = require('../controllers/visit.controller');

router.get('/:patientId', requireRole('admin', 'doctor', 'patient'), asyncHandler(c.listByPatient));
router.post('/', requireRole('doctor'), asyncHandler(c.create));

module.exports = router;
