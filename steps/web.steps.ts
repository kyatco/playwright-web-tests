import { expect } from '@playwright/test';
import type { DataTable } from 'playwright-bdd';
import { TAX_RATE } from '../data/users';
import type { SortOption } from '../pages/InventoryPage';
import { signInWithCookie } from '../support/fixtures';
import { Given, When, Then } from './fixtures';

// ---------- Sign-in ----------

Given('I am on the login page', async ({ login }) => {
  await login.open();
});

Given('I am signed in', async ({ page, inventory, shopper }) => {
  await signInWithCookie(page, shopper);
  await inventory.open();
});

When('I sign in as {string}', async ({ login }, username: string) => {
  await login.login(username);
});

When('I sign in as {string} with password {string}', async ({ login }, username: string, password: string) => {
  await login.login(username, password);
});

When('I log out', async ({ inventory }) => {
  await inventory.logout();
});

Then('I should see the {string} page', async ({ inventory }, title: string) => {
  await expect(inventory.title).toHaveText(title);
});

Then('I should see {int} products', async ({ inventory }, count: number) => {
  await expect(inventory.items).toHaveCount(count);
});

Then('I should see the error {string}', async ({ login }, message: string) => {
  await expect(login.error).toHaveText(message);
});

Then('I should be back on the login page', async ({ login }) => {
  await expect(login.submit).toBeVisible();
});

// ---------- Products ----------

When('I sort products by {string}', async ({ inventory }, option: string) => {
  await inventory.sortBy(option as SortOption);
});

Then(
  /^the products should be ordered by (price|name) (ascending|descending)$/,
  async ({ inventory }, field: string, direction: string) => {
    const sign = direction === 'ascending' ? 1 : -1;
    if (field === 'price') {
      const prices = await inventory.productPrices();
      expect(prices).toEqual([...prices].sort((a, b) => sign * (a - b)));
    } else {
      const names = await inventory.productNames();
      expect(names).toEqual([...names].sort((a, b) => sign * a.localeCompare(b)));
    }
  },
);

When('I open the product {string}', async ({ inventory, ctx }, name: string) => {
  ctx.listPrice = await inventory.priceOf(name);
  await inventory.openProduct(name);
});

Then('the product page should show {string} with its list price', async ({ product, ctx }, name: string) => {
  await expect(product.name).toHaveText(name);
  expect(await product.priceValue()).toBe(ctx.listPrice);
});

Then('every product should have a unique image', async ({ inventory }) => {
  const sources = await inventory.images.evaluateAll((imgs) => imgs.map((i) => (i as HTMLImageElement).src));
  expect(new Set(sources).size, 'each product image should be unique').toBe(sources.length);
});

// ---------- Cart & checkout ----------

When('I add {string} to the cart', async ({ inventory }, name: string) => {
  await inventory.add(name);
});

Given('I have {string} in my cart', async ({ inventory }, name: string) => {
  await inventory.add(name);
  await expect(inventory.cartBadge).toHaveText('1');
});

Then('the cart badge should show {int}', async ({ inventory }, count: number) => {
  await expect(inventory.cartBadge).toHaveText(String(count));
});

Then('the cart should contain:', async ({ inventory, cart }, table: DataTable) => {
  await inventory.openCart();
  expect((await cart.productNames()).sort()).toEqual(table.raw().map((row) => row[0]).sort());
});

When(
  'I check out as {string} {string} with postal code {string}',
  async ({ inventory, cart, checkout }, firstName: string, lastName: string, postalCode: string) => {
    await inventory.openCart();
    await cart.checkoutButton.click();
    await checkout.fillInformation({ firstName, lastName, postalCode });
  },
);

Then('the order total should be the item total plus 8% tax', async ({ checkout }) => {
  await expect(checkout.title).toHaveText('Checkout: Overview');
  const { subtotal, tax, total } = await checkout.amounts();
  expect(tax).toBeCloseTo(Math.round(subtotal * TAX_RATE * 100) / 100, 2);
  expect(total).toBeCloseTo(subtotal + tax, 2);
});

When('I finish the order', async ({ checkout }) => {
  await checkout.finishButton.click();
});

Then('I should see {string}', async ({ checkout }, message: string) => {
  await expect(checkout.completeHeader).toHaveText(message);
});

Then('I should see the checkout error {string}', async ({ checkout }, message: string) => {
  await expect(checkout.error).toHaveText(message);
});
