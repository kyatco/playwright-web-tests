import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

/** Product list: sorting, adding/removing items, opening product details. */
export class InventoryPage extends BasePage {
  readonly items: Locator;
  readonly names: Locator;
  readonly prices: Locator;
  readonly images: Locator;
  readonly sort: Locator;

  constructor(page: Page) {
    super(page);
    this.items = this.byTest('inventory-item');
    this.names = this.byTest('inventory-item-name');
    this.prices = this.byTest('inventory-item-price');
    this.images = this.page.locator('[data-test="inventory-list"] img.inventory_item_img');
    this.sort = this.byTest('product-sort-container');
  }

  async open() {
    await this.page.goto('/inventory.html');
    await expect(this.title).toHaveText('Products');
  }

  async sortBy(option: SortOption) {
    await this.sort.selectOption(option);
  }

  async productNames(): Promise<string[]> {
    return (await this.names.allTextContents()).map((n) => n.trim());
  }

  async productPrices(): Promise<number[]> {
    return (await this.prices.allTextContents()).map((p) => BasePage.money(p));
  }

  item(name: string): Locator {
    return this.items.filter({ has: this.page.getByText(name, { exact: true }) });
  }

  async add(name: string) {
    await this.item(name).getByRole('button', { name: 'Add to cart' }).click();
  }

  async remove(name: string) {
    await this.item(name).getByRole('button', { name: 'Remove' }).click();
  }

  async priceOf(name: string): Promise<number> {
    return BasePage.money(await this.item(name).locator('[data-test="inventory-item-price"]').textContent());
  }

  async openProduct(name: string) {
    await this.item(name).locator('[data-test="inventory-item-name"]').click();
    // The URL changes before the details render; wait for an element unique to the details page.
    await expect(this.byTest('back-to-products')).toBeVisible();
  }
}
