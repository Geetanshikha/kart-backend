const jwt = require('jsonwebtoken');

function readUser(req) {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) return null;
  const payload = jwt.verify(token, process.env.JWT_SECRET);
  return { id: payload.id };
}

// Blocks the request if the token is missing/invalid
exports.requireAuth = (req, res, next) => {
  try {
    const user = readUser(req);
    if (!user) return res.status(401).json({ message: 'Authentication required' });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

// Lets guests through, but attaches req.user if a valid token is sent
exports.optionalAuth = (req, res, next) => {
  try {
    req.user = readUser(req) || undefined;
  } catch {
    req.user = undefined;
  }
  next();
};