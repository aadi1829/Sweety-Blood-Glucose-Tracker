export const today = () => new Date().toLocaleDateString('en-CA');

export function formatDate(text) {
  return new Date(`${text}T00:00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
