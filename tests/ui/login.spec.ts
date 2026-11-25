import { test, expect } from '../../src/fixtures/ui.fixtures';
import {
  LOGIN_ERRORS,
  SAUCEDEMO_PASSWORD,
  SAUCEDEMO_USERS,
} from '../../src/data/saucedemo.data';

// Login tests intentionally start without pre-authenticated storageState.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Authentication', () => {
  test(
    'allows standard user to log in successfully',
    { tag: ['@smoke', '@regression'] },
    async ({ page, loginPage, inventoryPage }) => {
      await loginPage.goto();
      await loginPage.login(SAUCEDEMO_USERS.standard, SAUCEDEMO_PASSWORD);

      await expect(page).toHaveURL(/\/inventory\.html$/);
      await expect(inventoryPage.pageTitle).toHaveText('Products');
      await expect(inventoryPage.inventoryItems.first()).toBeVisible();
    },
  );

  test(
    'shows locked out error for locked_out_user',
    { tag: '@regression' },
    async ({ page, loginPage }) => {
      await loginPage.goto();
      await loginPage.login(SAUCEDEMO_USERS.lockedOut, SAUCEDEMO_PASSWORD);

      await expect(page).toHaveURL(/\/$/);
      await expect(loginPage.errorMessage).toBeVisible();
      await expect(loginPage.errorMessage).toHaveText(LOGIN_ERRORS.lockedOut);
    },
  );

  test(
    'shows error for invalid credentials',
    { tag: '@regression' },
    async ({ page, loginPage }) => {
      await loginPage.goto();
      await loginPage.login(SAUCEDEMO_USERS.invalid, 'wrong_password');

      await expect(page).toHaveURL(/\/$/);
      await expect(loginPage.errorMessage).toBeVisible();
      await expect(loginPage.errorMessage).toHaveText(LOGIN_ERRORS.invalidCredentials);
    },
  );

  test(
    'requires username and password on login form',
    { tag: '@regression' },
    async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.login('', '');
      await expect(loginPage.errorMessage).toHaveText(LOGIN_ERRORS.missingUsername);

      await loginPage.login(SAUCEDEMO_USERS.standard, '');
      await expect(loginPage.errorMessage).toHaveText(LOGIN_ERRORS.missingPassword);
    },
  );
});
