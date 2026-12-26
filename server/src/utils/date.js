const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// Rejects impossible dates such as 2026-02-30, which Date would roll over to March.
export function isValidDate(text) {
  if (!DATE_PATTERN.test(text)) {
    return false;
  }

  const date = new Date(`${text}T00:00:00Z`);

  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
}

// Uses the server's time zone, not UTC.
export function today() {
  return new Date().toLocaleDateString('en-CA');
}
