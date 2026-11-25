/**
 * Extracts a numeric currency value from text such as "$29.99" or "Item total: $39.98".
 */
export function parseCurrency(text: string): number {
  const match = text.match(/\$(\d+(?:\.\d{1,2})?)/);
  if (!match) {
    throw new Error(`Unable to parse currency from text: "${text}"`);
  }
  return Number.parseFloat(match[1]);
}

/**
 * Rounds a monetary amount to 2 decimal places.
 */
export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Calculates expected sales tax (8% on SauceDemo) rounded to 2 decimal places.
 */
export function calculateExpectedTax(itemTotal: number, taxRate = 0.08): number {
  return roundCurrency(itemTotal * taxRate);
}
