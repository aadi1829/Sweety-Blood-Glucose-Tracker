import { Router } from 'express';
import { requireAuth } from '../../middleware/requireAuth.js';
import { countReadings, findReadings } from './readings.repository.js';
import { addReading, removeReading, updateReading } from './readings.service.js';
import { parsePagination, parseReading, parseReadingId } from './readings.validation.js';

export const readingsRouter = Router();

readingsRouter.use(requireAuth);

readingsRouter.get('/', async (req, res) => {
  const pagination = parsePagination(req.query);
  const [readings, total] = await Promise.all([
    findReadings(req.userId, pagination),
    countReadings(req.userId),
  ]);

  res.json({ readings, ...pagination, total });
});

readingsRouter.post('/', async (req, res) => {
  const reading = await addReading(req.userId, parseReading(req.body));
  res.status(201).json({ reading });
});

readingsRouter.put('/:id', async (req, res) => {
  const id = parseReadingId(req.params.id);
  const reading = await updateReading(req.userId, id, parseReading(req.body));
  res.json({ reading });
});

readingsRouter.delete('/:id', async (req, res) => {
  await removeReading(req.userId, parseReadingId(req.params.id));
  res.status(204).end();
});
