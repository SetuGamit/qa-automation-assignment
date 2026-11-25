import { test, expect } from '../../src/fixtures/ui.fixtures';

test.describe('Product Sorting', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await expect(inventoryPage.pageTitle).toHaveText('Products');
  });

  test(
    'sorts products alphabetically A to Z',
    { tag: ['@smoke', '@regression'] },
    async ({ inventoryPage }) => {
      await inventoryPage.sortBy('za');
      await inventoryPage.sortBy('az');

      const names = await inventoryPage.getProductNames();
      const expected = [...names].sort((a, b) => a.localeCompare(b));
      expect(names).toEqual(expected);
    },
  );

  test(
    'sorts products alphabetically Z to A',
    { tag: '@regression' },
    async ({ inventoryPage }) => {
      await inventoryPage.sortBy('za');

      const names = await inventoryPage.getProductNames();
      const expected = [...names].sort((a, b) => b.localeCompare(a));
      expect(names).toEqual(expected);
    },
  );

  test(
    'sorts products by price low to high',
    { tag: ['@smoke', '@regression'] },
    async ({ inventoryPage }) => {
      await inventoryPage.sortBy('lohi');

      const prices = await inventoryPage.getProductPrices();
      const expected = [...prices].sort((a, b) => a - b);
      expect(prices).toEqual(expected);
    },
  );

  test(
    'sorts products by price high to low',
    { tag: '@regression' },
    async ({ inventoryPage }) => {
      await inventoryPage.sortBy('hilo');

      const prices = await inventoryPage.getProductPrices();
      const expected = [...prices].sort((a, b) => b - a);
      expect(prices).toEqual(expected);
    },
  );
});
