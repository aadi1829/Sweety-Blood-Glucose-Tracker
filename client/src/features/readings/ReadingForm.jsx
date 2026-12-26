import { useState } from 'react';
import { today } from '../../utils/date.js';
import { saveReading } from './readingsApi.js';
import { SLOT_LABELS } from './slots.js';

export function ReadingForm({ date, reading, onSaved, onCancel }) {
  const [form, setForm] = useState({
    date: reading?.date ?? date,
    slot: reading?.slot ?? 'fasting',
    value: reading?.value ?? '',
  });
  const [error, setError] = useState('');

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    try {
      await saveReading({ ...form, id: reading?.id });
      setForm({ ...form, value: '' });
      onSaved(form.date);
    } catch (saveError) {
      setError(saveError.message);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <h2>{reading ? 'Edit reading' : 'Add reading'}</h2>

      <label>
        Date
        <input name="date" type="date" max={today()} value={form.date} onChange={handleChange} />
      </label>

      <label>
        Time slot
        <select name="slot" value={form.slot} onChange={handleChange}>
          {Object.entries(SLOT_LABELS).map(([slot, label]) => (
            <option key={slot} value={slot}>
              {label}
            </option>
          ))}
        </select>
      </label>

      <label>
        Value (mg/dl)
        <input name="value" type="number" value={form.value} onChange={handleChange} />
      </label>

      {error && <p className="error" role="alert">{error}</p>}

      <button type="submit">{reading ? 'Save changes' : 'Add reading'}</button>
      {reading && (
        <button type="button" className="link" onClick={onCancel}>
          Cancel
        </button>
      )}
    </form>
  );
}
