const router = require('express').Router();
const { asyncHandler } = require('../middleware/errorHandler');
const c = require('../controllers/auth.controller');

router.post('/login', asyncHandler(c.login));
router.post('/login/reception', c.loginReception);
router.get('/me', c.me);
router.post('/logout', c.logout);

module.exports = router;
