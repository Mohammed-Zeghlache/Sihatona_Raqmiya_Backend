const router = require('express').Router();
const { requireRole } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const c = require('../controllers/history.controller');

router.get('/doctor', requireRole('doctor', 'admin'), asyncHandler(c.doctor));
router.get('/pharmacy', requireRole('pharmacy', 'admin'), asyncHandler(c.pharmacy));

module.exports = router;
