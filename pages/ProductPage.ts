import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductPage extends BasePage {
  readonly name: Locator;
  readonly unitPrice: Locator;
  readonly description: Locator;
  readonly quantity: Locator;
  readonly increaseQuantity: Locator;
  readonly decreaseQuantity: Locator;
  readonly addToCartButton: Locator;
  readonly toast: Locator;

  constructor(page: Page) {
    super(page);
    this.name = this.byTest('product-name');
    this.unitPrice = this.byTest('unit-price');
    this.description = this.byTest('product-description');
    this.quantity = this.byTest('quantity');
    this.increaseQuantity = this.byTest('increase-quantity');
    this.decreaseQuantity = this.byTest('decrease-quantity');
    this.addToCartButton = this.byTest('add-to-cart');
    this.toast = page.getByRole('alert');
  }

  async open(productId: string) {
    await this.page.goto(`/product/${productId}`);
    await expect(this.name).toBeVisible();
  }

  async setQuantity(qty: number) {
    await this.quantity.fill(String(qty));
  }

  async addToCart() {
    await this.addToCartButton.click();
  }

  async price(): Promise<number> {
    return Number((await this.unitPrice.textContent())?.replace(/[^0-9.]/g, ''));
  }
}
