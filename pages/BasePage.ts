import type { Locator, Page } from '@playwright/test';

/** Shared header/navigation present on every Toolshop page. */
export abstract class BasePage {
  readonly navSignIn: Locator;
  readonly navMenu: Locator;
  readonly navSignOut: Locator;
  readonly navCart: Locator;
  readonly cartQuantity: Locator;

  constructor(readonly page: Page) {
    this.navSignIn = this.byTest('nav-sign-in');
    this.navMenu = this.byTest('nav-menu');
    this.navSignOut = this.byTest('nav-sign-out');
    this.navCart = this.byTest('nav-cart');
    this.cartQuantity = this.byTest('cart-quantity');
  }

  /** Toolshop exposes stable `data-test` attributes, the preferred locator strategy. */
  protected byTest(id: string): Locator {
    return this.page.locator(`[data-test="${id}"]`);
  }

  async signOut() {
    await this.navMenu.click();
    await this.navSignOut.click();
  }

  async openCart() {
    await this.navCart.click();
  }
}
