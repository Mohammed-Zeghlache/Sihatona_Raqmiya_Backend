const router = require('express').Router();
const { requireRole } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const c = require('../controllers/activity.controller');

router.get('/', requireRole('admin', 'doctor', 'pharmacy'), asyncHandler(c.list));

module.exports = router;
