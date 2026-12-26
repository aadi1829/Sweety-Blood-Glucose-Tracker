import request from 'supertest';
import { app } from '../src/app.js';
import { pool } from '../src/db/pool.js';
import { clearTables, createTables } from './database.js';

let auth;

const addReading = (date, slot, value) =>
  request(app).post('/api/readings').set(auth).send({ date, slot, value });

const getReports = (date) => request(app).get('/api/reports').query({ date }).set(auth);

beforeAll(createTables);

beforeEach(async () => {
  await clearTables();

  const { body } = await request(app)
    .post('/api/auth/signup')
    .send({ name: 'Asha', email: 'asha@example.com', password: 'secret123' });

  auth = { Authorization: `Bearer ${body.token}` };
});

afterAll(async () => {
  await pool.end();
});

test('summarises the day, month-to-date and previous month', async () => {
  await addReading('2026-10-15', 'after_lunch', 150);
  await addReading('2026-10-15', 'fasting', 95);
  await addReading('2026-10-01', 'fasting', 100);
  await addReading('2026-10-16', 'fasting', 300);
  await addReading('2026-09-30', 'fasting', 120);

  const { body } = await getReports('2026-10-15');

  expect(body.daily).toMatchObject({ count: 2, highest: 150, lowest: 95, average: 122.5 });
  expect(body.daily.readings.map((reading) => reading.slot)).toEqual(['fasting', 'after_lunch']);
  expect(body.monthToDate).toMatchObject({ count: 3, highest: 150, lowest: 95, average: 115 });
  expect(body.monthToDate.readings.map((reading) => reading.value)).toEqual([100, 150, 95]);
  expect(body.monthly).toMatchObject({ count: 1, average: 120 });
});

test('returns empty reports when there are no readings', async () => {
  const { body } = await getReports('2026-10-15');

  expect(body.daily).toMatchObject({ count: 0, average: null, readings: [] });
});
