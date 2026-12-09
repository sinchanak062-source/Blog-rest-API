// Data layer: stores posts in data/posts.json (JSON file storage).
// Set DATA_FILE env var to use a different file (used by the tests).
const fs = require('fs');
const path = require('path');

const DATA_FILE_PATH = () => process.env.DATA_FILE || path.join(__dirname, '..', 'data', 'posts.json');

function read() {
  try {
    const raw = fs.readFileSync(DATA_FILE_PATH(), 'utf8');
    const parsed = JSON.parse(raw || '{}');
    return { nextId: parsed.nextId || 1, posts: parsed.posts || [] };
  } catch (err) {
    if (err.code === 'ENOENT') return { nextId: 1, posts: [] };
    throw err;
  }
}

function write(db) {
  fs.mkdirSync(path.dirname(DATA_FILE_PATH()), { recursive: true });
  fs.writeFileSync(DATA_FILE_PATH(), JSON.stringify(db, null, 2));
}

exports.findAll = () => read().posts;

exports.findById = (id) => read().posts.find(p => p.id === id) || null;

exports.create = (fields) => {
  const db = read();
  const post = { id: db.nextId++, ...fields, createdDate: new Date().toISOString() };
  db.posts.push(post);
  write(db);
  return post;
};

exports.update = (id, fields) => {
  const db = read();
  const index = db.posts.findIndex(p => p.id === id);
  if (index === -1) return null;
  db.posts[index] = { ...db.posts[index], ...fields, updatedDate: new Date().toISOString() };
  write(db);
  return db.posts[index];
};

exports.remove = (id) => {
  const db = read();
  const index = db.posts.findIndex(p => p.id === id);
  if (index === -1) return null;
  const [removed] = db.posts.splice(index, 1);
  write(db);
  return removed;
};
