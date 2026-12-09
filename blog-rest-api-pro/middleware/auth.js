// Verifies the "Authorization: Bearer <token>" header and sets req.user.
const jwt = require('jsonwebtoken');

exports.getSecret = () => process.env.JWT_SECRET || 'dev-only-secret';

exports.authenticate = (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ success: false, message: 'Authentication required: send "Authorization: Bearer <token>"' });
  }
  try {
    const payload = jwt.verify(token, exports.getSecret());
    req.user = { id: payload.id, name: payload.name, email: payload.email };
    next();
  } catch (err) {
    const message = err.name === 'TokenExpiredError' ? 'Token has expired, please login again' : 'Invalid token';
    res.status(401).json({ success: false, message });
  }
};
