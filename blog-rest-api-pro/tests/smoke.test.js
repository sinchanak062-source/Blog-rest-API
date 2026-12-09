// End-to-end test using only built-in Node modules (Node 18+). Run: npm test
// Uses temporary data files, so your real data is untouched.
const os = require('os');
const path = require('path');
const fs = require('fs');
const stamp = Date.now();
process.env.DATA_FILE = path.join(os.tmpdir(), `blog-posts-${stamp}.json`);
process.env.USERS_FILE = path.join(os.tmpdir(), `blog-users-${stamp}.json`);
process.env.JWT_SECRET = 'test-secret';

const app = require('../app');
const assert = require('assert');

const server = app.listen(0, async () => {
  const base = `http://localhost:${server.address().port}`;
  const call = async (method, url, body, token) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(base + url, { method, headers, body: body ? JSON.stringify(body) : undefined });
    return { status: res.status, json: await res.json().catch(() => ({})) };
  };
  let passed = 0;
  const check = (name, fn) => { fn(); passed++; console.log('  ✓', name); };
  const post = { title: 'Test Post', content: 'This is some test content.', category: 'Testing' };

  try {
    let r = await call('POST', '/auth/register', { name: 'Alice', email: 'alice@example.com', password: 'secret123' });
    check('Register -> 201 + token', () => { assert.strictEqual(r.status, 201); assert.ok(r.json.token); });
    const alice = r.json.token;

    r = await call('POST', '/auth/register', { name: 'Alice', email: 'alice@example.com', password: 'secret123' });
    check('Duplicate register -> 409', () => assert.strictEqual(r.status, 409));

    r = await call('POST', '/auth/register', { name: 'A', email: 'bad', password: '1' });
    check('Register invalid -> 400', () => assert.strictEqual(r.status, 400));

    r = await call('POST', '/auth/login', { email: 'alice@example.com', password: 'wrong' });
    check('Login wrong password -> 401', () => assert.strictEqual(r.status, 401));

    r = await call('POST', '/auth/login', { email: 'alice@example.com', password: 'secret123' });
    check('Login -> 200 + token', () => { assert.strictEqual(r.status, 200); assert.ok(r.json.token); });

    r = await call('POST', '/posts', post);
    check('Create without token -> 401', () => assert.strictEqual(r.status, 401));

    r = await call('POST', '/posts', post, 'garbage');
    check('Create with bad token -> 401', () => assert.strictEqual(r.status, 401));

    r = await call('POST', '/posts', post, alice);
    check('Create post -> 201, author defaults to user', () => { assert.strictEqual(r.status, 201); assert.strictEqual(r.json.data.author, 'Alice'); });
    const id = r.json.data.id;

    r = await call('POST', '/posts', { title: 'x' }, alice);
    check('Create invalid -> 400', () => assert.strictEqual(r.status, 400));

    r = await call('GET', '/posts');
    check('Get all (public) -> 200', () => { assert.strictEqual(r.status, 200); assert.strictEqual(r.json.count, 1); });

    r = await call('GET', `/posts/${id}`);
    check('Get one -> 200', () => assert.strictEqual(r.status, 200));

    r = await call('GET', '/posts/999');
    check('Get missing -> 404', () => assert.strictEqual(r.status, 404));

    r = await call('GET', '/posts/abc');
    check('Get bad id -> 400', () => assert.strictEqual(r.status, 400));

    r = await call('PUT', `/posts/${id}`, { title: 'Updated Title' }, alice);
    check('Update -> 200', () => { assert.strictEqual(r.status, 200); assert.strictEqual(r.json.data.title, 'Updated Title'); });

    r = await call('PUT', `/posts/${id}`, {}, alice);
    check('Update empty body -> 400', () => assert.strictEqual(r.status, 400));

    r = await call('POST', '/auth/register', { name: 'Bob', email: 'bob@example.com', password: 'secret123' });
    const bob = r.json.token;
    r = await call('PUT', `/posts/${id}`, { title: 'Hacked Title' }, bob);
    check("Update someone else's post -> 403", () => assert.strictEqual(r.status, 403));
    r = await call('DELETE', `/posts/${id}`, null, bob);
    check("Delete someone else's post -> 403", () => assert.strictEqual(r.status, 403));

    r = await call('GET', '/posts?search=updated&category=testing&page=1&limit=5');
    check('Search + filter + pagination', () => { assert.strictEqual(r.json.count, 1); assert.strictEqual(r.json.pagination.total, 1); });

    r = await call('DELETE', `/posts/${id}`, null, alice);
    check('Delete -> 200', () => assert.strictEqual(r.status, 200));

    r = await call('DELETE', `/posts/${id}`, null, alice);
    check('Delete again -> 404', () => assert.strictEqual(r.status, 404));

    const docs = await fetch(base + '/api-docs/');
    check('Swagger UI -> 200', () => assert.strictEqual(docs.status, 200));

    r = await call('GET', '/nope');
    check('Unknown route -> 404', () => assert.strictEqual(r.status, 404));

    console.log(`\nAll ${passed} tests passed`);
  } catch (e) {
    console.error('\nTest failed:', e.message);
    process.exitCode = 1;
  } finally {
    server.close();
    fs.rmSync(process.env.DATA_FILE, { force: true });
    fs.rmSync(process.env.USERS_FILE, { force: true });
  }
});
