import { expect, type Locator, type Page } from '@playwright/test';
import type { address as Address } from '../data/users';
import { BasePage } from './BasePage';

export type PaymentMethod = 'cash-on-delivery' | 'bank-transfer' | 'credit-card' | 'buy-now-pay-later' | 'gift-card';

/** Four-step checkout: 1 cart → 2 sign in → 3 billing address → 4 payment. */
export class CheckoutPage extends BasePage {
  readonly productTitles: Locator;
  readonly productQuantities: Locator;
  readonly linePrices: Locator;
  readonly cartTotal: Locator;
  readonly proceedFromCart: Locator;
  readonly proceedFromSignIn: Locator;
  readonly proceedFromAddress: Locator;
  readonly paymentMethod: Locator;
  readonly finish: Locator;
  readonly paymentSuccess: Locator;
  readonly orderConfirmation: Locator;

  constructor(page: Page) {
    super(page);
    this.productTitles = this.byTest('product-title');
    this.productQuantities = this.byTest('product-quantity');
    this.linePrices = this.byTest('line-price');
    this.cartTotal = this.byTest('cart-total');
    this.proceedFromCart = this.byTest('proceed-1');
    this.proceedFromSignIn = this.byTest('proceed-2');
    this.proceedFromAddress = this.byTest('proceed-3');
    this.paymentMethod = this.byTest('payment-method');
    this.finish = this.byTest('finish');
    this.paymentSuccess = this.byTest('payment-success-message');
    this.orderConfirmation = page.locator('#order-confirmation');
  }

  async open() {
    await this.page.goto('/checkout');
    await expect(this.proceedFromCart).toBeVisible();
  }

  async total(): Promise<number> {
    return Number((await this.cartTotal.textContent())?.replace(/[^0-9.]/g, ''));
  }

  async fillAddress(a: typeof Address) {
    await this.byTest('country').selectOption(a.country);
    await this.byTest('postal_code').fill(a.postalCode);
    await this.byTest('house_number').fill(a.houseNumber);
    await this.byTest('street').fill(a.street);
    await this.byTest('city').fill(a.city);
    await this.byTest('state').fill(a.state);
  }

  async pay(method: PaymentMethod) {
    await this.paymentMethod.selectOption(method);
    await this.finish.click();
  }
}
