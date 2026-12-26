import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { HttpError } from '../utils/HttpError.js';

export function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new HttpError(401, 'Please log in to continue.');
  }

  try {
    req.userId = jwt.verify(token, env.jwtSecret).userId;
  } catch {
    throw new HttpError(401, 'Your session has expired. Please log in again.');
  }

  next();
}
