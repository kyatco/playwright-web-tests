import { test, expect } from '../support/fixtures';
import { customer, TAX_RATE } from '../data/users';

const BACKPACK = 'Sauce Labs Backpack';
const BIKE_LIGHT = 'Sauce Labs Bike Light';
const ONESIE = 'Sauce Labs Onesie';

test.describe('Cart', () => {
  test('adding a product updates the cart badge @smoke', async ({ loggedIn, inventory }) => {
    await inventory.add(BACKPACK);

    await expect(inventory.cartBadge).toHaveText('1');
    await expect(inventory.item(BACKPACK).getByRole('button', { name: 'Remove' })).toBeVisible();
  });

  test('cart lists the added products and supports removal @regression', async ({ loggedIn, inventory, cart }) => {
    await inventory.add(BACKPACK);
    await inventory.add(BIKE_LIGHT);
    await expect(inventory.cartBadge).toHaveText('2');

    await inventory.openCart();
    expect((await cart.productNames()).sort()).toEqual([BACKPACK, BIKE_LIGHT].sort());

    await cart.remove(BIKE_LIGHT);
    expect(await cart.productNames()).toEqual([BACKPACK]);
    await expect(cart.cartBadge).toHaveText('1');
  });

  test('cart is kept when navigating away and back @regression', async ({ loggedIn, inventory, cart, page }) => {
    await inventory.add(ONESIE);
    await inventory.openCart();
    await cart.continueShopping.click();
    await page.reload();

    await expect(inventory.cartBadge).toHaveText('1');
    await inventory.openCart();
    expect(await cart.productNames()).toEqual([ONESIE]);
  });
});

test.describe('Checkout', () => {
  test('customer completes checkout with correct totals @smoke', async ({ loggedIn, inventory, cart, checkout }) => {
    const prices = { [BACKPACK]: await inventory.priceOf(BACKPACK), [BIKE_LIGHT]: await inventory.priceOf(BIKE_LIGHT) };
    await inventory.add(BACKPACK);
    await inventory.add(BIKE_LIGHT);

    await test.step('Cart → checkout', async () => {
      await inventory.openCart();
      await cart.checkoutButton.click();
    });

    await test.step('Your information', async () => {
      await checkout.fillInformation(customer);
      await expect(checkout.title).toHaveText('Checkout: Overview');
    });

    await test.step('Overview: items and totals', async () => {
      expect((await checkout.itemNames.allTextContents()).sort()).toEqual([BACKPACK, BIKE_LIGHT].sort());
      const { subtotal, tax, total } = await checkout.amounts();
      const expectedSubtotal = prices[BACKPACK] + prices[BIKE_LIGHT];
      expect(subtotal).toBeCloseTo(expectedSubtotal, 2);
      expect(tax).toBeCloseTo(Math.round(expectedSubtotal * TAX_RATE * 100) / 100, 2);
      expect(total).toBeCloseTo(subtotal + tax, 2);
    });

    await test.step('Finish', async () => {
      await checkout.finishButton.click();
      await expect(checkout.completeHeader).toHaveText('Thank you for your order!');
      await expect(checkout.cartBadge).toHaveCount(0);
    });
  });

  const missing = [
    { field: 'first name', info: { lastName: customer.lastName, postalCode: customer.postalCode }, error: 'Error: First Name is required' },
    { field: 'last name', info: { firstName: customer.firstName, postalCode: customer.postalCode }, error: 'Error: Last Name is required' },
    { field: 'postal code', info: { firstName: customer.firstName, lastName: customer.lastName }, error: 'Error: Postal Code is required' },
  ];

  for (const { field, info, error } of missing) {
    test(`checkout requires ${field} @regression`, async ({ loggedIn, inventory, cart, checkout }) => {
      await inventory.add(BACKPACK);
      await inventory.openCart();
      await cart.checkoutButton.click();

      await checkout.fillInformation(info);

      await expect(checkout.error).toHaveText(error);
      await expect(checkout.title).toHaveText('Checkout: Your Information');
    });
  }
});
