import type { Locator, Page } from '@playwright/test';
import type { customer as Customer } from '../data/users';
import { BasePage } from './BasePage';

/** Checkout: step 1 (your information) → step 2 (overview) → complete. */
export class CheckoutPage extends BasePage {
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly postalCode: Locator;
  readonly continueButton: Locator;
  readonly error: Locator;
  readonly itemNames: Locator;
  readonly subtotal: Locator;
  readonly tax: Locator;
  readonly total: Locator;
  readonly finishButton: Locator;
  readonly completeHeader: Locator;

  constructor(page: Page) {
    super(page);
    this.firstName = this.byTest('firstName');
    this.lastName = this.byTest('lastName');
    this.postalCode = this.byTest('postalCode');
    this.continueButton = this.byTest('continue');
    this.error = this.byTest('error');
    this.itemNames = this.byTest('inventory-item-name');
    this.subtotal = this.byTest('subtotal-label');
    this.tax = this.byTest('tax-label');
    this.total = this.byTest('total-label');
    this.finishButton = this.byTest('finish');
    this.completeHeader = this.byTest('complete-header');
  }

  async fillInformation(info: Partial<typeof Customer>) {
    if (info.firstName !== undefined) await this.firstName.fill(info.firstName);
    if (info.lastName !== undefined) await this.lastName.fill(info.lastName);
    if (info.postalCode !== undefined) await this.postalCode.fill(info.postalCode);
    await this.continueButton.click();
  }

  async amounts() {
    return {
      subtotal: BasePage.money(await this.subtotal.textContent()),
      tax: BasePage.money(await this.tax.textContent()),
      total: BasePage.money(await this.total.textContent()),
    };
  }
}
