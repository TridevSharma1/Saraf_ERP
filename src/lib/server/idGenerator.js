export function generateNextId(prefix, existingIds, startNumber = 1) {
  let maxNum = startNumber - 1;
  for (const id of existingIds) {
    if (typeof id === 'string' && id.startsWith(prefix)) {
      const numPart = parseInt(id.slice(prefix.length), 10);
      if (!Number.isNaN(numPart) && numPart > maxNum) {
        maxNum = numPart;
      }
    }
  }
  const next = maxNum + 1;
  const padLen = prefix.includes('202') || startNumber >= 1000 ? 0 : 3;
  return `${prefix}${padLen ? String(next).padStart(padLen, '0') : next}`;
}

export function formatRelativeTime(dateInput) {
  if (!dateInput) return 'Just now';
  const diffMs = Date.now() - new Date(dateInput).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min${mins === 1 ? '' : 's'} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs === 1 ? '' : 's'} ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days} days ago`;
  return new Date(dateInput).toLocaleDateString();
}
