const router = require('express').Router();
const { requireRole } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const c = require('../controllers/prescription.controller');

router.get('/', requireRole('admin', 'doctor', 'pharmacy', 'patient'), asyncHandler(c.list));
router.post('/', requireRole('doctor'), asyncHandler(c.create));
router.post('/:id/dispense', requireRole('pharmacy'), asyncHandler(c.dispense));

module.exports = router;
