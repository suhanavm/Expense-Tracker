/**
 * Parse a normal currency-format amount (for example "1,234.50" or "25")
 * into integer cents without using floating-point arithmetic.
 */
export function parseAmountToCents(input: string): number | null {
  const cleaned = input.trim();
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(cleaned)) {
    return null;
  }

  const [wholePart, decimalPart = ''] = cleaned.replace(/,/g, '').split('.');
  const whole = Number(wholePart);
  if (!Number.isSafeInteger(whole)) return null;

  const cents = whole * 100 + Number(decimalPart.padEnd(2, '0'));
  if (!Number.isSafeInteger(cents) || cents <= 0 || cents > 2_147_483_647) {
    return null;
  }

  return cents;
}

/**
 * Convert stored integer cents into a plain amount string for the edit form.
 */
export function centsToAmountInput(cents: number): string {
  const whole = Math.trunc(cents / 100);
  const fraction = String(Math.abs(cents % 100)).padStart(2, '0');
  return `${whole}.${fraction}`;
}

/**
 * The single money display helper. Formats integer cents for the UI only.
 */
export function formatMoney(cents: number, currency = 'INR'): string {
  const amount = cents / 100;

  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}
