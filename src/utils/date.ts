export function parseFlexibleDate(value: string): Date | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  // Handle mm/dd/yyyy (or m/d/yyyy) with optional time
  const slashMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (slashMatch) {
    const month = Number(slashMatch[1]);
    const day = Number(slashMatch[2]);
    const year = Number(slashMatch[3]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return new Date(year, month - 1, day);
    }
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

export function isDateInRange(
  dateStr: string,
  startStr: string,
  endStr: string,
): boolean {
  const start = parseFlexibleDate(startStr);
  const end = parseFlexibleDate(endStr);
  if (!start && !end) return true;

  const target = parseFlexibleDate(dateStr);
  if (!target) return false;

  if (start && target < start) return false;
  if (end && target > end) return false;
  return true;
}
