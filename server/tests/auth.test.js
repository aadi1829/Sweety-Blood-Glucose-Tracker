import { readFile } from 'node:fs/promises';
import request from 'supertest';
import { app } from '../src/app.js';
import { pool } from '../src/db/pool.js';

const user = { name: 'Asha', email: 'asha@example.com', password: 'secret123' };

beforeAll(async () => {
  const schema = await readFile(new URL('../src/db/schema.sql', import.meta.url), 'utf8');
  await pool.query(schema);
});

beforeEach(async () => {
  await pool.query('TRUNCATE users CASCADE');
});

afterAll(async () => {
  await pool.end();
});

const signup = (details = user) => request(app).post('/api/auth/signup').send(details);

test('signs up a user and stores only a password hash', async () => {
  const response = await signup();

  expect(response.status).toBe(201);
  expect(response.body.token).toBeDefined();

  const { rows } = await pool.query('SELECT password_hash FROM users');
  expect(rows[0].password_hash).not.toBe(user.password);
});

test('rejects an email that is already registered', async () => {
  await signup();
  const response = await signup();

  expect(response.status).toBe(409);
});

test('rejects a wrong password', async () => {
  await signup();

  const response = await request(app)
    .post('/api/auth/login')
    .send({ email: user.email, password: 'wrong-password' });

  expect(response.status).toBe(401);
});

test('returns the logged in user for a valid token', async () => {
  const { body } = await signup();

  const response = await request(app)
    .get('/api/auth/me')
    .set('Authorization', `Bearer ${body.token}`);

  expect(response.body.user.email).toBe(user.email);
});
