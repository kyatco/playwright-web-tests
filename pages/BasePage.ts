import { expect, type Locator, type Page } from '@playwright/test';

/** Header, cart badge, and side menu shared by every page after login. */
export abstract class BasePage {
  readonly title: Locator;
  readonly cartLink: Locator;
  readonly cartBadge: Locator;
  readonly menuButton: Locator;
  readonly logoutLink: Locator;
  readonly resetAppLink: Locator;

  constructor(readonly page: Page) {
    this.title = this.byTest('title');
    this.cartLink = this.byTest('shopping-cart-link');
    this.cartBadge = this.byTest('shopping-cart-badge');
    this.menuButton = page.getByRole('button', { name: 'Open Menu' });
    this.logoutLink = this.byTest('logout-sidebar-link');
    this.resetAppLink = this.byTest('reset-sidebar-link');
  }

  /** SauceDemo exposes stable `data-test` attributes, the preferred locator strategy. */
  protected byTest(id: string): Locator {
    return this.page.locator(`[data-test="${id}"]`);
  }

  async openCart() {
    await this.cartLink.click();
    await expect(this.title).toHaveText('Your Cart');
  }

  async logout() {
    await this.menuButton.click();
    await this.logoutLink.click();
  }

  /** Parses "$29.99" or "Item total: $29.99" into 29.99. */
  protected static money(text: string | null): number {
    return Number((text ?? '').replace(/[^0-9.]/g, ''));
  }
}
