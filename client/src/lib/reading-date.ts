export function isEarlierLocalDay(date: string, now = new Date()): boolean {
  const readingDate = new Date(date);
  if (Number.isNaN(readingDate.getTime())) return false;
  const localToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return readingDate < localToday;
}