import { HttpError } from '../../utils/HttpError.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
// bcrypt ignores everything after 72 bytes
const MAX_PASSWORD_BYTES = 72;

const toText = (value) => (typeof value === 'string' ? value : '');
const toEmail = (value) => toText(value).trim().toLowerCase();

export function parseSignup(body = {}) {
  const name = toText(body.name).trim();
  const email = toEmail(body.email);
  const password = toText(body.password);

  if (!name) {
    throw new HttpError(400, 'Please enter your name.');
  }

  if (!EMAIL_PATTERN.test(email)) {
    throw new HttpError(400, 'Please enter a valid email address.');
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new HttpError(400, `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
  }

  if (Buffer.byteLength(password) > MAX_PASSWORD_BYTES) {
    throw new HttpError(400, 'Password is too long.');
  }

  return { name, email, password };
}

export function parseLogin(body = {}) {
  const email = toEmail(body.email);
  const password = toText(body.password);

  if (!email || !password) {
    throw new HttpError(400, 'Please enter your email and password.');
  }

  return { email, password };
}
