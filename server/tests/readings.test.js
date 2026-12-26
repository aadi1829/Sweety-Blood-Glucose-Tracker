import request from 'supertest';
import { app } from '../src/app.js';
import { pool } from '../src/db/pool.js';
import { clearTables, createTables } from './database.js';

const reading = { date: '2026-10-15', slot: 'after_lunch', value: 140 };

let token;

async function signupAs(email) {
  const response = await request(app)
    .post('/api/auth/signup')
    .send({ name: 'Asha', email, password: 'secret123' });

  return response.body.token;
}

const addReading = (details = {}) =>
  request(app)
    .post('/api/readings')
    .set('Authorization', `Bearer ${token}`)
    .send({ ...reading, ...details });

beforeAll(createTables);

beforeEach(async () => {
  await clearTables();
  token = await signupAs('asha@example.com');
});

afterAll(async () => {
  await pool.end();
});

test.each([
  [{ value: '' }, 'Please enter a glucose value.'],
  [{ value: 39 }, 'Value must be between 40 and 600 mg/dl.'],
  [{ value: 601 }, 'Value must be between 40 and 600 mg/dl.'],
  [{ value: 100.5 }, 'Value must be between 40 and 600 mg/dl.'],
  [{ value: [100] }, 'Value must be between 40 and 600 mg/dl.'],
  [{ date: '0000-01-01' }, 'Please enter a valid date.'],
  [{ date: '2999-01-01' }, 'Date cannot be in the future.'],
  [{ date: '2026-02-30' }, 'Please enter a valid date.'],
])('rejects %o', async (details, message) => {
  const response = await addReading(details);

  expect(response.status).toBe(400);
  expect(response.body.message).toBe(message);
});

test('allows only one reading per slot per day', async () => {
  await addReading();
  const response = await addReading();

  expect(response.body.message).toBe('You already have an After lunch reading for this date.');
});

test('allows only 4 readings per day', async () => {
  for (const slot of ['fasting', 'after_breakfast', 'after_lunch', 'after_dinner']) {
    await addReading({ slot });
  }

  const response = await addReading();

  expect(response.body.message).toBe('You can add only 4 readings per day.');
});

test('returns readings one page at a time, newest first', async () => {
  for (const date of ['2026-10-01', '2026-10-02', '2026-10-03']) {
    await addReading({ date });
  }

  const response = await request(app)
    .get('/api/readings?page=2&limit=2')
    .set('Authorization', `Bearer ${token}`);

  expect(response.body).toMatchObject({ page: 2, limit: 2, total: 3 });
  expect(response.body.readings.map(({ date }) => date)).toEqual(['2026-10-01']);
});

test.each(['page=0', 'limit=abc', 'page=1&page=2'])('rejects the query %s', async (query) => {
  const response = await request(app)
    .get(`/api/readings?${query}`)
    .set('Authorization', `Bearer ${token}`);

  expect(response.status).toBe(400);
});

test('hides readings from other users', async () => {
  const { body } = await addReading();
  const otherToken = await signupAs('ravi@example.com');
  const asOtherUser = { Authorization: `Bearer ${otherToken}` };

  const list = await request(app).get('/api/readings').set(asOtherUser);
  const removal = await request(app).delete(`/api/readings/${body.reading.id}`).set(asOtherUser);

  expect(list.body.readings).toEqual([]);
  expect(removal.status).toBe(404);
});

test('updates and deletes a reading', async () => {
  const { body } = await addReading();
  const url = `/api/readings/${body.reading.id}`;
  const auth = { Authorization: `Bearer ${token}` };

  const update = await request(app).put(url).set(auth).send({ ...reading, value: 155 });
  const removal = await request(app).delete(url).set(auth);

  expect(update.body.reading).toMatchObject({ date: reading.date, value: 155 });
  expect(removal.status).toBe(204);
});
