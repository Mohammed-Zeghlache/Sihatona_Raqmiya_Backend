const router = require('express').Router();
const { requireRole } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const c = require('../controllers/stats.controller');

router.get('/', requireRole('admin'), asyncHandler(c.get));

module.exports = router;
