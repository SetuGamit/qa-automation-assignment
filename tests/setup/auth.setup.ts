import { test as setup, expect } from '../../src/fixtures/ui.fixtures';
import { STORAGE_STATE_PATH } from '../../playwright.config';
import { SAUCEDEMO_PASSWORD, SAUCEDEMO_USERS } from '../../src/data/saucedemo.data';

setup('authenticate as standard user', async ({ page, loginPage, inventoryPage }) => {
  await loginPage.goto();
  await loginPage.login(SAUCEDEMO_USERS.standard, SAUCEDEMO_PASSWORD);

  await expect(page).toHaveURL(/\/inventory\.html$/);
  await expect(inventoryPage.pageTitle).toHaveText('Products');

  await page.context().storageState({ path: STORAGE_STATE_PATH });
});
