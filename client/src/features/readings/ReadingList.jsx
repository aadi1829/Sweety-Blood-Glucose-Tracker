import { SLOT_LABELS } from './slots.js';

export function ReadingList({ readings, onEdit, onDelete }) {
  return (
    <ul className="readings">
      {readings.map((reading) => (
        <li key={reading.id}>
          <span>{SLOT_LABELS[reading.slot]}</span>
          <strong>{reading.value} mg/dl</strong>
          <button type="button" className="link" onClick={() => onEdit(reading)}>
            Edit
          </button>
          <button type="button" className="link danger" onClick={() => onDelete(reading)}>
            Delete
          </button>
        </li>
      ))}
    </ul>
  );
}
