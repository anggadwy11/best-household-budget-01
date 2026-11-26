// format.js — every number and date the site shows passes through here, so a
// dollar is always written the same way ($1,695.00 in tables, $1,695 in cards)
// and a date is always "Mon 23 Nov". One formatter, no contradictions.

const moneyFull = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const moneyRound = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

// $3,076.72 — used in tables and anywhere cents matter.
export function money(amount) {
  return moneyFull.format(amount);
}

// $3,077 — used in big summary cards where cents would be noise.
export function moneyShort(amount) {
  return moneyRound.format(Math.round(amount));
}

// Signed money for transaction rows: -$46.80 for spending, +$3,860.00 for income.
export function moneySigned(amount) {
  const sign = amount < 0 ? '-' : '+';
  return sign + moneyFull.format(Math.abs(amount));
}

// 0.66 -> "66%". Rounded, never more precise than the data deserves.
export function percent(ratio) {
  return Math.round(ratio * 100) + '%';
}

// "2026-11-23" -> "Mon 23 Nov". Parsed as a plain calendar date, no time zones.
export function dayLabel(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}

// "2026-11-23" -> "23 Nov".
export function dayShort(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

// Escape text a user typed into the transaction form before it reaches HTML.
export function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
