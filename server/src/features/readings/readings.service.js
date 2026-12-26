import { UNIQUE_VIOLATION } from '../../db/errorCodes.js';
import { HttpError } from '../../utils/HttpError.js';
import {
  countReadingsOnDate,
  deleteReadingById,
  insertReading,
  updateReadingById,
} from './readings.repository.js';
import { MAX_READINGS_PER_DAY, SLOT_LABELS } from './slots.js';

const notFound = () => new HttpError(404, 'Reading not found.');

function toReadableError(error, slot) {
  if (error.code !== UNIQUE_VIOLATION) {
    return error;
  }

  const label = SLOT_LABELS[slot];
  const article = label.startsWith('A') ? 'an' : 'a';

  return new HttpError(409, `You already have ${article} ${label} reading for this date.`);
}

export async function addReading(userId, reading) {
  const total = await countReadingsOnDate(userId, reading.date);

  if (total >= MAX_READINGS_PER_DAY) {
    throw new HttpError(409, `You can add only ${MAX_READINGS_PER_DAY} readings per day.`);
  }

  try {
    return await insertReading(userId, reading);
  } catch (error) {
    throw toReadableError(error, reading.slot);
  }
}

export async function updateReading(userId, id, reading) {
  let updated;

  try {
    updated = await updateReadingById(userId, id, reading);
  } catch (error) {
    throw toReadableError(error, reading.slot);
  }

  if (!updated) {
    throw notFound();
  }

  return updated;
}

export async function removeReading(userId, id) {
  const isDeleted = await deleteReadingById(userId, id);

  if (!isDeleted) {
    throw notFound();
  }
}
