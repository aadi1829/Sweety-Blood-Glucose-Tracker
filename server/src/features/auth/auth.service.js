import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { UNIQUE_VIOLATION } from '../../db/errorCodes.js';
import { env } from '../../config/env.js';
import { HttpError } from '../../utils/HttpError.js';
import { createUser, findUserByEmail } from './users.repository.js';

const SALT_ROUNDS = 10;
const TOKEN_LIFETIME = '7d';

function createSession({ id, name, email }) {
  const token = jwt.sign({ userId: id }, env.jwtSecret, { expiresIn: TOKEN_LIFETIME });

  return { token, user: { id, name, email } };
}

export async function signup({ name, email, password }) {
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  try {
    const user = await createUser({ name, email, passwordHash });
    return createSession(user);
  } catch (error) {
    if (error.code === UNIQUE_VIOLATION) {
      throw new HttpError(409, 'An account with this email already exists.');
    }
    throw error;
  }
}

export async function login({ email, password }) {
  const user = await findUserByEmail(email);
  const isPasswordCorrect = user && (await bcrypt.compare(password, user.password_hash));

  if (!isPasswordCorrect) {
    throw new HttpError(401, 'Email or password is incorrect.');
  }

  return createSession(user);
}
