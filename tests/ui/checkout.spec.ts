import { test, expect } from '../../src/fixtures/ui.fixtures';
import {
  CHECKOUT_CUSTOMER,
  CHECKOUT_ERRORS,
  SAUCEDEMO_PRODUCTS,
} from '../../src/data/saucedemo.data';
import { calculateExpectedTax, roundCurrency } from '../../src/utils/price.utils';

test.describe('Checkout', () => {
  test(
    'completes checkout and verifies item total, tax, and order total',
    { tag: ['@smoke', '@regression'] },
    async ({ page, inventoryPage, cartPage, checkoutPage }) => {
      const items = [SAUCEDEMO_PRODUCTS.backpack, SAUCEDEMO_PRODUCTS.bikeLight];
      const expectedItemTotal = roundCurrency(
        items.reduce((sum, item) => sum + item.price, 0),
      );
      const expectedTax = calculateExpectedTax(expectedItemTotal);
      const expectedTotal = roundCurrency(expectedItemTotal + expectedTax);

      await inventoryPage.goto();
      for (const item of items) {
        await inventoryPage.addProductToCart(item.name);
      }

      await inventoryPage.openCart();
      await cartPage.proceedToCheckout();

      await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
      await checkoutPage.submitCustomerInfo(CHECKOUT_CUSTOMER);

      await expect(page).toHaveURL(/\/checkout-step-two\.html$/);
      await expect(checkoutPage.pageTitle).toHaveText('Checkout: Overview');
      await expect(checkoutPage.summaryItems).toHaveCount(items.length);

      const summary = await checkoutPage.getPricingSummary();
      expect(summary.itemTotal).toBe(expectedItemTotal);
      expect(summary.tax).toBe(expectedTax);
      expect(summary.total).toBe(expectedTotal);

      await checkoutPage.finishOrder();

      await expect(page).toHaveURL(/\/checkout-complete\.html$/);
      await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
      await expect(checkoutPage.cartBadge).toBeHidden();
    },
  );

  test(
    'validates required customer information fields',
    { tag: '@regression' },
    async ({ inventoryPage, cartPage, checkoutPage }) => {
      await inventoryPage.goto();
      await inventoryPage.addProductToCart(SAUCEDEMO_PRODUCTS.backpack.name);
      await inventoryPage.openCart();
      await cartPage.proceedToCheckout();

      await checkoutPage.continue();
      await expect(checkoutPage.errorMessage).toHaveText(CHECKOUT_ERRORS.missingFirstName);

      await checkoutPage.submitCustomerInfo({
        firstName: CHECKOUT_CUSTOMER.firstName,
      });
      await expect(checkoutPage.errorMessage).toHaveText(CHECKOUT_ERRORS.missingLastName);

      await checkoutPage.submitCustomerInfo({
        lastName: CHECKOUT_CUSTOMER.lastName,
      });
      await expect(checkoutPage.errorMessage).toHaveText(CHECKOUT_ERRORS.missingPostalCode);
    },
  );
});
