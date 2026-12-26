import { findReadingsOnDate } from '../readings/readings.repository.js';
import { SLOT_LABELS } from '../readings/slots.js';
import { getMonthToDate, getPreviousMonth } from './dateRanges.js';
import { findStats } from './reports.repository.js';

const SLOT_ORDER = Object.keys(SLOT_LABELS);

async function buildReport(userId, range) {
  const stats = await findStats(userId, range);

  return { ...range, ...stats };
}

async function buildDailyReport(userId, date) {
  const report = await buildReport(userId, { from: date, to: date });
  const readings = await findReadingsOnDate(userId, date);

  readings.sort((a, b) => SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot));

  return { ...report, readings };
}

export async function getReports(userId, date) {
  const [daily, monthToDate, monthly] = await Promise.all([
    buildDailyReport(userId, date),
    buildReport(userId, getMonthToDate(date)),
    buildReport(userId, getPreviousMonth(date)),
  ]);

  return { daily, monthToDate, monthly };
}
