import { HttpError } from '../../utils/HttpError.js';
import { parseDate } from '../../utils/parseDate.js';
import { SLOT_LABELS } from './slots.js';

const MIN_VALUE = 40;
const MAX_VALUE = 600;
const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

function parseValue(input) {
  if (input === undefined || input === null || String(input).trim() === '') {
    throw new HttpError(400, 'Please enter a glucose value.');
  }

  const isNumberOrText = typeof input === 'number' || typeof input === 'string';
  const value = isNumberOrText ? Number(input) : NaN;

  if (!Number.isInteger(value) || value < MIN_VALUE || value > MAX_VALUE) {
    throw new HttpError(400, `Value must be between ${MIN_VALUE} and ${MAX_VALUE} mg/dl.`);
  }

  return value;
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

function parsePositiveNumber(input, fallback, name) {
  if (input === undefined) {
    return fallback;
  }

  if (!/^[1-9]\d{0,8}$/.test(input)) {
    throw new HttpError(400, `${name} must be a positive whole number.`);
  }

  return Number(input);
}

export function parsePagination(query) {
  const page = parsePositiveNumber(query.page, 1, 'Page');
  const limit = parsePositiveNumber(query.limit, DEFAULT_PAGE_SIZE, 'Limit');

  return { page, limit: Math.min(limit, MAX_PAGE_SIZE) };
}

export function parseReadingId(input) {
  if (!/^\d{1,9}$/.test(input)) {
    throw new HttpError(404, 'Reading not found.');
  }

  return Number(input);
}
