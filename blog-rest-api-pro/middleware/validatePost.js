// Input validation middleware.
const RULES = {
  title:    { min: 3,  max: 150 },
  content:  { min: 10, max: 10000 },
  author:   { min: 2,  max: 100 },
  category: { min: 2,  max: 50 }
};

// Returns an error message for one field, or null if valid.
function checkField(name, value) {
  if (typeof value !== 'string') return `${name} must be a string`;
  const len = value.trim().length;
  const { min, max } = RULES[name];
  if (len < min) return `${name} must be at least ${min} characters`;
  if (len > max) return `${name} must be at most ${max} characters`;
  return null;
}

// Ensures :id is a positive integer and stores it on req.postId
exports.validateId = (req, res, next) => {
  if (!/^\d+$/.test(req.params.id) || Number(req.params.id) < 1) {
    return res.status(400).json({ success: false, message: 'Post id must be a positive integer' });
  }
  req.postId = Number(req.params.id);
  next();
};

// POST: title, content and category required; author optional (defaults to the user)
exports.validateCreate = (req, res, next) => {
  const body = req.body || {};
  const errors = [];
  for (const field of Object.keys(RULES)) {
    // author is optional on create: it defaults to the logged-in user's name
    if ((body[field] === undefined || body[field] === null) && field === 'author') continue;
    if (body[field] === undefined || body[field] === null) errors.push(`${field} is required`);
    else {
      const err = checkField(field, body[field]);
      if (err) errors.push(err);
    }
  }
  if (errors.length) return res.status(400).json({ success: false, message: 'Validation failed', errors });
  next();
};

// PUT: at least one editable field, each one validated
exports.validateUpdate = (req, res, next) => {
  const body = req.body || {};
  const provided = Object.keys(RULES).filter(f => body[f] !== undefined);
  if (provided.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Provide at least one field to update: title, content, author, category'
    });
  }
  const errors = provided.map(f => checkField(f, body[f])).filter(Boolean);
  if (errors.length) return res.status(400).json({ success: false, message: 'Validation failed', errors });
  next();
};
