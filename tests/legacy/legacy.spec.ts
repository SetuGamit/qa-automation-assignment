import { test, expect } from '@playwright/test';
import { SAUCEDEMO_PASSWORD, SAUCEDEMO_USERS } from '../../src/data/saucedemo.data';
import { parseCurrency } from '../../src/utils/price.utils';

test.describe('legacy suite (fixed)', () => {
  /**
   * What was wrong:
   * Both `page.fill()` calls were unawaited, causing a race condition with clicking Login,
   * and the test relied on a fixed 3000ms sleep plus a non-retrying `isVisible()` check.
   */
  test('login works', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('username').fill(SAUCEDEMO_USERS.standard);
    await page.getByTestId('password').fill(SAUCEDEMO_PASSWORD);
    await page.getByTestId('login-button').click();

    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(page.getByTestId('title')).toHaveText('Products');
  });

  /**
   * What was wrong:
   * The test incremented a module-level `cartCount` variable shared across tests, making it
   * fail depending on execution order or concurrency, and used a brittle positional XPath.
   */
  test('add item to cart', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('username').fill(SAUCEDEMO_USERS.standard);
    await page.getByTestId('password').fill(SAUCEDEMO_PASSWORD);
    await page.getByTestId('login-button').click();

    await page
      .getByTestId('inventory-item')
      .first()
      .getByRole('button', { name: 'Add to cart' })
      .click();

    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
  });

  /**
   * What was wrong:
   * It never navigated to `/cart.html` before counting `.cart_item` elements and asserted
   * `toBeGreaterThanOrEqual(0)`, which can never fail even when the cart is empty.
   */
  test('cart has two items', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('username').fill(SAUCEDEMO_USERS.performanceGlitch);
    await page.getByTestId('password').fill(SAUCEDEMO_PASSWORD);
    await page.getByTestId('login-button').click();

    const items = page.getByTestId('inventory-item');
    await items.nth(0).getByRole('button', { name: 'Add to cart' }).click();
    await items.nth(1).getByRole('button', { name: 'Add to cart' }).click();

    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('2');

    await page.getByTestId('shopping-cart-link').click();
    await expect(page).toHaveURL(/\/cart\.html$/);
    await expect(page.getByTestId('inventory-item')).toHaveCount(2);
  });

  /**
   * What was wrong:
   * It only checked `prices.length > 0`, which passes even if sorting is completely broken
   * because it never verified that the displayed prices are ordered ascending.
   */
  test('sort by price low to high', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('username').fill(SAUCEDEMO_USERS.standard);
    await page.getByTestId('password').fill(SAUCEDEMO_PASSWORD);
    await page.getByTestId('login-button').click();

    await page.getByTestId('product-sort-container').selectOption('lohi');

    const rawPrices = await page.getByTestId('inventory-item-price').allTextContents();
    expect(rawPrices.length).toBeGreaterThan(0);

    const prices = rawPrices.map(parseCurrency);
    const expectedSortedPrices = [...prices].sort((a, b) => a - b);
    expect(prices).toEqual(expectedSortedPrices);
  });
});
