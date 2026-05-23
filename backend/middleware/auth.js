const jwt = require('jsonwebtoken');
module.exports = function(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    req.agency = jwt.verify(token, process.env.JWT_SECRET || 'curalinkplus_secret');
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
};
