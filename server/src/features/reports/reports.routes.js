import { Router } from 'express';
import { requireAuth } from '../../middleware/requireAuth.js';
import { parseDate } from '../../utils/parseDate.js';
import { getReports } from './reports.service.js';

export const reportsRouter = Router();

reportsRouter.use(requireAuth);

reportsRouter.get('/', async (req, res) => {
  const reports = await getReports(req.userId, parseDate(req.query.date));
  res.json(reports);
});
