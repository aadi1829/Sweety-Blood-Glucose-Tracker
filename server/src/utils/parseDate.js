import { isValidDate, today } from './date.js';
import { HttpError } from './HttpError.js';

const EARLIEST_DATE = '1900-01-01';

export function parseDate(input) {
  if (typeof input !== 'string' || !isValidDate(input) || input < EARLIEST_DATE) {
    throw new HttpError(400, 'Please enter a valid date.');
  }

  if (input > today()) {
    throw new HttpError(400, 'Date cannot be in the future.');
  }

  return input;
}
