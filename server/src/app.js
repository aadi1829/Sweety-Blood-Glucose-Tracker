import express from 'express';
import { authRouter } from './features/auth/auth.routes.js';
import { readingsRouter } from './features/readings/readings.routes.js';
import { errorHandler } from './middleware/errorHandler.js';

export const app = express();

app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRouter);
app.use('/api/readings', readingsRouter);

app.use(errorHandler);
