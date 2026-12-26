import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatDate } from '../../utils/date.js';
import { SLOT_LABELS } from '../readings/slots.js';

const SLOT_COLORS = {
  fasting: 'var(--series-fasting)',
  after_breakfast: 'var(--series-after-breakfast)',
  after_lunch: 'var(--series-after-lunch)',
  after_dinner: 'var(--series-after-dinner)',
};

// Turns one row per reading into one row per day, with a column for each slot.
function groupByDate(readings) {
  const days = new Map();

  for (const { date, slot, value } of readings) {
    days.set(date, { ...days.get(date), date, [slot]: value });
  }

  return [...days.values()];
}

const dayOfMonth = (date) => Number(date.slice(-2));

export function MonthlyChart({ readings }) {
  if (readings.length === 0) {
    return null;
  }

  const days = groupByDate(readings);
  const slots = Object.entries(SLOT_LABELS);

  return (
    <section className="card">
      <h2>Readings this month (mg/dl)</h2>

      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={days} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
          <CartesianGrid stroke="var(--border)" vertical={false} />
          <XAxis dataKey="date" tickFormatter={dayOfMonth} fontSize={12} />
          <YAxis domain={['auto', 'auto']} fontSize={12} />
          <Tooltip labelFormatter={formatDate} itemSorter={null} />
          <Legend itemSorter={null} formatter={(label) => <span className="muted">{label}</span>} />
          {slots.map(([slot, label]) => (
            <Line
              key={slot}
              dataKey={slot}
              name={label}
              stroke={SLOT_COLORS[slot]}
              strokeWidth={2}
              dot={{ r: 4 }}
              connectNulls
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>

      <details>
        <summary>Show as table</summary>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              {slots.map(([slot, label]) => (
                <th key={slot}>{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {days.map((day) => (
              <tr key={day.date}>
                <td>{formatDate(day.date)}</td>
                {slots.map(([slot]) => (
                  <td key={slot}>{day[slot] ?? '–'}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}
