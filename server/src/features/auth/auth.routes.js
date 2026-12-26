import { Router } from 'express';
import { requireAuth } from '../../middleware/requireAuth.js';
import { login, signup } from './auth.service.js';
import { parseLogin, parseSignup } from './auth.validation.js';
import { findUserById } from './users.repository.js';

export const authRouter = Router();

authRouter.post('/signup', async (req, res) => {
  const session = await signup(parseSignup(req.body));
  res.status(201).json(session);
});

authRouter.post('/login', async (req, res) => {
  const session = await login(parseLogin(req.body));
  res.json(session);
});

authRouter.get('/me', requireAuth, async (req, res) => {
  const user = await findUserById(req.userId);
  res.json({ user });
});
