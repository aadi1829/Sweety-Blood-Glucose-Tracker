import { readFile } from 'node:fs/promises';
import { pool } from '../src/db/pool.js';

export async function createTables() {
  const schema = await readFile(new URL('../src/db/schema.sql', import.meta.url), 'utf8');
  await pool.query(schema);
}

export async function clearTables() {
  await pool.query('TRUNCATE users CASCADE');
}
