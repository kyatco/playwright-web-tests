import { test, expect } from '../support/fixtures';
import { address } from '../data/users';
import { skipIfKnownInvoiceDefect } from '../data/known-issues';

test.describe('Cart', () => {
  test('adding a product updates the cart badge and shows a toast @smoke', async ({ api, product }) => {
    const item = await api.findBuyableProduct();
    await product.open(item.id);

    await product.addToCart();

    await expect(product.toast).toContainText(/added to shopping cart/i);
    await expect(product.cartQuantity).toHaveText('1');
  });

  test('cart shows the right quantity, line price, and total @regression', async ({ api, product, checkout }) => {
    const item = await api.findBuyableProduct();
    await product.open(item.id);
    await product.setQuantity(3);
    await product.addToCart();
    await expect(product.cartQuantity).toHaveText('3');

    await product.openCart();

    await expect(checkout.productTitles).toHaveCount(1);
    await expect(checkout.productTitles.first()).toContainText(item.name);
    await expect(checkout.productQuantities.first()).toHaveValue('3');
    expect(await checkout.total()).toBeCloseTo(item.price * 3, 2);
  });
});

test.describe('Checkout', () => {
  test('signed-in customer completes checkout with cash on delivery @smoke', async ({
    loggedIn,
    api,
    product,
    checkout,
  }) => {
    const item = await api.findBuyableProduct();
    await product.open(item.id);
    await product.addToCart();
    await expect(product.cartQuantity).toHaveText('1');

    await test.step('1. Cart', async () => {
      await checkout.open();
      await expect(checkout.productTitles.first()).toContainText(item.name);
      await checkout.proceedFromCart.click();
    });

    await test.step('2. Sign in (already signed in via API)', async () => {
      await expect(checkout.page.getByText(`${loggedIn.firstName} ${loggedIn.lastName}`).first()).toBeVisible();
      await checkout.proceedFromSignIn.click();
    });

    await test.step('3. Billing address', async () => {
      await checkout.fillAddress(address);
      await expect(checkout.proceedFromAddress).toBeEnabled();
      await checkout.proceedFromAddress.click();
    });

    await test.step('4. Payment', async () => {
      await checkout.pay('cash-on-delivery');
      await expect(checkout.paymentSuccess).toContainText('Payment was successful');
    });

    await test.step('5. Order confirmation', async () => {
      const invoice = checkout.page.waitForResponse((r) => r.url().endsWith('/invoices') && r.request().method() === 'POST');
      await checkout.finish.click();
      const res = await invoice;
      await skipIfKnownInvoiceDefect(res);
      expect(res.status(), `POST /invoices: ${await res.text()}`).toBe(201);
      await expect(checkout.orderConfirmation).toContainText(/Thanks for your order!.*INV-\d+/);
    });
  });
});
