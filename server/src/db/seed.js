import bcrypt from 'bcrypt';
import { createUser } from '../features/auth/users.repository.js';
import { insertReading } from '../features/readings/readings.repository.js';
import { SLOT_LABELS } from '../features/readings/slots.js';
import { today } from '../utils/date.js';
import { pool } from './pool.js';

const DEMO_USER = { name: 'Demo User', email: 'demo@sweety.test', password: 'demo1234' };
const DAYS_OF_HISTORY = 60;
const TYPICAL_VALUES = { fasting: 95, after_breakfast: 140, after_lunch: 150, after_dinner: 145 };

function daysAgo(days) {
  const date = new Date(`${today()}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - days);

  return date.toISOString().slice(0, 10);
}

// Starting from a clean demo user makes the script safe to run again.
await pool.query('DELETE FROM users WHERE email = $1', [DEMO_USER.email]);

const user = await createUser({
  name: DEMO_USER.name,
  email: DEMO_USER.email,
  passwordHash: await bcrypt.hash(DEMO_USER.password, 10),
});

for (let day = 0; day < DAYS_OF_HISTORY; day += 1) {
  for (const [index, slot] of Object.keys(SLOT_LABELS).entries()) {
    const variation = ((day * 7 + index * 11) % 31) - 15;

    await insertReading(user.id, {
      date: daysAgo(day),
      slot,
      value: TYPICAL_VALUES[slot] + variation,
    });
  }
}

await pool.end();

console.log(`Demo user ready: ${DEMO_USER.email} / ${DEMO_USER.password}`);
