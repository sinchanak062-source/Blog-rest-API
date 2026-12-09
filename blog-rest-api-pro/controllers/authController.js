const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const { getSecret } = require('../middleware/auth');

const signToken = (user) =>
  jwt.sign({ id: user.id, name: user.name, email: user.email }, getSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '2h'
  });

// POST /auth/register
exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (User.findByEmail(email.trim())) {
      return res.status(409).json({ success: false, message: 'Email is already registered' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = User.create({ name: name.trim(), email: email.trim(), passwordHash });
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: { id: user.id, name: user.name, email: user.email },
      token: signToken(user)
    });
  } catch (err) { next(err); }
};

// POST /auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = User.findByEmail(email.trim());
    const ok = user && await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ success: false, message: 'Invalid email or password' });
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: { id: user.id, name: user.name, email: user.email },
      token: signToken(user)
    });
  } catch (err) { next(err); }
};
