const requireRole = (...roles) => (req, res, next) => {
  if (!req.session.user) return res.status(401).json({ error: 'Not authenticated' });
  if (roles.length && !roles.includes(req.session.user.role)) return res.status(403).json({ error: 'Forbidden' });
  next();
};

module.exports = { requireRole };
