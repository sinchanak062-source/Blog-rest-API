const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

exports.validateRegister = (req, res, next) => {
  const { name, email, password } = req.body || {};
  const errors = [];
  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 50) errors.push('name must be 2-50 characters');
  if (typeof email !== 'string' || !EMAIL_RE.test(email.trim())) errors.push('a valid email is required');
  if (typeof password !== 'string' || password.length < 6 || password.length > 72) errors.push('password must be 6-72 characters');
  if (errors.length) return res.status(400).json({ success: false, message: 'Validation failed', errors });
  next();
};

exports.validateLogin = (req, res, next) => {
  const { email, password } = req.body || {};
  const errors = [];
  if (typeof email !== 'string' || !email.trim()) errors.push('email is required');
  if (typeof password !== 'string' || !password) errors.push('password is required');
  if (errors.length) return res.status(400).json({ success: false, message: 'Validation failed', errors });
  next();
};
