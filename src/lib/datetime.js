export function parseDbDateTime(value) {
  if (!value) return null;
  const [datePart, timePart = '00:00:00'] = value.split(/[ T]/);
  const [year, month, day] = datePart.split('-').map(Number);
  const [hour, minute, second] = timePart.split(':').map(Number);
  return new Date(year, month - 1, day, hour, minute, second || 0);
}

export function formatDeadline(value) {
  const date = parseDbDateTime(value);
  if (!date) return '';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
}

export function isOverdue(value) {
  const date = parseDbDateTime(value);
  if (!date) return false;
  return date.getTime() < Date.now();
}
