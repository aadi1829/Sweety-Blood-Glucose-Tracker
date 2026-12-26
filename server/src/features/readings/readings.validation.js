import { isValidDate, today } from '../../utils/date.js';
import { HttpError } from '../../utils/HttpError.js';
import { SLOT_LABELS } from './slots.js';

const MIN_VALUE = 40;
const MAX_VALUE = 600;

function parseValue(input) {
  if (input === undefined || input === null || String(input).trim() === '') {
    throw new HttpError(400, 'Please enter a glucose value.');
  }

  const value = Number(input);

  if (!Number.isInteger(value) || value < MIN_VALUE || value > MAX_VALUE) {
    throw new HttpError(400, `Value must be between ${MIN_VALUE} and ${MAX_VALUE} mg/dl.`);
  }

  return value;
}

function parseDate(input) {
  if (typeof input !== 'string' || !isValidDate(input)) {
    throw new HttpError(400, 'Please enter a valid date.');
  }

  if (input > today()) {
    throw new HttpError(400, 'Date cannot be in the future.');
  }

  return input;
}

function parseSlot(input) {
  if (!Object.hasOwn(SLOT_LABELS, input)) {
    throw new HttpError(400, 'Please choose a time slot.');
  }

  return input;
}

export function parseReading(body = {}) {
  return {
    date: parseDate(body.date),
    slot: parseSlot(body.slot),
    value: parseValue(body.value),
  };
}

export function parseReadingId(input) {
  if (!/^\d{1,9}$/.test(input)) {
    throw new HttpError(404, 'Reading not found.');
  }

  return Number(input);
}
