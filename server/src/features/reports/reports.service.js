import { findReadingsBetween } from '../readings/readings.repository.js';
import { SLOT_LABELS } from '../readings/slots.js';
import { getMonthToDate, getPreviousMonth } from './dateRanges.js';
import { findStats } from './reports.repository.js';

const SLOT_ORDER = Object.keys(SLOT_LABELS);

async function buildReport(userId, range) {
  const stats = await findStats(userId, range);

  return { ...range, ...stats };
}

async function buildReportWithReadings(userId, range) {
  const [report, readings] = await Promise.all([
    buildReport(userId, range),
    findReadingsBetween(userId, range),
  ]);

  return { ...report, readings };
}

async function buildDailyReport(userId, date) {
  const report = await buildReportWithReadings(userId, { from: date, to: date });

  report.readings.sort((a, b) => SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot));

  return report;
}

export async function getReports(userId, date) {
  const [daily, monthToDate, monthly] = await Promise.all([
    buildDailyReport(userId, date),
    buildReportWithReadings(userId, getMonthToDate(date)),
    buildReport(userId, getPreviousMonth(date)),
  ]);

  return { daily, monthToDate, monthly };
}
