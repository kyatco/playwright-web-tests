import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  readonly items: Locator;
  readonly names: Locator;
  readonly checkoutButton: Locator;
  readonly continueShopping: Locator;

  constructor(page: Page) {
    super(page);
    this.items = this.byTest('inventory-item');
    this.names = this.byTest('inventory-item-name');
    this.checkoutButton = this.byTest('checkout');
    this.continueShopping = this.byTest('continue-shopping');
  }

  async productNames(): Promise<string[]> {
    return (await this.names.allTextContents()).map((n) => n.trim());
  }

  async remove(name: string) {
    await this.items.filter({ hasText: name }).getByRole('button', { name: 'Remove' }).click();
  }
}
