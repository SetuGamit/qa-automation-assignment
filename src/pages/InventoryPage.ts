import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { parseCurrency } from '../utils/price.utils';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

/**
 * Page Object for the SauceDemo inventory (products) catalog page.
 */
export class InventoryPage extends BasePage {
  readonly sortSelect: Locator;
  readonly inventoryItems: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;

  constructor(page: Page) {
    super(page);
    this.sortSelect = page.getByTestId('product-sort-container');
    this.inventoryItems = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
  }

  async goto(): Promise<void> {
    await this.page.goto('/inventory.html');
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sortSelect.selectOption(option);
  }

  async getProductNames(): Promise<string[]> {
    return this.itemNames.allTextContents();
  }

  async getProductPrices(): Promise<number[]> {
    const rawPrices = await this.itemPrices.allTextContents();
    return rawPrices.map(parseCurrency);
  }

  getProductCard(productName: string): Locator {
    return this.inventoryItems.filter({
      has: this.page.getByText(productName, { exact: true }),
    });
  }

  async addProductToCart(productName: string): Promise<void> {
    await this.getProductCard(productName).getByRole('button', { name: 'Add to cart' }).click();
  }

  async removeProductFromCart(productName: string): Promise<void> {
    await this.getProductCard(productName).getByRole('button', { name: 'Remove' }).click();
  }
}
