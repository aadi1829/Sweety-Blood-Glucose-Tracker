import express from 'express';
import { authRouter } from './features/auth/auth.routes.js';
import { readingsRouter } from './features/readings/readings.routes.js';
import { reportsRouter } from './features/reports/reports.routes.js';
import { errorHandler } from './middleware/errorHandler.js';

export const app = express();

app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRouter);
app.use('/api/readings', readingsRouter);
app.use('/api/reports', reportsRouter);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found.' });
});

app.use(errorHandler);
