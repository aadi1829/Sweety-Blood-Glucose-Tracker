import { pool } from '../../db/pool.js';

// DATE is returned as text so that time zones cannot shift it to another day.
const COLUMNS = `id, to_char(reading_date, 'YYYY-MM-DD') AS date, slot, value`;

export async function findReadings(userId, { page, limit }) {
  const { rows } = await pool.query(
    `SELECT ${COLUMNS} FROM readings
     WHERE user_id = $1
     ORDER BY reading_date DESC, id
     LIMIT $2 OFFSET $3`,
    [userId, limit, (page - 1) * limit],
  );

  return rows;
}

export async function countReadings(userId) {
  const { rows } = await pool.query(
    'SELECT COUNT(*)::int AS total FROM readings WHERE user_id = $1',
    [userId],
  );

  return rows[0].total;
}

export async function findReadingsBetween(userId, { from, to }) {
  const { rows } = await pool.query(
    `SELECT ${COLUMNS} FROM readings
     WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3
     ORDER BY reading_date`,
    [userId, from, to],
  );

  return rows;
}

export async function countReadingsOnDate(userId, date) {
  const { rows } = await pool.query(
    'SELECT COUNT(*)::int AS total FROM readings WHERE user_id = $1 AND reading_date = $2',
    [userId, date],
  );

  return rows[0].total;
}

export async function insertReading(userId, { date, slot, value }) {
  const { rows } = await pool.query(
    `INSERT INTO readings (user_id, reading_date, slot, value)
     VALUES ($1, $2, $3, $4)
     RETURNING ${COLUMNS}`,
    [userId, date, slot, value],
  );

  return rows[0];
}

export async function updateReadingById(userId, id, { date, slot, value }) {
  const { rows } = await pool.query(
    `UPDATE readings SET reading_date = $3, slot = $4, value = $5
     WHERE id = $2 AND user_id = $1
     RETURNING ${COLUMNS}`,
    [userId, id, date, slot, value],
  );

  return rows[0];
}

export async function deleteReadingById(userId, id) {
  const { rowCount } = await pool.query('DELETE FROM readings WHERE id = $2 AND user_id = $1', [
    userId,
    id,
  ]);

  return rowCount > 0;
}
