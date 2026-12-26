import { getMonthToDate, getPreviousMonth } from '../src/features/reports/dateRanges.js';

test('month-to-date starts on the 1st', () => {
  expect(getMonthToDate('2026-10-15')).toEqual({ from: '2026-10-01', to: '2026-10-15' });
});

test.each([
  ['2026-10-15', '2026-09-01', '2026-09-30'],
  ['2026-01-10', '2025-12-01', '2025-12-31'],
  ['2024-03-31', '2024-02-01', '2024-02-29'],
])('previous month of %s', (date, from, to) => {
  expect(getPreviousMonth(date)).toEqual({ from, to });
});
