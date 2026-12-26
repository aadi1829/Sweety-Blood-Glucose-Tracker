import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import { ReadingForm } from './ReadingForm.jsx';
import { saveReading } from './readingsApi.js';

vi.mock('./readingsApi.js', () => ({ saveReading: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

const valueInput = () => screen.getByLabelText('Value (mg/dl)');

test('saves the entered reading and clears the value', async () => {
  const onSaved = vi.fn();
  const user = userEvent.setup();
  render(<ReadingForm date="2026-10-15" onSaved={onSaved} />);

  await user.selectOptions(screen.getByLabelText('Time slot'), 'After lunch');
  await user.type(valueInput(), '140');
  await user.click(screen.getByRole('button', { name: 'Add reading' }));

  expect(saveReading).toHaveBeenCalledWith({ date: '2026-10-15', slot: 'after_lunch', value: '140' });
  expect(onSaved).toHaveBeenCalledWith('2026-10-15');
  expect(valueInput().value).toBe('');
});

test('shows the server message and keeps the value when saving fails', async () => {
  saveReading.mockRejectedValue(new Error('Value must be between 40 and 600 mg/dl.'));
  const onSaved = vi.fn();
  const user = userEvent.setup();
  render(<ReadingForm date="2026-10-15" onSaved={onSaved} />);

  await user.type(valueInput(), '700');
  await user.click(screen.getByRole('button', { name: 'Add reading' }));

  expect(screen.getByRole('alert').textContent).toBe('Value must be between 40 and 600 mg/dl.');
  expect(valueInput().value).toBe('700');
  expect(onSaved).not.toHaveBeenCalled();
});

test('edits an existing reading', async () => {
  const reading = { id: 7, date: '2026-10-14', slot: 'fasting', value: 95 };
  const user = userEvent.setup();
  render(<ReadingForm date="2026-10-15" reading={reading} onSaved={vi.fn()} />);

  await user.clear(valueInput());
  await user.type(valueInput(), '105');
  await user.click(screen.getByRole('button', { name: 'Save changes' }));

  expect(saveReading).toHaveBeenCalledWith({ ...reading, value: '105' });
});
