import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export type SortOption = 'name,asc' | 'name,desc' | 'price,asc' | 'price,desc';

/** Product catalog: search, filters, sorting, and the product grid. */
export class HomePage extends BasePage {
  readonly searchInput: Locator;
  readonly searchSubmit: Locator;
  readonly searchReset: Locator;
  readonly sort: Locator;
  readonly productCards: Locator;
  readonly productNames: Locator;
  readonly productPrices: Locator;
  readonly searchCaption: Locator;
  readonly noResults: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = this.byTest('search-query');
    this.searchSubmit = this.byTest('search-submit');
    this.searchReset = this.byTest('search-reset');
    this.sort = this.byTest('sort');
    this.productCards = page.locator('a[data-test^="product-"]');
    this.productNames = this.byTest('product-name');
    this.productPrices = this.byTest('product-price');
    this.searchCaption = this.byTest('search-caption');
    this.noResults = this.byTest('no-results');
  }

  async open() {
    await this.page.goto('/');
    await expect(this.productCards.first()).toBeVisible();
  }

  async search(term: string) {
    await this.searchInput.fill(term);
    await this.waitForProducts(() => this.searchSubmit.click());
  }

  async sortBy(option: SortOption) {
    await this.waitForProducts(() => this.sort.selectOption(option));
  }

  async filterByCategory(name: string) {
    await this.waitForProducts(() => this.page.getByRole('checkbox', { name, exact: true }).check());
  }

  async openProduct(name: string) {
    await this.productCards.filter({ has: this.page.getByText(name, { exact: true }) }).first().click();
  }

  async visibleProductNames(): Promise<string[]> {
    return (await this.productNames.allTextContents()).map((n) => n.trim());
  }

  async visiblePrices(): Promise<number[]> {
    return (await this.productPrices.allTextContents()).map((p) => Number(p.replace(/[^0-9.]/g, '')));
  }

  /** Run an action that re-queries products and wait for the API response that re-renders the grid. */
  private async waitForProducts(action: () => Promise<unknown>) {
    // The app fetches products with GET or the newer HTTP QUERY method (no query string), so match on the path.
    const response = this.page.waitForResponse(
      (r) => /\/products(\/search)?$/.test(new URL(r.url()).pathname) && r.ok(),
    );
    await action();
    await response;
    // Wait for Angular to re-render the grid before reading it.
    await this.page.waitForLoadState('networkidle').catch(() => {});
  }
}
