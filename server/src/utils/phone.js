/**
 * Normalizes phone numbers for consistent duplicate lead detection.
 * Strips whitespace, dashes, parentheses; standardizes 10-digit Indian numbers to 91XXXXXXXXXX.
 */
export function normalizePhone(rawPhone = '') {
  const digits = String(rawPhone).replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    return `91${digits}`;
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    const trimmed = digits.slice(1);
    return /^[6-9]/.test(trimmed) ? `91${trimmed}` : trimmed;
  }
  return digits;
}

export function isValidPhone(rawPhone = '') {
  const digits = String(rawPhone).replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}
