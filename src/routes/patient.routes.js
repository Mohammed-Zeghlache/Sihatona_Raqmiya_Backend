const router = require('express').Router();
const { requireRole } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const c = require('../controllers/patient.controller');

router.get('/', requireRole('admin', 'doctor', 'reception', 'pharmacy', 'patient'), asyncHandler(c.list));
router.post('/', requireRole('admin', 'reception'), asyncHandler(c.create));
router.put('/:id', requireRole('admin', 'doctor'), asyncHandler(c.update));
router.post('/:id/new-code', requireRole('admin'), asyncHandler(c.newCode));

module.exports = router;
