const toText = (date) => date.toISOString().slice(0, 10);

export function getMonthToDate(date) {
  return { from: `${date.slice(0, 7)}-01`, to: date };
}

export function getPreviousMonth(date) {
  const [year, month] = date.split('-').map(Number);

  // Months are zero based here, and day 0 means the last day of the month before.
  return {
    from: toText(new Date(Date.UTC(year, month - 2, 1))),
    to: toText(new Date(Date.UTC(year, month - 1, 0))),
  };
}
