const router = require('express').Router();
const { requireRole } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const c = require('../controllers/pharmacy.controller');

router.get('/', requireRole('admin', 'doctor', 'reception', 'pharmacy'), asyncHandler(c.list));
router.post('/', requireRole('admin'), asyncHandler(c.create));
router.put('/:id', requireRole('admin'), asyncHandler(c.update));

module.exports = router;
