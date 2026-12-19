const router = require('express').Router();
const { requireRole } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const c = require('../controllers/queue.controller');

router.get('/', requireRole('reception', 'doctor', 'admin'), asyncHandler(c.list));
// router.post('/', requireRole('reception'), asyncHandler(c.create));
router.post('/', requireRole('reception', 'doctor', 'admin'), asyncHandler(c.create));
router.post('/:id/accept', requireRole('doctor'), asyncHandler(c.accept));
router.post('/:id/decline', requireRole('doctor'), asyncHandler(c.decline));
router.post('/:id/done', requireRole('doctor'), asyncHandler(c.done));

module.exports = router;
