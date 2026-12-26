import { useState } from 'react';
import { today } from '../../utils/date.js';
import { ReadingForm } from '../readings/ReadingForm.jsx';
import { ReadingList } from '../readings/ReadingList.jsx';
import { deleteReading } from '../readings/readingsApi.js';
import { MonthlyChart } from '../reports/MonthlyChart.jsx';
import { ReportCard } from '../reports/ReportCard.jsx';
import { useReports } from '../reports/useReports.js';

export function Dashboard({ user, onLogout }) {
  const [date, setDate] = useState(today);
  const [editing, setEditing] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const { reports, error, reload } = useReports(date);

  function changeDate(newDate) {
    setDate(newDate);
    setEditing(null);
  }

  function handleSaved(savedDate) {
    changeDate(savedDate);
    reload();
  }

  async function handleDelete(reading) {
    if (!window.confirm('Delete this reading?')) {
      return;
    }

    setDeleteError('');

    try {
      await deleteReading(reading.id);
      setEditing(null);
      reload();
    } catch (failure) {
      setDeleteError(failure.message);
    }
  }

  return (
    <main className="dashboard">
      <header>
        <h1>Sweety</h1>
        <span>Hi, {user.name}</span>
        <button type="button" className="link" onClick={onLogout}>
          Log out
        </button>
      </header>

      <label className="date-picker">
        Report date
        <input
          type="date"
          max={today()}
          value={date}
          // The picker can be cleared, but a report always needs a date.
          onChange={(event) => event.target.value && changeDate(event.target.value)}
        />
      </label>

      <ReadingForm
        key={editing?.id ?? date}
        date={date}
        reading={editing}
        onSaved={handleSaved}
        onCancel={() => setEditing(null)}
      />

      {(error || deleteError) && <p className="error" role="alert">{error || deleteError}</p>}

      {!reports && !error && <p className="muted">Loading reports…</p>}

      {reports && (
        <>
          <ReportCard title="Daily" report={reports.daily}>
            <ReadingList
              readings={reports.daily.readings}
              onEdit={setEditing}
              onDelete={handleDelete}
            />
          </ReportCard>
          <ReportCard title="Month-to-date" report={reports.monthToDate} />
          <MonthlyChart readings={reports.monthToDate.readings} />
          <ReportCard title="Previous month" report={reports.monthly} />
        </>
      )}
    </main>
  );
}
