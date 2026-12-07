import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import { openDb } from '../db.js';
import { createApp } from '../app.js';

const SECRET = 'test-secret-'.repeat(4);
const PASSWORD = 'Demo-password-123';

// Кожен тест працює з новою БД у пам'яті, тому тести незалежні
function setup(t) {
  const db = openDb(':memory:');
  t.after(() => db.close());
  return request(createApp(db, SECRET));
}

async function login(api, email) {
  const body = { email, password: PASSWORD };
  await api.post('/api/auth/register').send(body).expect(201);
  const r = await api.post('/api/auth/login').send(body).expect(200);
  return `Bearer ${r.body.token}`;
}

test('register creates a user (201)', async t => {
  const api = setup(t);
  const r = await api.post('/api/auth/register')
    .send({ email: 'a@example.test', password: PASSWORD }).expect(201);
  assert.equal(typeof r.body.id, 'number');
});

test('register with duplicate email returns 409', async t => {
  const api = setup(t);
  const body = { email: 'a@example.test', password: PASSWORD };
  await api.post('/api/auth/register').send(body).expect(201);
  await api.post('/api/auth/register').send(body).expect(409);
});

test('register rejects short password and bad email (400)', async t => {
  const api = setup(t);
  await api.post('/api/auth/register')
    .send({ email: 'a@example.test', password: 'short' }).expect(400);
  await api.post('/api/auth/register')
    .send({ email: 'not-an-email', password: PASSWORD }).expect(400);
});

test('login returns a JWT for correct credentials (200)', async t => {
  const api = setup(t);
  const body = { email: 'a@example.test', password: PASSWORD };
  await api.post('/api/auth/register').send(body).expect(201);
  const r = await api.post('/api/auth/login').send(body).expect(200);
  assert.equal(r.body.token.split('.').length, 3);
});

test('login with wrong password returns 401', async t => {
  const api = setup(t);
  await api.post('/api/auth/register')
    .send({ email: 'a@example.test', password: PASSWORD }).expect(201);
  await api.post('/api/auth/login')
    .send({ email: 'a@example.test', password: 'Wrong-password-123' }).expect(401);
});

test('projects require a valid token (401)', async t => {
  const api = setup(t);
  await api.get('/api/projects').expect(401);
  await api.get('/api/projects').set('Authorization', 'Bearer abc.def.ghi').expect(401);
});

test('create project returns 201 and default status planned', async t => {
  const api = setup(t);
  const a = await login(api, 'a@example.test');
  const r = await api.post('/api/projects').set('Authorization', a)
    .send({ title: 'Сайт кафедри' }).expect(201);
  assert.equal(r.body.title, 'Сайт кафедри');
  assert.equal(r.body.status, 'planned');
});

test('title length boundaries 4/5/80/81', async t => {
  const api = setup(t);
  const a = await login(api, 'a@example.test');
  const post = n => api.post('/api/projects').set('Authorization', a)
    .send({ title: 'a'.repeat(n) });
  await post(4).expect(400);
  await post(5).expect(201);
  await post(80).expect(201);
  await post(81).expect(400);
});

test('title is trimmed, spaces-only title is rejected', async t => {
  const api = setup(t);
  const a = await login(api, 'a@example.test');
  const r = await api.post('/api/projects').set('Authorization', a)
    .send({ title: '   Portal   ' }).expect(201);
  assert.equal(r.body.title, 'Portal');
  await api.post('/api/projects').set('Authorization', a)
    .send({ title: '        ' }).expect(400);
});

test('invalid status is rejected (400)', async t => {
  const api = setup(t);
  const a = await login(api, 'a@example.test');
  await api.post('/api/projects').set('Authorization', a)
    .send({ title: 'IoT project', status: 'finished' }).expect(400);
});

test('list contains only own projects', async t => {
  const api = setup(t);
  const a = await login(api, 'a@example.test');
  const b = await login(api, 'b@example.test');
  await api.post('/api/projects').set('Authorization', a)
    .send({ title: 'Project of A' }).expect(201);
  const rb = await api.get('/api/projects').set('Authorization', b).expect(200);
  assert.deepEqual(rb.body, []);
  const ra = await api.get('/api/projects').set('Authorization', a).expect(200);
  assert.equal(ra.body.length, 1);
});

test("another user's project returns 404 and stays unchanged", async t => {
  const api = setup(t);
  const a = await login(api, 'a@example.test');
  const b = await login(api, 'b@example.test');
  const { body } = await api.post('/api/projects').set('Authorization', a)
    .send({ title: 'Project of A' }).expect(201);
  await api.get(`/api/projects/${body.id}`).set('Authorization', b).expect(404);
  await api.patch(`/api/projects/${body.id}`).set('Authorization', b)
    .send({ status: 'done' }).expect(404);
  await api.delete(`/api/projects/${body.id}`).set('Authorization', b).expect(404);
  const r = await api.get(`/api/projects/${body.id}`).set('Authorization', a).expect(200);
  assert.equal(r.body.status, 'planned');
});

test('PATCH changes status and keeps other fields', async t => {
  const api = setup(t);
  const a = await login(api, 'a@example.test');
  const { body } = await api.post('/api/projects').set('Authorization', a)
    .send({ title: 'IoT project' }).expect(201);
  const r = await api.patch(`/api/projects/${body.id}`).set('Authorization', a)
    .send({ status: 'done' }).expect(200);
  assert.equal(r.body.status, 'done');
  assert.equal(r.body.title, 'IoT project');
  await api.patch(`/api/projects/${body.id}`).set('Authorization', a)
    .send({ title: 'abcd' }).expect(400);
});

test('DELETE removes the project (204, then 404)', async t => {
  const api = setup(t);
  const a = await login(api, 'a@example.test');
  const { body } = await api.post('/api/projects').set('Authorization', a)
    .send({ title: 'IoT project' }).expect(201);
  await api.delete(`/api/projects/${body.id}`).set('Authorization', a).expect(204);
  await api.get(`/api/projects/${body.id}`).set('Authorization', a).expect(404);
});

test('unknown API route returns JSON 404', async t => {
  const api = setup(t);
  const r = await api.get('/api/unknown').expect(404);
  assert.equal(r.body.error, 'Не знайдено');
});

test('data survives a restart (file database is reopened)', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'sp-'));
  const file = join(dir, 'restart.db');
  try {
    const db1 = openDb(file);
    const api1 = request(createApp(db1, SECRET));
    const a1 = await login(api1, 'a@example.test');
    await api1.post('/api/projects').set('Authorization', a1)
      .send({ title: 'Saved project', status: 'active' }).expect(201);
    db1.close();

    const db2 = openDb(file);
    const api2 = request(createApp(db2, SECRET));
    const r = await api2.post('/api/auth/login')
      .send({ email: 'a@example.test', password: PASSWORD }).expect(200);
    const list = await api2.get('/api/projects')
      .set('Authorization', `Bearer ${r.body.token}`).expect(200);
    assert.equal(list.body.length, 1);
    assert.equal(list.body[0].title, 'Saved project');
    db2.close();
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
