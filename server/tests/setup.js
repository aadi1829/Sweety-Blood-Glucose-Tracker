// Tests wipe the tables, so they must never run against the development database.
if (!process.env.TEST_DATABASE_URL) {
  throw new Error('Missing environment variable: TEST_DATABASE_URL');
}

process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
