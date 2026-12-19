// Request logger
module.exports = (req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url} - User: ${req.session?.user?.name || 'Guest'}`);
  next();
};
