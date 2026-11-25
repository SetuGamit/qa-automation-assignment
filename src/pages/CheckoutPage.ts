import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { parseCurrency } from '../utils/price.utils';

export interface CheckoutInfo {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export interface PricingSummary {
  itemTotal: number;
  tax: number;
  total: number;
}

/**
 * Page Object covering SauceDemo checkout information, overview, and completion steps.
 */
export class CheckoutPage extends BasePage {
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly cancelButton: Locator;
  readonly errorMessage: Locator;

  readonly summaryItems: Locator;
  readonly subtotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly finishButton: Locator;

  readonly completeHeader: Locator;
  readonly completeText: Locator;
  readonly backHomeButton: Locator;

  constructor(page: Page) {
    super(page);
    this.firstNameInput = page.getByTestId('firstName');
    this.lastNameInput = page.getByTestId('lastName');
    this.postalCodeInput = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.cancelButton = page.getByTestId('cancel');
    this.errorMessage = page.getByTestId('error');

    this.summaryItems = page.getByTestId('inventory-item');
    this.subtotalLabel = page.getByTestId('subtotal-label');
    this.taxLabel = page.getByTestId('tax-label');
    this.totalLabel = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');

    this.completeHeader = page.getByTestId('complete-header');
    this.completeText = page.getByTestId('complete-text');
    this.backHomeButton = page.getByTestId('back-to-products');
  }

  async fillCustomerInfo(info: Partial<CheckoutInfo>): Promise<void> {
    if (info.firstName !== undefined) {
      await this.firstNameInput.fill(info.firstName);
    }
    if (info.lastName !== undefined) {
      await this.lastNameInput.fill(info.lastName);
    }
    if (info.postalCode !== undefined) {
      await this.postalCodeInput.fill(info.postalCode);
    }
  }

  async continue(): Promise<void> {
    await this.continueButton.click();
  }

  async submitCustomerInfo(info: Partial<CheckoutInfo>): Promise<void> {
    await this.fillCustomerInfo(info);
    await this.continue();
  }

  async getPricingSummary(): Promise<PricingSummary> {
    const [subtotalText, taxText, totalText] = await Promise.all([
      this.subtotalLabel.textContent(),
      this.taxLabel.textContent(),
      this.totalLabel.textContent(),
    ]);

    return {
      itemTotal: parseCurrency(subtotalText ?? ''),
      tax: parseCurrency(taxText ?? ''),
      total: parseCurrency(totalText ?? ''),
    };
  }

  async finishOrder(): Promise<void> {
    await this.finishButton.click();
  }
}
