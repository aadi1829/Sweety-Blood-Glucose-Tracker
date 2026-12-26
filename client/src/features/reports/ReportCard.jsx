import { formatDate } from '../../utils/date.js';

export function ReportCard({ title, report, children }) {
  const { from, to, count, highest, lowest, average } = report;
  const period = from === to ? formatDate(from) : `${formatDate(from)} – ${formatDate(to)}`;

  return (
    <section className="card">
      <h2>{title}</h2>
      <p className="muted">{period}</p>

      {count === 0 ? (
        <p>No readings yet for this period.</p>
      ) : (
        <dl className="stats">
          <div>
            <dt>Highest</dt>
            <dd>{highest}</dd>
          </div>
          <div>
            <dt>Lowest</dt>
            <dd>{lowest}</dd>
          </div>
          <div>
            <dt>Average</dt>
            <dd>{average.toFixed(1)}</dd>
          </div>
          <div>
            <dt>Readings</dt>
            <dd>{count}</dd>
          </div>
        </dl>
      )}

      {children}
    </section>
  );
}
