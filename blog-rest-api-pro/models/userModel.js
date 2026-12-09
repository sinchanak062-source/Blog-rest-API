// User storage in data/users.json (override with USERS_FILE env var).
const fs = require('fs');
const path = require('path');

const FILE = () => process.env.USERS_FILE || path.join(__dirname, '..', 'data', 'users.json');

function read() {
  try {
    const parsed = JSON.parse(fs.readFileSync(FILE(), 'utf8') || '{}');
    return { nextId: parsed.nextId || 1, users: parsed.users || [] };
  } catch (err) {
    if (err.code === 'ENOENT') return { nextId: 1, users: [] };
    throw err;
  }
}

function write(db) {
  fs.mkdirSync(path.dirname(FILE()), { recursive: true });
  fs.writeFileSync(FILE(), JSON.stringify(db, null, 2));
}

exports.findByEmail = (email) =>
  read().users.find(u => u.email === email.toLowerCase()) || null;

exports.create = ({ name, email, passwordHash }) => {
  const db = read();
  const user = {
    id: db.nextId++,
    name,
    email: email.toLowerCase(),
    passwordHash,
    createdDate: new Date().toISOString()
  };
  db.users.push(user);
  write(db);
  return user;
};
