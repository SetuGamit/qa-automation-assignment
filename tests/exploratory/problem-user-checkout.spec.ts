import { test, expect } from '../../src/fixtures/ui.fixtures';
import {
  CHECKOUT_CUSTOMER,
  SAUCEDEMO_PASSWORD,
  SAUCEDEMO_PRODUCTS,
  SAUCEDEMO_USERS,
} from '../../src/data/saucedemo.data';

test.describe('Exploratory Findings', () => {
  test(
    'problem_user should retain First Name and Last Name during checkout @regression',
    async ({ page, loginPage, inventoryPage, cartPage, checkoutPage }) => {
      await loginPage.goto();
      await loginPage.login(SAUCEDEMO_USERS.problem, SAUCEDEMO_PASSWORD);
      await expect(page).toHaveURL(/\/inventory\.html$/);

      await inventoryPage.addProductToCart(SAUCEDEMO_PRODUCTS.backpack.name);
      await inventoryPage.openCart();
      await cartPage.proceedToCheckout();

      await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
      await checkoutPage.fillCustomerInfo(CHECKOUT_CUSTOMER);

      // Mark expected failure only after reaching the target form so network/setup
      // failures cannot cause a false-positive pass.
      test.fail(
        true,
        'Known defect for problem_user: Last Name input overwrites First Name and blocks checkout',
      );

      await expect(checkoutPage.firstNameInput).toHaveValue(CHECKOUT_CUSTOMER.firstName);
      await expect(checkoutPage.lastNameInput).toHaveValue(CHECKOUT_CUSTOMER.lastName);
      await expect(checkoutPage.postalCodeInput).toHaveValue(CHECKOUT_CUSTOMER.postalCode);

      await checkoutPage.continue();
      await expect(page).toHaveURL(/\/checkout-step-two\.html$/);
    },
  );
});
