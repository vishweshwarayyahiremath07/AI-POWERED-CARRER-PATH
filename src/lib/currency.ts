export function parseNumberFromString(s: string): number | null {
  if (!s) return null;
  // Remove non-digit, non-dot characters
  const cleaned = s.replace(/[^0-9.]/g, '');
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

export function formatINR(amount: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

/**
 * Convert a salary range string (like "$70,000 - $150,000") to an INR formatted range.
 * If the input already appears to be INR (contains '₹' or 'INR'), returns as-is.
 * exchangeRate: multiply USD by this to get INR (default 82.5)
 */
export function formatSalaryRangeToINR(salaryRange: string, exchangeRate = 82.5): string {
  if (!salaryRange) return '';
  const s = salaryRange.trim();
  if (/₹|INR|Rs\.|Rs\b/i.test(s)) return s;

  // Try to split by dash or 'to'
  const parts = s.split(/[-–—]|to/i).map(p => p.trim()).filter(Boolean);
  const nums: number[] = [];
  for (const p of parts) {
    const n = parseNumberFromString(p);
    if (n !== null) nums.push(n);
  }

  if (nums.length === 0) return s; // nothing to convert

  const converted = nums.map(n => formatINR(Math.round(n * exchangeRate)));
  if (converted.length === 1) return converted[0];
  return `${converted[0]} - ${converted[1]}`;
}

export default { formatSalaryRangeToINR };
