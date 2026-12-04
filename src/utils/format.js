export const number = (value) =>
  new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(
    Number(value) || 0,
  );
export const date = (value) =>
  value
    ? new Date(value).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Unknown';
export const plural = (count, label) => `${count} ${label}${count === 1 ? '' : 's'}`;
export const messageOf = (error) =>
  error instanceof Error ? error.message : String(error || 'Something went wrong');
export const isSafeUrl = (url) => {
  try {
    return ['http:', 'https:'].includes(new URL(url).protocol);
  } catch {
    return false;
  }
};
