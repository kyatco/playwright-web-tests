import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductPage extends BasePage {
  readonly name: Locator;
  readonly description: Locator;
  readonly price: Locator;
  readonly addButton: Locator;
  readonly removeButton: Locator;
  readonly backButton: Locator;

  constructor(page: Page) {
    super(page);
    this.name = this.byTest('inventory-item-name');
    this.description = this.byTest('inventory-item-desc');
    this.price = this.byTest('inventory-item-price');
    this.addButton = this.byTest('add-to-cart');
    this.removeButton = this.byTest('remove');
    this.backButton = this.byTest('back-to-products');
  }

  async priceValue(): Promise<number> {
    return BasePage.money(await this.price.textContent());
  }
}
